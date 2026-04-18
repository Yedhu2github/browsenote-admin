import { NextResponse } from 'next/server';
import { cookies, headers } from 'next/headers';
import { createClient } from '@supabase/supabase-js';
import { z } from 'zod';

export const runtime = 'edge';

const supabaseUrl = process.env.SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY!;

// Auth Client requires Anon Key
const supabaseAuthClient = createClient(supabaseUrl, supabaseAnonKey, {
  auth: { persistSession: false },
});

// DB Client requires Service Key to bypass RLS for reading config and inserting sessions
const supabaseDbClient = createClient(supabaseUrl, supabaseServiceKey, {
  auth: { persistSession: false },
});

const verifySchema = z.object({
  otp: z.string().length(6, 'OTP must be exactly 6 digits'),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = verifySchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid payload format' }, { status: 400 });
    }

    const { otp } = parsed.data;

    // 1. Extract Edge Telemetry
    const reqHeaders = await headers();
    const userAgent = reqHeaders.get('user-agent') || 'Unknown Device';
    const ip = reqHeaders.get('cf-connecting-ip') || reqHeaders.get('x-real-ip') || 'Unknown IP';
    const city = reqHeaders.get('cf-ipcity') || '';
    const country = reqHeaders.get('cf-ipcountry') || '';
    const location = [city, country].filter(Boolean).join(', ') || 'Unknown Location';

    // 2. Rate Limiting Check (Verify OTP)
    const fifteenMinutesAgo = new Date(Date.now() - 15 * 60 * 1000).toISOString();
    const { count, error: countError } = await supabaseDbClient
      .from('login_attempts')
      .select('*', { count: 'exact', head: true })
      .eq('ip_address', ip)
      .eq('action', 'verify_otp')
      .gt('created_at', fifteenMinutesAgo);

    if (countError) {
      console.error('Rate limit check error:', countError);
    } else if (count && count >= 3) {
      return NextResponse.json({ error: 'Too many failed attempts. Please try again in 15 minutes.' }, { status: 429 });
    }

    // 3. Fetch the hardcoded admin email
    const { data: config, error: configError } = await supabaseDbClient
      .from('admin_config')
      .select('admin_email')
      .single();

    if (configError || !config?.admin_email) {
      return NextResponse.json({ error: 'System configuration error' }, { status: 500 });
    }

    // 4. Verify OTP via Supabase Auth
    const { data: authData, error: authError } = await supabaseAuthClient.auth.verifyOtp({
      email: config.admin_email,
      token: otp,
      type: 'email',
    });

    // 5. Log the attempt
    await supabaseDbClient.from('login_attempts').insert({
      ip_address: ip,
      email: config.admin_email,
      action: 'verify_otp',
      success: !authError && !!authData.session
    });

    if (authError || !authData.session || !authData.user) {
      return NextResponse.json({ error: 'Invalid or expired OTP' }, { status: 401 });
    }

    const { access_token, refresh_token, expires_in } = authData.session;
    const userId = authData.user.id;

    const sessionExpiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 Days

    // 6. Save to custom sessions table
    const { error: dbError } = await supabaseDbClient
      .from('sessions')
      .insert({
        user_id: userId,
        refresh_token: refresh_token,
        user_agent: userAgent,
        ip_address: ip,
        location: location,
        expires_at: sessionExpiresAt.toISOString(),
      });

    if (dbError) {
      console.error('Session logging failed:', dbError);
    }

    // 5. Set Secure HttpOnly Cookies
    const cookieStore = await cookies();
    const isProd = process.env.NODE_ENV === 'production';
    
    const cookieOptions = {
      httpOnly: true,
      secure: isProd,
      sameSite: 'lax' as const,
      path: '/',
    };

    cookieStore.set('sb-access-token', access_token, { ...cookieOptions, maxAge: expires_in });
    cookieStore.set('sb-refresh-token', refresh_token, { ...cookieOptions, expires: sessionExpiresAt });

    return NextResponse.json({ success: true });

  } catch (error) {
    console.error('Verification Error:', error);
    return NextResponse.json({ 
      error: error instanceof Error ? error.message : 'Internal Server Error' 
    }, { status: 500 });
  }
}