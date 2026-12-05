import { robotsText } from '@/lib/agent-discovery';
import { isIndexable, siteUrl } from '@/lib/site';

/** Built once at build time: it only changes with a release. */
export const dynamic = 'force-static';

/**
 * robots.txt: open on levuche.com, with Content Signals and the sitemap;
 * closed on the dev site and previews (src/lib/agent-discovery.ts). A
 * route rather than a metadata file, since those can't write Content
 * Signals.
 */
export function GET() {
  return new Response(robotsText({ siteUrl, indexable: isIndexable }), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
