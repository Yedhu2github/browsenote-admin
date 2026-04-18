import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  // --- DEV MODE BYPASS ---
  if (process.env.NEXT_PUBLIC_DEV_MODE === 'true') {
    return NextResponse.next();
  }

  const { pathname } = request.nextUrl;
  
  const accessToken = request.cookies.get('sb-access-token')?.value;
  const refreshToken = request.cookies.get('sb-refresh-token')?.value;

  // 1. If no tokens exist, boot them to the login page
  if (!accessToken && !refreshToken) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = '/login';
    return NextResponse.redirect(loginUrl);
  }

  // 2. If access token expired but refresh token exists, trigger token rotation
  if (!accessToken && refreshToken) {
    const refreshUrl = request.nextUrl.clone();
    refreshUrl.pathname = '/api/auth/refresh';
    // Pass the current pathname so the refresh route knows where to send them back
    refreshUrl.searchParams.set('redirect', pathname);
    return NextResponse.redirect(refreshUrl);
  }

  // 3. Tokens are valid, allow access
  return NextResponse.next();
}

// 4. The Exact-Route Matcher
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api/auth (auth endpoints)
     * - login (login page)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public (public assets)
     */
    '/((?!api/auth|login|_next/static|_next/image|favicon.ico|public).*)',
  ],
};