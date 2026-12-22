import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ExampleCard } from '@/components/examples/example-card';
import { ExamplePreviews } from '@/components/examples/example-preview';
import { JsonLd } from '@/components/json-ld';
import { Container } from '@/components/marketing';
import { SiteShell } from '@/components/site-shell';
import { CATEGORIES, categoryById, examplesIn } from '@/lib/examples';
import { exampleCard } from '@/lib/examples/cards';
import { newestFirst } from '@/lib/examples/newest';
import { RECIPES } from '@/lib/examples/recipes';
import { categoryJsonLd, categoryMeta } from '@/lib/examples/seo';
import { pageMetadata } from '@/lib/metadata';

type Params = { category: string };

/** One page per category, made when the site is built. */
export function generateStaticParams(): Params[] {
  return CATEGORIES.map((category) => ({ category: category.id }));
}

export const dynamicParams = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const category = categoryById((await params).category);
  if (!category) return {};
  const meta = categoryMeta(category);
  return pageMetadata({
    path: `/examples/${category.id}`,
    title: meta.title,
    description: meta.description,
    image: `/og/examples-${category.id}.png`,
  });
}

/**
 * A category of example pages: who they're for, its examples (the newest
 * first), the layouts they use and why each works, and the other categories.
 */
export default async function ExampleCategoryPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const category = categoryById((await params).category);
  if (!category) notFound();
  const meta = categoryMeta(category);
  const catalog = examplesIn(category.id);
  const examples = newestFirst(catalog);
  // The layouts keep the catalog's order: the category's own come first.
  const layouts = [...new Set(catalog.map((example) => example.recipe))].map(
    (id) => RECIPES[id]
  );
  return (
    <SiteShell current="examples">
      <JsonLd data={categoryJsonLd(category)} />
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
                {category.title}
              </li>
            </ol>
          </nav>
          <h1 className="text-title m-0">{meta.heading}</h1>
          <p className="text-lv-text-2 text-lead m-0">{category.intro}</p>
          <p className="text-lv-text-2 text-body m-0">
            The people and shops are made up, built to show what you can make.
          </p>
        </div>

        <section
          aria-labelledby="examples-heading"
          className="flex flex-col gap-5"
        >
          <h2 id="examples-heading" className="text-title m-0">
            {examples.length} example pages
          </h2>
          <ExamplePreviews from="category">
            <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(min(100%,220px),1fr))] gap-5 p-0">
              {examples.map((example) => (
                <li key={example.slug} className="min-w-0">
                  <ExampleCard
                    example={exampleCard(example)}
                    className="h-full"
                  />
                </li>
              ))}
            </ul>
          </ExamplePreviews>
        </section>

        <section
          aria-labelledby="layouts-heading"
          className="flex flex-col gap-5"
        >
          <h2 id="layouts-heading" className="text-title m-0">
            The layouts these pages use
          </h2>
          <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(min(100%,300px),1fr))] gap-5 p-0">
            {layouts.map((layout) => (
              <li
                key={layout.id}
                className="bg-lv-surface-2 rounded-card flex flex-col gap-2 p-5"
              >
                <h3 className="text-lead m-0 font-semibold">{layout.name}</h3>
                <p className="text-body text-lv-text-2 m-0">{layout.summary}</p>
                <ul className="text-body m-0 flex flex-col gap-1 pl-5">
                  {layout.why.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </section>

        <nav
          aria-labelledby="other-categories"
          className="border-lv-line flex flex-col gap-4 border-t pt-8"
        >
          <h2 id="other-categories" className="text-title m-0">
            More example pages
          </h2>
          <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
            {CATEGORIES.filter((other) => other.id !== category.id).map(
              (other) => (
                <li key={other.id}>
                  <Link
                    href={`/examples/${other.id}`}
                    className="border-lv-line text-lv-text hover:border-lv-link text-small inline-flex min-h-10 items-center rounded-full border-2 px-4 font-semibold"
                  >
                    {other.title}
                  </Link>
                </li>
              )
            )}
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
