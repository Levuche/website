import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CURRENCY_HEADER } from './currency.ts';
import {
  cacheKey,
  canUseCache,
  FRESH_SECONDS,
  freshness,
  fromStored,
  isCachedPath,
  isFailure,
  KEEP_SECONDS,
  isStorable,
  isWholePage,
  LEGAL_STALE_SECONDS,
  NOT_KEPT,
  renderedAt,
  renderToKeep,
  STALE_SECONDS,
  staleSeconds,
  toStored,
} from './page-cache.ts';

const HTML = 'text/html,application/xhtml+xml,*/*;q=0.8';

function get(path: string, headers: Record<string, string> = {}) {
  return new Request(`https://levuche.com${path}`, {
    headers: { accept: HTML, ...headers },
  });
}

test('isCachedPath takes the pages that are the same for everyone', () => {
  for (const path of [
    '/',
    '/pricing',
    '/blog',
    '/blog/launch-day',
    '/blog/tag/news',
    '/docs',
    '/docs/guides/editing',
    '/terms',
    '/fees',
    '/accessibility',
    '/affiliate-terms',
    '/affiliates',
    '/get-found',
    '/tools',
    '/tools/cake-price-calculator',
    '/agents/tools',
    '/showcases',
    '/showcases/bakery-story',
    '/showcases/category/food-and-drink',
  ]) {
    assert.equal(isCachedPath(path), true, path);
  }
  for (const path of [
    '/blog/search',
    '/docs/search',
    '/blog/rss.xml',
    '/docs/guides/editing.md',
    '/pricing.md',
    '/agents',
    '/api/webhooks/content',
    '/contact',
    '/blogs',
    '/docsx',
    '/not-a-page',
    '/agents/tools.md',
    '/tools/a/b',
    '/toolsx',
    '/showcases/a/b',
    '/showcases/category/a/b',
    '/dashboard',
  ]) {
    assert.equal(isCachedPath(path), false, path);
  }
});

test('canUseCache takes a signed-out visitor asking for HTML', () => {
  assert.equal(canUseCache(get('/')), true);
  assert.equal(canUseCache(get('/blog?page=2')), true);
  assert.equal(
    canUseCache(get('/docs', { cookie: 'theme=dark; bb_consent=v1.a0.m0' })),
    true
  );
});

test('canUseCache never takes a showcase preview or search', () => {
  assert.equal(canUseCache(get('/showcases')), true);
  assert.equal(canUseCache(get('/showcases?tag=food')), true);
  assert.equal(canUseCache(get('/showcases?preview=1')), false);
  assert.equal(canUseCache(get('/showcases/story?preview=some-key')), false);
  assert.equal(canUseCache(get('/showcases/story?preview=')), false);
  assert.equal(canUseCache(get('/showcases?tag=food&q=cake')), false);
});

test('canUseCache leaves out signed-in visitors and everything else', () => {
  assert.equal(canUseCache(get('/', { cookie: 'bb-session-id=abc' })), false);
  assert.equal(
    canUseCache(get('/', { cookie: 'x=1; bb-session-id-dev=abc' })),
    false
  );
  assert.equal(canUseCache(get('/', { rsc: '1' })), false);
  assert.equal(canUseCache(get('/?_rsc=abc')), false);
  assert.equal(canUseCache(get('/', { 'next-router-prefetch': '1' })), false);
  assert.equal(canUseCache(get('/', { accept: 'text/markdown' })), false);
  assert.equal(canUseCache(get('/', { accept: '*/*' })), false);
  assert.equal(
    canUseCache(
      new Request('https://levuche.com/', {
        method: 'POST',
        headers: { accept: HTML },
      })
    ),
    false
  );
  assert.equal(canUseCache(get('/agents')), false);
});

test('cacheKey keeps the query and drops the fragment', () => {
  const key = cacheKey(get('/blog?page=2#top'));
  assert.equal(key.url, 'https://levuche.com/blog?page=2');
  assert.equal(key.method, 'GET');
});

test('cacheKey gives every ad and affiliate click the same copy', () => {
  for (const path of [
    '/?utm_source=ig&utm_medium=paid&utm_id=12&fbclid=IwAR0',
    '/?gclid=abc&gad_source=1&gbraid=x',
    '/?ref=MAYA',
    '/?UTM_Source=ig&ScCid=1',
    '/?ttclid=1&via=friend#pricing',
  ]) {
    assert.equal(cacheKey(get(path)).url, 'https://levuche.com/', path);
  }
  assert.equal(
    cacheKey(get('/blog?utm_source=x&page=2&fbclid=y')).url,
    'https://levuche.com/blog?page=2'
  );
});

test('cacheKey keeps what the server reads, in one order', () => {
  const one = cacheKey(get('/showcases?use=shop&tag=food'));
  const two = cacheKey(get('/showcases?tag=food&ref=MAYA&use=shop'));
  assert.equal(one.url, 'https://levuche.com/showcases?tag=food&use=shop');
  assert.equal(one.url, two.url);
  assert.notEqual(
    cacheKey(get('/blog?page=2')).url,
    cacheKey(get('/blog')).url
  );
});

test('renderToKeep asks for the page without the click ids', async () => {
  const asked: Request[] = [];
  const render = async (request: Request) => {
    asked.push(request);
    return new Response('page');
  };
  await renderToKeep(
    get('/blog?page=2&fbclid=secret', { cookie: 'theme=dark' }),
    render
  );
  assert.equal(asked.length, 1);
  assert.equal(asked[0].url, 'https://levuche.com/blog?page=2');
  assert.equal(asked[0].headers.get('accept'), HTML);
  assert.equal(asked[0].headers.get('cookie'), 'theme=dark');

  // Nothing to take off: the visitor's own request, untouched.
  const plain = get('/blog?page=2');
  await renderToKeep(plain, render);
  assert.equal(asked[1], plain);
});

test('renderToKeep lets a redirect keep the parameters', async () => {
  // As Next does for a trailing slash: the query goes along.
  const render = async (request: Request) => {
    const url = new URL(request.url);
    return new Response(null, {
      status: 308,
      headers: { location: `/blog${url.search}` },
    });
  };
  const response = await renderToKeep(get('/blog/?utm_source=ig'), render);
  assert.equal(response.status, 308);
  assert.equal(response.headers.get('location'), '/blog?utm_source=ig');
});

test('isWholePage refuses a page drawn without its content', () => {
  assert.equal(isWholePage('<main><p>Terms</p></main>'), true);
  assert.equal(
    isWholePage(`<main><span hidden="" ${NOT_KEPT}=""></span></main>`),
    false
  );
});

test('a legal page is never served more than an hour old', () => {
  const now = 1_000_000_000;
  assert.equal(staleSeconds('/terms'), LEGAL_STALE_SECONDS);
  assert.equal(staleSeconds('/pricing'), STALE_SECONDS);
  const old = now - (LEGAL_STALE_SECONDS + 1) * 1000;
  assert.equal(freshness(old, now, staleSeconds('/terms')), 'expired');
  assert.equal(freshness(old, now, staleSeconds('/pricing')), 'stale');
});

test('cacheKey keeps each deploy apart', () => {
  const one = cacheKey(get('/pricing?x=1'), 'v-one');
  const two = cacheKey(get('/pricing?x=1'), 'v-two');
  assert.equal(one.url, 'https://levuche.com/pricing?x=1&__deploy=v-one');
  assert.notEqual(one.url, two.url);
});

test('a page with prices has a copy for each currency', () => {
  const key = (path: string, currency?: string) =>
    cacheKey(get(path, currency ? { [CURRENCY_HEADER]: currency } : {})).url;
  assert.equal(
    key('/pricing', 'inr'),
    'https://levuche.com/pricing?__currency=inr'
  );
  assert.equal(key('/', 'inr'), 'https://levuche.com/?__currency=inr');
  // Dollars keep the plain address, and a page with no price has one copy.
  assert.equal(key('/pricing', 'usd'), 'https://levuche.com/pricing');
  assert.equal(key('/blog', 'inr'), 'https://levuche.com/blog');
  // A link can't fill, or read, another currency's copy.
  assert.equal(key('/pricing?__currency=inr'), 'https://levuche.com/pricing');
  assert.equal(
    key('/pricing?__currency=gbp&__deploy=x', 'inr'),
    'https://levuche.com/pricing?__currency=inr'
  );
});

test('isStorable keeps only whole HTML pages that set no cookie', () => {
  const html = { 'content-type': 'text/html; charset=utf-8' };
  assert.equal(isStorable(new Response('x', { headers: html })), true);
  assert.equal(
    isStorable(new Response('x', { status: 404, headers: html })),
    false
  );
  assert.equal(
    isStorable(
      new Response('x', { headers: { ...html, 'set-cookie': 'a=1' } })
    ),
    false
  );
  assert.equal(
    isStorable(
      new Response('x', { headers: { 'content-type': 'text/x-component' } })
    ),
    false
  );
});

test('freshness: fresh, then stale, then expired, then gone', () => {
  const now = 1_000_000_000;
  assert.equal(freshness(now, now), 'fresh');
  assert.equal(freshness(now - FRESH_SECONDS * 1000, now), 'fresh');
  assert.equal(freshness(now - (FRESH_SECONDS + 1) * 1000, now), 'stale');
  assert.equal(freshness(now - STALE_SECONDS * 1000, now), 'stale');
  assert.equal(freshness(now - (STALE_SECONDS + 1) * 1000, now), 'expired');
  assert.equal(freshness(now - KEEP_SECONDS * 1000, now), 'expired');
  assert.equal(freshness(now - (KEEP_SECONDS + 1) * 1000, now), 'gone');
  assert.equal(freshness(Number.NaN, now), 'gone');
  assert.equal(freshness(now + 5000, now), 'gone');
});

test('isFailure is a server error, not a missing page', () => {
  assert.equal(isFailure(new Response('x', { status: 500 })), true);
  assert.equal(isFailure(new Response('x', { status: 503 })), true);
  assert.equal(isFailure(new Response('x', { status: 404 })), false);
  assert.equal(isFailure(new Response('x', { status: 200 })), false);
});

test('a copy of a copy counts its age from the render', () => {
  const aged = (age?: string) =>
    renderedAt(new Response('x', { headers: age ? { age } : {} }), 100_000);
  assert.equal(aged(), 100_000);
  assert.equal(aged('60'), 40_000);
  assert.equal(aged('0'), 100_000);
  assert.equal(aged('soon'), 100_000);
  assert.equal(aged('-5'), 100_000);
  const copy = toStored(new Response('x', { headers: { age: '60' } }), 1);
  assert.equal(copy.headers.get('age'), null);
});

test('the copy gives the visitor the page headers back', async () => {
  const page = new Response('<p>hi</p>', {
    headers: {
      'content-type': 'text/html',
      'cache-control': 'private, no-cache, no-store',
      vary: 'RSC, Accept',
      'content-security-policy': "default-src 'self'",
    },
  });
  const stored = toStored(page, 42);
  assert.equal(
    stored.headers.get('cache-control'),
    `public, max-age=${KEEP_SECONDS}`
  );
  assert.equal(stored.headers.get('vary'), null);
  assert.equal(stored.headers.get('x-page-cache-stored-at'), '42');

  const served = fromStored(stored, 'HIT', 90_042);
  assert.equal(
    served.headers.get('cache-control'),
    'private, no-cache, no-store'
  );
  assert.equal(served.headers.get('vary'), 'RSC, Accept');
  assert.equal(
    served.headers.get('content-security-policy'),
    "default-src 'self'"
  );
  assert.equal(served.headers.get('x-page-cache'), 'HIT');
  assert.equal(served.headers.get('age'), '90');
  assert.equal(served.headers.get('x-page-cache-stored-at'), null);
  assert.equal(await served.text(), '<p>hi</p>');
});
