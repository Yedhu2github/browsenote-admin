import { query } from '@/lib/neon-db';
import { decrypt, encrypt } from '@/lib/encryption';
import { getSocialProvider } from './factory';

export interface PostResult {
  platformId: string;
  status: 'success' | 'failed';
  postId?: string;
  postUrl?: string;
  errorMessage?: string;
}

/**
 * Core engine for publishing content to social platforms.
 */
export async function publishToPlatform(
  platformId: string,
  contentId: string,
  text: string,
  mediaUrls: string[] = []
): Promise<PostResult> {
  try {
    // 1. Fetch Connection Data
    const res = await query(
      "SELECT * FROM social_connections WHERE platform_id = $1 AND status = 'connected'",
      [platformId]
    );

    if (res.rows.length === 0) {
      throw new Error(`Platform ${platformId} is not connected.`);
    }

    const connection = res.rows[0];
    const provider = getSocialProvider(platformId);

    // 2. Token Management
    let accessToken = decrypt(connection.access_token);
    const expiresAt = connection.expires_at ? new Date(connection.expires_at) : null;

    // Refresh token if expired (with 5 min grace period)
    if (expiresAt && expiresAt.getTime() < Date.now() + (5 * 60 * 1000)) {
      if (connection.refresh_token) {
        const decryptedRefresh = decrypt(connection.refresh_token);
        const newTokens = await provider.refreshToken(decryptedRefresh);
        
        accessToken = newTokens.access_token;
        const newExpiresAt = newTokens.expires_in 
          ? new Date(Date.now() + newTokens.expires_in * 1000).toISOString()
          : expiresAt.toISOString();

        // Update DB with new tokens
        await query(
          `UPDATE social_connections SET access_token = $1, refresh_token = $2, expires_at = $3 WHERE platform_id = $4`,
          [encrypt(accessToken), encrypt(newTokens.refresh_token || decryptedRefresh), newExpiresAt, platformId]
        );
      }
    }

    // 3. Publish
    let result;
    if (mediaUrls.length > 0) {
      result = await provider.publishMedia(accessToken, text, mediaUrls, connection.metadata);
    } else {
      result = await provider.publishText(accessToken, text, connection.metadata);
    }

    // 4. Log Success
    await logPublication(platformId, contentId, 'success', result.id, result.url);

    return {
      platformId,
      status: 'success',
      postId: result.id,
      postUrl: result.url
    };

  } catch (error: any) {
    console.error(`Publication failed for ${platformId}:`, error);
    await logPublication(platformId, contentId, 'failed', undefined, undefined, error.message);
    
    return {
      platformId,
      status: 'failed',
      errorMessage: error.message
    };
  }
}

async function logPublication(
  platformId: string,
  contentId: string,
  status: 'success' | 'failed',
  postId?: string,
  postUrl?: string,
  errorMessage?: string
) {
  await query(
    `INSERT INTO social_post_logs (platform_id, content_id, status, post_id, post_url, error_message)
     VALUES ($1, $2, $3, $4, $5, $6)`,
    [platformId, contentId, status, postId, postUrl, errorMessage]
  );
}
