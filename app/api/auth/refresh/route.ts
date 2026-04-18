import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { createClient } from '@supabase/supabase-js';

// Enforce Edge runtime for optimal Cloudflare performance
export const runtime = 'edge';

const supabaseUrl = process.env.SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY!;

// Auth Client (Needs Anon Key to exchange tokens)
const supabaseAuthClient = createClient(supabaseUrl, supabaseAnonKey, {
  auth: { persistSession: false },
});

// Database Client (Needs Service Key to update the sessions table bypassing RLS)
const supabaseDbClient = createClient(supabaseUrl, supabaseServiceKey, {
  auth: { persistSession: false },
});

export async function GET(req: Request) {
  try {
    const cookieStore = await cookies();
    const oldRefreshToken = cookieStore.get('sb-refresh-token')?.value;
    const requestUrl = new URL(req.url);
    
    // 1. Security: Prevent Open Redirect Vulnerabilities (CWE-601)
    // Attackers might try to pass '?redirect=https://evil.com'. 
    // We strictly enforce that the redirect must be a relative local path.
    let redirectTo = requestUrl.searchParams.get('redirect') || '/';
    if (!redirectTo.startsWith('/') || redirectTo.startsWith('//')) {
      redirectTo = '/';
    }

    // 2. No token present? Force a fresh login.
    if (!oldRefreshToken) {
      return NextResponse.redirect(new URL('/login', req.url));
    }

    // 3. Check if the session was manually revoked in your admin dashboard UI
    const { data: activeSession, error: sessionError } = await supabaseDbClient
      .from('sessions')
      .select('id')
      .eq('refresh_token', oldRefreshToken)
      .single();

    if (sessionError || !activeSession) {
      // Session revoked or not found. Clear cookies and deny access.
      const response = NextResponse.redirect(new URL('/login', req.url));
      response.cookies.delete('sb-access-token');
      response.cookies.delete('sb-refresh-token');
      return response;
    }

    // 4. Request Token Rotation from Supabase
    const { data: authData, error: authError } = await supabaseAuthClient.auth.refreshSession({
      refresh_token: oldRefreshToken,
    });

    if (authError || !authData.session) {
      // Token expired or invalid. Clean up the stale database record.
      await supabaseDbClient.from('sessions').delete().eq('refresh_token', oldRefreshToken);
      
      const response = NextResponse.redirect(new URL('/login', req.url));
      response.cookies.delete('sb-access-token');
      response.cookies.delete('sb-refresh-token');
      return response;
    }

    const { access_token, refresh_token: new_refresh_token, expires_in } = authData.session;
    const sessionExpiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // Reset the 30-day clock

    // 5. Update the telemetry table with the newly rotated refresh token
    // This keeps the original IP and Device data attached to the active session.
    await supabaseDbClient
      .from('sessions')
      .update({ 
        refresh_token: new_refresh_token,
        expires_at: sessionExpiresAt.toISOString()
      })
      .eq('id', activeSession.id);

    // 6. Set the new cookies and seamlessly redirect the user back to where they were going
    const response = NextResponse.redirect(new URL(redirectTo, req.url));
    const isProd = process.env.NODE_ENV === 'production';
    
    const cookieOptions = {
      httpOnly: true,
      secure: isProd,
      sameSite: 'lax' as const,
      path: '/',
    };

    response.cookies.set('sb-access-token', access_token, { ...cookieOptions, maxAge: expires_in });
    response.cookies.set('sb-refresh-token', new_refresh_token, { ...cookieOptions, expires: sessionExpiresAt });

    return response;

  } catch (error) {
    console.error('Token Rotation Error:', error);
    // On hard failure, default safely to the login screen
    return NextResponse.redirect(new URL('/login', req.url));
  }
}