import { NextResponse } from 'next/server';
import { COOKIE } from '@/lib/thesisAuth';

export async function POST(req) {
  const res = NextResponse.redirect(new URL('/thesis/login', req.url), 303);
  res.cookies.set(COOKIE, '', { path: '/', maxAge: 0 });
  return res;
}
