// The Worker's entry (wrangler.jsonc "main"): OpenNext's Worker, with an
// edge copy in front of the pages that render per request (home, pricing,
// blog, docs, legal pages and a few more). The rules are in
// src/lib/page-cache.ts; docs/DEPLOY.md says how to measure it. Plain http is
// sent to https first (src/lib/https-redirect.ts), and a page address typed
// with capitals to the lower-case one (src/lib/lowercase-redirect.ts).
import { httpsRedirect } from './src/lib/https-redirect.ts';
import { lowercaseRedirect } from './src/lib/lowercase-redirect.ts';
import {
  cacheKey,
  canUseCache,
  freshness,
  fromStored,
  isCachedPath,
  isFailure,
  isStorable,
  isWholePage,
  renderToKeep,
  staleSeconds,
  STORED_AT,
  toStored,
  withState,
} from './src/lib/page-cache.ts';
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore `opennextjs-cloudflare build` writes this file.
import { default as openNext } from './.open-next/worker.js';

type Context = { waitUntil(promise: Promise<unknown>): void };
type Handler = {
  fetch(request: Request, env: unknown, ctx: Context): Promise<Response>;
};

const handler = openNext as Handler;

/** Cloudflare's cache in this data centre (`caches.default`). */
function edgeCache(): Cache {
  return (caches as unknown as { default: Cache }).default;
}

/**
 * This deploy's version id (wrangler.jsonc "version_metadata"), so a copy
 * kept by an earlier deploy, whose script files are gone, is never served.
 */
function deployVersion(env: unknown): string | undefined {
  const meta = (env as { CF_VERSION_METADATA?: { id?: string } } | undefined)
    ?.CF_VERSION_METADATA;
  return meta?.id || undefined;
}

/** Puts a copy of the page in the cache, unless its content is missing. */
async function keep(request: Request, response: Response, env: unknown) {
  const copy = response.clone();
  if (!isWholePage(await response.text())) {
    await copy.body?.cancel();
    return;
  }
  await edgeCache().put(
    cacheKey(request, deployVersion(env)),
    toStored(copy, Date.now())
  );
}

/** Keeps a copy of the page when it's one that may be kept. */
function store(
  request: Request,
  response: Response,
  env: unknown,
  ctx: Context
): Response {
  if (!isStorable(response)) return response;
  ctx.waitUntil(keep(request, response.clone(), env).catch(() => undefined));
  return response;
}

/** The page rendered so that it can be kept (renderToKeep). */
function render(request: Request, env: unknown, ctx: Context) {
  return renderToKeep(request, (asked) => handler.fetch(asked, env, ctx));
}

/** Renders a new copy in the background, for the next visitor. */
async function refresh(request: Request, env: unknown, ctx: Context) {
  const response = await render(request, env, ctx);
  if (!isStorable(response)) {
    await response.body?.cancel();
    return;
  }
  await keep(request, response, env);
}

export default {
  async fetch(request: Request, env: unknown, ctx: Context) {
    const toHttps = httpsRedirect(request);
    if (toHttps) return toHttps;
    const toLower = lowercaseRedirect(request);
    if (toLower) return toLower;
    if (!canUseCache(request)) {
      const response = await handler.fetch(request, env, ctx);
      // Marked on the cached pages only, so other routes pass untouched.
      return isCachedPath(new URL(request.url).pathname)
        ? withState(response, 'BYPASS')
        : response;
    }
    const cache = edgeCache();
    const found = await cache
      .match(cacheKey(request, deployVersion(env)))
      .catch(() => undefined);
    const age = found
      ? freshness(
          Number(found.headers.get(STORED_AT)),
          Date.now(),
          staleSeconds(new URL(request.url).pathname)
        )
      : 'gone';
    const stored = age === 'gone' ? undefined : found;
    if (stored && age === 'fresh') return fromStored(stored, 'HIT');
    if (stored && age === 'stale') {
      // Answer now from the copy, and render a new one for the next visitor.
      ctx.waitUntil(refresh(request.clone(), env, ctx).catch(() => undefined));
      return fromStored(stored, 'STALE');
    }
    // A failed render answers with the kept copy, if there is one, rather
    // than an error page.
    let response: Response;
    try {
      response = await render(request, env, ctx);
    } catch (error) {
      if (stored) return fromStored(stored, 'FALLBACK');
      throw error;
    }
    if (stored && isFailure(response)) {
      await response.body?.cancel();
      return fromStored(stored, 'FALLBACK');
    }
    return withState(store(request, response, env, ctx), 'MISS');
  },
};
