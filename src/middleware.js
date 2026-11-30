import { NextResponse } from 'next/server';
import { COOKIE, verify } from '@/lib/thesisAuth';

// Gate for the private thesis page and its PDF. Login / invite / logout stay open.
const OPEN = ['/thesis/login', '/thesis/invite', '/api/thesis/login', '/api/thesis/logout'];

export async function middleware(req) {
  const { pathname } = req.nextUrl;
  let res;
  if (OPEN.some((p) => pathname === p || pathname.startsWith(p + '/'))) {
    res = NextResponse.next();
  } else {
    const session = await verify(req.cookies.get(COOKIE)?.value, 'session');
    if (session) {
      res = NextResponse.next();
    } else if (pathname.startsWith('/api/')) {
      res = new NextResponse('Unauthorized', { status: 401 });
    } else {
      res = NextResponse.redirect(new URL('/thesis/login', req.url));
    }
  }
  res.headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive');
  res.headers.set('Cache-Control', 'private, no-store');
  return res;
}

export const config = { matcher: ['/thesis', '/thesis/:path*', '/api/thesis/:path*'] };
