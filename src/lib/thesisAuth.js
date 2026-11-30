// Private thesis page: stateless signed-cookie auth (works in Edge middleware + Node routes).
// Env (set in .env.local / hosting dashboard):
//   THESIS_SECRET          long random string (16+ chars) used to sign cookies and invite links
//   THESIS_PASSWORD        shared password
//   THESIS_ALLOWED_EMAILS  comma-separated list of authorized emails
// Anything missing => access is denied (fails closed).

export const COOKIE = 'thesis_session';
export const SESSION_SECONDS = 60 * 60 * 24 * 7; // 7 days

const enc = new TextEncoder();
const b64u = (buf) =>
  btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const fromB64u = (s) => {
  const p = s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4);
  return Uint8Array.from(atob(p), (c) => c.charCodeAt(0));
};

async function hmacKey(usage) {
  const secret = process.env.THESIS_SECRET;
  if (!secret || secret.length < 16) return null;
  return crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, usage);
}

// `kind` separates session cookies from invite tokens so one can't be used as the other.
export async function sign(payload, kind) {
  const key = await hmacKey(['sign']);
  if (!key) return null;
  const body = b64u(enc.encode(JSON.stringify({ ...payload, k: kind })));
  const sig = b64u(await crypto.subtle.sign('HMAC', key, enc.encode(body)));
  return `${body}.${sig}`;
}

export async function verify(token, kind) {
  try {
    if (!token) return null;
    const [body, sig] = token.split('.');
    const key = await hmacKey(['verify']);
    if (!key || !body || !sig) return null;
    const ok = await crypto.subtle.verify('HMAC', key, fromB64u(sig), enc.encode(body));
    if (!ok) return null;
    const data = JSON.parse(new TextDecoder().decode(fromB64u(body)));
    if (data.k !== kind || !data.exp || data.exp < Date.now() / 1000) return null;
    if (kind === 'session') {
      // Code login (c): changing/removing that access code kills its sessions.
      if (data.c && !(await codeFingerprints()).includes(data.c)) return null;
      // Allowlist mode: removing an email kills its sessions. Open mode: a valid code is required.
      if (restricted() ? !isAllowedEmail(data.email) : !data.c) return null;
    } else if (!isAllowedEmail(data.email)) {
      return null; // invite links are email-bound
    }
    return data;
  } catch {
    return null;
  }
}

// Access codes: THESIS_PASSWORD may hold several, comma-separated (one per person/group,
// so each can be revoked on its own).
export const accessCodes = () =>
  (process.env.THESIS_PASSWORD || '').split(',').map((c) => c.trim()).filter(Boolean);

export async function codeFingerprint(code) {
  const key = await hmacKey(['sign']);
  if (!key) return null;
  return b64u(await crypto.subtle.sign('HMAC', key, enc.encode(`code:${code}`))).slice(0, 12);
}
export async function codeFingerprints() {
  return (await Promise.all(accessCodes().map(codeFingerprint))).filter(Boolean);
}

// Allowlist mode (emails required) only when THESIS_ALLOWED_EMAILS is set; otherwise password-only.
export const restricted = () => allowedEmails().length > 0;

export function allowedEmails() {
  return (process.env.THESIS_ALLOWED_EMAILS || '')
    .split(',').map((e) => e.trim().toLowerCase()).filter(Boolean);
}
export const isAllowedEmail = (email) =>
  !!email && allowedEmails().includes(String(email).trim().toLowerCase());

// Compare HMACs of both values so length/timing don't leak.
export async function safeEqual(a, b) {
  const key = await crypto.subtle.importKey('raw', enc.encode('cmp'), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const [x, y] = await Promise.all([
    crypto.subtle.sign('HMAC', key, enc.encode(String(a))),
    crypto.subtle.sign('HMAC', key, enc.encode(String(b))),
  ]);
  const xa = new Uint8Array(x), ya = new Uint8Array(y);
  let d = 0;
  for (let i = 0; i < xa.length; i++) d |= xa[i] ^ ya[i];
  return d === 0;
}

export const newSession = (email, code) =>
  codeFingerprint(code || '').then((c) =>
    sign({
      email: email ? email.trim().toLowerCase() : null,
      ...(code ? { c } : {}),
      exp: Math.floor(Date.now() / 1000) + SESSION_SECONDS,
    }, 'session'));

export const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  path: '/',
  maxAge: SESSION_SECONDS,
};
