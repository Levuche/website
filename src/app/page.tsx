import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import Link from 'next/link';
import { ArticleHtml } from '@/components/article-html';
import { GetStarted } from '@/components/auth-buttons';
import { FaqList } from '@/components/faq-list';
import { JsonLd } from '@/components/json-ld';
import { HeroExamplesLazy } from '@/components/examples/hero-examples-lazy';
import { HeroPlatforms } from '@/components/hero-platforms';
import { HomeExamplesLazy } from '@/components/examples/home-examples-lazy';
import { HomeExamplesList } from '@/components/examples/home-examples-list';
import { HomeShowcaseLazy } from '@/components/home-showcase-lazy';
import { HomeShowcaseList } from '@/components/home-showcase-list';
import { ShowcaseCard } from '@/components/showcases/showcase-card';
import { SiteShell } from '@/components/site-shell';
import { Testimonials } from '@/components/testimonials';
import { FromTheBlog } from '@/components/content/from-the-blog';
import { Card } from '@/components/ui/card';
import {
  Container,
  FeatureList,
  Section,
  SectionHeading,
  StepList,
} from '@/components/marketing';
import { addOnOffer, getAddOns, type Offer } from '@/lib/billing';
import {
  CONTENT,
  getCollection,
  getContentTree,
  getFaqs,
  getTestimonials,
} from '@/lib/content';
import { SESSION_COOKIE_NAME } from '@/lib/buildbase';
import { exampleCard } from '@/lib/examples/cards';
import { heroExamples } from '@/lib/examples/hero';
import {
  HERO_HEADLINE,
  HERO_PRICE_LINE,
  HOME_DESCRIPTION,
} from '@/lib/hero-copy';
import { pageMetadata } from '@/lib/metadata';
import { oncePer } from '@/lib/page-choice';
import { getShowcases } from '@/lib/showcases';
import { absoluteUrl, site, youtubeUrl } from '@/lib/site';
import { SELLER_FEE_LINE } from '@/lib/seller-fee';
import { faqJsonLd, websiteJsonLd } from '@/lib/site-seo';

export const metadata: Metadata = pageMetadata({
  path: '/',
  title: 'Levuche: Link in bio for everything you share and sell',
  absoluteTitle: true,
  description: HOME_DESCRIPTION,
});

const organization = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: site.name,
  url: absoluteUrl('/'),
  logo: absoluteUrl('/levuche-icon-512.png'),
  sameAs: [youtubeUrl],
  parentOrganization: {
    '@type': 'Organization',
    name: site.owner.name,
    url: site.owner.url,
    founder: { '@type': 'Person', name: site.owner.founder },
  },
};

// The steps, features, testimonials and questions come from Buildbase
// Content, and the pricing card from Buildbase Billing, on each request (see src/lib/content.ts and docs/BUILDBASE.md).
// A section with nothing in Buildbase is left out.
export const dynamic = 'force-dynamic';

type Item = { title?: string; body?: string; order?: number };

export default async function HomePage() {
  const [steps, features, addOns, testimonials, faqs, showcases, blog] =
    await Promise.all([
      getCollection<Item>(CONTENT.collections.homeSteps),
      getCollection<Item>(CONTENT.collections.homeFeatures),
      getAddOns(),
      getTestimonials(),
      getFaqs(CONTENT.faqs.home),
      getShowcases(),
      getContentTree('blogs'),
    ]);
  // Only a visitor who sent a session cookie can turn out signed in, so
  // only their header holds the Dashboard button's place while that's
  // checked. A hint for the layout, never for access.
  const maybeSignedIn = Boolean(
    (await cookies()).get(SESSION_COOKIE_NAME)?.value
  );
  // The home card shows the first add-on on sale (Buildbase Billing).
  const offer =
    addOns.map(addOnOffer).find((o): o is Offer => o !== null && !o.extra) ??
    null;

  const faq = faqJsonLd(faqs);

  return (
    // Get started shows once at a time: the hero's (so not the header's
    // too, right above it), then the pricing card's further down.
    <SiteShell getStarted={false} maybeSignedIn={maybeSignedIn}>
      <JsonLd data={organization} />
      <JsonLd data={websiteJsonLd()} />
      {faq ? <JsonLd data={faq} /> : null}

      <section className="pt-hero pb-section overflow-x-clip">
        <Container className="gap-split grid grid-cols-[repeat(auto-fit,minmax(min(100%,340px),1fr))] items-center">
          <div className="flex flex-col gap-5">
            <h1 className="text-display m-0">{HERO_HEADLINE}</h1>
            <HeroPlatforms className="text-lv-text-2 max-w-form text-lead m-0" />
            <p className="text-lv-text-2 text-body m-0">{HERO_PRICE_LINE}</p>
            <div>
              <GetStarted size="lg" />
            </div>
          </div>
          <div className="flex justify-center">
            <HeroExamplesLazy examples={heroExamples().map(exampleCard)} />
          </div>
        </Container>
      </section>

      {steps.length > 0 && (
        <Section id="how" tone="surface">
          <Container className="flex flex-col gap-10">
            <SectionHeading>
              Live in {steps.length === 3 ? 'three' : steps.length}{' '}
              {steps.length === 1 ? 'step' : 'steps'}
            </SectionHeading>
            <StepList
              steps={steps.map((step) => ({
                title: step.title,
                body: step.body,
              }))}
            />
          </Container>
        </Section>
      )}

      <Section id="examples">
        <Container className="flex flex-col gap-4">
          <SectionHeading>Example pages you can copy</SectionHeading>
          <p className="text-lv-text-2 text-lead m-0 max-w-[60ch]">
            Sample pages with made-up people and shops, for food, fitness,
            music, coaching and more. Pick a category, open one, and see how
            it&apos;s put together.
          </p>
          <div className="mt-4">
            <HomeExamplesLazy>
              <HomeExamplesList />
            </HomeExamplesLazy>
          </div>
        </Container>
      </Section>

      {/* The newest published showcases (src/lib/showcases.ts); left out
          until one is published, so home never shows an empty band. */}
      {showcases.length > 0 && (
        <Section id="showcases" className="pt-0">
          <Container className="flex flex-col gap-4">
            {/* Made-up creators, so never "real pages" (website#390). */}
            <SectionHeading>How we built these sample pages</SectionHeading>
            <p className="text-lv-text-2 text-lead m-0 max-w-[60ch]">
              Sample pages for made-up creators, built with Levuche and an AI
              assistant, with the prompts, settings and screenshots from each
              one.
            </p>
            <ul className="m-0 mt-4 grid list-none grid-cols-1 gap-6 p-0 sm:grid-cols-2 lg:grid-cols-3">
              {showcases.slice(0, 3).map((item) => (
                <li key={item.slug} className="flex min-w-0">
                  <ShowcaseCard item={item} href={`/showcases/${item.slug}`} />
                </li>
              ))}
            </ul>
            <Link
              href="/showcases"
              className="text-lv-link text-body mt-2 w-fit font-semibold"
            >
              See every showcase
            </Link>
          </Container>
        </Section>
      )}

      {features.length > 0 && (
        <Section id="features">
          <Container className="flex flex-col gap-10">
            <SectionHeading>Everything your page needs</SectionHeading>
            <FeatureList
              features={features.map((feature) => ({
                title: feature.title,
                body: feature.body,
              }))}
            />
            <p className="text-lv-text-2 text-body m-0">
              The{' '}
              <Link href="/docs" className="text-lv-link font-semibold">
                docs
              </Link>{' '}
              show how to set up each one. Using another link in bio tool now?{' '}
              <Link href="/blog/compare" className="text-lv-link font-semibold">
                See how Levuche compares
              </Link>
              .
            </p>
          </Container>
        </Section>
      )}

      <Section id="sections" className="pt-0">
        <Container className="flex flex-col gap-4">
          <SectionHeading>Build your page from ready sections</SectionHeading>
          <p className="text-lv-text-2 text-lead m-0 max-w-[60ch]">
            Your profile, links, videos, reviews and more. Each one takes your
            look and colour, and you can change or copy any of them.
          </p>
          <div className="mt-6">
            <HomeShowcaseLazy>
              <HomeShowcaseList />
            </HomeShowcaseLazy>
          </div>
        </Container>
      </Section>

      {testimonials.length > 0 && (
        <Section id="creators" className="pt-0">
          <Container className="flex flex-col gap-10">
            <SectionHeading>What creators say</SectionHeading>
            <Testimonials items={testimonials} />
          </Container>
        </Section>
      )}

      <Section id="pricing" tone="surface">
        <Container className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,320px),1fr))] items-center gap-10">
          <div className="flex flex-col gap-4">
            <SectionHeading>Pay once. No monthly fee.</SectionHeading>
            <p className="text-lv-text-2 text-body m-0 leading-relaxed">
              Building your page is free. $9 once for each page publishes it and
              keeps it online. Selling costs nothing to turn on:{' '}
              {SELLER_FEE_LINE}
            </p>
          </div>
          <Card className="rounded-panel p-card flex flex-col gap-4">
            {offer ? (
              <>
                <p className="m-0 flex items-baseline gap-2.5">
                  <strong className="text-price">
                    {offer.once || offer.monthly || offer.yearly}
                  </strong>
                  <span className="text-lv-text-2 text-body">
                    {offer.once
                      ? oncePer(offer)
                      : offer.monthly
                        ? 'a month'
                        : 'a year'}
                  </span>
                </p>
                {offer.featuresHtml && (
                  <ArticleHtml
                    html={offer.featuresHtml}
                    className="[&_li]:my-0 [&_ul]:my-0 [&_ul]:flex [&_ul]:flex-col [&_ul]:gap-2.5 [&_ul]:pl-5 [&_ul]:leading-normal"
                  />
                )}
              </>
            ) : (
              <p className="text-lv-text-2 text-body m-0 leading-relaxed">
                See the plans and what each one includes.
              </p>
            )}
            <Link href="/pricing" className="text-lv-link font-semibold">
              Pricing details
            </Link>
            <GetStarted size="lg" className="w-full" />
          </Card>
        </Container>
      </Section>

      {faqs.length > 0 && (
        <Section id="faq">
          <Container className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-x-12">
            <SectionHeading>Questions</SectionHeading>
            <FaqList faqs={faqs} openFirst />
          </Container>
        </Section>
      )}

      {/* Under the questions it shares their space; without them it follows
          the pricing band and needs its own. */}
      <FromTheBlog
        posts={blog.all}
        {...(faqs.length > 0 ? { className: 'pt-0' } : {})}
      />
    </SiteShell>
  );
}
