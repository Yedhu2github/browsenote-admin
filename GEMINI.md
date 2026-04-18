# Workspace Mandates: Blog Generation

## Synchronization Protocol

The `blog-generation/` folder is a synchronized environment between the local filesystem and the Neon database. To prevent data loss or drift, all agents MUST follow this protocol:

### 1. Pre-Action Sync
**BEFORE** reading, searching, or modifying any file in `blog-generation/`, you MUST ensure the local environment is up-to-date with the database.

```bash
node .gemini/skills/blog-generation-sync/scripts/update-db.js sync
```

### 2. Execution
Perform the requested tasks (e.g., content generation, updates, research).

### 3. Post-Action Sync
**AFTER** any modification to files in `blog-generation/`, you MUST update the sync log and push changes to the database.

```bash
node .gemini/skills/blog-generation-sync/scripts/update-db.js logUpdate && \
node .gemini/skills/blog-generation-sync/scripts/update-db.js finalSync
```

## Relevant Skills
- `blog-generation-sync`: Provides the tooling for the synchronization protocol.
- `seed-generator`: Specialized pipeline for converting playground items to seeds.
- `content-updater`: Daily batch automation for news and breakthroughs.
