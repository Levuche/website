import { authMd } from '@/lib/agent-discovery';
import { buildbase } from '@/lib/buildbase-config';
import { appUrl, siteUrl } from '@/lib/site';

/** Built once at build time: it only changes with a release. */
export const dynamic = 'force-static';

/**
 * /auth.md: how an AI agent signs in to the app's MCP server, and what a
 * guest needs first (src/lib/agent-discovery.ts).
 */
export function GET() {
  return new Response(authMd({ siteUrl, appUrl, signIn: buildbase }), {
    headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
  });
}
