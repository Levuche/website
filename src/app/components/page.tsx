import type { Metadata } from 'next';
import Link from 'next/link';
import { GalleryIndex } from '@/components/gallery/gallery-index';
import { Container } from '@/components/marketing';
import { JsonLd } from '@/components/json-ld';
import { SiteShell } from '@/components/site-shell';
import {
  GALLERY_TITLE,
  galleryJsonLd,
  galleryKeywords,
} from '@/lib/gallery-seo';
import { pageMetadata } from '@/lib/metadata';
import { SECTION_HELP_FOLDER } from '@/lib/section-help';

const description =
  'See every section you can add to a Levuche link in bio page, in every look and colour: links, video, music, booking, reviews and more. Copy a section’s link, then paste it in the editor.';

export const metadata: Metadata = pageMetadata({
  path: '/components',
  title: GALLERY_TITLE,
  image: '/og/components.png',
  description,
  keywords: galleryKeywords,
  types: { 'application/json': '/components.json' },
});

/**
 * The component gallery: every section the Levuche editor offers, drawn in a
 * theme the visitor picks, each with a link to copy into the editor (see
 * src/lib/gallery.ts). Each section's variations are on /components/<id>.
 */
export default function ComponentsPage() {
  return (
    <SiteShell current="components">
      <JsonLd data={galleryJsonLd(description)} />
      <Container className="flex flex-col gap-8 pt-7 pb-16">
        <div className="max-w-form flex flex-col gap-3">
          <h1 className="text-title m-0">{GALLERY_TITLE}</h1>
          <p className="text-lv-text-2 text-lead m-0">
            Every section you can put on a Levuche link in bio page: links,
            video, music, booking, reviews and more. Pick a look and a colour to
            see each one the way your page would show it.
          </p>
          <p className="text-lv-text-2 text-body m-0">
            Like one? Choose <strong>Copy link</strong>, then paste it into{' '}
            <strong>Paste a link</strong> in the Levuche editor, and it’s added
            to your page with the same settings. Your AI assistant can add any
            of them too:{' '}
            <Link href="/agents" className="text-lv-link font-semibold">
              connect your AI assistant
            </Link>
            .
          </p>
          <p className="text-lv-text-2 text-body m-0">
            Setting one up?{' '}
            <Link
              href={`/docs/${SECTION_HELP_FOLDER}`}
              className="text-lv-link font-semibold"
            >
              Read the help for each section
            </Link>
            .
          </p>
        </div>
        <GalleryIndex />
      </Container>
    </SiteShell>
  );
}
