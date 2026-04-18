export interface ContentUpdateItem {
  type: 'topic' | 'niche';
  name: string;
}

export interface SearchResult {
  title: string;
  url: string;
  content: string;
  date?: string;
}

/**
 * Generates the system prompt for the content updater.
 */
export function getSystemPrompt() {
  return `You are an expert news aggregator and content curator. 
Your goal is to find major news, breakthroughs, or trending events related to a specific topic or niche.

### Content Requirements:
1. Only include significant events or important updates.
2. Each update point MUST include a clear, concise summary.
3. Each update point MUST include an **Event Date** (YYYY-MM-DD).
4. If no major events happened, return an empty string.

### Formatting:
Use **Blockquotes** for each independent point.
Example:
> ### [Event Title]
> [Summary paragraph explaining the event in detail]
>
> **Date**: [YYYY-MM-DD]
`;
}

/**
 * Generates the user prompt for a specific topic/niche and its search results.
 */
export function getUserPrompt(item: ContentUpdateItem, results: SearchResult[]) {
  const resultsText = results.map(r => `Title: ${r.title}\nURL: ${r.url}\nContent: ${r.content}\n---`).join('\n');
  
  return `Target: ${item.type} "${item.name}"
Current Date: ${new Date().toISOString().split('T')[0]}

Search Results:
${resultsText}

Please summarize the most important events from the search results above in the required blockquote format.`;
}
