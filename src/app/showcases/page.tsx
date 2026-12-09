import type { Metadata } from 'next';
import Link from 'next/link';
import { Container } from '@/components/marketing';
import { SiteShell } from '@/components/site-shell';
import { MdxBody } from '@/components/showcases/mdx-body';
import { ShowcaseCard } from '@/components/showcases/showcase-card';
import { pageMetadata } from '@/lib/metadata';
import { tagCounts } from '@/lib/showcase-data';
import { getShowcases, getShowcasesIntro, previewOn } from '@/lib/showcases';
import { cn } from '@/lib/utils';

// Reads Buildbase (and ?tag= and ?preview=) on each request.
export const dynamic = 'force-dynamic';

type Search = Promise<{ tag?: string | string[]; preview?: string | string[] }>;

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Search;
}): Promise<Metadata> {
  const { preview, tag } = await searchParams;
  const meta = pageMetadata({
    path: '/showcases',
    title: 'Showcases',
    description:
      'Levuche pages we built with the Levuche MCP and an AI agent, each with a case study of how we made it.',
    keywords: [
      'Levuche showcases',
      'Levuche MCP',
      'link in bio case study',
      'AI built website',
    ],
  });
  // A filtered list or a preview isn't a page of its own for search engines.
  return previewOn(preview) || tag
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
  const { tag: rawTag, preview: rawPreview } = await searchParams;
  const preview = previewOn(rawPreview);
  const [intro, all] = await Promise.all([
    getShowcasesIntro(),
    getShowcases(preview),
  ]);
  const tag = (Array.isArray(rawTag) ? rawTag[0] : rawTag)?.trim() || '';
  const tags = tagCounts(all);
  const shown = tag ? all.filter((item) => item.tags.includes(tag)) : all;
  const keep: Record<string, string> = preview
    ? {
        preview: String(Array.isArray(rawPreview) ? rawPreview[0] : rawPreview),
      }
    : {};
  const href = (path: string, extra: Record<string, string> = {}) => {
    const query = new URLSearchParams({ ...extra, ...keep }).toString();
    return query ? `${path}?${query}` : path;
  };
  return (
    <SiteShell current="showcases">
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

        {tags.length > 1 ? (
          <nav aria-label="Filter by tag">
            <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
              <li>
                <TagLink href={href('/showcases')} current={!tag}>
                  All ({all.length})
                </TagLink>
              </li>
              {tags.map((item) => (
                <li key={item.tag}>
                  <TagLink
                    href={href('/showcases', { tag: item.tag })}
                    current={tag === item.tag}
                  >
                    {item.tag} ({item.count})
                  </TagLink>
                </li>
              ))}
            </ul>
          </nav>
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
                  href={href(`/showcases/${item.slug}`)}
                  draft={item.status === 'draft'}
                />
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-body text-lv-text-2 bg-lv-surface rounded-card m-0 p-6">
            {tag ? (
              <>
                No showcases with the tag {tag} yet.{' '}
                <Link
                  href={href('/showcases')}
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
          : 'border-lv-border text-lv-text hover:border-lv-link'
      )}
    >
      {children}
    </Link>
  );
}
