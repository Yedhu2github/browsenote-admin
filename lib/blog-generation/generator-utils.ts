import fs from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { BASE_DIR, FOLDERS } from './constants';

/**
 * Generates a collision-resistant UID for new Seeds.
 */
export function generateSeedUid(): string {
  return uuidv4();
}

/**
 * Transforms a playground JSON content into a temporary context string for the LLM.
 * This combines collected sentences and freetext notes into a readable format.
 */
export function transformPlaygroundToContext(contentJson: string): string {
  try {
    const blocks = JSON.parse(contentJson);
    if (!Array.isArray(blocks)) return "";

    return blocks.map((block: any) => {
      if (block.type === 'collected') {
        return `[SOURCE: ${block.documentUid}]\nSentence: ${block.sentence}${block.comment ? `\nNote: ${block.comment}` : ''}`;
      } else if (block.type === 'freetext') {
        return `[USER NOTE]\n${block.text}`;
      }
      return "";
    }).filter(Boolean).join('\n\n---\n\n');
  } catch (e) {
    console.error("Failed to transform playground content", e);
    return "";
  }
}

/**
 * Writes a generated seed to the local filesystem.
 */
export async function writeSeedToLocal(title: string, content: string, uid?: string) {
  const seedUid = uid || generateSeedUid();
  const fileName = `${title.toLowerCase().replace(/[^a-z0-9]/g, '-')}.md`;
  const filePath = path.join(BASE_DIR, FOLDERS.SEEDS, fileName);

  const frontmatter = `---
uid: "${seedUid}"
title: "${title}"
last_modified: "${new Date().toISOString()}"
---

`;

  const fullContent = frontmatter + content;

  if (!fs.existsSync(path.dirname(filePath))) {
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
  }

  fs.writeFileSync(filePath, fullContent, 'utf8');
  return { filePath, uid: seedUid };
}
