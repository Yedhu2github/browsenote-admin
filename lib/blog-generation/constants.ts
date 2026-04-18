export const BASE_DIR = 'blog-generation';
export const LOG_FILE = `${BASE_DIR}/sync_log.json`;

export const FOLDERS = {
    NICHE: 'niche',
    TOPICS: 'topics',
    SEEDS: 'seeds',
    SPROUTS: 'sprouts',
    BLOGS: 'blogs'
} as const;

export const ERROR_MSGS = {
    DB_CONN: "Database connection failed",
    SYNC_FAILED: "Synchronization failed",
    FILE_READ: "Failed to read file",
    FILE_WRITE: "Failed to write file",
    NOT_FOUND: "Resource not found",
    ALREADY_EXISTS: "Resource already exists",
    VALIDATION_ERROR: "Validation error"
} as const;

export const TABLE_MAP = {
    NICHE: 'niches',
    NICHE_UPDATE: 'niche_updates',
    TOPIC: 'topics',
    TOPIC_UPDATE: 'topic_updates',
    SEED: 'seeds',
    SPROUT: 'sprouts',
    BLOG: 'blogs',
    SYNC_META: 'sync_meta',
    SEED_PLAYGROUND: 'seed_playground',
    IMAGE_PRESET: 'image_presets',
    PRODUCT: 'products'
} as const;
