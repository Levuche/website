import { SparklesIcon } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { GetStarted } from '@/components/auth-buttons';
import { ExampleCard } from '@/components/examples/example-card';
import { ExamplePage } from '@/components/examples/example-page';
import { CopyText } from '@/components/gallery/copy-link';
import { JsonLd } from '@/components/json-ld';
import { Container } from '@/components/marketing';
import { SiteShell } from '@/components/site-shell';
import {
  EXAMPLES,
  categoryById,
  exampleBySlug,
  relatedExamples,
} from '@/lib/examples';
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
    keywords: [
      `${category.title} link in bio example`,
      `${RECIPES[example.recipe].name} link in bio`,
      'link in bio template',
    ],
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
        <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,440px)]">
          <div className="flex flex-col gap-4 lg:sticky lg:top-6 lg:order-2">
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
            <p className="text-body m-0 italic">“{example.tagline}”</p>
            <section
              aria-labelledby="use-it"
              className="bg-lv-surface rounded-card flex flex-col gap-3 p-5"
            >
              <h2 id="use-it" className="text-lead m-0 font-semibold">
                Make a page like this
              </h2>
              <p className="text-body text-lv-text-2 m-0">
                Start your own page, then add these sections and set this theme
                in the editor. Or copy a prompt and your AI agent builds it for
                you with your own words and links.
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <GetStarted />
                <CopyText
                  text={prompt}
                  name={`a prompt to build a page like ${example.name}`}
                  label="Copy prompt for your AI agent"
                  icon={SparklesIcon}
                  copiedTitle="Prompt copied"
                  copied="Paste it into an AI app connected to Levuche."
                />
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
                      className="border-lv-border size-7 rounded-full border"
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
                className="bg-lv-surface text-small rounded-full px-4 py-2 font-semibold"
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
