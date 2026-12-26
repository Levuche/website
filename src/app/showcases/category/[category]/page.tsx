import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ShowcaseGallery } from '@/components/showcases/showcase-gallery';
import { NOT_FOUND_METADATA, pageMetadata } from '@/lib/metadata';
import { pagedTitle, pageHref } from '@/lib/paging';
import { metadataPage, type SearchParams } from '@/lib/paging-route';
import {
  categoryCounts,
  categoryLine,
  categoryPath,
  MIN_INDEXED,
  showcaseCategory,
} from '@/lib/showcase-categories';
import { getShowcases, previewOn } from '@/lib/showcases';

// Reads Buildbase on each request, like /showcases.
export const dynamic = 'force-dynamic';

type Props = {
  params: Promise<{ category: string }>;
  searchParams: Promise<SearchParams>;
};

/** The category and its showcases, or null when it has none to show. */
async function read({ params, searchParams }: Props) {
  const category = showcaseCategory((await params).category);
  if (!category) return null;
  const search = await searchParams;
  const preview = previewOn(search.preview);
  const all = await getShowcases(preview);
  const count = categoryCounts(all).find((one) => one.id === category.id);
  return count ? { category, count, all, search, preview } : null;
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const found = await read(props);
  if (!found) return NOT_FOUND_METADATA;
  const { category, count, search, preview } = found;
  const page = metadataPage(search);
  const line = categoryLine(count);
  const meta = pageMetadata({
    path: pageHref(categoryPath(category.id), page),
    title: pagedTitle(`${category.title} showcases`, page),
    description: page > 1 ? `Page ${page}. ${line}` : line,
    keywords: count.niches.slice(0, 10).map((niche) => niche.label),
  });
  return preview || count.count < MIN_INDEXED
    ? { ...meta, robots: { index: false, follow: true } }
    : meta;
}

/**
 * /showcases/category/<id>: one category's showcases, with its niches open
 * in the side list. One page for all of them, from the list in
 * src/lib/showcase-categories.ts; a category with no showcase is not found.
 */
export default async function ShowcaseCategoryPage(props: Props) {
  const found = await read(props);
  if (!found) notFound();
  const { category, count, all, search, preview } = found;
  const line = categoryLine(count);
  const name = `${category.title} showcases`;
  return (
    <ShowcaseGallery
      all={all}
      params={search}
      preview={preview}
      category={category}
      name={name}
      description={line}
      heading={
        <>
          <nav aria-label="Breadcrumb">
            <ol className="text-small m-0 flex list-none flex-wrap gap-1.5 p-0">
              <li>
                <Link
                  href={pageHref('/showcases', 1, {
                    preview: preview ? String(search.preview) : undefined,
                  })}
                  className="text-lv-link font-semibold"
                >
                  Showcases
                </Link>
              </li>
              <li aria-hidden className="text-lv-text-2">
                /
              </li>
              <li aria-current="page" className="text-lv-text-2">
                {category.title}
              </li>
            </ol>
          </nav>
          <h1 className="text-title m-0">{name}</h1>
          <p className="text-lead text-lv-text-2 m-0">{line}</p>
        </>
      }
    />
  );
}
