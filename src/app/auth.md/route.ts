import { authMd, signInMetadata } from '@/lib/agent-discovery';
import { buildbase } from '@/lib/buildbase-config';
import { appUrl, siteUrl } from '@/lib/site';

/** Made for each request: how an agent registers is read from Buildbase. */
export const dynamic = 'force-dynamic';

/**
 * /auth.md: how an AI agent signs in to the app's MCP server, and what a
 * guest needs first (src/lib/agent-discovery.ts).
 */
export async function GET() {
  const metadata = await signInMetadata(buildbase);
  return new Response(
    authMd({ siteUrl, appUrl, signIn: buildbase, metadata }),
    {
      headers: {
        'Content-Type': 'text/markdown; charset=utf-8',
        // Without Buildbase's answer the file is thinner: don't keep that one.
        'Cache-Control': metadata ? 'public, max-age=600' : 'no-store',
      },
    }
  );
}
