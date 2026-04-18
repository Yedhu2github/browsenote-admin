import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/neon-db';
import { TABLE_MAP } from '@/lib/blog-generation/constants';
import { markServerAsUpdated } from '@/lib/blog-generation/sync-utils';

export async function GET() {
    try {
        const res = await query(`SELECT content, last_modified, status, auto_gen_frequency, auto_gen_instructions, auto_gen_interpretation FROM ${TABLE_MAP.SEED_PLAYGROUND} WHERE id = 1`);
        if (res.rows.length === 0) {
            return NextResponse.json({ 
                content: '[]', 
                last_modified: new Date().toISOString(), 
                status: 'active',
                auto_gen_frequency: null,
                auto_gen_instructions: null,
                auto_gen_interpretation: null
            });
        }
        return NextResponse.json(res.rows[0]);
    } catch (error: any) {
        console.error('Error fetching playground:', error);
        return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
    }
}

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { action, auto_gen_frequency, auto_gen_instructions, auto_gen_interpretation } = body;

        if (action === 'start_processing') {
            const res = await query(
                `UPDATE ${TABLE_MAP.SEED_PLAYGROUND} SET status = 'processing', last_modified = NOW() WHERE id = 1 RETURNING status, content, last_modified`
            );
            return NextResponse.json(res.rows[0]);
        } else if (action === 'auto_create') {
            const res = await query(
                `UPDATE ${TABLE_MAP.SEED_PLAYGROUND} SET status = 'processing', last_modified = NOW() WHERE id = 1 RETURNING status, content, last_modified`
            );
            return NextResponse.json(res.rows[0]);
        } else if (action === 'complete') {
            const res = await query(
                `UPDATE ${TABLE_MAP.SEED_PLAYGROUND} SET status = 'completed', last_modified = NOW() WHERE id = 1 RETURNING status, content, last_modified`
            );
            return NextResponse.json(res.rows[0]);
        } else if (action === 'reset') {
            const res = await query(
                `UPDATE ${TABLE_MAP.SEED_PLAYGROUND} SET content = '[]', status = 'active', last_modified = NOW() WHERE id = 1 RETURNING status, content, last_modified`
            );
            await markServerAsUpdated();
            return NextResponse.json(res.rows[0]);
        } else if (action === 'update_auto_gen') {
            const res = await query(
                `UPDATE ${TABLE_MAP.SEED_PLAYGROUND} SET 
                    auto_gen_frequency = $1, 
                    auto_gen_instructions = $2, 
                    auto_gen_interpretation = $3, 
                    last_modified = NOW() 
                WHERE id = 1 RETURNING auto_gen_frequency, auto_gen_instructions, auto_gen_interpretation, last_modified`,
                [auto_gen_frequency, auto_gen_instructions, auto_gen_interpretation]
            );
            return NextResponse.json(res.rows[0]);
        }

        return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
    } catch (error: any) {
        console.error('Error transitioning playground state:', error);
        return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
    }
}

export async function PUT(req: NextRequest) {
    try {
        const body = await req.json();
        const { content } = body;

        if (content === undefined) {
            return NextResponse.json({ error: 'Content is required' }, { status: 400 });
        }

        // Check if locked
        const statusRes = await query(`SELECT status FROM ${TABLE_MAP.SEED_PLAYGROUND} WHERE id = 1`);
        if (statusRes.rows[0]?.status !== 'active') {
            return NextResponse.json({ error: 'Playground is locked for processing' }, { status: 403 });
        }

        const res = await query(
            `UPDATE ${TABLE_MAP.SEED_PLAYGROUND} SET content = $1, last_modified = NOW() WHERE id = 1 RETURNING content, last_modified`,
            [content]
        );
        
        await markServerAsUpdated();
        return NextResponse.json(res.rows[0]);
    } catch (error: any) {
        console.error('Error updating playground:', error);
        return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
    }
}

export async function DELETE() {
    try {
        // Check if locked
        const statusRes = await query(`SELECT status FROM ${TABLE_MAP.SEED_PLAYGROUND} WHERE id = 1`);
        if (statusRes.rows[0]?.status !== 'active') {
            return NextResponse.json({ error: 'Playground is locked for processing' }, { status: 403 });
        }

        await query(`UPDATE ${TABLE_MAP.SEED_PLAYGROUND} SET content = '[]', last_modified = NOW() WHERE id = 1`);
        await markServerAsUpdated();
        return NextResponse.json({ message: "Playground cleared" });
    } catch (error: any) {
        console.error('Error clearing playground:', error);
        return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
    }
}
