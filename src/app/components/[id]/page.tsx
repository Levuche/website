import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { DocFeedback } from '@/components/content/doc-feedback';
import { ComponentStudio } from '@/components/gallery/component-studio';
import { SectionGuide } from '@/components/gallery/section-guide';
import { SectionParts } from '@/components/gallery/section-parts';
import { SectionUse } from '@/components/gallery/section-use';
import { Container } from '@/components/marketing';
import { JsonLd } from '@/components/json-ld';
import { SiteShell } from '@/components/site-shell';
import {
  GALLERY,
  galleryEntry,
  galleryInfo,
  sectionTitle,
} from '@/lib/gallery';
import { sectionJsonLd, sectionMeta } from '@/lib/gallery-seo';
import { pageMetadata } from '@/lib/metadata';
import { sectionHelpPath } from '@/lib/section-help';

type Params = { id: string };

/** One page per section, made when the site is built. */
export function generateStaticParams(): Params[] {
  return GALLERY.map((entry) => ({ id: entry.id }));
}

export const dynamicParams = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { id } = await params;
  const meta = sectionMeta(id);
  if (!meta) return {};
  return pageMetadata({
    path: `/components/${id}`,
    title: meta.title,
    description: meta.description,
    keywords: meta.keywords,
    image: meta.image,
    types: {
      'application/json': '/components.json',
      // Its Markdown twin, for agents (#208).
      'text/markdown': `/components/${id}.md`,
    },
  });
}

/**
 * A section's page: its title beside a live version to change and copy or
 * hand to an AI agent (website#436), what it's for, how to add it, its
 * settings, the section with each value of each setting, in every look and
 * colour, and the part names its custom style can reach. Opened from a
 * copied link, it shows that link's settings.
 */
export default async function ComponentPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { id } = await params;
  const entry = galleryEntry(id);
  if (!entry) notFound();
  return (
    <SiteShell current="components">
      <JsonLd data={sectionJsonLd(id)} />
      <Container className="flex flex-col gap-8 pt-7 pb-16">
        <ComponentStudio
          id={id}
          intro={
            <div className="max-w-form flex flex-col gap-3">
              <Link
                href="/components"
                className="text-lv-link text-small font-semibold"
              >
                Every section
              </Link>
              <h1 className="text-title m-0">{sectionTitle(entry)}</h1>
              <p className="text-lv-text-2 text-lead m-0">
                {galleryInfo(id)?.summary}.
              </p>
              {entry.title ? (
                <p className="text-lv-text-2 text-body m-0" data-editor-name>
                  In the Levuche editor it’s called{' '}
                  <strong>{entry.name}</strong>.
                </p>
              ) : null}
              <p className="text-lv-text-2 text-body m-0">
                Change the settings, then choose <strong>Copy link</strong> and
                paste it into <strong>Paste a link</strong> in the Levuche
                editor, or copy a prompt for your AI assistant.
              </p>
              {/* Its written help, read live from Buildbase (#211). */}
              <p className="text-lv-text-2 text-body m-0">
                <Link
                  href={sectionHelpPath(id)}
                  prefetch={false}
                  className="text-lv-link font-semibold"
                >
                  How to set up {entry.name}
                </Link>
                , with fixes for common problems and answers to common
                questions.
              </p>
            </div>
          }
          about={
            <>
              <SectionGuide id={id} />
              <SectionUse id={id} />
            </>
          }
        />
        <SectionParts id={id} />
        <div className="max-w-article w-full">
          <DocFeedback page={`/components/${id}`} />
        </div>
      </Container>
    </SiteShell>
  );
}
