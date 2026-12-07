// Cloudflare Workers build config (OpenNext), read by `npm run cf:build`,
// `cf:preview` and `cf:deploy`. Plain `next build` and `next dev` ignore it.
import { defineCloudflareConfig } from '@opennextjs/cloudflare';
import staticAssetsIncrementalCache from '@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache';

/*
 * Prerendered pages (the marketing pages, /components and its 34 section
 * pages, /agents, /ui) are served as built, from the Worker's static assets,
 * and answered before Next's server code loads (cache interception). Without
 * this OpenNext's default cache keeps nothing, so every request re-rendered
 * the page: a burst of section pages in e2e ran the preview Worker out of
 * its limits, and it answered every route with Cloudflare error 1102 (503).
 * The site never revalidates a page, so a read-only cache is all it needs;
 * the dynamic pages (home, blog, docs, pricing) still render per request,
 * and worker.ts keeps an edge copy of them for signed-out visitors
 * (src/lib/page-cache.ts).
 */
export default defineCloudflareConfig({
  incrementalCache: staticAssetsIncrementalCache,
  enableCacheInterception: true,
});
