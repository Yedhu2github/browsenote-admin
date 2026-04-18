import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { getSystemPrompt, getUserPrompt } from '@/lib/blog-generation/content-updater/core';
import { trackTaskUsage } from '@/lib/usage-wrapper';
import { query } from '@/lib/neon-db';

// Assume TAVILY_API_KEY is in .env
const TAVILY_API_KEY = process.env.TAVILY_API_KEY;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

async function searchTavily(query: string) {
  if (!TAVILY_API_KEY) throw new Error("Missing TAVILY_API_KEY");
  
  const response = await fetch('https://api.tavily.com/search', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      api_key: TAVILY_API_KEY,
      query: query,
      search_depth: "advanced",
      include_answer: false,
      max_results: 5
    })
  });
  
  const data = await response.json();
  return data.results.map((r: any) => ({
    title: r.title,
    url: r.url,
    content: r.content
  }));
}

export async function POST(req: Request) {
  try {
    const { type, name } = await req.json();
    
    if (!GEMINI_API_KEY) return NextResponse.json({ error: "Missing GEMINI_API_KEY" }, { status: 500 });

    // 1. Search
    const searchResults = await searchTavily(`${name} latest news events 2026`);

    // 2. Generate with Gemini
    const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const systemPrompt = getSystemPrompt();
    const userPrompt = getUserPrompt({ type, name }, searchResults);

    const result = await trackTaskUsage(
      'content-updater',
      'cloud',
      'gemini-1.5-flash',
      model.generateContent([systemPrompt, userPrompt]),
      (res) => ({
        input: res.response.usageMetadata?.promptTokenCount || 0,
        output: res.response.usageMetadata?.candidatesTokenCount || 0
      }),
      { target: `${type}:${name}` }
    );

    const text = result.response.text();

    // 3. Save to Neon directly
    if (text && text.trim().length > 0) {
      const today = new Date().toISOString().split('T')[0];
      const table = type === 'topic' ? 'topic_updates' : 'niche_updates';
      const nameCol = type === 'topic' ? 'topic_name' : 'niche_name';
      
      await query(
        `INSERT INTO ${table} (uid, ${nameCol}, date, content, last_modified) 
         VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT (${nameCol}, date) DO UPDATE SET content = $4, last_modified = $5`,
        [crypto.randomUUID(), name, today, text, new Date().toISOString()]
      );
    }

    return NextResponse.json({ success: true, content: text });
  } catch (error: any) {
    console.error("Content Updater API Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
