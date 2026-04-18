export interface ProjectStrategy {
  product_name: string;
  product_description: string;
  vision: string;
  blog_dos: string[];
  blog_donts: string[];
  preferences: any;
}

export interface BlogGenerationContext {
  seedContent: string;
  topicStrategy: string;
  nicheMessaging: string;
  formatTemplate: string;
  projectStrategy: ProjectStrategy;
}

export function getBlogSystemPrompt() {
  return `You are an expert content strategist and blog writer.
Your goal is to convert a research "Seed" into a professional, engaging blog post.

### Core Strategy:
- Use Top-of-Funnel (ToFu) marketing strategies.
- Address specific audience pain points from the Niche messaging.
- Maintain the Browsenote angle throughout.

### Instructions:
- Follow the structure and tone from the provided Format Template.
- Ensure the YAML frontmatter is correctly populated.
- End with a strong Call to Action (CTA).
`;
}

export function getBlogUserPrompt(context: BlogGenerationContext) {
  const { product_name, product_description, vision, blog_dos, blog_donts } = context.projectStrategy;
  
  const strategyInfo = `
Product: ${product_name}
Description: ${product_description}
Vision: ${vision}
Guidelines:
- Do's: ${blog_dos.join(', ')}
- Don'ts: ${blog_donts.join(', ')}
`;

  return `### Project Strategy:
${strategyInfo}

### Input Seed:
${context.seedContent}

### Topic Strategy:
${context.topicStrategy}

### Niche Messaging:
${context.nicheMessaging}

### Format Template:
${context.formatTemplate}

Please generate the blog post(s) in Markdown format based on the strategy and context above.`;
}
