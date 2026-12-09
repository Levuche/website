import { ChevronLeftIcon, ChevronRightIcon, InfoIcon } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { JsonLd } from '@/components/json-ld';
import { Container } from '@/components/marketing';
import { SiteShell } from '@/components/site-shell';
import { MdxBody } from '@/components/showcases/mdx-body';
import { Badge } from '@/components/ui/badge';
import { pageMetadata } from '@/lib/metadata';
import { RELATIONSHIPS } from '@/lib/showcase-data';
import { getShowcase, getShowcases, previewOn } from '@/lib/showcases';
import { absoluteUrl, site } from '@/lib/site';

export const dynamic = 'force-dynamic';

type Params = Promise<{ slug: string }>;
type Search = Promise<{ preview?: string | string[] }>;

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: Search;
}): Promise<Metadata> {
  const { slug } = await params;
  const preview = previewOn((await searchParams).preview);
  const item = await getShowcase(slug, preview);
  if (!item) return {};
  const meta = pageMetadata({
    path: `/showcases/${item.slug}`,
    title: `${item.title} | Showcases`,
    description: item.summary,
    ...(item.coverImage ? { image: item.coverImage } : {}),
    keywords: [item.brandName, ...item.tags, ...item.toolsUsed].filter(Boolean),
    article: {
      publishedTime: item.publishedAt,
      section: 'Showcases',
      tags: item.tags,
    },
  });
  return item.status === 'published'
    ? meta
    : { ...meta, robots: { index: false, follow: false } };
}

/**
 * /showcases/<slug>: one case study. Title, summary, a row with the brand,
 * the relationship badge and the tools used, the note a demo needs, the
 * MDX body, then the previous and next showcases in the gallery's order.
 */
export default async function ShowcasePage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: Search;
}) {
  const { slug } = await params;
  const rawPreview = (await searchParams).preview;
  const preview = previewOn(rawPreview);
  const list = await getShowcases(preview);
  const at = list.findIndex((item) => item.slug === slug);
  if (at < 0) notFound();
  const item = list[at];
  const previous = at > 0 ? list[at - 1] : null;
  const next = at < list.length - 1 ? list[at + 1] : null;
  const keep = preview
    ? `?preview=${encodeURIComponent(String(Array.isArray(rawPreview) ? rawPreview[0] : rawPreview))}`
    : '';
  const demo = item.relationship === 'demo-public-info';
  const brand = item.brandName || 'the brand';

  return (
    <SiteShell current="showcases">
      {item.status === 'published' ? (
        <JsonLd
          data={{
            '@context': 'https://schema.org',
            '@type': 'Article',
            headline: item.title,
            description: item.summary,
            ...(item.coverImage ? { image: item.coverImage } : {}),
            ...(item.publishedAt ? { datePublished: item.publishedAt } : {}),
            url: absoluteUrl(`/showcases/${item.slug}`),
            publisher: {
              '@type': 'Organization',
              name: site.name,
              url: absoluteUrl('/'),
            },
          }}
        />
      ) : null}
      <Container className="pt-7 pb-16">
        <article className="max-w-article mx-auto flex min-w-0 flex-col gap-6">
          <Link
            href={`/showcases${keep}`}
            className="text-small text-lv-link inline-flex w-fit items-center gap-1 font-semibold"
          >
            <ChevronLeftIcon aria-hidden className="size-4" />
            All showcases
          </Link>

          {demo ? (
            <p
              data-testid="showcase-demo-note"
              className="border-lv-accent bg-lv-accent-soft text-lv-on-accent-soft rounded-card text-small m-0 flex gap-2 border p-4"
            >
              <InfoIcon aria-hidden className="mt-0.5 size-4 shrink-0" />
              <span>
                This page is a demonstration built from public information. It
                is not {brand}’s own page and is not endorsed by them.
              </span>
            </p>
          ) : null}

          <header className="flex flex-col gap-3">
            {item.status === 'draft' ? (
              <Badge variant="outline">Draft: only visible in a preview</Badge>
            ) : null}
            <h1 className="text-title m-0 break-words">{item.title}</h1>
            {item.summary ? (
              <p className="text-lead text-lv-text-2 m-0 break-words">
                {item.summary}
              </p>
            ) : null}
            <div
              data-testid="showcase-meta"
              className="border-lv-border text-small flex flex-wrap items-center gap-x-4 gap-y-2 border-y py-3"
            >
              {item.brandName ? (
                <span className="text-lv-text min-w-0 font-semibold break-words">
                  {item.brandUrl ? (
                    <a
                      href={item.brandUrl}
                      rel="nofollow noopener noreferrer"
                      target="_blank"
                      className="text-lv-link"
                    >
                      {item.brandName}
                    </a>
                  ) : (
                    item.brandName
                  )}
                </span>
              ) : null}
              <Badge variant={demo ? 'warning' : 'success'}>
                {RELATIONSHIPS[item.relationship]}
              </Badge>
              {item.toolsUsed.length ? (
                <span className="text-lv-text-2 flex min-w-0 flex-wrap items-center gap-1.5">
                  <span>Made with</span>
                  {item.toolsUsed.map((tool) => (
                    <Badge key={tool} variant="secondary">
                      {tool}
                    </Badge>
                  ))}
                </span>
              ) : null}
            </div>
          </header>

          <MdxBody
            source={item.body}
            sizes={item.imageSizes}
            className="min-w-0"
          />

          {previous || next ? (
            <nav
              aria-label="More showcases"
              className="border-lv-border mt-6 grid grid-cols-1 gap-3 border-t pt-6 sm:grid-cols-2"
            >
              {previous ? (
                <Link
                  href={`/showcases/${previous.slug}${keep}`}
                  rel="prev"
                  className="border-lv-border hover:border-lv-link rounded-card flex min-w-0 flex-col gap-1 border p-4"
                >
                  <span className="text-caption text-lv-text-2 inline-flex items-center gap-1 font-semibold">
                    <ChevronLeftIcon aria-hidden className="size-4" /> Previous
                  </span>
                  <span className="text-body text-lv-text font-bold break-words">
                    {previous.title}
                  </span>
                </Link>
              ) : (
                <span className="hidden sm:block" />
              )}
              {next ? (
                <Link
                  href={`/showcases/${next.slug}${keep}`}
                  rel="next"
                  className="border-lv-border hover:border-lv-link rounded-card flex min-w-0 flex-col items-end gap-1 border p-4 text-right"
                >
                  <span className="text-caption text-lv-text-2 inline-flex items-center gap-1 font-semibold">
                    Next <ChevronRightIcon aria-hidden className="size-4" />
                  </span>
                  <span className="text-body text-lv-text font-bold break-words">
                    {next.title}
                  </span>
                </Link>
              ) : null}
            </nav>
          ) : null}
        </article>
      </Container>
    </SiteShell>
  );
}
