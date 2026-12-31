import { refuseCrossSitePost } from '@levuche/kit/server';
import { NextResponse } from 'next/server';
import { rateLimited } from '@/lib/rate-limit';
import { checkPage } from '@/lib/tools/page-check';
import { readPage } from '@/lib/tools/read-page';

const answer = (body: object, status = 200) =>
  NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

/**
 * Ten answers about the one page whose address someone typed in the link in
 * bio checker. The address and the page are read once and kept nowhere: not
 * in a log, a cache or the answer (/privacy says so).
 */
export async function POST(request: Request) {
  const refused = refuseCrossSitePost(request);
  if (refused) return refused;
  const limited = await rateLimited(request, 'PAGE_CHECK_LIMITER', 'page');
  if (limited) return limited;

  let address: unknown;
  try {
    ({ address } = (await request.json()) as { address?: unknown });
  } catch {
    return answer({ error: 'address' }, 400);
  }
  if (typeof address !== 'string') return answer({ error: 'address' }, 400);
  const page = await readPage(address);
  if ('error' in page)
    return answer(page, page.error === 'address' ? 400 : 422);
  return answer({ checks: checkPage(page.html) });
}
