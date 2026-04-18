import { NextResponse } from 'next/server';
import { getSocialProvider } from '@/lib/social/factory';
import crypto from 'crypto';
import { cookies } from 'next/headers';

export async function GET(
  req: Request,
  { params }: { params: { provider: string } }
) {
  const providerId = params.provider;
  
  try {
    const provider = getSocialProvider(providerId);
    
    // Generate Security Parameters
    const state = crypto.randomBytes(32).toString('hex');
    const codeVerifier = crypto.randomBytes(32).toString('hex');
    
    // X (Twitter) requires S256 challenge for PKCE
    const codeChallenge = crypto
      .createHash('sha256')
      .update(codeVerifier)
      .digest('base64')
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=/g, '');

    // Store in Secure Cookies
    const cookieStore = await cookies();
    cookieStore.set(`oauth_state_${providerId}`, state, { 
      httpOnly: true, 
      secure: true, 
      sameSite: 'lax',
      maxAge: 60 * 10 // 10 minutes
    });
    cookieStore.set(`oauth_verifier_${providerId}`, codeVerifier, { 
      httpOnly: true, 
      secure: true, 
      sameSite: 'lax',
      maxAge: 60 * 10 
    });

    const authUrl = provider.getAuthUrl(state, codeChallenge);
    
    return NextResponse.redirect(authUrl);
  } catch (error: any) {
    console.error(`OAuth Connect Error [${providerId}]:`, error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
