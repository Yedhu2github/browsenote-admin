import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/neon-db';
import { TABLE_MAP } from '@/lib/blog-generation/constants';
import { markServerAsUpdated } from '@/lib/blog-generation/sync-utils';

export async function GET(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url);
        const title = searchParams.get('title');
        const search = searchParams.get('search');
        const uid = searchParams.get('uid');

        if (uid) {
            const res = await query(`SELECT * FROM ${TABLE_MAP.SPROUT} WHERE uid = $1`, [uid]);
            if (res.rows.length === 0) return NextResponse.json({ error: 'Not found' }, { status: 404 });
            return NextResponse.json(res.rows[0]);
        }

        if (title) {
            const res = await query(`SELECT * FROM ${TABLE_MAP.SPROUT} WHERE title = $1`, [title]);
            if (res.rows.length === 0) return NextResponse.json({ error: 'Not found' }, { status: 404 });
            return NextResponse.json(res.rows[0]);
        } else if (search) {
            const page = parseInt(searchParams.get('page') || '1');
            const limit = parseInt(searchParams.get('limit') || '10');
            const offset = (page - 1) * limit;

            const countRes = await query(`SELECT COUNT(*) FROM ${TABLE_MAP.SPROUT} WHERE title ILIKE $1 OR content ILIKE $1`, [`%${search}%`]);
            const totalCount = parseInt(countRes.rows[0].count);

            const res = await query(
                `SELECT * FROM ${TABLE_MAP.SPROUT} 
                 WHERE title ILIKE $1 OR content ILIKE $1 
                 ORDER BY last_modified DESC 
                 LIMIT $2 OFFSET $3`, 
                [`%${search}%`, limit, offset]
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

            const countRes = await query(`SELECT COUNT(*) FROM ${TABLE_MAP.SPROUT}`);
            const totalCount = parseInt(countRes.rows[0].count);

            const res = await query(
                `SELECT * FROM ${TABLE_MAP.SPROUT} 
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
        console.error('Error in sprouts GET:', error);
        return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
    }
}

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { title, content, uid } = body;

        const res = await query(`INSERT INTO ${TABLE_MAP.SPROUT} (uid, title, content, last_modified) VALUES ($1, $2, $3, NOW()) RETURNING *`, [uid, title, content]);
        await markServerAsUpdated();
        return NextResponse.json(res.rows[0]);
    } catch (error: any) {
        console.error('Error in sprouts POST:', error);
        return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
    }
}

export async function PUT(req: NextRequest) {
    try {
        const body = await req.json();
        const { title, content, uid, is_read } = body;

        let result;
        const updates: string[] = [];
        const params: any[] = [];

        if (content !== undefined) {
            updates.push(`content = $${updates.length + 1}`);
            params.push(content);
        }
        if (title !== undefined && uid) {
            updates.push(`title = $${updates.length + 1}`);
            params.push(title);
        }
        if (is_read !== undefined) {
            updates.push(`is_read = $${updates.length + 1}`);
            params.push(is_read);
        }

        if (updates.length === 0) {
            return NextResponse.json({ error: 'No fields to update' }, { status: 400 });
        }

        updates.push(`last_modified = NOW()`);
        const setClause = updates.join(', ');

        if (uid) {
            params.push(uid);
            const res = await query(`UPDATE ${TABLE_MAP.SPROUT} SET ${setClause} WHERE uid = $${params.length} RETURNING *`, params);
            if (res.rows.length === 0) return NextResponse.json({ error: 'Not found' }, { status: 404 });
            result = res.rows[0];
        } else {
            params.push(title);
            const res = await query(`UPDATE ${TABLE_MAP.SPROUT} SET ${setClause} WHERE title = $${params.length} RETURNING *`, params);
            if (res.rows.length === 0) return NextResponse.json({ error: 'Not found' }, { status: 404 });
            result = res.rows[0];
        }
        await markServerAsUpdated();
        return NextResponse.json(result);
    } catch (error: any) {
        console.error('Error in sprouts PUT:', error);
        return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
    }
}

export async function DELETE(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url);
        const title = searchParams.get('title');
        const uid = searchParams.get('uid');

        if (uid) {
            await query(`DELETE FROM ${TABLE_MAP.SPROUT} WHERE uid = $1`, [uid]);
        } else if (title) {
            await query(`DELETE FROM ${TABLE_MAP.SPROUT} WHERE title = $1`, [title]);
        } else {
            return NextResponse.json({ error: 'Missing title or uid' }, { status: 400 });
        }
        await markServerAsUpdated();
        return NextResponse.json({ message: 'Deleted' });
    } catch (error: any) {
        console.error('Error in sprouts DELETE:', error);
        return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
    }
}
