import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { ADMIN_HINT_COOKIE, SESSION_COOKIE, verifySessionToken } from '@/lib/session';

export async function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const signedIn = await verifySessionToken(request.cookies.get(SESSION_COOKIE)?.value);

  // /admin is the short, memorable entry point.
  if (pathname === '/admin' || pathname === '/admin/') {
    return NextResponse.redirect(new URL(signedIn ? '/admin/dashboard' : '/admin/login', request.url));
  }

  // Already signed in? Skip the login form.
  if (pathname.startsWith('/admin/login')) {
    return signedIn ? NextResponse.redirect(new URL('/admin/dashboard', request.url)) : NextResponse.next();
  }

  if (pathname.startsWith('/admin/dashboard') && !signedIn) {
    const login = new URL('/admin/login', request.url);
    login.searchParams.set('next', pathname + search);
    const response = NextResponse.redirect(login);
    // Clear stale/forged cookies so the UI stops showing admin shortcuts.
    response.cookies.delete(SESSION_COOKIE);
    response.cookies.delete(ADMIN_HINT_COOKIE);
    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin', '/admin/:path*'],
};
