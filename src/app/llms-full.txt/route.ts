import {
  getContentTree,
  getEntry,
  getEntryBodies,
  type ContentKind,
  type ContentTree,
} from '@/lib/content';
import { withoutFrontMatter } from '@/lib/front-matter';
import { llmsIntro } from '@/lib/gallery-ai';
import { llmsFullTxt, type FullEntry } from '@/lib/llms-content';
import { absoluteUrl } from '@/lib/site';

// Reads the published posts and docs in Buildbase, so it is built per request
// like the sitemap (the SDK client caches the reads, and the content webhook
// clears that cache).
export const dynamic = 'force-dynamic';

const EMPTY: ContentTree = { folders: [], entries: [], all: [] };

/**
 * Every published entry of one kind in full, in the order the blog and docs
 * list them. The list comes from getContentTree (published, not archived,
 * no legal pages); each body from the same list read, or from the entry's
 * own read when the list left it out. An entry with no live body is skipped.
 */
async function fullEntries(kind: ContentKind): Promise<FullEntry[]> {
  const base = kind === 'blogs' ? '/blog' : '/docs';
  const [tree, bodies] = await Promise.all([
    getContentTree(kind).catch(() => EMPTY),
    getEntryBodies(kind).catch(() => new Map<string, string>()),
  ]);
  const entries = await Promise.all(
    tree.all.map(async (link): Promise<FullEntry | null> => {
      let body = bodies.get(link.id);
      if (!body) {
        const item = await getEntry(kind, link.path, tree).catch(() => null);
        if (item) body = withoutFrontMatter(item.content);
      }
      if (body === undefined) return null;
      return {
        title: link.title,
        url: absoluteUrl(`${base}/${link.path}`),
        updated: link.updatedAt ?? link.publishedAt,
        description: link.description,
        body,
      };
    })
  );
  return entries.filter((entry): entry is FullEntry => entry !== null);
}

/**
 * /llms-full.txt (llmstxt.org): the intro /llms.txt opens with, then every
 * published blog post and help doc in full, as Markdown. Drafts and archived
 * entries never show. With no posts (or no Buildbase) it is the intro alone.
 */
export async function GET() {
  const [blog, docs] = await Promise.all([
    fullEntries('blogs'),
    fullEntries('docs'),
  ]);
  const body = llmsFullTxt({
    intro: llmsIntro(),
    blog,
    docs,
    url: absoluteUrl,
  });
  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=600',
    },
  });
}
