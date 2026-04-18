export interface TokenResponse {
  access_token: string;
  refresh_token?: string;
  expires_in?: number;
  scope?: string;
  token_type?: string;
}

export interface SocialProvider {
  platformId: string;
  platformName: string;

  // OAuth Methods
  getAuthUrl(state: string, codeChallenge?: string): string;
  exchangeCode(code: string, codeVerifier?: string): Promise<TokenResponse>;
  refreshToken(refreshToken: string): Promise<TokenResponse>;

  // Profile Methods
  getProfile(accessToken: string): Promise<{
    id: string;
    name: string;
    image?: string;
    metadata?: Record<string, any>;
  }>;

  // Publication Methods
  publishText(accessToken: string, text: string, metadata?: any): Promise<{
    id: string;
    url?: string;
  }>;
  
  publishMedia(accessToken: string, text: string, mediaUrls: string[], metadata?: any): Promise<{
    id: string;
    url?: string;
  }>;
}
