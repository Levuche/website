// The Worker's entry (wrangler.jsonc "main"): OpenNext's Worker, with an
// edge copy in front of the pages that render per request (home, pricing,
// blog, docs, legal pages and a few more). The rules are in
// src/lib/page-cache.ts; docs/DEPLOY.md says how to measure it. Plain http is
// sent to https first (src/lib/https-redirect.ts), and a page address typed
// with capitals to the lower-case one (src/lib/lowercase-redirect.ts).
// Visitors reach it through a small Worker near them (near/worker.ts).
import { httpsRedirect } from './src/lib/https-redirect.ts';
import { lowercaseRedirect } from './src/lib/lowercase-redirect.ts';
import { canUseCache, isCachedPath, withState } from './src/lib/page-cache.ts';
import {
  type Context,
  deployVersion,
  edgeCache,
  servePage,
} from './src/lib/serve-page.ts';
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore `opennextjs-cloudflare build` writes this file.
import { default as openNext } from './.open-next/worker.js';

type Handler = {
  fetch(request: Request, env: unknown, ctx: Context): Promise<Response>;
};

const handler = openNext as Handler;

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
    return servePage(request, {
      cache: edgeCache(),
      version: deployVersion(env),
      ask: (asked) => handler.fetch(asked, env, ctx),
      states: { fresh: 'HIT', stale: 'STALE', fallback: 'FALLBACK' },
      asked: 'MISS',
      ctx,
    });
  },
};
