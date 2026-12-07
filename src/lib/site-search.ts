import { GALLERY_GROUPS, galleryInfo } from '@/lib/gallery';
import { searchSections } from '@/lib/gallery-search';
import type { SearchKind } from '@/lib/found-line';
import { queryWords, searchContent, type SearchResult } from '@/lib/search';

/*
 * The docs search and the blog search, as one list of results (#207).
 *
 * /docs/search lists the sections a page can hold first (the same search as
 * /components, src/lib/gallery-search.ts), then the docs, then blog posts.
 * A search limited to a tag or a docs folder lists only docs. /blog/search
 * lists posts only. The pages show the list 20 at a time (#203).
 */

export type { SearchKind } from '@/lib/found-line';

/** One result, whatever it is. */
export interface SearchItem {
  kind: SearchKind;
  id: string;
  title: string;
  href: string;
  /** A few words around the match, or what it is. */
  snippet: string;
  /** A post's date. */
  publishedAt: string | null;
  /** A section's group, such as "Links". */
  label: string | null;
}

export interface SiteSearch {
  /** The docs or blog search: its query, tag, folder, folders and tags. */
  result: SearchResult;
  /** Every result, sections first, then docs, then posts. */
  items: SearchItem[];
  counts: Record<SearchKind, number>;
}

export async function searchSite(
  base: '/docs' | '/blog',
  options: { query?: string; tag?: string; folder?: string }
): Promise<SiteSearch> {
  const isBlog = base === '/blog';
  const result = await searchContent(isBlog ? 'blogs' : 'docs', options);
  const words = queryWords(result.query);
  // Sections and posts join only a plain docs search, not one in a tag or
  // a folder, which are the docs' own.
  const everything = !isBlog && !options.tag && !options.folder;

  const sections: SearchItem[] = everything
    ? searchSections(words).map((entry) => ({
        kind: 'section',
        id: `section:${entry.id}`,
        title: entry.name,
        href: `/components/${entry.id}`,
        snippet: galleryInfo(entry.id)?.summary ?? '',
        publishedAt: null,
        label:
          GALLERY_GROUPS.find((group) => group.id === entry.group)?.title ??
          null,
      }))
    : [];
  const own: SearchItem[] = result.entries.map((hit) => ({
    kind: isBlog ? 'post' : 'doc',
    id: hit.id,
    title: hit.title,
    href: `${base}/${hit.path}`,
    snippet: hit.snippet,
    publishedAt: isBlog ? hit.publishedAt : null,
    label: null,
  }));
  const posts: SearchItem[] =
    everything && words.length > 0
      ? (await searchContent('blogs', { query: result.query })).entries.map(
          (hit) => ({
            kind: 'post',
            id: hit.id,
            title: hit.title,
            href: `/blog/${hit.path}`,
            snippet: hit.snippet,
            publishedAt: hit.publishedAt,
            label: null,
          })
        )
      : [];

  const items = [...sections, ...own, ...posts];
  const counts: Record<SearchKind, number> = { section: 0, doc: 0, post: 0 };
  for (const item of items) counts[item.kind]++;

  if (
    result.query &&
    items.length === 0 &&
    result.folders.length === 0 &&
    result.tags.length === 0
  ) {
    logNoResults(base, result.query);
  }
  return { result, items, counts };
}

/**
 * One line in the server's log for a search that found nothing, so the owner
 * can see what people look for and can't find. The words only: no cookies,
 * no address, nothing about who searched.
 */
function logNoResults(base: string, query: string) {
  console.info(
    JSON.stringify({
      event: 'search_no_results',
      search: `${base}/search`,
      query: query.replace(/\s+/g, ' ').slice(0, 100),
    })
  );
}
