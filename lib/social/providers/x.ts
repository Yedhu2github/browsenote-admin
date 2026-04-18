import { SocialProvider, TokenResponse } from '../types';

export class XProvider implements SocialProvider {
  platformId = 'x';
  platformName = 'X (Twitter)';

  private clientId = process.env.X_CLIENT_ID!;
  private clientSecret = process.env.X_CLIENT_SECRET!;
  private redirectUri = `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/callback/x`;

  getAuthUrl(state: string, codeChallenge?: string): string {
    const params = new URLSearchParams({
      response_type: 'code',
      client_id: this.clientId,
      redirect_uri: this.redirectUri,
      scope: 'tweet.read tweet.write users.read offline.access',
      state: state,
      code_challenge: codeChallenge || '',
      code_challenge_method: 'S256',
    });

    return `https://twitter.com/i/oauth2/authorize?${params.toString()}`;
  }

  async exchangeCode(code: string, codeVerifier?: string): Promise<TokenResponse> {
    const params = new URLSearchParams({
      grant_type: 'authorization_code',
      code: code,
      redirect_uri: this.redirectUri,
      code_verifier: codeVerifier || '',
    });

    const response = await fetch('https://api.twitter.com/2/oauth2/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Authorization': `Basic ${Buffer.from(`${this.clientId}:${this.clientSecret}`).toString('base64')}`,
      },
      body: params.toString(),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(`X Token Exchange Failed: ${JSON.stringify(error)}`);
    }

    return response.json();
  }

  async refreshToken(refreshToken: string): Promise<TokenResponse> {
    const params = new URLSearchParams({
      grant_type: 'refresh_token',
      refresh_token: refreshToken,
    });

    const response = await fetch('https://api.twitter.com/2/oauth2/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Authorization': `Basic ${Buffer.from(`${this.clientId}:${this.clientSecret}`).toString('base64')}`,
      },
      body: params.toString(),
    });

    if (!response.ok) {
      throw new Error('X Token Refresh Failed');
    }

    return response.json();
  }

  async getProfile(accessToken: string) {
    const response = await fetch('https://api.twitter.com/2/users/me?user.fields=profile_image_url', {
      headers: { 'Authorization': `Bearer ${accessToken}` },
    });

    if (!response.ok) throw new Error('Failed to fetch X profile');
    const { data } = await response.json();

    return {
      id: data.id,
      name: data.username,
      image: data.profile_image_url,
    };
  }

  async publishText(accessToken: string, text: string) {
    const response = await fetch('https://api.twitter.com/2/tweets', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ text }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(`X Post Failed: ${JSON.stringify(error)}`);
    }

    const { data } = await response.json();
    return {
      id: data.id,
      url: `https://x.com/i/status/${data.id}`,
    };
  }

  async publishMedia(accessToken: string, text: string, mediaUrls: string[]) {
    // Media upload on X v2 still requires v1.1 endpoint or multi-step v2 upload (complex)
    // For MVP, we fallback to text or throw error until media storage is ready
    return this.publishText(accessToken, `${text} ${mediaUrls.join(' ')}`);
  }
}
