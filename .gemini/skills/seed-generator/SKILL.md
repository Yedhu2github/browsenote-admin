---
name: seed-generator
description: Pipelines collected context from the Seed Playground into structured Seed files. Groups conceptually related blocks and generates high-quality markdown seeds.
---

# Seed Generator

This skill handles the transformation of a "Seed Playground" (a collection of interesting sentences and notes) into one or more "Seeds" (structured research documents).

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

## Prerequisites

- Access to `blog-generation/file_index.json` to resolve `documentUid` to file paths.
- Ability to read files within the `blog-generation/` directory.

## Workflow

1.  **Synchronize Local Environment**:
    - MUST run: `node .gemini/skills/blog-generation-sync/scripts/update-db.js sync`

2.  **Fetch Playground Data**:
    - Call the `/api/blog-generation/playground` endpoint (GET) to retrieve the current blocks and status.
    - If status is not `active`, abort and inform the user of the current state.
    - Transition status to `processing` by calling `/api/blog-generation/playground` (POST) with `{ "action": "start_processing" }`.

3.  **Context Enrichment**:
    - For each block of type `collected`:
        - Use `documentUid` to find the source file path from `blog-generation/file_index.json`.
        - Read the source file. Identify the Niche and Topic from the file path and metadata.
        - Locate the `sentence` within the file.
        - Capture 50 lines of context BEFORE and AFTER the sentence.
        - **Reference Crawling**: If the source file contains reference URLs (e.g., from an Update file), use the `web_fetch` tool to retrieve the content from those URLs. Incorporate this external data to enrich the seed's factual depth and context.
    - For `freetext` blocks, treat them as high-priority user directives for the subjects.

4.  **Conceptual Grouping**:
    - Analyze all blocks and their enriched context (including data from external URLs).
    - Group blocks into one or more "Subjects".

5.  **Seed Generation**:
    - For each Subject, generate a Seed Markdown file.
    - **Frontmatter Requirements**:
        - `uid`: Use a new UUID.
        - `title`: A concise, professional title for the seed.
        - `last_modified`: Current ISO timestamp.
        - `niches`: A list of niches from where the seed was derived.
        - `topics`: A list of topics from where the seed was derived.
    - **Content Requirements**:
        - Follow the research-oriented style: summarize the discovery, include the original sentences as evidence, and provide synthesis based on the enriched context (including the external research).
        - Seeds should be substantial and information-rich, providing a deep dive into the subject.
        - Maintain professional SaaS-grade language.

6.  **Finalization**:
    - Write the generated files to `blog-generation/seeds/<title-slug>.md`.
    - Once all files are written, transition playground status to `completed` via POST `/api/blog-generation/playground` with `{ "action": "complete" }`.
    - **Synchronize Changes**:
        - MUST run: `node .gemini/skills/blog-generation-sync/scripts/update-db.js logUpdate && node .gemini/skills/blog-generation-sync/scripts/update-db.js finalSync`
    - Provide the user with a summary of generated seeds and their paths.

7.  **Log Usage**:
    - For each seed generated, log the estimated token usage.
    - Run: `node scripts/log-cli-usage.js seed-generator <input_tokens> <output_tokens> "gemini-1.5-pro" '{"subject": "<subject_title>"}'`

## Error Handling

- If context cannot be found for a `documentUid`, rely solely on the sentence and user notes but flag it in the seed.
- If the model is unsure about grouping, prefer creating separate seeds rather than one bloated document.
