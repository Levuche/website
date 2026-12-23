// The Worker's entry (wrangler.jsonc "main"): OpenNext's Worker, with an
// edge copy in front of the pages that render per request (home, pricing,
// blog and docs). The rules are in src/lib/page-cache.ts; docs/DEPLOY.md
// says how to measure it. Plain http is sent to https first
// (src/lib/https-redirect.ts), and a page address typed with capitals to the
// lower-case one (src/lib/lowercase-redirect.ts).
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

/** Keeps a copy of the page when it's one that may be kept. */
function store(
  request: Request,
  response: Response,
  env: unknown,
  ctx: Context
): Response {
  if (!isStorable(response)) return response;
  const forCache = response.clone();
  ctx.waitUntil(
    edgeCache()
      .put(
        cacheKey(request, deployVersion(env)),
        toStored(forCache, Date.now())
      )
      .catch(() => undefined)
  );
  return response;
}

/** Renders a new copy in the background, for the next visitor. */
async function refresh(request: Request, env: unknown, ctx: Context) {
  const response = await handler.fetch(request, env, ctx);
  if (!isStorable(response)) {
    await response.body?.cancel();
    return;
  }
  await edgeCache().put(
    cacheKey(request, deployVersion(env)),
    toStored(response, Date.now())
  );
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
      ? freshness(Number(found.headers.get(STORED_AT)), Date.now())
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
      response = await handler.fetch(request, env, ctx);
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
