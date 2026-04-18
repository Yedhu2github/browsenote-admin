---
name: content-updater
description: Automates daily, weekly, monthly, and yearly content updates for topics and niches based on a batch system. Searches Google, Reddit, and X to summarize major events into markdown updates.
---

# Content Updater

This skill automates the process of gathering and summarizing daily news and events for a batch of topics and niches. It is designed to be run automatically (e.g. via a cron job).

## Mandatory Synchronization

You MUST ensure the local environment is synchronized with the database before and after execution.

**BEFORE starting**: 
```bash
node .gemini/skills/blog-generation-sync/scripts/update-db.js sync
```

**AFTER completion**:
```bash
node .gemini/skills/blog-generation-sync/scripts/update-db.js logUpdate && \
node .gemini/skills/blog-generation-sync/scripts/update-db.js finalSync
```

## Workflow

1. **Synchronize Local Environment**:
   - MUST run: `node .gemini/skills/blog-generation-sync/scripts/update-db.js sync`

2. **Get the Batch for Today**: Run the `node .gemini/skills/content-updater/scripts/batch_manager.cjs` script. It will output a JSON object indicating whether to skip today's run, which items to update, how many items are still pending (`total_pending`), and whether weekly/monthly summaries are needed.
   - If `skip` is true, immediately exit and say "Update skipped: [reason]".
   - If `total_pending > 0`, inform the user that more items are remaining for today.

3. **Perform Web Search & Summarize**:
   - **Performance Tip**: You SHOULD call `google_web_search` for all items in the batch in PARALLEL to significantly reduce total wall-clock time.
   - For each item (topic or niche) in the JSON `batch`:
   - Use the `google_web_search` tool to find major news, breakthroughs, or trending events related to that specific topic/niche that happened recently (emphasize Reddit/X/news).
   - If NO major events or important things happened, skip generating the markdown file for this item.
   - If important events happened, create a markdown file at `blog-generation/[topics|niche]/<name>/updates/update-<date>.md` (create the `updates` folder if it doesn't exist).
   - **Content Requirements**:
     - Each update point/independent paragraph MUST include:
       - A clear, concise summary of the event.
       - **Event Date**: The date the event occurred (formatted as YYYY-MM-DD).
     - **Formatting**: Use **Blockquotes** for each independent point.
       ```markdown
       > ### [Event Title]
       > [Summary paragraph explaining the event in detail]
       >
       > **Date**: [YYYY-MM-DD]
       ```
   - **Summaries**: If the JSON `summaries_needed` indicates a summary is needed, aggregate ALL recent updates plus today's findings into a new summary file:
     - **Weekly** (Triggered on Sundays): Create `week_<number>_<month>_<year>.md` (e.g., `week_1_january_2027.md`).
     - **Monthly** (Triggered at month end or when month crosses): Create `<month>_<year>.md` (e.g., `january_2027.md`).
     - **Aggregation Rule**: The summary must consider all individual `update-YYYY-MM-DD.md` files in that period PLUS the data discovered today, maintaining the reference URLs and dates.

4. **Log Usage and Synchronize**:
   - **Usage Tracking**: After generating content for each item, you MUST log the estimated token usage.
     - Run: `node scripts/log-cli-usage.js content-updater <input_tokens> <output_tokens> "gemini-1.5-flash" '{"item": "<item_name>"}'`
     - *Note*: Estimate the tokens if the tool output doesn't provide them (approx 4 chars per token).
   - **File Logging**: Run `node .gemini/skills/content-updater/scripts/logger.cjs <new_updates_count> <file_changes> <file_creations> '<batch_json>'`.
   - **IMPORTANT**: Passing the `'<batch_json>'` (the `batch` array from step 2) to the logger is now REQUIRED to update the run logs for the specific items processed.
   - **Synchronize Changes**:
     - MUST run: `node .gemini/skills/blog-generation-sync/scripts/update-db.js logUpdate && node .gemini/skills/blog-generation-sync/scripts/update-db.js finalSync`

5. **Finish**: Provide a very brief summary to the user indicating completion.
