import { NextResponse } from "next/server";

import { getBlogAnalytics } from "@/lib/blog-analytics";

export async function GET() {
  try {
    const data = await getBlogAnalytics();
    return NextResponse.json(data);
  } catch (error) {
    console.error("Blog analytics API error:", error);

    const message =
      error instanceof Error ? error.message : "Failed to load blog analytics";

    return NextResponse.json({ error: message }, { status: 500 });
  }
}
