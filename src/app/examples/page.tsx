import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import {
  ControlsPlace,
  ExamplesFrame,
} from '@/components/examples/examples-frame';
import { ExamplesGallery } from '@/components/examples/examples-gallery';
import { JsonLd } from '@/components/json-ld';
import { Container } from '@/components/marketing';
import { SiteShell } from '@/components/site-shell';
import { CATEGORIES, EXAMPLES, examplePath, examplesIn } from '@/lib/examples';
import { layoutPath } from '@/lib/examples/layout-words';
import { newestFirst } from '@/lib/examples/newest';
import { RECIPE_LIST, RECIPES } from '@/lib/examples/recipes';
import { EXAMPLES_DESCRIPTION, examplesJsonLd } from '@/lib/examples/seo';
import { exampleGroups } from '@/lib/examples/side';
import { pageMetadata } from '@/lib/metadata';

export const metadata: Metadata = pageMetadata({
  path: '/examples',
  title: `${EXAMPLES.length} link in bio examples for creators`,
  image: '/og/examples.png',
  description: EXAMPLES_DESCRIPTION,
});

/**
 * The gallery of example pages (src/lib/examples): a grid to filter, drawn
 * in the browser, and under it every example as a plain list of links, so
 * the page's HTML names them all for search engines and AI tools.
 */
export default function ExamplesPage() {
  const groups = exampleGroups();
  return (
    <SiteShell current="examples">
      <JsonLd data={examplesJsonLd()} />
      <Container className="flex flex-col gap-8 pt-7 pb-16">
        <div className="max-w-form flex flex-col gap-3">
          <h1 className="text-title m-0">Link in bio examples</h1>
          <p className="text-lv-text-2 text-lead m-0">
            {EXAMPLES.length} example link in bio pages in {CATEGORIES.length}{' '}
            categories, each built from the sections and themes you get in the
            Levuche editor. Pick what you make, what you want your page to do,
            or light and dark, then open one to see how it’s put together.
          </p>
          <p className="text-lv-text-2 text-body m-0">
            The people and shops are made up. Every page here is one you can
            build yourself, or have your{' '}
            <Link href="/agents" className="text-lv-link font-semibold">
              AI assistant
            </Link>{' '}
            build for you.
          </p>
        </div>

        {/* The fallback is what the page's HTML holds before scripts run. */}
        <Suspense
          fallback={
            <ExamplesFrame
              groups={groups}
              open={null}
              total={EXAMPLES.length}
              controls={<ControlsPlace />}
            >
              <div className="min-h-[900px]" />
            </ExamplesFrame>
          }
        >
          <ExamplesGallery groups={groups} />
        </Suspense>

        <section
          id="layouts"
          aria-labelledby="by-layout"
          className="border-lv-line mt-8 flex scroll-mt-4 flex-col gap-5 border-t pt-10"
        >
          <h2 id="by-layout" className="text-title m-0">
            Examples by layout
          </h2>
          <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(min(100%,300px),1fr))] gap-5 p-0">
            {RECIPE_LIST.map((layout) => (
              <li
                key={layout.id}
                className="bg-lv-surface-2 rounded-card flex flex-col gap-1.5 p-5"
              >
                <h3 className="text-lead m-0 font-semibold">
                  <Link href={layoutPath(layout.id)} className="text-lv-link">
                    {layout.name}
                  </Link>
                </h3>
                <p className="text-body text-lv-text-2 m-0">{layout.summary}</p>
              </li>
            ))}
          </ul>
        </section>

        <section
          aria-labelledby="every-example"
          className="border-lv-line mt-8 flex flex-col gap-6 border-t pt-10"
        >
          <h2 id="every-example" className="text-title m-0">
            Every example, by category
          </h2>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,260px),1fr))] gap-8">
            {CATEGORIES.map((category) => (
              <div key={category.id} className="flex flex-col gap-2">
                <h3 className="text-body m-0 font-bold">
                  <Link
                    href={`/examples/${category.id}`}
                    className="text-lv-text hover:underline"
                  >
                    {category.title}
                  </Link>
                </h3>
                <ul className="text-small m-0 flex list-none flex-col gap-1 p-0">
                  {newestFirst(examplesIn(category.id)).map((example) => (
                    <li key={example.slug}>
                      <Link
                        href={examplePath(example)}
                        prefetch={false}
                        className="text-lv-link underline underline-offset-4"
                      >
                        {example.name}
                      </Link>
                      <span className="text-lv-text-2">
                        {' '}
                        · {RECIPES[example.recipe].name}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      </Container>
    </SiteShell>
  );
}
