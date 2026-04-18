import { NextRequest, NextResponse } from 'next/server';
import { preSync, finalSync, logUpdateLocal } from '@/lib/blog-generation/sync';

export async function POST(req: NextRequest) {
    try {
        const { action } = await req.json();

        if (action === 'pre-sync') {
            await preSync();
            return NextResponse.json({ message: 'Pre-sync complete' });
        } else if (action === 'final-sync') {
            await finalSync();
            return NextResponse.json({ message: 'Final sync complete' });
        } else if (action === 'log-update') {
            const now = await logUpdateLocal();
            return NextResponse.json({ message: 'Log updated', timestamp: now });
        } else {
            return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
        }
    } catch (error: any) {
        console.error('Sync API Error:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
