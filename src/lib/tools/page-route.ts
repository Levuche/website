import { refuseCrossSitePost } from '@levuche/kit/server';
import { NextResponse } from 'next/server';
import { signedFetch } from '@/lib/bot-keys';
import { rateLimited } from '@/lib/rate-limit';
import { siteUrl } from '@/lib/site';
import { wayOf } from './link-way.ts';
import { readPage } from './read-page.ts';

const answer = (body: object, status = 200) =>
  NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

/** Signed, so a site can check that Levuche is asking (bot-keys.ts). */
const ask: typeof fetch = (input, init) =>
  signedFetch({ siteUrl, secret: process.env.WEB_BOT_AUTH_PRIVATE_KEY })(
    input,
    init
  );

/** The address someone typed, or the answer when it can't be read now. */
async function typedAddress(request: Request): Promise<string | NextResponse> {
  const refused = refuseCrossSitePost(request);
  if (refused) return refused as NextResponse;
  const limited = await rateLimited(request, 'PAGE_CHECK_LIMITER', 'page');
  if (limited) return limited as NextResponse;
  try {
    const { address } = (await request.json()) as { address?: unknown };
    if (typeof address === 'string') return address;
  } catch {
    // Said below.
  }
  return answer({ error: 'address' }, 400);
}

/**
 * A route for a tool that reads the one page whose address someone typed:
 * once, because they pressed a button. The address and the page are kept
 * nowhere: not in a log or a cache (/privacy says so).
 */
export const pageRoute =
  (look: (html: string, page: string) => object) =>
  async (request: Request) => {
    const address = await typedAddress(request);
    if (typeof address !== 'string') return address;
    const page = await readPage(address, ask);
    if ('error' in page)
      return answer(page, page.error === 'address' ? 400 : 422);
    return answer({ checks: look(page.html, page.url) });
  };

/**
 * The same for the tool that shows where a link goes. A page that doesn't
 * let itself be read is an answer here too: the way to it is what counts.
 */
export async function wayRoute(request: Request) {
  const address = await typedAddress(request);
  if (typeof address !== 'string') return address;
  const way: string[] = [];
  const page = await readPage(address, ask, way, 8);
  if (!way.length) return answer({ error: 'address' }, 400);
  return answer({ checks: wayOf(way, page) });
}
