import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';

/**
 * GET /api/settings/theme
 * Fetches the current theme preference from the database.
 */
export async function GET() {
  try {
    const { data, error } = await supabaseAdmin
      .from('admin_config')
      .select('theme')
      .single();

    if (error) {
      console.error('Error fetching theme:', error);
      return NextResponse.json({ error: 'Failed to fetch theme' }, { status: 500 });
    }

    return NextResponse.json({ theme: data.theme || 'dark' });
  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json({ 
      error: error instanceof Error ? error.message : 'Internal Server Error' 
    }, { status: 500 });
  }
}

/**
 * PATCH /api/settings/theme
 * Updates the theme preference in the database.
 */
export async function PATCH(req: Request) {
  try {
    const { theme } = await req.json();

    if (!theme || !['light', 'dark'].includes(theme)) {
      return NextResponse.json({ error: 'Invalid theme' }, { status: 400 });
    }

    const { data, error } = await supabaseAdmin
      .from('admin_config')
      .update({ theme })
      .eq('id', 1) // Assuming there is a single config row with id 1
      .select()
      .single();

    if (error) {
      console.error('Error updating theme:', error);
      return NextResponse.json({ error: 'Failed to update theme' }, { status: 500 });
    }

    return NextResponse.json({ success: true, theme: data.theme });
  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json({ 
      error: error instanceof Error ? error.message : 'Internal Server Error' 
    }, { status: 500 });
  }
}
