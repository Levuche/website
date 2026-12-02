import { galleryCatalog } from '@/lib/gallery-ai';

/** Built once at build time: the catalog only changes with a release. */
export const dynamic = 'force-static';

/**
 * /components.json: every section a Levuche page can hold, for AI agents
 * and developers (galleryCatalog in src/lib/gallery-ai.ts).
 */
export function GET() {
  return Response.json(galleryCatalog(), {
    headers: { 'Access-Control-Allow-Origin': '*' },
  });
}
