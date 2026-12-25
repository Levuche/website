/**
 * Answers a page from its kept copy, or asks for it and keeps one. Both
 * Workers use it, with the rules in page-cache.ts: the site's own
 * (worker.ts), which renders the page, and the one near each visitor
 * (near/worker.ts), which asks the site's. Everything it touches is handed
 * in, so it can be tested without a Worker.
 */
import {
  cacheKey,
  freshness,
  fromStored,
  isFailure,
  isStorable,
  isWholePage,
  type PageCacheState,
  renderedAt,
  renderToKeep,
  staleSeconds,
  STORED_AT,
  toStored,
  withState,
} from './page-cache.ts';

export type Context = { waitUntil(promise: Promise<unknown>): void };

export type PageSource = {
  /** Where the copies are kept: `caches.default` in a Worker. */
  cache: Pick<Cache, 'match' | 'put'>;
  /** This deploy's version id, so each deploy keeps its own copies. */
  version?: string;
  /** Asks for the page when no copy will do. */
  ask: (request: Request) => Promise<Response>;
  /** What `X-Page-Cache` says for each answer given here. */
  states: Record<'fresh' | 'stale' | 'fallback', PageCacheState>;
  /** The same for a page that was asked for; unset, it stays as it came. */
  asked?: PageCacheState;
  ctx: Context;
  now?: () => number;
};

/** Cloudflare's cache in this data centre (`caches.default`). */
export function edgeCache(): Cache {
  return (caches as unknown as { default: Cache }).default;
}

/**
 * This deploy's version id (wrangler.jsonc "version_metadata"), so a copy
 * kept by an earlier deploy, whose script files are gone, is never served.
 */
export function deployVersion(env: unknown): string | undefined {
  const meta = (env as { CF_VERSION_METADATA?: { id?: string } } | undefined)
    ?.CF_VERSION_METADATA;
  return meta?.id || undefined;
}

/** Puts a copy of the page in the cache, unless its content is missing. */
async function keep(request: Request, response: Response, from: PageSource) {
  const at = renderedAt(response, (from.now ?? Date.now)());
  const copy = response.clone();
  if (!isWholePage(await response.text())) {
    await copy.body?.cancel();
    return;
  }
  await from.cache.put(cacheKey(request, from.version), toStored(copy, at));
}

/** Asks for a new copy in the background, for the next visitor. */
async function refresh(request: Request, from: PageSource) {
  const response = await renderToKeep(request, from.ask);
  if (!isStorable(response)) {
    await response.body?.cancel();
    return;
  }
  await keep(request, response, from);
}

/** The answer to a request that `canUseCache` allows. */
export async function servePage(
  request: Request,
  from: PageSource
): Promise<Response> {
  const now = (from.now ?? Date.now)();
  const found = await from.cache
    .match(cacheKey(request, from.version))
    .catch(() => undefined);
  const age = found
    ? freshness(
        Number(found.headers.get(STORED_AT)),
        now,
        staleSeconds(new URL(request.url).pathname)
      )
    : 'gone';
  const stored = age === 'gone' ? undefined : found;
  if (stored && age === 'fresh') {
    return fromStored(stored, from.states.fresh, now);
  }
  if (stored && age === 'stale') {
    // Answer now from the copy, and get a new one for the next visitor.
    from.ctx.waitUntil(refresh(request.clone(), from).catch(() => undefined));
    return fromStored(stored, from.states.stale, now);
  }
  // A failure answers with the kept copy, if there is one, rather than an
  // error page.
  let response: Response;
  try {
    response = await renderToKeep(request, from.ask);
  } catch (error) {
    if (stored) return fromStored(stored, from.states.fallback, now);
    throw error;
  }
  if (stored && isFailure(response)) {
    await response.body?.cancel();
    return fromStored(stored, from.states.fallback, now);
  }
  if (isStorable(response)) {
    from.ctx.waitUntil(
      keep(request, response.clone(), from).catch(() => undefined)
    );
  }
  return from.asked ? withState(response, from.asked) : response;
}
