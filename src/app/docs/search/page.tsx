import type { Metadata } from 'next';
import { SearchPage } from '@/components/content/search-page';
import { SiteShell } from '@/components/site-shell';
import { pageMetadata } from '@/lib/metadata';
import { pageHref, pagedTitle } from '@/lib/paging';
import {
  askedPage,
  metadataPage,
  pageOrNotFound,
  type SearchParams,
} from '@/lib/paging-route';
import { searchSite } from '@/lib/site-search';

export const dynamic = 'force-dynamic';

type Props = { searchParams: Promise<SearchParams> };

const first = (value: string | string[] | undefined) =>
  (Array.isArray(value) ? value[0] : value) ?? '';

/** The search's own words, kept on every page of its results. */
const queryOf = (params: SearchParams) => ({
  q: first(params.q),
  tag: first(params.tag),
  in: first(params.in),
});

export async function generateMetadata({
  searchParams,
}: Props): Promise<Metadata> {
  const params = await searchParams;
  const page = metadataPage(params);
  return {
    ...pageMetadata({
      // Page 2 and on name their own address (#203).
      path:
        page > 1
          ? pageHref('/docs/search', page, queryOf(params))
          : '/docs/search',
      title: pagedTitle('Search the docs', page),
      description:
        'Search the Levuche docs, the sections a page can hold and the blog.',
      image: '/og/docs.png',
    }),
    // Result pages stay out of search engines; the pages themselves are listed.
    robots: { index: false, follow: true },
  };
}

/** /docs/search?q=…, ?tag=<slug> and ?in=<folder path>. */
export default async function DocsSearch({ searchParams }: Props) {
  const params = await searchParams;
  const query = queryOf(params);
  const page = askedPage(params, '/docs/search', query);
  const search = await searchSite('/docs', {
    query: query.q,
    tag: query.tag,
    folder: query.in,
  });
  // 20 results a page (#203).
  const paged = pageOrNotFound(search.items, page);
  return (
    <SiteShell current="docs">
      <SearchPage search={search} paged={paged} query={query} base="/docs" />
    </SiteShell>
  );
}
