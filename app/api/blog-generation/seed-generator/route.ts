import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { getSeedSystemPrompt, getSeedUserPrompt } from '@/lib/blog-generation/seed-generator/core';
import { trackTaskUsage } from '@/lib/usage-wrapper';
import { query } from '@/lib/neon-db';

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

export async function POST(req: Request) {
  try {
    const { subject, blocks, action } = await req.json();

    if (action === 'start_processing') {
      // Logic to update playground status in DB
      // await query('UPDATE playground_status SET status = $1', ['processing']);
      return NextResponse.json({ success: true });
    }

    if (!GEMINI_API_KEY) return NextResponse.json({ error: "Missing GEMINI_API_KEY" }, { status: 500 });

    const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-pro" });

    const systemPrompt = getSeedSystemPrompt();
    const userPrompt = getSeedUserPrompt(subject, blocks);

    const result = await trackTaskUsage(
      'seed-generator',
      'cloud',
      'gemini-1.5-pro',
      model.generateContent([systemPrompt, userPrompt]),
      (res) => ({
        input: res.response.usageMetadata?.promptTokenCount || 0,
        output: res.response.usageMetadata?.candidatesTokenCount || 0
      }),
      { subject }
    );

    const text = result.response.text();

    // Save to Neon DB
    await query(
      `INSERT INTO seeds (uid, title, content, last_modified) 
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (title) DO UPDATE SET content = $3, last_modified = $4`,
      [crypto.randomUUID(), subject, text, new Date().toISOString()]
    );

    return NextResponse.json({ success: true, content: text });
  } catch (error: any) {
    console.error("Seed Generator API Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
