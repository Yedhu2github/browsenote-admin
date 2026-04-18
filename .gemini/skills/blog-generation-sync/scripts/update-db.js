const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');
const matter = require('gray-matter');
const { ensureId, rebuildIndex, getFileHash } = require('./id-manager.cjs');
require('dotenv').config();

const BASE_DIR = 'blog-generation';
const LOG_FILE = path.join(BASE_DIR, 'sync_log.json');
const INDEX_FILE = path.join(BASE_DIR, 'file_index.json');

const FOLDERS = {
    NICHE: 'niche',
    TOPICS: 'topics',
    SEEDS: 'seeds',
    SPROUTS: 'sprouts',
    BLOGS: 'blogs'
};

const TABLE_MAP = {
    NICHE: 'niches',
    NICHE_UPDATE: 'niche_updates',
    TOPIC: 'topics',
    TOPIC_UPDATE: 'topic_updates',
    SEED: 'seeds',
    SPROUT: 'sprouts',
    BLOG: 'blogs',
    SYNC_META: 'sync_meta'
};

async function getPool() {
    return new Pool({
        connectionString: process.env.DATABASE_URL,
        max: 10
    });
}

async function getLocalSyncTime() {
    if (!fs.existsSync(LOG_FILE)) return 0;
    try {
        const log = JSON.parse(fs.readFileSync(LOG_FILE, 'utf8'));
        return new Date(log.last_sync_at).getTime();
    } catch (e) {
        return 0;
    }
}

async function getServerSyncTime(pool) {
    const res = await pool.query(`SELECT last_sync_at FROM ${TABLE_MAP.SYNC_META} WHERE id = 1`);
    if (res.rows.length === 0) return 0;
    return new Date(res.rows[0].last_sync_at).getTime();
}

function getItemLastModified(filePath) {
    if (!fs.existsSync(filePath)) return 0;
    try {
        const content = fs.readFileSync(filePath, 'utf8');
        const { data } = matter(content);
        if (data.last_modified) {
            return new Date(data.last_modified).getTime();
        }
    } catch (e) {
        // ignore
    }
    return fs.statSync(filePath).mtimeMs;
}

async function logUpdate() {
    const now = new Date().toISOString();
    if (!fs.existsSync(BASE_DIR)) {
        fs.mkdirSync(BASE_DIR, { recursive: true });
    }
    fs.writeFileSync(LOG_FILE, JSON.stringify({ last_sync_at: now }, null, 2));
    console.log(`Local log updated: ${now}`);
}

async function downloadFromServer(pool) {
    // DO NOT rebuild index here, otherwise we lose track of local changes before upload
    
    const lastSyncTime = await getLocalSyncTime();
    const lastSyncDate = new Date(lastSyncTime).toISOString();
    
    console.log(`Downloading changes since ${lastSyncDate}...`);
    let downloadedCount = 0;

    const processRow = (row, dir, fileName, category = null) => {
        if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
        const filePath = path.join(dir, fileName);
        const serverTime = new Date(row.last_modified).getTime();
        
        if (!fs.existsSync(filePath) || serverTime > getItemLastModified(filePath)) {
            const { data, content: body } = matter(row.content);
            data.uid = row.uid;
            if (category) data.category = category;
            fs.writeFileSync(filePath, matter.stringify(body, data));
            downloadedCount++;
        }
    };

    const queries = [
        pool.query(`SELECT * FROM ${TABLE_MAP.NICHE} WHERE last_modified > $1`, [lastSyncDate]),
        pool.query(`SELECT * FROM ${TABLE_MAP.NICHE_UPDATE} WHERE last_modified > $1`, [lastSyncDate]),
        pool.query(`SELECT * FROM ${TABLE_MAP.TOPIC} WHERE last_modified > $1`, [lastSyncDate]),
        pool.query(`SELECT * FROM ${TABLE_MAP.TOPIC_UPDATE} WHERE last_modified > $1`, [lastSyncDate]),
        pool.query(`SELECT * FROM ${TABLE_MAP.SEED} WHERE last_modified > $1`, [lastSyncDate]),
        pool.query(`SELECT * FROM ${TABLE_MAP.SPROUT} WHERE last_modified > $1`, [lastSyncDate]),
        pool.query(`SELECT * FROM ${TABLE_MAP.BLOG} WHERE last_modified > $1`, [lastSyncDate])
    ];

    const results = await Promise.all(queries);
    
    // Niches
    for (const row of results[0].rows) {
        processRow(row, path.join(BASE_DIR, FOLDERS.NICHE, row.name), `${row.name}.md`);
    }

    // Niche Updates
    for (const row of results[1].rows) {
        processRow(row, path.join(BASE_DIR, FOLDERS.NICHE, row.niche_name, 'updates'), `${row.date}.md`);
    }

    // Topics
    for (const row of results[2].rows) {
        processRow(row, path.join(BASE_DIR, FOLDERS.TOPICS, row.name), `${row.name}.md`);
    }

    // Topic Updates
    for (const row of results[3].rows) {
        processRow(row, path.join(BASE_DIR, FOLDERS.TOPICS, row.topic_name, 'updates'), `${row.date}.md`);
    }

    // Seeds
    for (const row of results[4].rows) {
        processRow(row, path.join(BASE_DIR, FOLDERS.SEEDS), `${row.title}.md`);
    }

    // Sprouts
    for (const row of results[5].rows) {
        processRow(row, path.join(BASE_DIR, FOLDERS.SPROUTS), `${row.title}.md`);
    }

    // Blogs
    for (const row of results[6].rows) {
        const catDir = row.category.toLowerCase().replace(/ /g, '_');
        processRow(row, path.join(BASE_DIR, FOLDERS.BLOGS, catDir), `${row.title}.md`, row.category);
    }

    if (downloadedCount > 0) {
        console.log(`Downloaded ${downloadedCount} updated files.`);
        rebuildIndex(); 
    } else {
        console.log("No new changes found on server.");
    }

    const serverTimeMeta = await getServerSyncTime(pool);
    fs.writeFileSync(LOG_FILE, JSON.stringify({ last_sync_at: new Date(serverTimeMeta).toISOString() }, null, 2));
}

async function uploadToServer(pool) {
    console.log("Checking for local changes...");
    
    const { index, changedUids } = rebuildIndex();
    if (changedUids.length === 0) {
        console.log("No local changes detected.");
        return;
    }

    let uploadCount = 0;
    const uploadPromises = [];

    for (const uid of changedUids) {
        const fileInfo = index.files[uid];
        if (!fileInfo) continue; 

        const filePath = fileInfo.path;
        if (!fs.existsSync(filePath)) continue;

        const content = fs.readFileSync(filePath, 'utf8');
        const { data } = matter(content);
        const localMtime = getItemLastModified(filePath);
        const lastModStr = new Date(localMtime).toISOString();

        let table, params, queryStr;
        if (filePath.startsWith(path.join(BASE_DIR, FOLDERS.NICHE))) {
            const parts = filePath.split(path.sep);
            if (parts.length === 4 && parts[3].endsWith('.md')) { 
                const name = parts[2];
                table = TABLE_MAP.NICHE;
                queryStr = `INSERT INTO ${table} (uid, name, content, last_modified) VALUES ($1, $2, $3, $4) 
                            ON CONFLICT (name) DO UPDATE SET content = $3, uid = $1, last_modified = $4`;
                params = [uid, name, content, lastModStr];
            } else if (parts.length === 5 && parts[3] === 'updates') { 
                const name = parts[2];
                const date = parts[4].replace('.md', '');
                table = TABLE_MAP.NICHE_UPDATE;
                queryStr = `INSERT INTO ${table} (uid, niche_name, date, content, last_modified) VALUES ($1, $2, $3, $4, $5) 
                            ON CONFLICT (niche_name, date) DO UPDATE SET content = $4, uid = $1, last_modified = $5`;
                params = [uid, name, date, content, lastModStr];
            }
        } else if (filePath.startsWith(path.join(BASE_DIR, FOLDERS.TOPICS))) {
            const parts = filePath.split(path.sep);
            if (parts.length === 4 && parts[3].endsWith('.md')) { 
                const name = parts[2];
                table = TABLE_MAP.TOPIC;
                queryStr = `INSERT INTO ${table} (uid, name, content, last_modified) VALUES ($1, $2, $3, $4) 
                            ON CONFLICT (name) DO UPDATE SET content = $3, uid = $1, last_modified = $4`;
                params = [uid, name, content, lastModStr];
            } else if (parts.length === 5 && parts[3] === 'updates') { 
                const name = parts[2];
                const date = parts[4].replace('.md', '');
                table = TABLE_MAP.TOPIC_UPDATE;
                queryStr = `INSERT INTO ${table} (uid, topic_name, date, content, last_modified) VALUES ($1, $2, $3, $4, $5) 
                            ON CONFLICT (topic_name, date) DO UPDATE SET content = $4, uid = $1, last_modified = $5`;
                params = [uid, name, date, content, lastModStr];
            }
        } else if (filePath.startsWith(path.join(BASE_DIR, FOLDERS.SEEDS))) {
            const title = path.basename(filePath, '.md');
            table = TABLE_MAP.SEED;
            queryStr = `INSERT INTO ${table} (uid, title, content, last_modified) VALUES ($1, $2, $3, $4) 
                        ON CONFLICT (title) DO UPDATE SET content = $3, uid = $1, last_modified = $4`;
            params = [uid, title, content, lastModStr];
        } else if (filePath.startsWith(path.join(BASE_DIR, FOLDERS.SPROUTS))) {
            const title = path.basename(filePath, '.md');
            table = TABLE_MAP.SPROUT;
            queryStr = `INSERT INTO ${table} (uid, title, content, last_modified) VALUES ($1, $2, $3, $4) 
                        ON CONFLICT (title) DO UPDATE SET content = $3, uid = $1, last_modified = $4`;
            params = [uid, title, content, lastModStr];
        } else if (filePath.startsWith(path.join(BASE_DIR, FOLDERS.BLOGS))) {
            const title = path.basename(filePath, '.md');
            const catDir = filePath.split(path.sep)[2];
            const category = data.category || catDir.replace(/_/g, ' ');
            const isFinal = data.is_final === true;
            table = TABLE_MAP.BLOG;
            queryStr = `INSERT INTO ${table} (uid, category, title, content, is_final, last_modified) VALUES ($1, $2, $3, $4, $5, $6) 
                        ON CONFLICT (category, title) DO UPDATE SET content = $4, uid = $1, is_final = $5, last_modified = $6`;
            params = [uid, category, title, content, isFinal, lastModStr];
        }

        if (table && queryStr && params) {
            uploadPromises.push(pool.query(queryStr, params).then(() => {
                uploadCount++;
                console.log(`Uploaded ${filePath}`);
            }));
        }
    }

    await Promise.all(uploadPromises);

    if (uploadCount > 0) {
        console.log(`Successfully uploaded ${uploadCount} changed files.`);
        const localTime = new Date().toISOString();
        await pool.query(`UPDATE ${TABLE_MAP.SYNC_META} SET last_sync_at = $1 WHERE id = 1`, [localTime]);
        fs.writeFileSync(LOG_FILE, JSON.stringify({ last_sync_at: localTime }, null, 2));
    }
}

async function sync() {
    const pool = await getPool();
    try {
        await downloadFromServer(pool);
    } finally {
        await pool.end();
    }
}

async function finalSync() {
    const pool = await getPool();
    try {
        await uploadToServer(pool);
    } finally {
        await pool.end();
    }
}

if (require.main === module) {
    const arg = process.argv[2];
    if (arg === 'sync') sync().catch(console.error);
    else if (arg === 'logUpdate') logUpdate().catch(console.error);
    else if (arg === 'finalSync') finalSync().catch(console.error);
    else {
        console.log("Usage: node update-db.js [sync|logUpdate|finalSync]");
    }
}

module.exports = { sync, logUpdate, finalSync };
