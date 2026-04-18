import { NextResponse } from "next/server";
import { query } from "@/lib/neon-db";

export async function GET() {
  try {
    const res = await query("SELECT id, platform_id, platform_name, status, profile_name, profile_image, updated_at FROM social_connections ORDER BY platform_name ASC");
    return NextResponse.json(res.rows);
  } catch (error) {
    console.error("Connections API GET error:", error);
    return NextResponse.json({ error: "Failed to fetch connections" }, { status: 500 });
  }
}

// POST for disconnecting or initializing OAuth (placeholder)
export async function POST(req: Request) {
  try {
    const { platform_id, action } = await req.json();

    if (action === 'disconnect') {
      await query(
        `UPDATE social_connections 
         SET status = 'disconnected', access_token = NULL, refresh_token = NULL, expires_at = NULL, profile_name = NULL, profile_image = NULL 
         WHERE platform_id = $1`,
        [platform_id]
      );
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (error) {
    console.error("Connections API POST error:", error);
    return NextResponse.json({ error: "Operation failed" }, { status: 500 });
  }
}
