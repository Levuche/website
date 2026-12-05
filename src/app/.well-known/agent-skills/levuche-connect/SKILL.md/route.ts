import { agentSkillMd } from '@/lib/agent-discovery';
import { appUrl, siteUrl } from '@/lib/site';

/** Built once at build time: it only changes with a release. */
export const dynamic = 'force-static';

/**
 * The SKILL.md the Agent Skills index lists. Its digest in the index is
 * taken from the same text (src/lib/agent-discovery.ts).
 */
export function GET() {
  return new Response(agentSkillMd({ siteUrl, appUrl }), {
    headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
  });
}
