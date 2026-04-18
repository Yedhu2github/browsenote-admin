import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import crypto from 'crypto';
import { v4 as uuidv4 } from 'uuid';
import { query, connectWithRetry } from '@/lib/neon-db';
import { BASE_DIR, LOG_FILE, FOLDERS, TABLE_MAP } from './constants';

const INDEX_FILE = path.join(BASE_DIR, 'file_index.json');

export function getFileHash(filePath: string): string {
    const content = fs.readFileSync(filePath);
    return crypto.createHash('sha256').update(content).digest('hex');
}

export function ensureId(filePath: string): string | null {
    if (!fs.existsSync(filePath)) return null;
    const content = fs.readFileSync(filePath, 'utf8');
    const { data, content: body } = matter(content);

    if (!data.uid) {
        data.uid = uuidv4();
        const newContent = matter.stringify(body, data);
        fs.writeFileSync(filePath, newContent);
        console.log(`Assigned UID ${data.uid} to ${path.relative(process.cwd(), filePath)}`);
    }
    return data.uid;
}

export function rebuildIndex() {
    let oldIndex: any = { files: {} };
    if (fs.existsSync(INDEX_FILE)) {
        try {
            const parsed = JSON.parse(fs.readFileSync(INDEX_FILE, 'utf8'));
            if (parsed.files) {
                oldIndex = parsed;
            } else {
                // Migration: old index was flat uid -> path
                Object.keys(parsed).forEach(uid => {
                    oldIndex.files[uid] = { path: parsed[uid], hash: null };
                });
            }
        } catch (e) {
            oldIndex = { files: {} };
        }
    }

    const index: any = {
        files: {},
        last_rebuild: new Date().toISOString()
    };

    const changedUids: string[] = [];

    const scanDir = (dir: string) => {
        if (!fs.existsSync(dir)) return;
        const entries = fs.readdirSync(dir, { withFileTypes: true });
        for (const entry of entries) {
            const fullPath = path.join(dir, entry.name);
            if (entry.isDirectory()) {
                scanDir(fullPath);
            } else if (entry.isFile() && entry.name.endsWith('.md')) {
                const uid = ensureId(fullPath);
                if (uid) {
                    const stats = fs.statSync(fullPath);
                    const hash = getFileHash(fullPath);
                    
                    const oldEntry = oldIndex.files && oldIndex.files[uid];
                    if (!oldEntry || oldEntry.hash !== hash) {
                        changedUids.push(uid);
                    }

                    index.files[uid] = {
                        path: path.relative(process.cwd(), fullPath),
                        hash: hash,
                        mtime: stats.mtimeMs
                    };
                }
            }
        }
    };

    const folders = ['niche', 'topics', 'seeds', 'sprouts', 'blogs'];
    folders.forEach(folder => {
        scanDir(path.join(BASE_DIR, folder));
    });

    // Check for deleted files
    Object.keys(oldIndex.files).forEach(uid => {
        if (!index.files[uid]) {
            changedUids.push(uid); 
        }
    });

    fs.writeFileSync(INDEX_FILE, JSON.stringify(index, null, 2));
    console.log(`Index rebuilt: ${Object.keys(index.files).length} files indexed. ${changedUids.length} changes detected.`);
    return { index, changedUids };
}

export async function getLocalSyncTime(): Promise<number> {
    if (!fs.existsSync(LOG_FILE)) return 0;
    try {
        const log = JSON.parse(fs.readFileSync(LOG_FILE, 'utf8'));
        return new Date(log.last_sync_at).getTime();
    } catch (e) {
        return 0;
    }
}

export function getItemLastModified(filePath: string): number {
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

export async function getServerSyncTime(): Promise<number> {
    const res = await query(`SELECT last_sync_at FROM ${TABLE_MAP.SYNC_META} WHERE id = 1`);
    if (res.rows.length === 0) return 0;
    return new Date(res.rows[0].last_sync_at).getTime();
}

export async function logUpdateLocal() {
    const now = new Date().toISOString();
    if (!fs.existsSync(BASE_DIR)) {
        fs.mkdirSync(BASE_DIR, { recursive: true });
    }
    fs.writeFileSync(LOG_FILE, JSON.stringify({ last_sync_at: now }, null, 2));
    console.log(`Local log updated: ${now}`);
    return now;
}

export async function updateServerSyncTime(timestamp: string) {
    await query(`UPDATE ${TABLE_MAP.SYNC_META} SET last_sync_at = $1 WHERE id = 1`, [timestamp]);
}

export async function downloadFromServer() {
    const client = await connectWithRetry();
    try {
        // DO NOT rebuild index here, otherwise we lose track of local changes before upload

        const lastSyncTime = await getLocalSyncTime();
        const lastSyncDate = new Date(lastSyncTime).toISOString();
        
        console.log(`Downloading changes since ${lastSyncDate}...`);
        let downloadedCount = 0;

        const processRow = (row: any, dir: string, fileName: string, category: string | null = null) => {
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

        // Fetch only updated items
        const nichesRes = await client.query(`SELECT * FROM ${TABLE_MAP.NICHE} WHERE last_modified > $1`, [lastSyncDate]);
        for (const row of nichesRes.rows) {
            processRow(row, path.join(BASE_DIR, FOLDERS.NICHE, row.name), `${row.name}.md`);
        }

        const nicheUpdatesRes = await client.query(`SELECT * FROM ${TABLE_MAP.NICHE_UPDATE} WHERE last_modified > $1`, [lastSyncDate]);
        for (const row of nicheUpdatesRes.rows) {
            processRow(row, path.join(BASE_DIR, FOLDERS.NICHE, row.niche_name, 'updates'), `${row.date}.md`);
        }

        const topicsRes = await client.query(`SELECT * FROM ${TABLE_MAP.TOPIC} WHERE last_modified > $1`, [lastSyncDate]);
        for (const row of topicsRes.rows) {
            processRow(row, path.join(BASE_DIR, FOLDERS.TOPICS, row.name), `${row.name}.md`);
        }

        const topicUpdatesRes = await client.query(`SELECT * FROM ${TABLE_MAP.TOPIC_UPDATE} WHERE last_modified > $1`, [lastSyncDate]);
        for (const row of topicUpdatesRes.rows) {
            processRow(row, path.join(BASE_DIR, FOLDERS.TOPICS, row.topic_name, 'updates'), `${row.date}.md`);
        }

        const seedsRes = await client.query(`SELECT * FROM ${TABLE_MAP.SEED} WHERE last_modified > $1`, [lastSyncDate]);
        for (const row of seedsRes.rows) {
            processRow(row, path.join(BASE_DIR, FOLDERS.SEEDS), `${row.title}.md`);
        }

        const sproutsRes = await client.query(`SELECT * FROM ${TABLE_MAP.SPROUT} WHERE last_modified > $1`, [lastSyncDate]);
        for (const row of sproutsRes.rows) {
            processRow(row, path.join(BASE_DIR, FOLDERS.SPROUTS), `${row.title}.md`);
        }

        const blogsRes = await client.query(`SELECT * FROM ${TABLE_MAP.BLOG} WHERE last_modified > $1`, [lastSyncDate]);
        for (const row of blogsRes.rows) {
            const catDir = row.category.toLowerCase().replace(/ /g, '_');
            processRow(row, path.join(BASE_DIR, FOLDERS.BLOGS, catDir), `${row.title}.md`, row.category);
        }

        if (downloadedCount > 0) {
            console.log(`Downloaded ${downloadedCount} updated files.`);
            rebuildIndex();
        } else {
            console.log("No new changes found on server.");
        }

        const serverTime = await getServerSyncTime();
        fs.writeFileSync(LOG_FILE, JSON.stringify({ last_sync_at: new Date(serverTime).toISOString() }, null, 2));
    } finally {
        client.release();
    }
}

export async function uploadToServer() {
    const client = await connectWithRetry();
    try {
        console.log("Checking for local changes...");
        
        const { index, changedUids } = rebuildIndex();
        if (changedUids.length === 0) {
            console.log("No local changes detected.");
            return;
        }

        let uploadCount = 0;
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
                await client.query(queryStr, params);
                uploadCount++;
                console.log(`Uploaded ${filePath}`);
            }
        }

        if (uploadCount > 0) {
            console.log(`Successfully uploaded ${uploadCount} changed files.`);
            const localTime = new Date().toISOString();
            await updateServerSyncTime(localTime);
            fs.writeFileSync(LOG_FILE, JSON.stringify({ last_sync_at: localTime }, null, 2));
        }
    } finally {
        client.release();
    }
}

export async function preSync() {
    await downloadFromServer();
}

export async function finalSync() {
    await uploadToServer();
}
