import { query } from '@/lib/neon-db';
import { TABLE_MAP } from './constants';

/**
 * Updates the global sync timestamp in the database to notify local clients
 * that changes have been made via the API.
 */
export async function markServerAsUpdated() {
    try {
        await query(`UPDATE ${TABLE_MAP.SYNC_META} SET last_sync_at = NOW() WHERE id = 1`);
    } catch (error) {
        console.error('Failed to mark server as updated:', error);
    }
}
