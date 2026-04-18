import { SocialProvider, TokenResponse } from '../types';

export class LinkedInProvider implements SocialProvider {
  platformId = 'linkedin';
  platformName = 'LinkedIn';

  private clientId = process.env.LINKEDIN_CLIENT_ID!;
  private clientSecret = process.env.LINKEDIN_CLIENT_SECRET!;
  private redirectUri = `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/callback/linkedin`;

  getAuthUrl(state: string): string {
    const params = new URLSearchParams({
      response_type: 'code',
      client_id: this.clientId,
      redirect_uri: this.redirectUri,
      state: state,
      scope: 'w_member_social openid profile email',
    });

    return `https://www.linkedin.com/oauth/v2/authorization?${params.toString()}`;
  }

  async exchangeCode(code: string): Promise<TokenResponse> {
    const params = new URLSearchParams({
      grant_type: 'authorization_code',
      code: code,
      redirect_uri: this.redirectUri,
      client_id: this.clientId,
      client_secret: this.clientSecret,
    });

    const response = await fetch('https://www.linkedin.com/oauth/v2/accessToken', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: params.toString(),
    });

    if (!response.ok) throw new Error('LinkedIn Token Exchange Failed');
    return response.json();
  }

  async refreshToken(refreshToken: string): Promise<TokenResponse> {
    // LinkedIn refresh tokens are only available for 3-legged OAuth with specific permissions
    // For many apps, LinkedIn tokens are long-lived (60 days) and don't provide a refresh_token in standard tier
    throw new Error('LinkedIn Refresh Token not implemented (Check tier permissions)');
  }

  async getProfile(accessToken: string) {
    const response = await fetch('https://api.linkedin.com/v2/userinfo', {
      headers: { 'Authorization': `Bearer ${accessToken}` },
    });

    if (!response.ok) throw new Error('Failed to fetch LinkedIn profile');
    const data = await response.json();

    return {
      id: `urn:li:person:${data.sub}`,
      name: data.name,
      image: data.picture,
      metadata: { sub: data.sub }
    };
  }

  async publishText(accessToken: string, text: string, metadata: any) {
    const author = metadata.urn || metadata.id; // LinkedIn requires the URN
    
    const response = await fetch('https://api.linkedin.com/v2/ugcPosts', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
        'X-Restli-Protocol-Version': '2.0.0',
      },
      body: JSON.stringify({
        author: author,
        lifecycleState: 'PUBLISHED',
        specificContent: {
          'com.linkedin.ugc.ShareContent': {
            shareCommentary: { text },
            shareMediaCategory: 'NONE',
          },
        },
        visibility: {
          'com.linkedin.ugc.MemberNetworkVisibility': 'PUBLIC',
        },
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(`LinkedIn Post Failed: ${JSON.stringify(error)}`);
    }

    const { id } = await response.json();
    return {
      id,
      url: `https://www.linkedin.com/feed/update/${id}`,
    };
  }

  async publishMedia(accessToken: string, text: string, mediaUrls: string[], metadata: any) {
    // Fallback for MVP
    return this.publishText(accessToken, `${text} ${mediaUrls.join(' ')}`, metadata);
  }
}
