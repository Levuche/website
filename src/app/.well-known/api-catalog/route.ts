import { API_CATALOG_CONTENT_TYPE } from '@buildbase/sdk';
import { apiCatalog } from '@/lib/agent-discovery';
import { appUrl, siteUrl } from '@/lib/site';

/** Built once at build time: it only changes with a release. */
export const dynamic = 'force-static';

/**
 * /.well-known/api-catalog (RFC 9727): the app's MCP server, Levuche's one
 * API for agents, with its server card, sign-in metadata and guides
 * (src/lib/agent-discovery.ts).
 */
export function GET() {
  return new Response(
    JSON.stringify(apiCatalog({ siteUrl, appUrl }), null, 2),
    { headers: { 'Content-Type': API_CATALOG_CONTENT_TYPE } }
  );
}
