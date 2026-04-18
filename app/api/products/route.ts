import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/neon-db';
import { TABLE_MAP } from '@/lib/blog-generation/constants';

export async function GET(req: NextRequest) {
    try {
        const res = await query(`SELECT * FROM ${TABLE_MAP.PRODUCT} ORDER BY created_at DESC`);
        return NextResponse.json(res.rows);
    } catch (error: any) {
        console.error('Error in products GET:', error);
        return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
    }
}

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { name, description, category, price, status } = body;

        const res = await query(
            `INSERT INTO ${TABLE_MAP.PRODUCT} (name, description, category, price, status) VALUES ($1, $2, $3, $4, $5) RETURNING *`,
            [name, description, category, price, status || 'active']
        );
        return NextResponse.json(res.rows[0]);
    } catch (error: any) {
        console.error('Error in products POST:', error);
        return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
    }
}

export async function PUT(req: NextRequest) {
    try {
        const body = await req.json();
        const { id, name, description, category, price, status } = body;

        const res = await query(
            `UPDATE ${TABLE_MAP.PRODUCT} SET name = $2, description = $3, category = $4, price = $5, status = $6, updated_at = NOW() WHERE id = $1 RETURNING *`,
            [id, name, description, category, price, status]
        );
        if (res.rows.length === 0) return NextResponse.json({ error: 'Not found' }, { status: 404 });
        return NextResponse.json(res.rows[0]);
    } catch (error: any) {
        console.error('Error in products PUT:', error);
        return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
    }
}

export async function DELETE(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url);
        const id = searchParams.get('id');

        if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 });

        await query(`DELETE FROM ${TABLE_MAP.PRODUCT} WHERE id = $1`, [id]);
        return NextResponse.json({ message: 'Deleted' });
    } catch (error: any) {
        console.error('Error in products DELETE:', error);
        return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
    }
}
