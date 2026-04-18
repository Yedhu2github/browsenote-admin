import { NextResponse } from "next/server";
import { query } from "@/lib/neon-db";

export async function GET() {
  try {
    const res = await query("SELECT * FROM project_strategy WHERE id = 1");
    return NextResponse.json(res.rows[0] || {});
  } catch (error) {
    console.error("Strategy API GET error:", error);
    return NextResponse.json({ error: "Failed to fetch strategy" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { 
      product_name, 
      product_description, 
      vision, 
      blog_dos, 
      blog_donts, 
      preferences,
      seed_generation_mode,
      sprout_strategy,
      blog_generation_mode,
      blog_search_focus,
      post_platforms,
      search_optimization_prefs
    } = body;

    const sql = `
      INSERT INTO project_strategy (
        id, product_name, product_description, vision, blog_dos, blog_donts, 
        preferences, seed_generation_mode, sprout_strategy, 
        blog_generation_mode, blog_search_focus, post_platforms, 
        search_optimization_prefs, updated_at
      ) VALUES (
        1, $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, CURRENT_TIMESTAMP
      )
      ON CONFLICT (id) DO UPDATE SET
        product_name = EXCLUDED.product_name,
        product_description = EXCLUDED.product_description,
        vision = EXCLUDED.vision,
        blog_dos = EXCLUDED.blog_dos,
        blog_donts = EXCLUDED.blog_donts,
        preferences = EXCLUDED.preferences,
        seed_generation_mode = EXCLUDED.seed_generation_mode,
        sprout_strategy = EXCLUDED.sprout_strategy,
        blog_generation_mode = EXCLUDED.blog_generation_mode,
        blog_search_focus = EXCLUDED.blog_search_focus,
        post_platforms = EXCLUDED.post_platforms,
        search_optimization_prefs = EXCLUDED.search_optimization_prefs,
        updated_at = CURRENT_TIMESTAMP
      RETURNING *
    `;

    const res = await query(sql, [
      product_name,
      product_description,
      vision,
      blog_dos || [],
      blog_donts || [],
      JSON.stringify(preferences || {}),
      seed_generation_mode || 'intelligent',
      sprout_strategy || 'quality',
      blog_generation_mode || 'intelligent',
      blog_search_focus || ['agent_search'],
      post_platforms || ['X', 'LinkedIn'],
      JSON.stringify(search_optimization_prefs || {})
    ]);

    return NextResponse.json(res.rows[0]);
  } catch (error) {
    console.error("Strategy API POST error:", error);
    return NextResponse.json({ error: "Failed to update strategy" }, { status: 500 });
  }
}
