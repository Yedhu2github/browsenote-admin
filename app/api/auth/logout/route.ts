import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export const runtime = 'edge';

export async function POST(req: Request) {
  const cookieStore = await cookies();
  
  // Clear the auth cookies
  cookieStore.delete('sb-access-token');
  cookieStore.delete('sb-refresh-token');
  
  // Return a success response so the client can redirect
  return NextResponse.json({ success: true });
}
