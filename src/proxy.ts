import createMiddleware from 'next-intl/middleware';
import { NextRequest, NextResponse } from 'next/server';
import { routing } from './i18n/routing';
import { getSessionFromRequest } from './lib/auth';

const intlMiddleware = createMiddleware(routing);

export default async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // 1) Protect upload endpoints — auth check, return 401 if no session
  if (pathname.startsWith('/api/upload')) {
    const session = await getSessionFromRequest(request);
    if (!session) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }
    return NextResponse.next();
  }

  // 2) Protect /admin/* — redirect to /admin/login if no session
  if (pathname.startsWith('/admin')) {
    if (pathname === '/admin/login') {
      return NextResponse.next();
    }
    const session = await getSessionFromRequest(request);
    if (!session) {
      const loginUrl = new URL('/admin/login', request.url);
      loginUrl.searchParams.set('from', pathname);
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next();
  }

  // 3) Skip i18n for other API routes & static files
  if (pathname.startsWith('/api') || pathname.includes('.')) {
    return;
  }

  // 4) Everything else — locale routing
  return intlMiddleware(request);
}

export const config = {
  matcher: [
    // Public locale routing
    '/((?!api|admin|_next|_vercel|.*\\..*).*)',
    '/(ru|kg)/:path*',
    // Admin + uploads must match too so we can guard them
    '/admin/:path*',
    '/api/upload/:path*',
  ],
};
