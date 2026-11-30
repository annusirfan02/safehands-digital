import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { cookies } from 'next/headers';
import { COOKIE, verify } from '@/lib/thesisAuth';

export const dynamic = 'force-dynamic';

// The PDF lives in /private (never in /public) and is only streamed to signed-in users.
export async function GET(req) {
  // Re-check here so protection doesn't rely on middleware alone.
  if (!(await verify(cookies().get(COOKIE)?.value, 'session'))) {
    return new Response('Unauthorized', { status: 401 });
  }
  const file = await readFile(path.join(process.cwd(), 'private', 'thesis.pdf'));
  const download = new URL(req.url).searchParams.has('download');
  return new Response(file, {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `${download ? 'attachment' : 'inline'}; filename="Thesis_Almotairi.pdf"`,
      'Cache-Control': 'private, no-store',
      'X-Robots-Tag': 'noindex, nofollow',
    },
  });
}
