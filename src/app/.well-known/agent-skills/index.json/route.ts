import { agentSkillsIndex } from '@/lib/agent-discovery';
import { appUrl, siteUrl } from '@/lib/site';

/** Built once at build time: it only changes with a release. */
export const dynamic = 'force-static';

/**
 * /.well-known/agent-skills/index.json (Agent Skills Discovery RFC v0.2.0):
 * the site's one skill, connecting an agent to Levuche
 * (src/lib/agent-discovery.ts).
 */
export async function GET() {
  return Response.json(await agentSkillsIndex({ siteUrl, appUrl }));
}
