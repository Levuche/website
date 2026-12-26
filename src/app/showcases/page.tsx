import type { Metadata } from 'next';
import { MdxBody } from '@/components/showcases/mdx-body';
import {
  isFiltered,
  ShowcaseGallery,
} from '@/components/showcases/showcase-gallery';
import { pageMetadata } from '@/lib/metadata';
import { pagedTitle, pageHref } from '@/lib/paging';
import { metadataPage, type SearchParams } from '@/lib/paging-route';
import { getShowcases, getShowcasesIntro, previewOn } from '@/lib/showcases';

// Reads Buildbase (and the filters in the address) on each request.
export const dynamic = 'force-dynamic';

type Props = { searchParams: Promise<SearchParams> };

const DESCRIPTION =
  'Sample Levuche pages we built with the Levuche MCP and an AI agent, each with a case study of how we made it.';

export async function generateMetadata({
  searchParams,
}: Props): Promise<Metadata> {
  const params = await searchParams;
  // A filtered list or a preview isn't a page of its own for search
  // engines. A category is: it has its own address.
  const own = !previewOn(params.preview) && !isFiltered(params);
  const page = own ? metadataPage(params) : 1;
  const meta = pageMetadata({
    path: pageHref('/showcases', page),
    title: pagedTitle('Showcases', page),
    description:
      page > 1 ? `Page ${page} of the showcases. ${DESCRIPTION}` : DESCRIPTION,
    keywords: [
      'Levuche showcases',
      'Levuche MCP',
      'link in bio case study',
      'AI built website',
    ],
  });
  return own ? meta : { ...meta, robots: { index: false, follow: true } };
}

/**
 * /showcases: the intro (rich content `showcases-intro`), then every
 * published showcase, newest first, with the categories down the side
 * (showcase-gallery.tsx). `?niche=`, `?use=`, `?tag=` and `?q=` narrow it.
 */
export default async function ShowcasesPage({ searchParams }: Props) {
  const params = await searchParams;
  const preview = previewOn(params.preview);
  const [intro, all] = await Promise.all([
    getShowcasesIntro(),
    getShowcases(preview),
  ]);
  return (
    <ShowcaseGallery
      all={all}
      params={params}
      preview={preview}
      name={intro.title}
      description={DESCRIPTION}
      heading={
        <>
          <h1 className="text-title m-0">{intro.title}</h1>
          <MdxBody source={intro.body} className="text-lead [&_p]:m-0" />
        </>
      }
    />
  );
}
