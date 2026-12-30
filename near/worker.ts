// The Worker in front of the site, in the data centre nearest each visitor
// (near/wrangler.jsonc; docs/DEPLOY.md, "Page cache"). The site's own Worker
// (../worker.ts) runs in one place, close to what it reads, and keeps a copy
// of each page there. This one keeps a second copy near the visitor and asks
// the site's Worker for everything else, so no page waits on a long trip
// twice, and none is rendered more often than before.
import { withCurrency } from '../src/lib/currency.ts';
import { httpsRedirect } from '../src/lib/https-redirect.ts';
import { lowercaseRedirect } from '../src/lib/lowercase-redirect.ts';
import { canUseCache } from '../src/lib/page-cache.ts';
import {
  type Context,
  deployVersion,
  edgeCache,
  servePage,
} from '../src/lib/serve-page.ts';

type Env = {
  SITE: { fetch(request: Request): Promise<Response> };
  /** Set on the test site alone: a cookie may stand in for the country. */
  TEST_COUNTRY?: string;
};

const near = {
  async fetch(request: Request, env: Env, ctx: Context) {
    const redirect = httpsRedirect(request) ?? lowercaseRedirect(request);
    if (redirect) return redirect;
    // Only here is it known where the visitor is.
    const visit = withCurrency(request, { test: Boolean(env.TEST_COUNTRY) });
    if (!canUseCache(visit)) return env.SITE.fetch(visit);
    return servePage(visit, {
      cache: edgeCache(),
      version: deployVersion(env),
      ask: (asked) => env.SITE.fetch(asked),
      states: {
        fresh: 'NEAR-HIT',
        stale: 'NEAR-STALE',
        fallback: 'NEAR-FALLBACK',
      },
      ctx,
    });
  },
};

export default near;
