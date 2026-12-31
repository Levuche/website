import { refuseCrossSitePost } from '@levuche/kit/server';
import { NextResponse } from 'next/server';
import { rateLimited } from '@/lib/rate-limit';
import { askAi, type Told } from '@/lib/start/ask-ai';
import { siteOf } from '@/lib/start/read-site';
import { readPage } from '@/lib/tools/read-page';

/*
 * Fills in a page on /start from one thing a visitor gave: a photo of their
 * prices, a sentence, or their own website, once, because they pressed a
 * button. Nothing of it is kept or logged.
 */
const MOST = 1_500_000;
const PHOTO = /^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/;

const answer = (body: object, status = 200) =>
  NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

const told = (found: Told | 'busy' | 'away' | null) =>
  found === 'busy' || found === 'away'
    ? answer({ error: found }, 503)
    : found && found.items.length
      ? answer(found)
      : answer({ error: 'nothing' }, 422);

export async function POST(request: Request) {
  const refused = refuseCrossSitePost(request);
  if (refused) return refused;
  const limited = await rateLimited(request, 'START_LIMITER', 'read');
  if (limited) return limited;

  let asked: Record<string, unknown>;
  try {
    const body = await request.text();
    if (body.length > MOST) return answer({ error: 'size' }, 413);
    asked = JSON.parse(body) as Record<string, unknown>;
  } catch {
    return answer({ error: 'request' }, 400);
  }
  if (typeof asked !== 'object' || asked === null)
    return answer({ error: 'request' }, 400);
  const money = asked.money === '₹' ? '₹' : '$';

  if (typeof asked.photo === 'string')
    return PHOTO.test(asked.photo)
      ? told(await askAi({ photo: asked.photo }, money))
      : answer({ error: 'request' }, 400);

  if (typeof asked.words === 'string') {
    const words = asked.words.trim().slice(0, 1200);
    return words
      ? told(await askAi({ words }, money))
      : answer({ error: 'request' }, 400);
  }

  if (typeof asked.site === 'string') {
    const page = await readPage(asked.site);
    if ('error' in page) return answer({ error: 'site' }, 422);
    const site = siteOf(page.html);
    return site.name || site.items.length || site.phone || site.chat
      ? answer(site)
      : answer({ error: 'nothing' }, 422);
  }
  return answer({ error: 'request' }, 400);
}
