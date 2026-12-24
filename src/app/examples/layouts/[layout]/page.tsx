import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ExampleCard } from '@/components/examples/example-card';
import { ExamplePreviews } from '@/components/examples/example-preview';
import { JsonLd } from '@/components/json-ld';
import { Container } from '@/components/marketing';
import { SiteShell } from '@/components/site-shell';
import { CATEGORIES, examplesWith } from '@/lib/examples';
import { exampleCard } from '@/lib/examples/cards';
import {
  layoutBySlug,
  layoutPath,
  LAYOUT_WORDS,
} from '@/lib/examples/layout-words';
import { newestFirst } from '@/lib/examples/newest';
import { RECIPE_LIST, RECIPES } from '@/lib/examples/recipes';
import { layoutJsonLd, layoutMeta } from '@/lib/examples/seo';
import type { RecipeId } from '@/lib/examples/types';
import { galleryEntry, galleryInfo } from '@/lib/gallery';
import { pageMetadata } from '@/lib/metadata';

type Params = { layout: string };

/** One page per layout, made when the site is built. */
export function generateStaticParams(): Params[] {
  return RECIPE_LIST.flatMap(({ id }) => {
    const slug = LAYOUT_WORDS[id]?.slug;
    return slug ? [{ layout: slug }] : [];
  });
}

export const dynamicParams = false;

const find = async (params: Promise<Params>) =>
  layoutBySlug((await params).layout) as RecipeId | undefined;

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const id = await find(params);
  if (!id) return {};
  const meta = layoutMeta(id);
  return pageMetadata({
    path: layoutPath(id),
    title: meta.title,
    description: meta.description,
    image: '/og/examples.png',
  });
}

/**
 * A layout's page (website#453): who it suits, why it works, its sections in
 * order, every example that uses it, by category, and the other layouts.
 */
export default async function ExampleLayoutPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const id = await find(params);
  if (!id) notFound();
  const layout = RECIPES[id];
  const words = LAYOUT_WORDS[id]!;
  const all = examplesWith(id);
  // A plain example of the layout, for its order of sections: later ones
  // (Christmas, columns) may add or drop a section.
  const sections = [...new Set((all[0]?.blocks ?? []).map(({ type }) => type))];
  const groups = CATEGORIES.map((category) => ({
    category,
    examples: newestFirst(
      all.filter((example) => example.category === category.id)
    ),
  })).filter(({ examples }) => examples.length > 0);
  return (
    <SiteShell current="examples">
      <JsonLd data={layoutJsonLd(id)} />
      <Container className="flex flex-col gap-10 pt-7 pb-16">
        <div className="max-w-form flex flex-col gap-3">
          <nav aria-label="Breadcrumb">
            <ol className="text-small m-0 flex list-none flex-wrap gap-1.5 p-0">
              <li>
                <Link href="/examples" className="text-lv-link font-semibold">
                  Example pages
                </Link>
              </li>
              <li aria-hidden className="text-lv-text-2">
                /
              </li>
              <li aria-current="page" className="text-lv-text-2">
                {layout.name}
              </li>
            </ol>
          </nav>
          <h1 className="text-title m-0">{layoutMeta(id).heading}</h1>
          <p className="text-lv-text-2 text-lead m-0">{words.intro}</p>
          <p className="text-lv-text-2 text-body m-0">
            The people and shops are made up, built to show what you can make.
          </p>
        </div>

        <div className="grid gap-8 md:grid-cols-2">
          <section aria-labelledby="why" className="flex flex-col gap-3">
            <h2 id="why" className="text-title m-0">
              Why it works
            </h2>
            <ul className="text-body m-0 flex flex-col gap-2 pl-5">
              {layout.why.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
            <p className="text-body text-lv-text-2 m-0">{words.instead}</p>
          </section>
          <section aria-labelledby="sections" className="flex flex-col gap-3">
            <h2 id="sections" className="text-title m-0">
              Its sections
            </h2>
            <ol className="text-body m-0 flex flex-col gap-2 pl-5">
              {sections.map((type) => (
                <li key={type}>
                  <Link
                    href={`/components/${type}`}
                    className="text-lv-link font-semibold"
                  >
                    {galleryEntry(type)?.name ?? type}
                  </Link>
                  <span className="text-lv-text-2">
                    : {galleryInfo(type)?.summary}
                  </span>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <section aria-labelledby="examples" className="flex flex-col gap-8">
          <h2 id="examples" className="text-title m-0">
            {all.length} example pages with this layout
          </h2>
          <ExamplePreviews from="layout">
            {groups.map(({ category, examples }) => (
              <div key={category.id} className="mb-8 flex flex-col gap-4">
                <h3 className="text-lead m-0 font-semibold">
                  <Link
                    href={`/examples/${category.id}`}
                    className="text-lv-text hover:underline"
                  >
                    {category.title}
                  </Link>
                </h3>
                <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(min(100%,220px),1fr))] gap-5 p-0">
                  {examples.map((example) => (
                    <li key={example.slug} className="min-w-0">
                      <ExampleCard
                        example={exampleCard(example)}
                        headingLevel={4}
                        className="h-full"
                      />
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </ExamplePreviews>
        </section>

        <nav
          aria-labelledby="other-layouts"
          className="border-lv-line flex flex-col gap-4 border-t pt-8"
        >
          <h2 id="other-layouts" className="text-title m-0">
            Other layouts
          </h2>
          <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
            {RECIPE_LIST.filter((other) => other.id !== id).map((other) => (
              <li key={other.id}>
                <Link
                  href={layoutPath(other.id)}
                  className="border-lv-line text-lv-text hover:border-lv-link text-small inline-flex min-h-10 items-center rounded-full border-2 px-4 font-semibold"
                >
                  {other.name}
                </Link>
              </li>
            ))}
            <li>
              <Link
                href="/examples"
                className="text-lv-link text-small inline-flex min-h-10 items-center px-2 font-semibold"
              >
                All examples
              </Link>
            </li>
          </ul>
        </nav>
      </Container>
    </SiteShell>
  );
}
