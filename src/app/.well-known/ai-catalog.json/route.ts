import { AI_CATALOG_CONTENT_TYPE, aiCatalog } from '@/lib/agent-discovery';
import { ASK_EXAMPLES } from '@/lib/agents-guide';
import { appUrl, siteUrl } from '@/lib/site';

/** Built once at build time: it only changes with a release. */
export const dynamic = 'force-static';

/**
 * /.well-known/ai-catalog.json: the app's MCP server as an AI Catalog
 * entry, with what a creator might ask it (src/lib/agent-discovery.ts).
 */
export function GET() {
  return new Response(
    JSON.stringify(
      aiCatalog({ siteUrl, appUrl, queries: ASK_EXAMPLES }),
      null,
      2
    ),
    { headers: { 'Content-Type': AI_CATALOG_CONTENT_TYPE } }
  );
}
