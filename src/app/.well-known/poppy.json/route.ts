import { personalAgentManifest } from '@/lib/agent-discovery';
import { buildbase } from '@/lib/buildbase-config';
import { siteUrl } from '@/lib/site';

/** Built once at build time: it only changes with a release. */
export const dynamic = 'force-static';

/**
 * /.well-known/poppy.json (Personal Agent Protocol): who runs this site,
 * and that a personal agent may browse it (src/lib/agent-discovery.ts).
 */
export function GET() {
  return Response.json(personalAgentManifest({ siteUrl, signIn: buildbase }));
}
