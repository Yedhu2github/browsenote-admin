import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/neon-db';
import { TABLE_MAP } from '@/lib/blog-generation/constants';
import { markServerAsUpdated } from '@/lib/blog-generation/sync-utils';

export async function GET(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url);
        const name = searchParams.get('name');
        const updateDate = searchParams.get('date');
        const uid = searchParams.get('uid');

        if (uid) {
            const res = await query(`SELECT * FROM ${TABLE_MAP.TOPIC} WHERE uid = $1`, [uid]);
            if (res.rows.length > 0) return NextResponse.json(res.rows[0]);
            const updateRes = await query(`SELECT * FROM ${TABLE_MAP.TOPIC_UPDATE} WHERE uid = $1`, [uid]);
            if (updateRes.rows.length > 0) return NextResponse.json(updateRes.rows[0]);
            return NextResponse.json({ error: 'Not found' }, { status: 404 });
        }

        if (name && updateDate) {
            const res = await query(`SELECT * FROM ${TABLE_MAP.TOPIC_UPDATE} WHERE topic_name = $1 AND date = $2`, [name, updateDate]);
            if (res.rows.length === 0) return NextResponse.json({ error: 'Update not found' }, { status: 404 });
            return NextResponse.json(res.rows[0]);
        } else if (name) {
            const topic = await query(`SELECT * FROM ${TABLE_MAP.TOPIC} WHERE name = $1`, [name]);
            if (topic.rows.length === 0) return NextResponse.json({ error: 'Topic not found' }, { status: 404 });
            const updates = await query(`SELECT * FROM ${TABLE_MAP.TOPIC_UPDATE} WHERE topic_name = $1`, [name]);
            return NextResponse.json({ ...topic.rows[0], updates: updates.rows });
        } else {
            const page = parseInt(searchParams.get('page') || '1');
            const limit = parseInt(searchParams.get('limit') || '10');
            const offset = (page - 1) * limit;

            const countRes = await query(`SELECT COUNT(*) FROM ${TABLE_MAP.TOPIC}`);
            const totalCount = parseInt(countRes.rows[0].count);

            const topics = await query(
                `SELECT t.*, (SELECT COUNT(*) FROM ${TABLE_MAP.TOPIC_UPDATE} tu WHERE tu.topic_name = t.name AND tu.is_read = false) as unread_updates_count 
                 FROM ${TABLE_MAP.TOPIC} t
                 ORDER BY t.last_modified DESC
                 LIMIT $1 OFFSET $2`,
                [limit, offset]
            );

            return NextResponse.json({
                data: topics.rows,
                pagination: {
                    total: totalCount,
                    page,
                    limit,
                    totalPages: Math.ceil(totalCount / limit),
                }
            });
        }
    } catch (error: any) {
        console.error('Error in topics GET:', error);
        return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
    }
}

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { name, content, type, date, uid } = body;

        let result;
        if (type === 'update') {
            const res = await query(`INSERT INTO ${TABLE_MAP.TOPIC_UPDATE} (uid, topic_name, date, content, last_modified) VALUES ($1, $2, $3, $4, NOW()) RETURNING *`, [uid, name, date, content]);
            result = res.rows[0];
        } else {
            const res = await query(`INSERT INTO ${TABLE_MAP.TOPIC} (uid, name, content, last_modified) VALUES ($1, $2, $3, NOW()) RETURNING *`, [uid, name, content]);
            result = res.rows[0];
        }
        await markServerAsUpdated();
        return NextResponse.json(result);
    } catch (error: any) {
        console.error('Error in topics POST:', error);
        return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
    }
}

export async function PUT(req: NextRequest) {
    try {
        const body = await req.json();
        const { name, content, type, date, uid, is_read } = body;

        let result;
        const updates: string[] = [];
        const params: any[] = [];

        if (content !== undefined) {
            updates.push(`content = $${updates.length + 1}`);
            params.push(content);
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
            const table = type === 'update' ? TABLE_MAP.TOPIC_UPDATE : TABLE_MAP.TOPIC;
            params.push(uid);
            const res = await query(`UPDATE ${table} SET ${setClause} WHERE uid = $${params.length} RETURNING *`, params);
            result = res.rows[0];
        } else if (type === 'update') {
            params.push(name, date);
            const res = await query(`UPDATE ${TABLE_MAP.TOPIC_UPDATE} SET ${setClause} WHERE topic_name = $${params.length - 1} AND date = $${params.length} RETURNING *`, params);
            if (res.rows.length === 0) return NextResponse.json({ error: 'Update not found' }, { status: 404 });
            result = res.rows[0];
        } else {
            params.push(name);
            const res = await query(`UPDATE ${TABLE_MAP.TOPIC} SET ${setClause} WHERE name = $${params.length} RETURNING *`, params);
            if (res.rows.length === 0) return NextResponse.json({ error: 'Topic not found' }, { status: 404 });
            result = res.rows[0];
        }
        await markServerAsUpdated();
        return NextResponse.json(result);
    } catch (error: any) {
        console.error('Error in topics PUT:', error);
        return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
    }
}

export async function DELETE(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url);
        const name = searchParams.get('name');
        const date = searchParams.get('date');
        const uid = searchParams.get('uid');

        if (uid) {
            await query(`DELETE FROM ${TABLE_MAP.TOPIC_UPDATE} WHERE uid = $1`, [uid]);
            await query(`DELETE FROM ${TABLE_MAP.TOPIC} WHERE uid = $1`, [uid]);
        } else if (name && date) {
            await query(`DELETE FROM ${TABLE_MAP.TOPIC_UPDATE} WHERE topic_name = $1 AND date = $2`, [name, date]);
        } else if (name) {
            await query(`DELETE FROM ${TABLE_MAP.TOPIC} WHERE name = $1`, [name]);
        } else {
            return NextResponse.json({ error: 'Missing name or uid' }, { status: 400 });
        }
        await markServerAsUpdated();
        return NextResponse.json({ message: 'Deleted' });
    } catch (error: any) {
        console.error('Error in topics DELETE:', error);
        return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
    }
}
