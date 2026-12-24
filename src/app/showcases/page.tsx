import type { Metadata } from 'next';
import Link from 'next/link';
import { Container } from '@/components/marketing';
import { NotKept } from '@/components/not-kept';
import { SiteShell } from '@/components/site-shell';
import { MdxBody } from '@/components/showcases/mdx-body';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ShowcaseCard } from '@/components/showcases/showcase-card';
import { pageMetadata } from '@/lib/metadata';
import {
  filterKey,
  searchShowcases,
  tagCounts,
  wordCounts,
} from '@/lib/showcase-data';
import { getShowcases, getShowcasesIntro, previewOn } from '@/lib/showcases';
import { cn } from '@/lib/utils';

// Reads Buildbase (and ?tag= and ?preview=) on each request.
export const dynamic = 'force-dynamic';

type Param = string | string[] | undefined;
type Search = Promise<{
  tag?: Param;
  niche?: Param;
  use?: Param;
  q?: Param;
  preview?: Param;
}>;

const one = (value: Param) =>
  (Array.isArray(value) ? value[0] : value)?.trim() ?? '';

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Search;
}): Promise<Metadata> {
  const { preview, tag, niche, use, q } = await searchParams;
  const meta = pageMetadata({
    path: '/showcases',
    title: 'Showcases',
    description:
      'Sample Levuche pages we built with the Levuche MCP and an AI agent, each with a case study of how we made it.',
    keywords: [
      'Levuche showcases',
      'Levuche MCP',
      'link in bio case study',
      'AI built website',
    ],
  });
  // A filtered list or a preview isn't a page of its own for search engines.
  return previewOn(preview) || one(tag) || one(niche) || one(use) || one(q)
    ? { ...meta, robots: { index: false, follow: true } }
    : meta;
}

/**
 * /showcases: the intro (rich content `showcases-intro`), then every
 * published showcase as a card, 1, 2 or 3 to a row, newest first, with a
 * tag filter made of plain links (?tag=), so it works with no script.
 */
export default async function ShowcasesPage({
  searchParams,
}: {
  searchParams: Search;
}) {
  const params = await searchParams;
  const preview = previewOn(params.preview);
  const [intro, all] = await Promise.all([
    getShowcasesIntro(),
    getShowcases(preview),
  ]);
  // The filters (website#467): niche and use case by their key, a tag,
  // and words to search for. All plain links and a GET form.
  const current = {
    niche: filterKey(one(params.niche)),
    use: filterKey(one(params.use)),
    tag: one(params.tag),
    q: one(params.q).slice(0, 100),
  };
  const filtering = Boolean(
    current.niche || current.use || current.tag || current.q
  );
  const niches = wordCounts(all, 'niche');
  const uses = wordCounts(all, 'useCase');
  const tags = tagCounts(all);
  const shown = searchShowcases(
    all.filter(
      (item) =>
        (!current.niche || filterKey(item.niche) === current.niche) &&
        (!current.use || filterKey(item.useCase) === current.use) &&
        (!current.tag || item.tags.includes(current.tag))
    ),
    current.q
  );
  const keep: Record<string, string> = preview
    ? { preview: one(params.preview) }
    : {};
  /** The gallery with these filters changed ('' takes one off). */
  const href = (change: Partial<typeof current> = {}) => {
    const next = { ...current, ...change };
    const query = new URLSearchParams(
      Object.entries({ ...next, ...keep }).filter(([, value]) => value)
    ).toString();
    return query ? `/showcases?${query}` : '/showcases';
  };
  const groups = [
    {
      label: 'Niche',
      key: 'niche' as const,
      values: niches.map((v) => ({ ...v, label: v.value })),
    },
    {
      label: 'Use case',
      key: 'use' as const,
      values: uses.map((v) => ({ ...v, label: v.value })),
    },
    {
      label: 'Tag',
      key: 'tag' as const,
      values: tags.map((v) => ({ key: v.tag, label: v.tag, count: v.count })),
    },
  ].filter((group) => group.values.length > 1 || current[group.key]);

  return (
    <SiteShell current="showcases">
      {all.length ? null : <NotKept />}
      <Container className="flex flex-col gap-8 pt-7 pb-16">
        <div className="max-w-form flex flex-col gap-3">
          <h1 className="text-title m-0">{intro.title}</h1>
          <MdxBody source={intro.body} className="text-lead [&_p]:m-0" />
          {preview ? (
            <p className="text-small text-lv-on-accent-soft bg-lv-accent-soft rounded-card m-0 px-4 py-2 font-semibold">
              Preview: drafts are shown too. Visitors see published showcases
              only.
            </p>
          ) : null}
        </div>

        {all.length > 1 ? (
          <div data-testid="showcase-filters" className="flex flex-col gap-4">
            <form
              action="/showcases"
              method="get"
              role="search"
              className="max-w-form flex flex-wrap gap-2"
            >
              <label htmlFor="showcase-search" className="sr-only">
                Search showcases
              </label>
              <Input
                id="showcase-search"
                type="search"
                name="q"
                defaultValue={current.q}
                maxLength={100}
                placeholder="Search showcases"
                className="flex-1"
              />
              {Object.entries({
                niche: current.niche,
                use: current.use,
                tag: current.tag,
                ...keep,
              })
                .filter(([, value]) => value)
                .map(([name, value]) => (
                  <input key={name} type="hidden" name={name} value={value} />
                ))}
              <Button type="submit">Search</Button>
            </form>
            {groups.map((group) => (
              <nav
                key={group.key}
                aria-label={`Filter by ${group.label.toLowerCase()}`}
                className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:gap-3"
              >
                <span className="text-small text-lv-text-2 shrink-0 font-semibold sm:w-20">
                  {group.label}
                </span>
                <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
                  <li>
                    <TagLink
                      href={href({ [group.key]: '' })}
                      current={!current[group.key]}
                    >
                      All
                    </TagLink>
                  </li>
                  {group.values.map((item) => (
                    <li key={item.key}>
                      <TagLink
                        href={href({ [group.key]: item.key })}
                        current={current[group.key] === item.key}
                      >
                        {item.label} ({item.count})
                      </TagLink>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        ) : null}
        {shown.length ? (
          <ul
            data-testid="showcase-grid"
            className="m-0 grid list-none grid-cols-1 gap-6 p-0 sm:grid-cols-2 lg:grid-cols-3"
          >
            {shown.map((item) => (
              <li key={item.slug} className="flex min-w-0">
                <ShowcaseCard
                  item={item}
                  href={
                    preview
                      ? `/showcases/${item.slug}?${new URLSearchParams(keep)}`
                      : `/showcases/${item.slug}`
                  }
                  draft={item.status === 'draft'}
                />
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-body text-lv-text-2 bg-lv-surface-2 rounded-card m-0 p-6">
            {filtering ? (
              <>
                No showcases match that yet.{' '}
                <Link
                  href={href({ niche: '', use: '', tag: '', q: '' })}
                  className="text-lv-link font-semibold"
                >
                  See them all
                </Link>
              </>
            ) : (
              <>
                The first showcases are on their way. Meanwhile, see the{' '}
                <Link href="/examples" className="text-lv-link font-semibold">
                  example pages
                </Link>
                .
              </>
            )}
          </p>
        )}
      </Container>
    </SiteShell>
  );
}

function TagLink({
  href,
  current,
  children,
}: {
  href: string;
  current: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      aria-current={current ? 'page' : undefined}
      className={cn(
        'text-small inline-flex min-h-9 items-center rounded-full border-2 px-3 font-semibold',
        current
          ? 'border-lv-brand bg-lv-brand text-lv-on-brand'
          : 'border-lv-line text-lv-text hover:border-lv-link'
      )}
    >
      {children}
    </Link>
  );
}
