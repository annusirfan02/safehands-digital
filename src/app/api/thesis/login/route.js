import { NextResponse } from 'next/server';
import { COOKIE, accessCodes, cookieOptions, isAllowedEmail, newSession, restricted, safeEqual } from '@/lib/thesisAuth';

// Best-effort brute-force limit (per server instance): 8 tries / 10 min per IP.
const hits = new Map();
function limited(ip) {
  const now = Date.now();
  const arr = (hits.get(ip) || []).filter((t) => now - t < 600000);
  arr.push(now);
  hits.set(ip, arr);
  return arr.length > 8;
}

export async function POST(req) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  if (limited(ip)) return NextResponse.json({ error: 'Too many attempts. Try again later.' }, { status: 429 });

  let body = {};
  try { body = await req.json(); } catch {}
  const email = String(body.email || '').trim().toLowerCase();
  const password = String(body.password || '');

  // Check every code (no early exit) and remember which one matched.
  let matched = null;
  for (const code of accessCodes()) {
    if (await safeEqual(password, code)) matched = code;
  }
  // Allowlist mode also needs an authorized email; password-only mode (no list) doesn't.
  // One generic message for every failure so emails can't be probed.
  if (!matched || (restricted() && !isAllowedEmail(email))) {
    return NextResponse.json({ error: 'Incorrect access code or email.' }, { status: 401 });
  }
  const token = await newSession(restricted() ? email : null, matched);
  if (!token) return NextResponse.json({ error: 'Server is not configured.' }, { status: 500 });
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE, token, cookieOptions);
  return res;
}
