import type { Faq } from '@buildbase/sdk/server';
import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import Link from 'next/link';
import { GetStarted } from '@/components/auth-buttons';
import { FaqList } from '@/components/faq-list';
import { JsonLd } from '@/components/json-ld';
import {
  Container,
  FeatureList,
  Section,
  SectionHeading,
  StepList,
} from '@/components/marketing';
import { NotKept } from '@/components/not-kept';
import { SiteShell } from '@/components/site-shell';
import { ownDomainPrice } from '@/lib/billing';
import { SESSION_COOKIE_NAME } from '@/lib/buildbase';
import {
  BEFORE_YOU_BUY,
  GET_FOUND_DESCRIPTION,
  GET_FOUND_LEAD,
  GET_FOUND_PATH,
  GET_FOUND_STEPS,
  GET_FOUND_TITLE,
  getFoundQuestions,
  OWN_DOMAIN_GIVES,
  ownDomainCost,
  READY_FOR_GOOGLE,
  SKIP_IT,
} from '@/lib/get-found';
import { pageMetadata } from '@/lib/metadata';
import { pricesHere } from '@/lib/prices-here';
import { faqJsonLd } from '@/lib/site-seo';

export const metadata: Metadata = pageMetadata({
  path: GET_FOUND_PATH,
  title: GET_FOUND_TITLE,
  image: '/og/get-found.png',
  description: GET_FOUND_DESCRIPTION,
});

// The own domain's price comes from Buildbase Billing on each request
// (src/lib/billing.ts). The words are in src/lib/get-found.ts.
export const dynamic = 'force-dynamic';

export default async function GetFoundPage() {
  const { addOns, currency } = await pricesHere();
  const price = ownDomainPrice(addOns, currency);
  const questions = getFoundQuestions(price);
  const faqs = questions.map((faq, i) => ({
    ...faq,
    _id: `get-found-faq-${i}`,
    faqId: `get-found-faq-${i}`,
    archived: false,
  })) as unknown as Faq[];
  const faq = faqJsonLd(questions);
  const maybeSignedIn = Boolean(
    (await cookies()).get(SESSION_COOKIE_NAME)?.value
  );

  return (
    // The hero has the button, so the header leaves its own out.
    <SiteShell getStarted={false} maybeSignedIn={maybeSignedIn}>
      {price ? null : <NotKept />}
      {faq ? <JsonLd data={faq} /> : null}
      <section className="pt-hero pb-section overflow-x-clip">
        <Container className="gap-split grid grid-cols-[repeat(auto-fit,minmax(min(100%,340px),1fr))] items-center">
          <div className="flex flex-col gap-5">
            <h1 className="text-display m-0">{GET_FOUND_TITLE}</h1>
            <p className="text-lv-text-2 max-w-form text-lead m-0">
              {GET_FOUND_LEAD}
            </p>
            <div>
              <GetStarted size="lg" label="Make your page" />
            </div>
          </div>
          <SearchExample />
        </Container>
      </section>

      <Section id="ready" tone="surface">
        <Container className="flex flex-col gap-8">
          <SectionHeading>
            Ready for Google from the day you publish
          </SectionHeading>
          <FeatureList features={[...READY_FOR_GOOGLE]} />
          <p className="text-lv-text-2 text-body m-0">
            All of this comes with every page. There’s nothing to add.
          </p>
        </Container>
      </Section>

      <Section id="own-domain">
        <Container className="flex flex-col gap-8">
          <div className="flex max-w-[60ch] flex-col gap-3">
            <SectionHeading>Make the address yours</SectionHeading>
            <p className="text-lv-text-2 text-lead m-0" data-own-domain-cost>
              {ownDomainCost(price)}
            </p>
          </div>
          <FeatureList features={[...OWN_DOMAIN_GIVES]} />
        </Container>
      </Section>

      <Section id="before-you-buy" tone="surface">
        <Container className="flex max-w-[48rem] flex-col gap-5">
          <SectionHeading>Good to know before you buy one</SectionHeading>
          <ul className="text-body m-0 flex list-disc flex-col gap-3 ps-5 leading-relaxed">
            {BEFORE_YOU_BUY.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
          <p className="border-lv-line text-body m-0 border-t pt-5 leading-relaxed">
            {SKIP_IT}
          </p>
        </Container>
      </Section>

      <Section id="how">
        <Container className="flex flex-col gap-10">
          <SectionHeading>How it works</SectionHeading>
          <StepList steps={[...GET_FOUND_STEPS]} />
          <p className="text-body m-0">
            <Link href="/pricing" className="text-lv-link font-semibold">
              See what a page costs
            </Link>
          </p>
        </Container>
      </Section>

      <Section id="questions" tone="surface">
        <Container className="flex max-w-[48rem] flex-col gap-4">
          <SectionHeading>Questions</SectionHeading>
          <FaqList faqs={faqs} openFirst />
        </Container>
      </Section>
    </SiteShell>
  );
}

/**
 * One made-up creator's page in a search, at a levuche.page address and at
 * an own domain. Drawn in our own look, never as Google's page, and at
 * yourname addresses: a real handle or domain could be someone's.
 */
function SearchExample() {
  return (
    <figure className="m-0 flex flex-col gap-4" data-search-example>
      <SearchResult label="With every page" address="yourname.levuche.page" />
      <SearchResult label="With your own domain" address="yourname.com" own />
      <figcaption className="text-lv-text-3 text-small leading-relaxed">
        Example. Google picks the name, words and icon it shows.
      </figcaption>
    </figure>
  );
}

function SearchResult({
  label,
  address,
  own = false,
}: {
  label: string;
  address: string;
  own?: boolean;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <p className="text-lv-text-2 text-small m-0 font-semibold">{label}</p>
      <div
        className={
          own
            ? 'bg-lv-surface border-primary rounded-card flex min-w-0 flex-col gap-2 border-2 p-5'
            : 'bg-lv-surface border-lv-line rounded-card flex min-w-0 flex-col gap-2 border p-5'
        }
      >
        <div className="flex min-w-0 items-center gap-3">
          <span
            aria-hidden
            className="bg-lv-brand text-lv-on-brand text-small flex size-8 shrink-0 items-center justify-center rounded-full font-bold"
          >
            Y
          </span>
          <span className="flex min-w-0 flex-col">
            <span className="text-small font-semibold">Your Name</span>
            <span className="text-lv-text-2 text-small [overflow-wrap:anywhere]">
              {address}
            </span>
          </span>
        </div>
        <p className="text-lv-link text-lead m-0 font-semibold">
          Your Name, wedding photographer in Pune
        </p>
        <p className="text-lv-text-2 text-small m-0 leading-relaxed">
          See my work, my prices and the dates I still have free this year.
        </p>
      </div>
    </div>
  );
}
