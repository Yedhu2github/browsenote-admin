const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const matter = require('gray-matter');
const crypto = require('crypto');

const BASE_DIR = path.join(process.cwd(), 'blog-generation');
const INDEX_FILE = path.join(BASE_DIR, 'file_index.json');

const FOLDERS = ['niche', 'topics', 'seeds', 'sprouts', 'blogs'];

/**
 * Calculates a SHA-256 hash of a file's content.
 * @param {string} filePath 
 * @returns {string}
 */
function getFileHash(filePath) {
    const content = fs.readFileSync(filePath);
    return crypto.createHash('sha256').update(content).digest('hex');
}

/**
 * Ensures a file has a unique ID in its frontmatter.
 * If not present, generates one and saves the file.
 * @param {string} filePath 
 * @returns {string} The unique ID
 */
function ensureId(filePath) {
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

/**
 * Rebuilds the central file_index.json by scanning all relevant folders.
 * Now includes hashing for efficient change detection and returns a list of changed UIDs.
 */
function rebuildIndex() {
    let oldIndex = { files: {} };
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

    const index = {
        files: {},
        last_rebuild: new Date().toISOString()
    };

    const changedUids = [];

    const scanDir = (dir) => {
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

    FOLDERS.forEach(folder => {
        scanDir(path.join(BASE_DIR, folder));
    });

    // Check for deleted files
    if (oldIndex.files) {
        Object.keys(oldIndex.files).forEach(uid => {
            if (!index.files[uid]) {
                changedUids.push(uid); // Mark as changed (deleted)
            }
        });
    }

    fs.writeFileSync(INDEX_FILE, JSON.stringify(index, null, 2));
    console.log(`Index rebuilt: ${Object.keys(index.files).length} files indexed. ${changedUids.length} changes detected.`);
    return { index, changedUids };
}

/**
 * Finds a file path by its UID.
 * @param {string} uid 
 * @returns {string|null}
 */
function getPathById(uid) {
    if (!fs.existsSync(INDEX_FILE)) {
        rebuildIndex();
    }
    const index = JSON.parse(fs.readFileSync(INDEX_FILE, 'utf8'));
    return index.files[uid] ? index.files[uid].path : null;
}

// Allow running from command line
if (require.main === module) {
    const arg = process.argv[2];
    if (arg === 'rebuild') rebuildIndex();
    else if (arg === 'ensure' && process.argv[3]) ensureId(path.resolve(process.argv[3]));
    else {
        console.log("Usage: node id-manager.cjs [rebuild | ensure <file_path>]");
    }
}

module.exports = { ensureId, rebuildIndex, getPathById, getFileHash };
