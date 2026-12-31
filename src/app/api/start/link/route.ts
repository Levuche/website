import { refuseCrossSitePost } from '@levuche/kit/server';
import { NextResponse } from 'next/server';
import { rateLimited } from '@/lib/rate-limit';
import { meetFor } from '@/lib/start/meet';
import {
  isName,
  MOST_PAGE,
  newName,
  pageIn,
  printOf,
  readKept,
  type Kept,
} from '@/lib/start/shared';
import { canKeep, dropPage, keepPage, takePage } from '@/lib/start/shelf';
import { toSave } from '@/lib/home/saved';

/*
 * A private link to a page made on /start (/see/<id>): makes one, puts a
 * newer page on it, or takes it down. Only the browser that made it has the
 * key for the last two.
 */
const answer = (body: object, status = 200) =>
  NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

export async function POST(request: Request) {
  const refused = refuseCrossSitePost(request);
  if (refused) return refused;
  const limited = await rateLimited(request, 'START_LIMITER', 'link');
  if (limited) return limited;
  if (!canKeep()) return answer({ error: 'away' }, 503);

  let asked: Record<string, unknown>;
  try {
    const body = await request.text();
    if (body.length > MOST_PAGE * 2) return answer({ error: 'size' }, 413);
    asked = JSON.parse(body) as Record<string, unknown>;
  } catch {
    return answer({ error: 'request' }, 400);
  }
  if (typeof asked !== 'object' || asked === null)
    return answer({ error: 'request' }, 400);

  const { page, language, id, key, gone } = asked;
  let print = '';
  if (id !== undefined) {
    if (!isName(id) || !isName(key)) return answer({ error: 'request' }, 400);
    const was = readKept(await takePage(id));
    print = await printOf(key);
    if (was && was.print !== print) return answer({ error: 'key' }, 403);
    if (gone === true) {
      if (was) await dropPage(id);
      return answer({ gone: true });
    }
    // One that ran out or was taken down isn't brought back under its name.
    if (!was) return answer({ error: 'gone' }, 410);
  }

  if (
    typeof page !== 'string' ||
    page.length > MOST_PAGE ||
    typeof language !== 'string' ||
    language.length > 5
  )
    return answer({ error: 'request' }, 400);
  await meetFor(page, language);
  const demo = await pageIn(page);
  if (!demo) return answer({ error: 'request' }, 400);

  const name = isName(id) ? id : newName();
  const own = isName(key) ? key : newName();
  const kept: Kept = {
    v: 1,
    // As it was read, not as it was sent.
    page: toSave(demo),
    language,
    print: print || (await printOf(own)),
  };
  await keepPage(name, JSON.stringify(kept));
  return answer({ id: name, key: own });
}
