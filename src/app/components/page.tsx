import type { Metadata } from 'next';
import Link from 'next/link';
import { GalleryIndex } from '@/components/gallery/gallery-index';
import { Container } from '@/components/marketing';
import { SiteShell } from '@/components/site-shell';
import { pageMetadata } from '@/lib/metadata';

export const metadata: Metadata = pageMetadata({
  path: '/components',
  title: 'Every section for your page',
  image: '/og/components.png',
  description:
    'See every section you can add to a Levuche page, in every look and colour. Copy one’s link and paste it into the editor to add it.',
});

/**
 * The component gallery: every section the Levuche editor offers, drawn in a
 * theme the visitor picks, each with a link to copy into the editor (see
 * src/lib/gallery.ts). Each section's variations are on /components/<id>.
 */
export default function ComponentsPage() {
  return (
    <SiteShell current="components">
      <Container className="flex flex-col gap-8 pt-7 pb-16">
        <div className="max-w-form flex flex-col gap-3">
          <h1 className="text-title m-0">Every section for your page</h1>
          <p className="text-lv-text-2 text-lead m-0">
            Here’s everything you can put on a Levuche page. Pick a look and a
            colour to see each section the way your page would show it.
          </p>
          <p className="text-lv-text-2 text-body m-0">
            Like one? Choose <strong>Copy link</strong>, then paste it into{' '}
            <strong>Paste a link</strong> in the Levuche editor, and it’s added
            to your page with the same settings. Your AI agent can add any of
            them too:{' '}
            <Link href="/agents" className="text-lv-link font-semibold">
              connect your AI agent
            </Link>
            .
          </p>
        </div>
        <GalleryIndex />
      </Container>
    </SiteShell>
  );
}
