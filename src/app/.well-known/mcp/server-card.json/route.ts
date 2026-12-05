import { mcpServerCard } from '@/lib/agent-discovery';
import { appUrl, siteUrl } from '@/lib/site';

/** Built once at build time: it only changes with a release. */
export const dynamic = 'force-static';

/**
 * /.well-known/mcp/server-card.json (SEP-1649): a copy of the app's MCP
 * server card, so agents and checkers find it on levuche.com too
 * (src/lib/agent-discovery.ts).
 */
export function GET() {
  return Response.json(mcpServerCard({ siteUrl, appUrl }));
}
