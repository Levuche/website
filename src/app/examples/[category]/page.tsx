import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { ExampleCard } from '@/components/examples/example-card';
import { ExamplePreviews } from '@/components/examples/example-preview';
import { ExamplesBrowser } from '@/components/examples/examples-browser';
import {
  ControlsPlace,
  EXAMPLE_GRID,
  ExamplesFrame,
} from '@/components/examples/examples-frame';
import { JsonLd } from '@/components/json-ld';
import { Container } from '@/components/marketing';
import { SiteShell } from '@/components/site-shell';
import {
  CATEGORIES,
  categoryById,
  EXAMPLES,
  exampleBySlug,
  examplePath,
  examplesIn,
} from '@/lib/examples';
import { exampleCard } from '@/lib/examples/cards';
import { CATEGORY_WORDS } from '@/lib/examples/category-words';
import { layoutPath } from '@/lib/examples/layout-words';
import { newestFirst } from '@/lib/examples/newest';
import { RECIPES } from '@/lib/examples/recipes';
import { categoryJsonLd, categoryMeta } from '@/lib/examples/seo';
import { exampleGroups } from '@/lib/examples/side';
import { galleryEntry } from '@/lib/gallery';
import { pageMetadata } from '@/lib/metadata';
import { faqJsonLd } from '@/lib/site-seo';
import { toolsForCategory } from '@/lib/tools/pages';
import { toolPath } from '@/lib/tools/paths';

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

const link = 'text-lv-link font-semibold';

/**
 * A category of example pages, for people who search for a link in bio page
 * of their kind (website#447): who they're for, its examples (the newest
 * first) beside the side list of categories, the three to open first, what
 * to put on such a page, the layouts they use and why each works, five
 * questions and what to read next. Its words are in src/lib/examples/category-words.ts.
 */
export default async function ExampleCategoryPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const category = categoryById((await params).category);
  if (!category) notFound();
  const meta = categoryMeta(category);
  const words = CATEGORY_WORDS[category.id];
  const best = (words?.best ?? []).flatMap(({ slug, why }) => {
    const example = exampleBySlug(category.id, slug);
    return example ? [{ example, why }] : [];
  });
  const faq = words ? faqJsonLd(words.faqs) : null;
  const catalog = examplesIn(category.id);
  const examples = newestFirst(catalog).map(exampleCard);
  const groups = exampleGroups();
  // The layouts keep the catalog's order: the category's own come first.
  const layouts = [...new Set(catalog.map((example) => example.recipe))].map(
    (id) => RECIPES[id]
  );
  // Over the cards, while nothing is searched or picked.
  const intro = (
    <>
      {best.length > 0 ? (
        <section aria-labelledby="best-heading" className="flex flex-col gap-5">
          <h2 id="best-heading" className="text-title m-0">
            Three to open first
          </h2>
          <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(min(100%,240px),1fr))] gap-5 p-0">
            {best.map(({ example, why }) => (
              <li
                key={example.slug}
                className="bg-lv-surface-2 rounded-card flex flex-col gap-2 p-5"
              >
                <h3 className="text-lead m-0 font-semibold">
                  <Link href={examplePath(example)} className="text-lv-link">
                    {example.name}
                  </Link>
                </h3>
                <p className="text-body text-lv-text-2 m-0">{why}</p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </>
  );
  return (
    <SiteShell current="examples">
      <JsonLd data={categoryJsonLd(category)} />
      {faq ? <JsonLd data={faq} /> : null}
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
          {words ? (
            <p className="text-lv-text-2 text-body m-0">{words.suits}</p>
          ) : null}
          <p className="text-lv-text-2 text-body m-0">
            The people and shops are made up, built to show what you can make.
          </p>
        </div>

        {/* The fallback is what the page's HTML holds before scripts run:
            every example, as cards. */}
        <Suspense
          fallback={
            <ExamplesFrame
              groups={groups}
              open={category.id}
              total={EXAMPLES.length}
              controls={<ControlsPlace />}
            >
              {intro}
              <h2 className="text-title m-0">Examples</h2>
              <p className="text-lv-text-2 text-body m-0">
                {examples.length} example pages
              </p>
              <ExamplePreviews from="category">
                <ul className={EXAMPLE_GRID}>
                  {examples.map((example) => (
                    <li key={example.slug} className="min-w-0">
                      <ExampleCard example={example} className="h-full" />
                    </li>
                  ))}
                </ul>
              </ExamplePreviews>
            </ExamplesFrame>
          }
        >
          <ExamplesBrowser
            examples={examples}
            groups={groups}
            category={category.id}
            total={EXAMPLES.length}
            from="category"
            perPage={48}
            headingLevel={3}
          >
            {intro}
          </ExamplesBrowser>
        </Suspense>

        {words ? (
          <section
            aria-labelledby="advice-heading"
            className="flex flex-col gap-5"
          >
            <h2 id="advice-heading" className="text-title m-0">
              What to put on your page
            </h2>
            <ol className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(min(100%,340px),1fr))] gap-x-8 gap-y-6 p-0">
              {words.advice.map((item) => (
                <li key={item.title} className="flex flex-col gap-1.5">
                  <h3 className="text-lead m-0 font-semibold">{item.title}</h3>
                  <p className="text-body text-lv-text-2 m-0 leading-relaxed">
                    {item.text}
                  </p>
                  <p className="text-small m-0">
                    {item.sections.length === 1 ? 'Section' : 'Sections'}:{' '}
                    {item.sections.map((id, i) => (
                      <span key={id}>
                        {i > 0 ? ', ' : ''}
                        <Link href={`/components/${id}`} className={link}>
                          {galleryEntry(id)?.name ?? id}
                        </Link>
                      </span>
                    ))}
                  </p>
                </li>
              ))}
            </ol>
          </section>
        ) : null}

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
                <h3 className="text-lead m-0 font-semibold">
                  <Link href={layoutPath(layout.id)} className="text-lv-link">
                    {layout.name}
                  </Link>
                </h3>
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

        {words ? (
          <section aria-labelledby="questions" className="flex flex-col gap-5">
            <h2 id="questions" className="text-title m-0">
              Questions
            </h2>
            <div className="max-w-form flex flex-col gap-6">
              {words.faqs.map((item) => (
                <div key={item.question} className="flex flex-col gap-1.5">
                  <h3 className="text-lead m-0 font-semibold">
                    {item.question}
                  </h3>
                  <p className="text-body text-lv-text-2 m-0 leading-relaxed">
                    {item.answer}
                  </p>
                </div>
              ))}
            </div>
          </section>
        ) : null}

        {words ? (
          <section aria-labelledby="next" className="flex flex-col gap-3">
            <h2 id="next" className="text-title m-0">
              Before you start
            </h2>
            <ul className="text-body m-0 flex flex-col gap-2 pl-5">
              <li>
                <Link href={words.guide.path} className={link}>
                  {words.guide.title}
                </Link>
              </li>
              {toolsForCategory(category.id).map((tool) => (
                <li key={tool.slug}>
                  <Link href={toolPath(tool.slug)} className={link}>
                    {tool.name}
                  </Link>
                  . {tool.line}
                </li>
              ))}
              <li>
                <Link href="/components" className={link}>
                  Every section you can add to your page
                </Link>
              </li>
              <li>
                <Link href="/pricing" className={link}>
                  What a page costs
                </Link>
                . Building one is free, and you pay when you publish.
              </li>
            </ul>
          </section>
        ) : null}
      </Container>
    </SiteShell>
  );
}
