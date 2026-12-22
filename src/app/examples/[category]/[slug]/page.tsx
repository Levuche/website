import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { GetStarted } from '@/components/auth-buttons';
import { CopyPrompt } from '@/components/examples/copy-prompt';
import { ExampleCard } from '@/components/examples/example-card';
import { ExamplePage } from '@/components/examples/example-page';
import { JsonLd } from '@/components/json-ld';
import { Container } from '@/components/marketing';
import { SiteShell } from '@/components/site-shell';
import {
  EXAMPLES,
  categoryById,
  exampleBySlug,
  relatedExamples,
} from '@/lib/examples';
import { assertExamplesInApp } from '@/lib/examples/app-match';
import { exampleCard } from '@/lib/examples/cards';
import { examplePrompt } from '@/lib/examples/prompt';
import { RECIPES } from '@/lib/examples/recipes';
import { exampleJsonLd, exampleMeta } from '@/lib/examples/seo';
import { themeById, themeFacts } from '@/lib/examples/themes';
import { galleryEntry, galleryInfo } from '@/lib/gallery';
import { goalTitle } from '@/lib/gallery-guide';
import { pageMetadata } from '@/lib/metadata';

type Params = { category: string; slug: string };

/** One page per example, made when the site is built. */
export function generateStaticParams(): Params[] {
  // The build stops here if the app couldn't copy one of them.
  assertExamplesInApp(EXAMPLES);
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
  return pageMetadata({
    path: `/examples/${category.id}/${example.slug}`,
    title: meta.title,
    description: meta.description,
    image: `/og/examples-${category.id}.png`,
  });
}

/** The colours a theme's swatches show, with the editor's names. */
const SWATCHES = [
  ['bg', 'Page'],
  ['surface', 'Cards'],
  ['text', 'Words'],
  ['accent', 'Buttons'],
  ['link', 'Links'],
] as const;

/**
 * One example page: the page itself in a phone or desktop frame, how it's
 * designed (layout, theme, sections in order, each linking to its section's
 * page), who it suits, how to make one like it, and examples like it.
 * Everything on it comes from the catalog in src/lib/examples.
 */
export default async function ExampleDetailPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const found = await find(params);
  if (!found) notFound();
  const { example, category } = found;
  const card = exampleCard(example);
  const theme = themeById(example.theme);
  const recipe = RECIPES[example.recipe];
  const colors = card.theme.colors ?? theme.colors;
  const prompt = examplePrompt(example, card.theme);
  const related = relatedExamples(example, 6).map(exampleCard);
  return (
    <SiteShell current="examples" getStarted={false}>
      <JsonLd data={exampleJsonLd(example, category)} />
      <Container className="flex flex-col gap-12 pt-7 pb-16">
        {/* A tablet or desktop frame takes the whole row, with the facts
            under it, so its words aren't shrunk past reading: beside the
            facts a 1280 px desktop drew at about half size (app#1242). */}
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,440px)] lg:has-[[data-width=desktop]]:grid-cols-1 lg:has-[[data-width=tablet]]:grid-cols-1">
          <div className="flex flex-col gap-4 lg:sticky lg:top-[calc(var(--lv-header-h)+1.5rem)] lg:order-2">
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
                <li>
                  <Link
                    href={`/examples/${category.id}`}
                    className="text-lv-link font-semibold"
                  >
                    {category.title}
                  </Link>
                </li>
              </ol>
            </nav>
            <h1 className="text-title m-0">{example.name}</h1>
            <p className="text-lv-text-2 text-lead m-0">
              An example page for {category.people}, with the {recipe.name}{' '}
              layout and the {theme.name} theme.
            </p>
            <p className="text-lv-text-2 text-body m-0">
              A made-up creator, built to show what you can make.
            </p>
            <p className="text-body m-0 italic">“{example.tagline}”</p>
            <section
              aria-labelledby="use-it"
              className="bg-lv-surface-2 rounded-card flex flex-col gap-3 p-5"
            >
              <h2 id="use-it" className="text-lead m-0 font-semibold">
                Make a page like this
              </h2>
              <p className="text-body text-lv-text-2 m-0">
                Get started and your new page opens as a copy of this one, its
                sample words and pictures included, for you to change to your
                own. Or take its theme only. Or copy a prompt and your AI agent
                builds it for you.
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <GetStarted example={`${example.category}/${example.slug}`} />
                <CopyPrompt prompt={prompt} name={example.name} />
              </div>
              <p className="text-small text-lv-text-2 m-0">
                Not connected yet?{' '}
                <Link href="/agents" className="text-lv-link font-semibold">
                  Connect your AI agent
                </Link>
                .
              </p>
            </section>
          </div>
          <ExamplePage example={card} className="lg:order-1" />
        </div>

        <section aria-labelledby="design" className="flex flex-col gap-6">
          <h2 id="design" className="text-title m-0">
            How it’s designed
          </h2>
          <div className="grid gap-6 md:grid-cols-3">
            <div className="flex flex-col gap-2">
              <h3 className="text-lead m-0 font-semibold">
                Layout: {recipe.name}
              </h3>
              <p className="text-body text-lv-text-2 m-0">{recipe.summary}</p>
              <ul className="text-body m-0 flex flex-col gap-1 pl-5">
                {recipe.why.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </div>
            <div className="flex flex-col gap-2">
              <h3 className="text-lead m-0 font-semibold">
                Theme: {theme.name}
              </h3>
              <p className="text-body text-lv-text-2 m-0">{theme.feel}</p>
              <ul
                aria-label="Colours"
                className="m-0 flex list-none flex-wrap gap-3 p-0"
              >
                {SWATCHES.map(([key, label]) => (
                  <li key={key} className="flex items-center gap-2">
                    <span
                      aria-hidden
                      className="border-lv-line size-7 rounded-full border"
                      style={{ background: colors[key] }}
                    />
                    <span className="text-small">
                      {label}{' '}
                      <span className="text-lv-text-2 font-mono">
                        {colors[key]}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
              <ul className="text-body m-0 flex flex-col gap-1 pl-5">
                {themeFacts(theme).map((fact) => (
                  <li key={fact}>{fact}</li>
                ))}
              </ul>
            </div>
            <div className="flex flex-col gap-2">
              <h3 className="text-lead m-0 font-semibold">
                {example.blocks.length} sections, top to bottom
              </h3>
              <ol className="text-body m-0 flex flex-col gap-2 pl-5">
                {example.blocks.map((block, i) => (
                  <li key={i}>
                    <Link
                      href={`/components/${block.type}`}
                      className="text-lv-link font-semibold"
                    >
                      {galleryEntry(block.type)?.name ?? block.type}
                    </Link>
                    <span className="text-lv-text-2">
                      : {galleryInfo(block.type)?.summary}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        <section aria-labelledby="suits" className="flex flex-col gap-3">
          <h2 id="suits" className="text-title m-0">
            Who it suits
          </h2>
          <p className="text-body m-0 max-w-[65ch]">
            {category.people.charAt(0).toUpperCase() + category.people.slice(1)}
            . {category.summary} It’s laid out to help you:
          </p>
          <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
            {example.goals.map((goal) => (
              <li
                key={goal}
                className="bg-lv-surface-2 text-small rounded-full px-4 py-2 font-semibold"
              >
                {goalTitle(goal)}
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="more" className="flex flex-col gap-5">
          <h2 id="more" className="text-title m-0">
            More like this
          </h2>
          <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(min(100%,200px),1fr))] gap-5 p-0">
            {related.map((other) => (
              <li key={`${other.category}/${other.slug}`} className="min-w-0">
                <ExampleCard example={other} className="h-full" />
              </li>
            ))}
          </ul>
          <Link
            href={`/examples/${category.id}`}
            className="text-lv-link font-semibold"
          >
            All {category.title.toLowerCase()} examples
          </Link>
        </section>
      </Container>
    </SiteShell>
  );
}
