/**
 * The edge copy of the pages that render per request (home, pricing, blog
 * and docs): worker.ts keeps the HTML a signed-out visitor gets in
 * Cloudflare's cache in each data centre, so the next visitor there skips
 * the render and the Buildbase reads behind it. Pure rules only, so they can
 * be tested without a Worker.
 *
 * - Fresh for 5 minutes: served from the copy.
 * - Then, up to a day old: the copy is served and a new one rendered in the
 *   background (stale while revalidate), so content edits and price changes
 *   show from the visit after the next one. A day, not an hour: ad visitors
 *   come a few an hour, so an hour-long window left most of them waiting
 *   about 1.5 s for a full render (17 Dec 2026).
 * - Older than a day: rendered again before answering.
 * - If that render fails (an error page or a thrown error, such as Buildbase
 *   being down), a copy up to a week old is served instead of the error.
 *
 * Each copy belongs to one deploy: its key carries the Worker's version id,
 * so a new deploy never serves a copy whose script and style files the
 * deploy removed (that showed visitors an unstyled "Something went wrong"
 * page after the 17 Dec 2026 release).
 *
 * A visitor with a session cookie always gets the page rendered for them,
 * since the header shows signed-in places for them. So do Markdown asks,
 * Next's own navigation requests, search pages and anything but GET.
 */

/** Served from the copy without a new render. */
export const FRESH_SECONDS = 5 * 60;
/** Served from the copy while a new one renders. */
export const STALE_SECONDS = 24 * 60 * 60;
/** Kept this long, to stand in for a page whose render fails. */
export const KEEP_SECONDS = 7 * 24 * 60 * 60;

/** Headers on the stored copy that carry what the edge cache needs. */
export const STORED_AT = 'x-page-cache-stored-at';
const ORIGINAL_CACHE_CONTROL = 'x-page-cache-cache-control';
const ORIGINAL_VARY = 'x-page-cache-vary';

/** What worker.ts reports in `X-Page-Cache`, for measuring. */
export type PageCacheState = 'HIT' | 'STALE' | 'MISS' | 'BYPASS' | 'FALLBACK';

/** Home, pricing, and the blog and docs pages, but not their search. */
export function isCachedPath(pathname: string): boolean {
  if (pathname === '/' || pathname === '/pricing') return true;
  const section = /^\/(blog|docs)(\/.*)?$/.exec(pathname);
  if (!section) return false;
  const rest = section[2] ?? '';
  if (rest === '/search' || rest.startsWith('/search/')) return false;
  // Markdown twins (/docs/x.md) and the RSS feed aren't HTML pages.
  return !/\.[a-z0-9]+$/i.test(rest);
}

/** The session cookie's name starts with this, in every environment. */
const SESSION_COOKIE = /(?:^|;\s*)bb-session-id[^=]*=/;

/** Whether this request may be answered from, or fill, the edge copy. */
export function canUseCache(request: Request): boolean {
  if (request.method !== 'GET') return false;
  const url = new URL(request.url);
  if (!isCachedPath(url.pathname)) return false;
  // Next's client navigations and prefetches ask for the RSC payload.
  if (url.searchParams.has('_rsc')) return false;
  const headers = request.headers;
  if (headers.has('rsc') || headers.has('next-router-state-tree')) {
    return false;
  }
  if (headers.has('next-router-prefetch') || headers.has('next-action')) {
    return false;
  }
  if (SESSION_COOKIE.test(headers.get('cookie') ?? '')) return false;
  const accept = headers.get('accept') ?? '';
  return accept.includes('text/html') && !/text\/(?:x-)?markdown/.test(accept);
}

/** Added to the key's address to keep each deploy's copies apart. */
export const DEPLOY_PARAM = '__deploy';

/**
 * The key for the copy: the address without its fragment, as a GET, with
 * the deploy's version id when there is one.
 */
export function cacheKey(request: Request, version?: string): Request {
  const url = new URL(request.url);
  url.hash = '';
  if (version) url.searchParams.set(DEPLOY_PARAM, version);
  return new Request(url.toString(), { method: 'GET' });
}

/** Only a whole HTML page that sets no cookie is kept. */
export function isStorable(response: Response): boolean {
  if (response.status !== 200) return false;
  if (response.headers.has('set-cookie')) return false;
  const type = response.headers.get('content-type') ?? '';
  return type.startsWith('text/html');
}

/** How old the copy is, against the two limits. */
export function freshness(
  storedAt: number,
  now: number
): 'fresh' | 'stale' | 'expired' | 'gone' {
  const age = (now - storedAt) / 1000;
  if (!Number.isFinite(age) || age < 0) return 'gone';
  if (age <= FRESH_SECONDS) return 'fresh';
  if (age <= STALE_SECONDS) return 'stale';
  // Rendered again before answering, but kept in case that render fails.
  if (age <= KEEP_SECONDS) return 'expired';
  return 'gone';
}

/** A render that failed, so a kept copy should answer instead. */
export function isFailure(response: Response): boolean {
  return response.status >= 500;
}

/**
 * The copy to put in the cache: kept for a week, with the page's own
 * Cache-Control and Vary set aside so the visitor gets them back.
 */
export function toStored(response: Response, now: number): Response {
  const headers = new Headers(response.headers);
  const cacheControl = headers.get('cache-control');
  const vary = headers.get('vary');
  if (cacheControl) headers.set(ORIGINAL_CACHE_CONTROL, cacheControl);
  if (vary) headers.set(ORIGINAL_VARY, vary);
  headers.delete('vary');
  headers.set('cache-control', `public, max-age=${KEEP_SECONDS}`);
  headers.set(STORED_AT, String(now));
  return new Response(response.body, { status: 200, headers });
}

/** The copy as the visitor gets it, with the page's own headers back. */
export function fromStored(stored: Response, state: PageCacheState): Response {
  const headers = new Headers(stored.headers);
  const cacheControl = headers.get(ORIGINAL_CACHE_CONTROL);
  const vary = headers.get(ORIGINAL_VARY);
  if (cacheControl) headers.set('cache-control', cacheControl);
  else headers.delete('cache-control');
  if (vary) headers.set('vary', vary);
  for (const name of [ORIGINAL_CACHE_CONTROL, ORIGINAL_VARY, STORED_AT]) {
    headers.delete(name);
  }
  headers.delete('age');
  headers.set('x-page-cache', state);
  return new Response(stored.body, { status: stored.status, headers });
}

/** A response with `X-Page-Cache` set, for one that didn't use the copy. */
export function withState(response: Response, state: PageCacheState): Response {
  const marked = new Response(response.body, response);
  marked.headers.set('x-page-cache', state);
  return marked;
}
