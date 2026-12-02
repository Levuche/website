import { examplesCatalog } from '@/lib/examples/catalog';

/** Built once at build time: the examples only change with a release. */
export const dynamic = 'force-static';

/**
 * /examples.json: every example page with its design and sections, for AI
 * agents and developers (examplesCatalog in src/lib/examples/catalog.ts).
 */
export function GET() {
  return Response.json(examplesCatalog(), {
    headers: { 'Access-Control-Allow-Origin': '*' },
  });
}
