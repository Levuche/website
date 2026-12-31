import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { homeFonts } from '@/app/home-fonts';
import { ExampleCard } from '@/components/examples/example-card';
import { FaqList } from '@/components/faq-list';
import { JsonLd } from '@/components/json-ld';
import { Container, Section } from '@/components/marketing';
import { NotKept } from '@/components/not-kept';
import { SiteShell } from '@/components/site-shell';
import { ToolDesk } from '@/components/tools/tool-desk';
import { ToolPicture } from '@/components/tools/tool-picture';
import { Button } from '@/components/ui/button';
import { SESSION_COOKIE_NAME } from '@/lib/buildbase';
import { exampleBySlug } from '@/lib/examples';
import { exampleCard } from '@/lib/examples/cards';
import { NOT_FOUND_METADATA, pageMetadata } from '@/lib/metadata';
import { faqJsonLd } from '@/lib/site-seo';
import { factsFor } from '@/lib/tools/facts-here';
import { toolsHere } from '@/lib/tools/here';
import { relatedTools, TOOL_GROUPS, toolBySlug } from '@/lib/tools/pages';
import { toolPath, TOOLS_PATH } from '@/lib/tools/paths';
import { toolImage, toolImageAlt, toolJsonLd } from '@/lib/tools/seo';

type Params = { params: Promise<{ slug: string }> };

// Levuche's price and the visitor's currency are read on each request, and
// the page is kept near the visitor for each currency (page-cache.ts).
export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const tool = toolBySlug((await params).slug);
  if (!tool) return NOT_FOUND_METADATA;
  return pageMetadata({
    path: toolPath(tool.slug),
    title: tool.title,
    description: tool.description,
    image: toolImage(tool),
    imageAlt: toolImageAlt(tool),
  });
}

const link = 'text-lv-link underline underline-offset-4';

/** One free tool: its form, its answer, and the page the answer becomes. */
export default async function ToolPage({ params }: Params) {
  const tool = toolBySlug((await params).slug);
  if (!tool) notFound();
  const [{ currency, once, price }, facts] = await Promise.all([
    toolsHere(),
    factsFor(tool.slug),
  ]);
  const examples = tool.examples.pages.flatMap((page) => {
    const [category, slug] = page.split('/');
    return exampleBySlug(category, slug) ?? [];
  });
  const related = relatedTools(tool);
  const faq = faqJsonLd(tool.questions.items);
  const maybeSignedIn = Boolean(
    (await cookies()).get(SESSION_COOKIE_NAME)?.value
  );

  return (
    // Keep this page is the one action, so the header leaves its own out.
    <SiteShell current="tools" getStarted={false} maybeSignedIn={maybeSignedIn}>
      {price ? null : <NotKept />}
      <JsonLd data={toolJsonLd(tool)} />
      {faq ? <JsonLd data={faq} /> : null}
      <Container className={`${homeFonts} pb-section pt-6`}>
        <nav aria-label="Breadcrumb" className="text-small text-lv-text-3">
          <ol className="m-0 flex list-none flex-wrap items-center gap-x-2 p-0">
            <li>
              <Link
                href={TOOLS_PATH}
                className={`${link} inline-flex min-h-8 items-center`}
              >
                Free tools
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li>{TOOL_GROUPS[tool.group]}</li>
          </ol>
        </nav>
        <h1 className="text-title sm:text-display m-0 mt-2">{tool.name}</h1>
        <p className="text-lead text-lv-text-2 max-w-measure m-0 mt-3 mb-7">
          {tool.lead}
        </p>
        <ToolDesk
          key={tool.slug}
          slug={tool.slug}
          currency={currency}
          once={once}
          price={price}
          facts={facts}
        >
          <div className="flex flex-col gap-4">
            <h2 className="text-title m-0">{tool.how.title}</h2>
            <p className="text-lead text-lv-text-2 max-w-form m-0">
              {tool.how.text}
            </p>
            <p className="text-body max-w-form m-0 leading-relaxed">
              {tool.guide.before}{' '}
              <Link href={tool.guide.path} className={link}>
                {tool.guide.title}
              </Link>{' '}
              {tool.guide.after}
            </p>
          </div>
        </ToolDesk>
      </Container>

      <Section tone="surface" aria-labelledby="tips">
        <Container className="flex flex-col gap-8">
          <h2 id="tips" className="text-title m-0">
            {tool.tips.title}
          </h2>
          <ul className="m-0 grid list-none gap-x-10 gap-y-8 p-0 md:grid-cols-3">
            {tool.tips.items.map((tip) => (
              <li key={tip.title} className="flex flex-col gap-2">
                <h3 className="text-lead m-0 font-semibold">{tip.title}</h3>
                <p className="text-body text-lv-text-2 m-0 leading-relaxed">
                  {tip.text}
                </p>
              </li>
            ))}
          </ul>
        </Container>
      </Section>

      <Section aria-labelledby="examples">
        <Container className="grid items-center gap-x-12 gap-y-8 max-lg:grid-cols-[minmax(0,1fr)] lg:grid-cols-[1.1fr_2fr]">
          <div className="flex min-w-0 flex-col items-start gap-4">
            <h2 id="examples" className="text-title m-0">
              {tool.examples.title}
            </h2>
            <p className="text-lead text-lv-text-2 max-w-form m-0">
              {tool.examples.text}
            </p>
            <Button
              asChild
              variant="outline"
              className="max-w-full py-2 text-center whitespace-normal"
            >
              <Link href={tool.examples.all.href}>
                {tool.examples.all.label}
              </Link>
            </Button>
          </div>
          <div className="mx-auto grid w-full max-w-[320px] gap-5 min-[480px]:max-w-[640px] min-[480px]:grid-cols-2 sm:gap-6">
            {examples.map((example) => (
              <ExampleCard key={example.slug} example={exampleCard(example)} />
            ))}
          </div>
        </Container>
      </Section>

      <Section tone="surface">
        <Container className="grid gap-x-16 gap-y-12 lg:grid-cols-[1.4fr_1fr]">
          <section aria-labelledby="questions" className="flex flex-col gap-6">
            <h2 id="questions" className="text-title m-0">
              {tool.questions.title}
            </h2>
            <FaqList faqs={tool.questions.items} openFirst />
          </section>
          <section aria-labelledby="more-tools" className="flex flex-col gap-6">
            <h2 id="more-tools" className="text-title m-0">
              More free tools
            </h2>
            <ul className="m-0 flex list-none flex-col gap-5 p-0">
              {related.map((other) => (
                <li
                  key={other.slug}
                  className="group relative grid grid-cols-[112px_minmax(0,1fr)] items-center gap-4"
                >
                  <ToolPicture
                    tool={other}
                    className="rounded-tile aspect-[7/5]"
                  />
                  <div>
                    <Link
                      href={toolPath(other.slug)}
                      className="text-lead text-lv-text font-semibold no-underline group-hover:underline after:absolute after:inset-0"
                    >
                      {other.name}
                    </Link>
                    <p className="text-body text-lv-text-2 m-0 mt-0.5">
                      {other.line}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
            <p className="m-0">
              <Link
                href={TOOLS_PATH}
                className={`${link} inline-flex min-h-11 items-center font-semibold`}
              >
                See all free tools
              </Link>
            </p>
          </section>
        </Container>
      </Section>
    </SiteShell>
  );
}
