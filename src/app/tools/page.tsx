import type { Metadata } from 'next';
import Link from 'next/link';
import { JsonLd } from '@/components/json-ld';
import { Container } from '@/components/marketing';
import { NotKept } from '@/components/not-kept';
import { SiteShell } from '@/components/site-shell';
import { ToolPicture } from '@/components/tools/tool-picture';
import { pageMetadata } from '@/lib/metadata';
import { absoluteUrl } from '@/lib/site';
import { answerTo, currencyFor, type Calculator } from '@/lib/tools/calculator';
import { CALCULATORS } from '@/lib/tools/calculators';
import { toolsHere } from '@/lib/tools/here';
import { TOOL_GROUPS, TOOLS, type ToolGroup } from '@/lib/tools/pages';
import { toolPath, TOOLS_PATH } from '@/lib/tools/paths';

const TITLE = 'Free tools for people who sell from one link';

export const metadata: Metadata = pageMetadata({
  path: TOOLS_PATH,
  title: TITLE,
  description:
    'Free price calculators, a price list maker, a WhatsApp link maker and more. No account. Turn any answer into a page people can order from.',
  image: '/og/tools.png',
});

// Its sample answers and Levuche's price are in the visitor's currency.
export const dynamic = 'force-dynamic';

/** Every free tool, each with a sample answer. */
export default async function ToolsPage() {
  const { currency, once, price } = await toolsHere();
  return (
    <SiteShell current="tools">
      {price ? null : <NotKept />}
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'ItemList',
          name: TITLE,
          itemListElement: TOOLS.map((tool, at) => ({
            '@type': 'ListItem',
            position: at + 1,
            name: tool.name,
            url: absoluteUrl(toolPath(tool.slug)),
          })),
        }}
      />
      <Container className="pt-hero pb-section flex flex-col gap-12">
        <div className="flex flex-col gap-4">
          <h1 className="text-display m-0 max-w-[20ch]">{TITLE}</h1>
          <p className="text-lead text-lv-text-2 max-w-measure m-0">
            Work out a price, make a list or a link, and send it today. You
            don’t need an account, and any answer can become a page of your own.
          </p>
        </div>
        {(Object.keys(TOOL_GROUPS) as ToolGroup[]).map((group) => (
          <section
            key={group}
            aria-labelledby={`tools-${group}`}
            className="flex flex-col gap-5"
          >
            <h2 id={`tools-${group}`} className="text-title m-0">
              {TOOL_GROUPS[group]}
            </h2>
            <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(min(100%,300px),1fr))] gap-5 p-0">
              {TOOLS.filter((tool) => tool.group === group).map((tool) => {
                const calculator: Calculator = CALCULATORS[tool.slug];
                const { big } = answerTo(
                  calculator,
                  {},
                  currencyFor(calculator, currency, once),
                  once
                );
                return (
                  <li
                    key={tool.slug}
                    className="group bg-lv-surface border-lv-line rounded-card hover:shadow-lift relative flex flex-col overflow-hidden border transition-shadow"
                  >
                    <ToolPicture tool={tool} className="aspect-[2/1]" />
                    <div className="flex flex-1 flex-col gap-1 p-5">
                      <h3 className="text-lead m-0 font-semibold">
                        <Link
                          href={toolPath(tool.slug)}
                          className="text-lv-text no-underline group-hover:underline after:absolute after:inset-0"
                        >
                          {tool.name}
                        </Link>
                      </h3>
                      <p className="text-body text-lv-text-2 m-0 mb-3">
                        {tool.line}
                      </p>
                      <p className="text-body border-lv-line mt-auto mb-0 flex flex-wrap justify-between gap-x-4 border-t pt-3">
                        <span className="text-lv-text-2">{tool.sample}</span>
                        <span className="font-semibold tabular-nums">
                          {calculator.sample ?? big}
                        </span>
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
        <p className="text-lead text-lv-text-2 max-w-measure m-0">
          Any answer can become a page of your own.{' '}
          {price
            ? `Free to build, then ${price} once when you publish.`
            : 'Free to build. You pay once, when you publish.'}{' '}
          <Link
            href="/examples"
            className="text-lv-link underline underline-offset-4"
          >
            See example pages
          </Link>
        </p>
      </Container>
    </SiteShell>
  );
}
