import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/neon-db';
import { TABLE_MAP } from '@/lib/blog-generation/constants';

export async function GET(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url);
        const id = searchParams.get('id');

        if (id) {
            const res = await query(`SELECT * FROM ${TABLE_MAP.IMAGE_PRESET} WHERE id = $1`, [id]);
            if (res.rows.length === 0) return NextResponse.json({ error: 'Not found' }, { status: 404 });
            return NextResponse.json(res.rows[0]);
        }

        const res = await query(`SELECT * FROM ${TABLE_MAP.IMAGE_PRESET} ORDER BY created_at DESC`);
        return NextResponse.json(res.rows);
    } catch (error: any) {
        console.error('Error in presets GET:', error);
        return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
    }
}

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { name, description, aspect_ratio, style, prompt_prefix, prompt_suffix } = body;

        const res = await query(
            `INSERT INTO ${TABLE_MAP.IMAGE_PRESET} (name, description, aspect_ratio, style, prompt_prefix, prompt_suffix) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
            [name, description, aspect_ratio, style, prompt_prefix, prompt_suffix]
        );
        return NextResponse.json(res.rows[0]);
    } catch (error: any) {
        console.error('Error in presets POST:', error);
        return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
    }
}

export async function PUT(req: NextRequest) {
    try {
        const body = await req.json();
        const { id, name, description, aspect_ratio, style, prompt_prefix, prompt_suffix } = body;

        const res = await query(
            `UPDATE ${TABLE_MAP.IMAGE_PRESET} SET name = $2, description = $3, aspect_ratio = $4, style = $5, prompt_prefix = $6, prompt_suffix = $7, updated_at = NOW() WHERE id = $1 RETURNING *`,
            [id, name, description, aspect_ratio, style, prompt_prefix, prompt_suffix]
        );
        if (res.rows.length === 0) return NextResponse.json({ error: 'Not found' }, { status: 404 });
        return NextResponse.json(res.rows[0]);
    } catch (error: any) {
        console.error('Error in presets PUT:', error);
        return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
    }
}

export async function DELETE(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url);
        const id = searchParams.get('id');

        if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 });

        await query(`DELETE FROM ${TABLE_MAP.IMAGE_PRESET} WHERE id = $1`, [id]);
        return NextResponse.json({ message: 'Deleted' });
    } catch (error: any) {
        console.error('Error in presets DELETE:', error);
        return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
    }
}
