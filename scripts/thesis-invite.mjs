// Usage: node scripts/thesis-invite.mjs person@example.com [days=7] [baseUrl]
// Reads THESIS_SECRET from the environment or .env.local. The email must also be in
// THESIS_ALLOWED_EMAILS on the server, otherwise the link is rejected.
import { readFileSync, existsSync } from 'node:fs';
import { createHmac } from 'node:crypto';

if (existsSync('.env.local')) {
  for (const l of readFileSync('.env.local', 'utf8').split(/\r?\n/)) {
    const m = l.match(/^\s*([A-Z_]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
}
const [email, days = '7', base = 'https://safehandsksa.com'] = process.argv.slice(2);
const secret = process.env.THESIS_SECRET;
if (!email || !secret || secret.length < 16) {
  console.error('Usage: node scripts/thesis-invite.mjs email [days] [baseUrl]  (needs THESIS_SECRET, 16+ chars)');
  process.exit(1);
}
const exp = Math.floor(Date.now() / 1000) + Number(days) * 86400;
const body = Buffer.from(JSON.stringify({ email: email.toLowerCase(), exp, k: 'invite' })).toString('base64url');
const sig = createHmac('sha256', secret).update(body).digest('base64url');
console.log(`${base}/thesis/invite?t=${body}.${sig}`);
