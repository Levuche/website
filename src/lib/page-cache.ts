/**
 * The edge copy of the pages that render per request (home, pricing, blog,
 * docs, the legal pages, showcases, affiliates, /get-found, the free tools
 * and the agent tools):
 * worker.ts keeps the HTML a signed-out visitor gets in
 * Cloudflare's cache in each data centre, so the next visitor there skips
 * the render and the Buildbase reads behind it. near/worker.ts keeps a second
 * copy near each visitor by the same rules, and asks worker.ts when it has
 * none. Pure rules only, so they can be tested without a Worker;
 * serve-page.ts puts them to work.
 *
 * - Fresh for 5 minutes: served from the copy.
 * - Then, up to a day old: the copy is served and a new one rendered in the
 *   background (stale while revalidate), so content edits and price changes
 *   show from the visit after the next one. A day, not an hour: ad visitors
 *   come a few an hour, so an hour-long window left most of them waiting
 *   about 1.5 s for a full render (17 Dec 2026). A legal page's copy is
 *   served this way for an hour only, so replaced terms don't linger.
 * - Older than a day: rendered again before answering.
 * - If that render fails (an error page or a thrown error, such as Buildbase
 *   being down), a copy up to a week old is served instead of the error.
 *
 * A copy says how old it is in `Age`, so the near one counts its age from
 * the render too, and the limits above hold for the two together.
 *
 * Each copy belongs to one deploy: its key carries the Worker's version id,
 * so a new deploy never serves a copy whose script and style files the
 * deploy removed (that showed visitors an unstyled "Something went wrong"
 * page after the 17 Dec 2026 release).
 *
 * A visitor with a session cookie always gets the page rendered for them,
 * since the header shows signed-in places for them. So do Markdown asks,
 * Next's own navigation requests, search pages, a showcase preview and
 * anything but GET.
 *
 * An ad or affiliate link adds its own marks to the address (utm_source,
 * fbclid, ref), new for each click. The server never reads them, so they
 * are left out of the key and out of the page that is kept: every click
 * shares one copy. The visitor's address keeps them, and the page's script
 * reads them there.
 *
 * A page with Levuche's prices shows them in the visitor's currency, so it
 * has a copy for each one (currency.ts says which pages, and puts the
 * currency on the request before it gets here).
 */
import {
  CURRENCY_HEADER,
  DEFAULT_CURRENCY,
  isToolsPage,
  showsPrices,
} from './currency.ts';
import { legalPages } from './legal.ts';

/** Served from the copy without a new render. */
export const FRESH_SECONDS = 5 * 60;
/** Served from the copy while a new one renders. */
export const STALE_SECONDS = 24 * 60 * 60;
/**
 * The same for a legal page: an hour, so a visitor never reads terms that
 * were replaced longer ago than that.
 */
export const LEGAL_STALE_SECONDS = 60 * 60;
/** Kept this long, to stand in for a page whose render fails. */
export const KEEP_SECONDS = 7 * 24 * 60 * 60;

/** Headers on the stored copy that carry what the edge cache needs. */
export const STORED_AT = 'x-page-cache-stored-at';
const ORIGINAL_CACHE_CONTROL = 'x-page-cache-cache-control';
const ORIGINAL_VARY = 'x-page-cache-vary';

/**
 * What `X-Page-Cache` reports, for measuring. With `NEAR-`, the copy near the
 * visitor answered (near/worker.ts); without it, the site's own (worker.ts).
 */
export type PageCacheState =
  | 'HIT'
  | 'STALE'
  | 'MISS'
  | 'BYPASS'
  | 'FALLBACK'
  | 'NEAR-HIT'
  | 'NEAR-STALE'
  | 'NEAR-FALLBACK';

const LEGAL_PATHS = new Set(legalPages.map((page) => `/${page.slug}`));

/** Single pages that are the same for every signed-out visitor. */
const CACHED_PAGES = new Set([
  '/',
  '/pricing',
  '/get-found',
  '/affiliates',
  '/agents/tools',
  '/showcases',
  ...LEGAL_PATHS,
]);

/**
 * Home, pricing, the legal pages and the others above, each showcase and
 * showcase category, and
 * the blog and docs pages, but not their search.
 */
export function isCachedPath(pathname: string): boolean {
  if (CACHED_PAGES.has(pathname) || isToolsPage(pathname)) return true;
  if (/^\/showcases\/(?:category\/)?[^/.]+$/.test(pathname)) return true;
  const section = /^\/(blog|docs)(\/.*)?$/.exec(pathname);
  if (!section) return false;
  const rest = section[2] ?? '';
  if (rest === '/search' || rest.startsWith('/search/')) return false;
  // Markdown twins (/docs/x.md) and the RSS feed aren't HTML pages.
  return !/\.[a-z0-9]+$/i.test(rest);
}

/** The session cookie's name starts with this, in every environment. */
const SESSION_COOKIE = /(?:^|;\s*)bb-session-id[^=]*=/;

/**
 * Asked for with one of these, a page isn't kept: Next's client navigations
 * and prefetches (the RSC payload), a showcase preview, which shows drafts,
 * and a search in the showcases, different for each one.
 */
const NEVER_KEPT_PARAMS = ['_rsc', 'preview', 'q'];

/** Whether this request may be answered from, or fill, the edge copy. */
export function canUseCache(request: Request): boolean {
  if (request.method !== 'GET') return false;
  const url = new URL(request.url);
  if (!isCachedPath(url.pathname)) return false;
  if (NEVER_KEPT_PARAMS.some((name) => url.searchParams.has(name))) {
    return false;
  }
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

/**
 * What ads, newsletters and affiliate links add to an address, in lower
 * case, besides every `utm_*`. Read only by the page's script (the
 * Buildbase SDK's tags, src/lib/referral.ts), never by the server: a name
 * the server starts to read must come off this list.
 */
const TRACKING_PARAMS = new Set([
  // Google and Google Analytics
  'gclid',
  'gclsrc',
  'gbraid',
  'wbraid',
  'dclid',
  'gad_source',
  'gad_campaignid',
  'srsltid',
  '_gl',
  // Meta
  'fbclid',
  'igsh',
  'igshid',
  // Microsoft, TikTok, X, LinkedIn, Reddit, Pinterest, Snapchat, Yandex
  'msclkid',
  'ttclid',
  'twclid',
  'li_fat_id',
  'rdt_cid',
  'epik',
  'sccid',
  'yclid',
  // Mailchimp
  'mc_cid',
  'mc_eid',
  // Affiliate and referral links
  'ref',
  'via',
]);

function isTrackingParam(name: string): boolean {
  const lower = name.toLowerCase();
  return lower.startsWith('utm_') || TRACKING_PARAMS.has(lower);
}

/** The address without what an ad or affiliate link added to it. */
function withoutTracking(address: string): URL {
  const url = new URL(address);
  const names = [...url.searchParams.keys()].filter(isTrackingParam);
  for (const name of names) url.searchParams.delete(name);
  return url;
}

/**
 * Renders the page to keep, asked for without the tracking parameters: Next
 * writes the address it was asked for into the page, and one visitor's click
 * id has no place in a copy others get. A redirect is asked for again as the
 * visitor sent it, so it leads where it did, parameters included.
 */
export async function renderToKeep(
  request: Request,
  render: (request: Request) => Promise<Response>
): Promise<Response> {
  const url = withoutTracking(request.url);
  if (url.href === new URL(request.url).href) return render(request);
  const response = await render(new Request(url.toString(), request));
  if (response.status < 300 || response.status >= 400) return response;
  await response.body?.cancel();
  return render(request);
}

/** Added to the key's address to keep each deploy's copies apart. */
export const DEPLOY_PARAM = '__deploy';
/** The same for each currency but dollars, on a page with prices. */
export const CURRENCY_PARAM = '__currency';

/**
 * The key for the copy: the address without its fragment and tracking
 * parameters, the rest in one order, as a GET, with the deploy's version id
 * when there is one and the currency its prices are in. Neither is ever taken
 * from the address, so no link can fill another visitor's copy.
 */
export function cacheKey(request: Request, version?: string): Request {
  const url = withoutTracking(request.url);
  url.hash = '';
  url.searchParams.delete(CURRENCY_PARAM);
  url.searchParams.delete(DEPLOY_PARAM);
  url.searchParams.sort();
  const currency = request.headers.get(CURRENCY_HEADER);
  if (currency && currency !== DEFAULT_CURRENCY && showsPrices(url.pathname))
    url.searchParams.set(CURRENCY_PARAM, currency);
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

/**
 * In a page that answered without its main content, such as a legal page
 * while Buildbase is down (src/components/not-kept.tsx draws it).
 */
export const NOT_KEPT = 'data-not-kept';

/** Whether this HTML may be kept: false for a page missing its content. */
export function isWholePage(html: string): boolean {
  return !html.includes(NOT_KEPT);
}

/** How long this page's copy may be served while a new one renders. */
export function staleSeconds(pathname: string): number {
  return LEGAL_PATHS.has(pathname) ? LEGAL_STALE_SECONDS : STALE_SECONDS;
}

/** How old the copy is, against the limits. */
export function freshness(
  storedAt: number,
  now: number,
  stale = STALE_SECONDS
): 'fresh' | 'stale' | 'expired' | 'gone' {
  const age = (now - storedAt) / 1000;
  if (!Number.isFinite(age) || age < 0) return 'gone';
  if (age <= FRESH_SECONDS) return 'fresh';
  if (age <= stale) return 'stale';
  // Rendered again before answering, but kept in case that render fails.
  if (age <= KEEP_SECONDS) return 'expired';
  return 'gone';
}

/** A render that failed, so a kept copy should answer instead. */
export function isFailure(response: Response): boolean {
  return response.status >= 500;
}

/**
 * When the page was rendered: now, or as long ago as its `Age` says when it
 * comes from a kept copy.
 */
export function renderedAt(response: Response, now: number): number {
  const age = Number(response.headers.get('age') ?? 0);
  return Number.isFinite(age) && age > 0 ? now - age * 1000 : now;
}

/**
 * The copy to put in the cache: kept for a week, with the page's own
 * Cache-Control and Vary set aside so the visitor gets them back.
 */
export function toStored(response: Response, at: number): Response {
  const headers = new Headers(response.headers);
  const cacheControl = headers.get('cache-control');
  const vary = headers.get('vary');
  if (cacheControl) headers.set(ORIGINAL_CACHE_CONTROL, cacheControl);
  if (vary) headers.set(ORIGINAL_VARY, vary);
  headers.delete('vary');
  headers.delete('age');
  headers.set('cache-control', `public, max-age=${KEEP_SECONDS}`);
  headers.set(STORED_AT, String(at));
  return new Response(response.body, { status: 200, headers });
}

/**
 * The copy as the visitor gets it, with the page's own headers back and its
 * age in seconds.
 */
export function fromStored(
  stored: Response,
  state: PageCacheState,
  now: number
): Response {
  const headers = new Headers(stored.headers);
  const cacheControl = headers.get(ORIGINAL_CACHE_CONTROL);
  const vary = headers.get(ORIGINAL_VARY);
  if (cacheControl) headers.set('cache-control', cacheControl);
  else headers.delete('cache-control');
  if (vary) headers.set('vary', vary);
  for (const name of [ORIGINAL_CACHE_CONTROL, ORIGINAL_VARY, STORED_AT]) {
    headers.delete(name);
  }
  const age = Math.floor((now - Number(stored.headers.get(STORED_AT))) / 1000);
  headers.set('age', String(Math.max(0, age) || 0));
  headers.set('x-page-cache', state);
  return new Response(stored.body, { status: stored.status, headers });
}

/** A response with `X-Page-Cache` set, for one that didn't use the copy. */
export function withState(response: Response, state: PageCacheState): Response {
  const marked = new Response(response.body, response);
  marked.headers.set('x-page-cache', state);
  return marked;
}
