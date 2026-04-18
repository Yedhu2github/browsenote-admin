import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/neon-db';
import { TABLE_MAP } from '@/lib/blog-generation/constants';
import { markServerAsUpdated } from '@/lib/blog-generation/sync-utils';

export async function GET(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url);
        const category = searchParams.get('category');
        const title = searchParams.get('title');
        const uid = searchParams.get('uid');

        if (uid) {
            const res = await query(`SELECT * FROM ${TABLE_MAP.BLOG} WHERE uid = $1`, [uid]);
            if (res.rows.length === 0) return NextResponse.json({ error: 'Not found' }, { status: 404 });
            return NextResponse.json(res.rows[0]);
        }

        if (title && category) {
            const res = await query(`SELECT * FROM ${TABLE_MAP.BLOG} WHERE title = $1 AND category = $2`, [title, category]);
            if (res.rows.length === 0) return NextResponse.json({ error: 'Not found' }, { status: 404 });
            return NextResponse.json(res.rows[0]);
        } else if (category) {
            const page = parseInt(searchParams.get('page') || '1');
            const limit = parseInt(searchParams.get('limit') || '10');
            const offset = (page - 1) * limit;

            const countRes = await query(`SELECT COUNT(*) FROM ${TABLE_MAP.BLOG} WHERE category = $1`, [category]);
            const totalCount = parseInt(countRes.rows[0].count);

            const res = await query(
                `SELECT * FROM ${TABLE_MAP.BLOG} 
                 WHERE category = $1 
                 ORDER BY last_modified DESC 
                 LIMIT $2 OFFSET $3`, 
                [category, limit, offset]
            );

            return NextResponse.json({
                data: res.rows,
                pagination: {
                    total: totalCount,
                    page,
                    limit,
                    totalPages: Math.ceil(totalCount / limit),
                }
            });
        } else {
            const page = parseInt(searchParams.get('page') || '1');
            const limit = parseInt(searchParams.get('limit') || '10');
            const offset = (page - 1) * limit;

            const countRes = await query(`SELECT COUNT(*) FROM ${TABLE_MAP.BLOG}`);
            const totalCount = parseInt(countRes.rows[0].count);

            const res = await query(
                `SELECT * FROM ${TABLE_MAP.BLOG} 
                 ORDER BY last_modified DESC 
                 LIMIT $1 OFFSET $2`, 
                [limit, offset]
            );

            return NextResponse.json({
                data: res.rows,
                pagination: {
                    total: totalCount,
                    page,
                    limit,
                    totalPages: Math.ceil(totalCount / limit),
                }
            });
        }
    } catch (error: any) {
        console.error('Error in blogs GET:', error);
        return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
    }
}

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { category, title, content, is_final, uid } = body;

        const res = await query(`INSERT INTO ${TABLE_MAP.BLOG} (uid, category, title, content, is_final, last_modified) VALUES ($1, $2, $3, $4, $5, NOW()) RETURNING *`, [uid, category, title, content, is_final || false]);
        await markServerAsUpdated();
        return NextResponse.json(res.rows[0]);
    } catch (error: any) {
        console.error('Error in blogs POST:', error);
        return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
    }
}

export async function PUT(req: NextRequest) {
    try {
        const body = await req.json();
        const { category, title, content, is_final, uid } = body;

        let result;
        if (uid) {
            const res = await query(`UPDATE ${TABLE_MAP.BLOG} SET content = $2, is_final = $3, category = $4, title = $5, last_modified = NOW() WHERE uid = $1 RETURNING *`, [uid, content, is_final, category, title]);
            if (res.rows.length === 0) return NextResponse.json({ error: 'Not found' }, { status: 404 });
            result = res.rows[0];
        } else {
            const res = await query(`UPDATE ${TABLE_MAP.BLOG} SET content = $3, is_final = $4, last_modified = NOW() WHERE category = $1 AND title = $2 RETURNING *`, [category, title, content, is_final]);
            if (res.rows.length === 0) return NextResponse.json({ error: 'Not found' }, { status: 404 });
            result = res.rows[0];
        }
        await markServerAsUpdated();
        return NextResponse.json(result);
    } catch (error: any) {
        console.error('Error in blogs PUT:', error);
        return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
    }
}

export async function DELETE(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url);
        const category = searchParams.get('category');
        const title = searchParams.get('title');
        const uid = searchParams.get('uid');

        if (uid) {
            await query(`DELETE FROM ${TABLE_MAP.BLOG} WHERE uid = $1`, [uid]);
        } else if (title && category) {
            await query(`DELETE FROM ${TABLE_MAP.BLOG} WHERE category = $1 AND title = $2`, [category, title]);
        } else {
            return NextResponse.json({ error: 'Missing title or category or uid' }, { status: 400 });
        }
        await markServerAsUpdated();
        return NextResponse.json({ message: 'Deleted' });
    } catch (error: any) {
        console.error('Error in blogs DELETE:', error);
        return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
    }
}
