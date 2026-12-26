import { SearchIcon } from 'lucide-react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import { Pager } from '@/components/content/pager';
import { JsonLd } from '@/components/json-ld';
import { Container } from '@/components/marketing';
import { NotKept } from '@/components/not-kept';
import { ShowcaseCard } from '@/components/showcases/showcase-card';
import { SideList, type SideGroup } from '@/components/side-list';
import { SiteShell } from '@/components/site-shell';
import { pageHref, pageOf } from '@/lib/paging';
import { askedPage, type SearchParams } from '@/lib/paging-route';
import {
  categoryCounts,
  categoryOf,
  categoryPath,
  SHOWCASES_PER_PAGE,
  type ShowcaseCategory,
} from '@/lib/showcase-categories';
import { filterKey, searchShowcases, type Showcase } from '@/lib/showcase-data';
import { showcaseListJsonLd } from '@/lib/showcase-seo';

const one = (value: string | string[] | undefined) =>
  (Array.isArray(value) ? value[0] : value)?.trim() ?? '';

/** The filters in the address. A category has a page of its own instead. */
export function readFilters(params: SearchParams) {
  return {
    niche: filterKey(one(params.niche)),
    use: filterKey(one(params.use)),
    tag: filterKey(one(params.tag)),
    q: one(params.q).slice(0, 100),
  };
}

export const isFiltered = (params: SearchParams) =>
  Object.values(readFilters(params)).some(Boolean);

const WORDS = {
  groups: 'Categories',
  items: 'Niches',
  all: 'All showcases',
  find: 'Find a category or niche',
  none: 'No category or niche has that name yet.',
};

/**
 * The list of showcases, for /showcases and each category's page: the
 * heading, a search, the categories down the side (side-list.tsx) and the
 * cards, 24 to a page with numbered links. The search is a GET form and the
 * rest are links, so all of it works with no script.
 */
export function ShowcaseGallery({
  all,
  params,
  preview,
  category = null,
  heading,
  name,
  description,
}: {
  /** Every showcase this visitor may see. */
  all: Showcase[];
  params: SearchParams;
  /** Drafts are shown (`?preview=`). */
  preview: boolean;
  /** Only this category's, on its own page. */
  category?: ShowcaseCategory | null;
  /** The h1 and the words under it. */
  heading: ReactNode;
  /** For the structured data: the page's name and one line. */
  name: string;
  description: string;
}) {
  const path = category ? categoryPath(category.id) : '/showcases';
  const filters = category
    ? { niche: '', use: '', tag: '', q: '' }
    : readFilters(params);
  const filtering = Object.values(filters).some(Boolean);
  const keep: Record<string, string> = preview
    ? { preview: one(params.preview) }
    : {};
  const query = { ...filters, ...keep };
  const page = askedPage(params, path, query);

  const found = searchShowcases(
    all.filter(
      (item) =>
        (!category || categoryOf(item)?.id === category.id) &&
        (!filters.niche || filterKey(item.niche) === filters.niche) &&
        (!filters.use || filterKey(item.useCase) === filters.use) &&
        (!filters.tag ||
          item.tags.some((tag) => filterKey(tag) === filters.tag))
    ),
    filters.q
  );
  const paged = pageOf(found, page, SHOWCASES_PER_PAGE) ?? notFound();

  const counts = categoryCounts(all);
  // A chosen niche opens the category it is in.
  const open =
    category?.id ??
    (filters.niche && found[0] ? (categoryOf(found[0])?.id ?? null) : null);
  const side: SideGroup[] = counts.map((group) => ({
    id: group.id,
    title: group.title,
    count: group.count,
    href: pageHref(categoryPath(group.id), 1, keep),
    // A niche with one story leads straight to it.
    items: group.niches.map((niche) => ({
      label: niche.label,
      href: niche.slug
        ? pageHref(`/showcases/${niche.slug}`, 1, keep)
        : pageHref('/showcases', 1, { niche: niche.key, ...keep }),
      current: group.id === open && niche.key === filters.niche,
    })),
  }));
  const allHref = pageHref('/showcases', 1, keep);
  const total = all.length.toLocaleString('en-US');
  const asked = filters.q || filters.niche || filters.use || filters.tag;
  const biggest = [...counts].sort((a, b) => b.count - a.count).slice(0, 3);

  return (
    <SiteShell current="showcases">
      {all.length ? null : <NotKept />}
      {found.length && !filtering && !preview ? (
        <JsonLd
          data={showcaseListJsonLd({
            path: pageHref(path, page),
            name,
            description,
            items: paged.items,
            first: (page - 1) * SHOWCASES_PER_PAGE + 1,
            total: found.length,
            ...(category ? { category: { title: category.title, path } } : {}),
          })}
        />
      ) : null}
      <Container className="flex flex-col gap-5 pt-7 pb-16">
        <div className="max-w-article flex flex-col gap-3">
          {heading}
          {preview ? (
            <p className="text-small text-lv-on-accent-soft bg-lv-accent-soft rounded-card m-0 px-4 py-2 font-semibold">
              Preview: drafts are shown too. Visitors see published showcases
              only.
            </p>
          ) : null}
        </div>

        {all.length > 1 ? (
          <form
            action="/showcases"
            method="get"
            role="search"
            className="max-w-form relative"
          >
            <label htmlFor="showcase-search" className="sr-only">
              Search showcases
            </label>
            <SearchIcon
              aria-hidden
              className="text-lv-text-2 pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2"
            />
            <input
              id="showcase-search"
              type="search"
              name="q"
              defaultValue={filters.q}
              maxLength={100}
              enterKeyHint="search"
              placeholder={`Search ${total} showcases`}
              className="bg-lv-surface border-lv-line-strong text-lv-text placeholder:text-lv-text-3 focus-visible:outline-lv-focus min-h-12 w-full rounded-full border-2 pr-4 pl-12 text-base focus-visible:outline-2"
            />
            {preview ? (
              <input type="hidden" name="preview" value={keep.preview} />
            ) : null}
          </form>
        ) : null}

        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:gap-7">
          {side.length ? (
            <SideList
              // Another list starts closed, with an empty find box.
              key={`${open}-${filters.niche}-${filters.q}`}
              groups={side}
              words={WORDS}
              open={open}
              allHref={allHref}
              total={all.length}
            />
          ) : null}
          <div className="flex min-w-0 flex-1 flex-col gap-4">
            {all.length ? (
              <p
                data-testid="showcase-count"
                className="text-body text-lv-text-2 m-0 break-words"
              >
                {found.length === all.length
                  ? `${total} ${all.length === 1 ? 'showcase' : 'showcases'}`
                  : `${found.length.toLocaleString('en-US')} of ${total} showcases`}
                {asked ? ` for “${asked}”` : ''}
                {filtering || category ? (
                  <>
                    {' '}
                    <Link
                      href={allHref}
                      className="text-lv-link ml-1 font-semibold"
                    >
                      Show all
                    </Link>
                  </>
                ) : null}
              </p>
            ) : null}
            {paged.items.length ? (
              <ul
                data-testid="showcase-grid"
                className="m-0 grid list-none grid-cols-1 gap-6 p-0 sm:grid-cols-2"
              >
                {paged.items.map((item) => (
                  <li key={item.slug} className="flex min-w-0">
                    <ShowcaseCard
                      item={item}
                      href={pageHref(`/showcases/${item.slug}`, 1, keep)}
                      draft={item.status === 'draft'}
                    />
                  </li>
                ))}
              </ul>
            ) : filtering ? (
              <div className="bg-lv-surface-2 rounded-card flex flex-col items-start gap-4 p-6">
                <h2 className="text-h4 m-0 max-w-full break-words">
                  {`No showcase for “${asked}” yet`}
                </h2>
                <p className="text-body text-lv-text-2 m-0">
                  Try a shorter word
                  {biggest.length ? ', or start from one of these.' : '.'}
                </p>
                {biggest.length ? (
                  <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
                    {biggest.map((group) => (
                      <li key={group.id}>
                        <Link
                          href={pageHref(categoryPath(group.id), 1, keep)}
                          className="text-ui border-lv-line bg-lv-surface text-lv-text hover:border-lv-link inline-flex min-h-11 items-center gap-1.5 rounded-full border-2 px-4 font-semibold no-underline"
                        >
                          {group.title}{' '}
                          <span className="text-lv-text-3">{group.count}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : null}
                <Link href={allHref} className="text-lv-link font-semibold">
                  See every showcase
                </Link>
              </div>
            ) : (
              <p className="text-body text-lv-text-2 bg-lv-surface-2 rounded-card m-0 p-6">
                The first showcases are on their way. Meanwhile, see the{' '}
                <Link href="/examples" className="text-lv-link font-semibold">
                  example pages
                </Link>
                .
              </p>
            )}
            <Pager paged={paged} path={path} query={query} />
          </div>
        </div>
      </Container>
    </SiteShell>
  );
}
