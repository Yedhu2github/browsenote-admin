import { NextResponse } from "next/server";
import { query } from "@/lib/neon-db";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const page = parseInt(searchParams.get("page") || "1");
  const limit = parseInt(searchParams.get("limit") || "10");
  const offset = (page - 1) * limit;

  try {
    // Get total count for pagination metadata
    const countRes = await query("SELECT COUNT(*) FROM usage_logs");
    const totalCount = parseInt(countRes.rows[0].count);

    const res = await query(
      `SELECT * FROM usage_logs ORDER BY created_at DESC LIMIT $1 OFFSET $2`,
      [limit, offset]
    );

    return NextResponse.json({
      logs: res.rows,
      pagination: {
        total: totalCount,
        page,
        limit,
        totalPages: Math.ceil(totalCount / limit),
      },
    });
  } catch (error) {
    console.error("Usage logs API error:", error);
    return NextResponse.json(
      { error: "Failed to fetch usage logs" },
      { status: 500 }
    );
  }
}
