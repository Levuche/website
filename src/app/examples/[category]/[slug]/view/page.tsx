import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { preload } from 'react-dom';
import { XIcon } from 'lucide-react';
import { GetStarted } from '@/components/auth-buttons';
import { ExampleDrawn } from '@/components/examples/example-drawn';
import {
  EXAMPLES,
  categoryById,
  exampleBySlug,
  examplePath,
} from '@/lib/examples';
import { exampleCard } from '@/lib/examples/cards';
import { firstPictures } from '@/lib/examples/first-pictures';
import { exampleImage, exampleImageAlt, exampleMeta } from '@/lib/examples/seo';
import { pageMetadata } from '@/lib/metadata';

/*
 * An example full screen: only the example, as a visitor would see the
 * creator's page, with a small label that says it's an example and offers
 * to make one like it. Opened from the preview window's Full screen. Not
 * for search: the example's own page is the one to index (its canonical).
 */

type Params = { category: string; slug: string };

export function generateStaticParams(): Params[] {
  return EXAMPLES.map((example) => ({
    category: example.category,
    slug: example.slug,
  }));
}

export const dynamicParams = false;

async function find(params: Promise<Params>) {
  const { category: id, slug } = await params;
  const example = exampleBySlug(id, slug);
  const category = categoryById(id);
  return example && category ? { example, category } : null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const found = await find(params);
  if (!found) return {};
  const { example, category } = found;
  const meta = exampleMeta(example, category);
  return {
    ...pageMetadata({
      path: examplePath(example),
      title: `${example.name}, full screen`,
      description: meta.description,
      image: exampleImage(example),
      imageAlt: exampleImageAlt(example),
    }),
    robots: { index: false, follow: true },
  };
}

export default async function ExampleFullScreenPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const found = await find(params);
  if (!found) notFound();
  const { example } = found;
  const card = exampleCard(example);
  // Asked for before the script that draws the page.
  for (const src of firstPictures(card.blocks)) preload(src, { as: 'image' });
  const id = `${example.category}/${example.slug}`;
  return (
    <main data-testid="example-full-screen" className="min-h-dvh">
      <h1 className="sr-only">{example.name}, an example page full screen</h1>
      <ExampleDrawn example={card} className="min-h-dvh pb-28" />
      <div
        role="complementary"
        aria-label="About this example"
        className="bg-lv-surface text-lv-text border-lv-line fixed bottom-4 left-1/2 z-40 flex max-w-[calc(100vw-2rem)] -translate-x-1/2 items-center gap-2 rounded-full border py-1.5 pr-1.5 pl-4 shadow-xl"
      >
        <span className="text-small font-semibold whitespace-nowrap">
          Example
        </span>
        <GetStarted
          example={id}
          label="Make one like this"
          className="rounded-full whitespace-nowrap"
        />
        <Link
          href={examplePath(example)}
          aria-label="Leave full screen"
          className="text-lv-text hover:bg-lv-surface-2 focus-visible:outline-lv-focus inline-flex size-11 shrink-0 items-center justify-center rounded-full focus-visible:outline-2"
        >
          <XIcon aria-hidden className="size-5" />
        </Link>
      </div>
    </main>
  );
}
