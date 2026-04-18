export interface PlaygroundBlock {
  id: string;
  type: 'collected' | 'freetext';
  content: string;
  documentUid?: string;
  metadata?: any;
}

export function getSeedSystemPrompt() {
  return `You are an expert researcher and synthesis agent.
Your goal is to transform a collection of "Seed Playground" blocks into structured, high-quality "Seeds" (research documents).

### Instructions:
1. Analyze the context and grouping of the blocks.
2. Synthesize the findings into a professional research document.
3. Use SaaS-grade, professional language.
4. Include original sentences as evidence.

### Format:
Generate a substantial Markdown document. Synthesize a deep dive into the subject.
`;
}

export function getSeedUserPrompt(subject: string, blocks: PlaygroundBlock[]) {
  const blocksText = blocks.map(b => `Type: ${b.type}\nContent: ${b.content}`).join('\n---\n');
  
  return `Subject: ${subject}
Blocks to synthesize:
${blocksText}

Please generate a high-quality Seed markdown document for this subject.`;
}
