import { dollarWords } from '@/lib/billing';
import { getContentTree, type ContentTree } from '@/lib/content';
import { examplesLlms } from '@/lib/examples/catalog';
import { llmsTxt } from '@/lib/gallery-ai';
import { entryListLlms } from '@/lib/llms-content';
import { absoluteUrl } from '@/lib/site';
import { toolsLlms } from '@/lib/tools/seo';

// Lists the published posts and docs in Buildbase, so it is built per request
// like the sitemap (the SDK client caches the reads, and the content webhook
// clears that cache).
export const dynamic = 'force-dynamic';

const EMPTY: ContentTree = { folders: [], entries: [], all: [] };

/**
 * /llms.txt: a short map of the site for AI agents (llmstxt.org): what
 * Levuche is, the guides, every section, the example pages, the free tools, then every
 * published blog post and help doc by folder. With no posts (or no
 * Buildbase) those two parts are left out and the rest still answers.
 */
export async function GET() {
  const [words, blog, docs] = await Promise.all([
    dollarWords(),
    getContentTree('blogs').catch(() => EMPTY),
    getContentTree('docs').catch(() => EMPTY),
  ]);
  const body = [
    llmsTxt(words),
    examplesLlms(),
    toolsLlms(),
    entryListLlms('Blog', blog, '/blog', absoluteUrl),
    entryListLlms('Help docs', docs, '/docs', absoluteUrl),
  ]
    .filter(Boolean)
    .join('\n');
  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=600',
    },
  });
}
