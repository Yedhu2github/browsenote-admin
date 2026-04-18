import { NextResponse } from 'next/server';
import { getSocialProvider } from '@/lib/social/factory';
import { cookies } from 'next/headers';
import { encrypt } from '@/lib/encryption';
import { query } from '@/lib/neon-db';

export async function GET(
  req: Request,
  { params }: { params: { provider: string } }
) {
  const providerId = params.provider;
  const { searchParams } = new URL(req.url);
  
  const code = searchParams.get('code');
  const state = searchParams.get('state');
  
  try {
    const cookieStore = await cookies();
    const savedState = cookieStore.get(`oauth_state_${providerId}`)?.value;
    const codeVerifier = cookieStore.get(`oauth_verifier_${providerId}`)?.value;

    // 1. Validate State
    if (!state || state !== savedState) {
      throw new Error('Invalid OAuth state (CSRF Protection)');
    }

    if (!code) throw new Error('No authorization code received');

    const provider = getSocialProvider(providerId);

    // 2. Exchange Code for Tokens
    const tokens = await provider.exchangeCode(code, codeVerifier);

    // 3. Fetch Profile Info
    const profile = await provider.getProfile(tokens.access_token);

    // 4. Securely Save to Database
    const expiresAt = tokens.expires_in 
      ? new Date(Date.now() + tokens.expires_in * 1000).toISOString()
      : null;

    const sql = `
      INSERT INTO social_connections (
        platform_id, 
        platform_name, 
        status, 
        access_token, 
        refresh_token, 
        expires_at, 
        profile_name, 
        profile_image,
        metadata
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      ON CONFLICT (platform_id) DO UPDATE SET
        status = 'connected',
        access_token = $4,
        refresh_token = $5,
        expires_at = $6,
        profile_name = $7,
        profile_image = $8,
        metadata = $9,
        updated_at = CURRENT_TIMESTAMP
    `;

    await query(sql, [
      providerId,
      provider.platformName,
      'connected',
      encrypt(tokens.access_token),
      encrypt(tokens.refresh_token || ''),
      expiresAt,
      profile.name,
      profile.image,
      JSON.stringify(profile.metadata || {})
    ]);

    // 5. Cleanup Cookies and Redirect
    cookieStore.delete(`oauth_state_${providerId}`);
    cookieStore.delete(`oauth_verifier_${providerId}`);

    return NextResponse.redirect(`${process.env.NEXT_PUBLIC_APP_URL}/connections?success=true`);
  } catch (error: any) {
    console.error(`OAuth Callback Error [${providerId}]:`, error);
    return NextResponse.redirect(`${process.env.NEXT_PUBLIC_APP_URL}/connections?error=${encodeURIComponent(error.message)}`);
  }
}
