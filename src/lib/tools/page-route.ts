import { refuseCrossSitePost } from '@levuche/kit/server';
import { NextResponse } from 'next/server';
import { rateLimited } from '@/lib/rate-limit';
import { readPage } from './read-page.ts';

const answer = (body: object, status = 200) =>
  NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

/**
 * A route for a tool that reads the one page whose address someone typed:
 * once, because they pressed a button. The address and the page are kept
 * nowhere: not in a log or a cache (/privacy says so).
 */
export const pageRoute =
  (look: (html: string, page: string) => Record<string, string>) =>
  async (request: Request) => {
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
    return answer({ checks: look(page.html, page.url) });
  };
