import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { getBlogSystemPrompt, getBlogUserPrompt } from '@/lib/blog-generation/blog-generator/core';
import { trackTaskUsage } from '@/lib/usage-wrapper';
import { query } from '@/lib/neon-db';

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

export async function POST(req: Request) {
  try {
    const { seedContent, topicStrategy, nicheMessaging, formatTemplate, topic, niche } = await req.json();

    if (!GEMINI_API_KEY) return NextResponse.json({ error: "Missing GEMINI_API_KEY" }, { status: 500 });

    const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-pro" });

    const systemPrompt = getBlogSystemPrompt();

    // Fetch Project Strategy
    const strategyRes = await query("SELECT * FROM project_strategy WHERE id = 1");
    const projectStrategy = strategyRes.rows[0];

    const userPrompt = getBlogUserPrompt({
      seedContent,
      topicStrategy,
      nicheMessaging,
      formatTemplate,
      projectStrategy
    });

    const result = await trackTaskUsage(
      'blog-generator',
      'cloud',
      'gemini-1.5-pro',
      model.generateContent([systemPrompt, userPrompt]),
      (res) => ({
        input: res.response.usageMetadata?.promptTokenCount || 0,
        output: res.response.usageMetadata?.candidatesTokenCount || 0
      }),
      { topic, niche }
    );

    const text = result.response.text();

    // Save to Neon DB
    // Assuming 'blogs' table exists
    await query(
      `INSERT INTO blogs (uid, category, title, content, is_final, last_modified) 
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (category, title) DO UPDATE SET content = $4, last_modified = $6`,
      [crypto.randomUUID(), topic, 'New Blog Post', text, true, new Date().toISOString()]
    );

    return NextResponse.json({ success: true, content: text });
  } catch (error: any) {
    console.error("Blog Generator API Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
