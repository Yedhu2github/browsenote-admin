---
name: blog-generation-sync
description: Manages synchronization between the local 'blog-generation' folder and the Neon database. Use this skill before any file modification in 'blog-generation' to ensure local state is up-to-date, and after writing files to synchronize changes back to the database.
---

# Blog Generation Sync

This skill automates the synchronization process for the blog generation workflow, ensuring that the local environment and the Neon database remain in sync.

## Mandatory Workflow

To maintain data integrity, you MUST follow this sequence for every interaction involving the `blog-generation` folder:

### 1. Pre-Modification Sync
**BEFORE** reading or modifying any files in the `blog-generation` directory, you MUST run the sync check. This ensures that any changes made via the REST API or other agents are reflected locally.

```bash
node .gemini/skills/blog-generation-sync/scripts/update-db.js sync
```

*If the local log is behind the server, this command will automatically download the latest content.*

### 2. Perform Content Updates
Execute your tasks (e.g., updating niches, generating seeds, sprouts, or blogs) within the `blog-generation` folder.

### 3. Post-Modification Sync
**AFTER** you have finished writing all files, you MUST update the local sync log and push the changes to the database.

```bash
node .gemini/skills/blog-generation-sync/scripts/update-db.js logUpdate && \
node .gemini/skills/blog-generation-sync/scripts/update-db.js finalSync
```

## Folder Structure Mapping

- `niche/`: Fixed niches of interest.
- `topics/`: General topics of interest.
- `seeds/`: Potential derivative ideas (human-in-the-loop).
- `sprouts/`: Blueprints for individual blogs (human-in-the-loop).
- `blogs/`: Final prepared blogs.

## Resource Reference

- **Script:** `scripts/update-db.js` - The core synchronization engine.
- **Database:** Neon Postgres (configured via `DATABASE_URL` in `.env`).
- **Sync Log:** `blog-generation/sync_log.json` - Stores the last synchronization timestamp.
