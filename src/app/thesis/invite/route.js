import { NextResponse } from 'next/server';
import { COOKIE, cookieOptions, newSession, verify } from '@/lib/thesisAuth';

// Invite link: /thesis/invite?t=<signed token> (made with scripts/thesis-invite.mjs).
// Valid token + email still on the allowlist => signed in without a password.
export async function GET(req) {
  const t = new URL(req.url).searchParams.get('t');
  const data = await verify(t, 'invite');
  if (!data) return NextResponse.redirect(new URL('/thesis/login?invite=invalid', req.url));
  const res = NextResponse.redirect(new URL('/thesis', req.url));
  res.cookies.set(COOKIE, await newSession(data.email), cookieOptions);
  return res;
}
