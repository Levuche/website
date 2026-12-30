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
} from '@/components/marketing';
import { NotKept } from '@/components/not-kept';
import { SamplePhone, SamplePicture } from '@/components/sample-phone';
import { SiteShell } from '@/components/site-shell';
import { TickList } from '@/components/tick-list';
import { ownDomainPrice, pageOnce } from '@/lib/billing';
import { SESSION_COOKIE_NAME } from '@/lib/buildbase';
import { pageMetadata } from '@/lib/metadata';
import { pricesHere } from '@/lib/prices-here';
import { faqJsonLd } from '@/lib/site-seo';
import {
  MADE_FOR_YOU_PATH,
  MADE_FOR_YOU_PRICE,
  PARENTS_ASK,
  SAMPLE_PAGES,
  TUTORS_FEE,
  TUTORS_GIVES,
  TUTORS_LINE,
  TUTORS_PATH,
  TUTORS_TITLE,
  tutorsFaqs,
  tutorsHeadline,
} from '@/lib/tutors-copy';

export const metadata: Metadata = pageMetadata({
  path: TUTORS_PATH,
  title: TUTORS_TITLE,
  description: TUTORS_LINE,
});

// The price comes from Buildbase Billing on each request. The words are in
// src/lib/tutors-copy.ts.
export const dynamic = 'force-dynamic';

/** For tutors, teachers and coaches with no website: one page, one price. */
export default async function TutorsPage() {
  const { addOns, currency } = await pricesHere();
  const price = pageOnce(addOns, currency);
  const faqs = tutorsFaqs(price, ownDomainPrice(addOns, currency));
  const faq = faqJsonLd(faqs);
  const maybeSignedIn = Boolean(
    (await cookies()).get(SESSION_COOKIE_NAME)?.value
  );
  const [first, second] = SAMPLE_PAGES;

  return (
    // The hero has the button, so the header leaves its own out.
    <SiteShell getStarted={false} maybeSignedIn={maybeSignedIn}>
      {price ? null : <NotKept />}
      {faq ? <JsonLd data={faq} /> : null}
      <section className="bg-lv-brand text-lv-on-brand pt-hero overflow-x-clip">
        <Container className="gap-split grid grid-cols-1 items-end lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]">
          <div className="lg:pb-section flex flex-col gap-5">
            <h1 className="text-display m-0">{tutorsHeadline(price)}</h1>
            <p className="max-w-form text-lead m-0">{TUTORS_LINE}</p>
            <div>
              <GetStarted
                size="lg"
                variant="accent"
                label="Make my page"
                className="focus-visible:outline-lv-on-brand"
              />
            </div>
            <p className="text-ui m-0">
              Free to make. Pay when you put it online. No monthly fee.
            </p>
          </div>
          <div className="flex items-end gap-4">
            <SamplePhone className="aspect-[3/5] flex-1">
              <SamplePicture id={first.id} alt={first.alt} eager />
            </SamplePhone>
            <SamplePhone className="aspect-[3/4] flex-1">
              <SamplePicture id={second.id} alt={second.alt} eager />
            </SamplePhone>
          </div>
        </Container>
      </section>

      <Section id="answers">
        <Container className="flex flex-col gap-8">
          <SectionHeading>What parents ask, already answered</SectionHeading>
          <FeatureList features={PARENTS_ASK} />
        </Container>
      </Section>

      <Section id="samples" tone="surface">
        <Container className="flex flex-col gap-8">
          <SectionHeading>Three teacher pages to look at</SectionHeading>
          <ul className="m-0 grid list-none grid-cols-1 gap-8 p-0 sm:grid-cols-3 sm:gap-5">
            {SAMPLE_PAGES.map((page) => (
              <li key={page.id} className="flex flex-col gap-3">
                <SamplePhone className="aspect-[3/4] w-full max-w-xs">
                  <SamplePicture id={page.id} alt={page.alt} />
                </SamplePhone>
                <h3 className="text-lead m-0 font-bold">{page.title}</h3>
                <p className="text-lv-text-2 text-body m-0">{page.about}</p>
                <a
                  href={page.href}
                  className="text-lv-link text-body mt-auto font-semibold"
                >
                  {page.link}
                </a>
              </li>
            ))}
          </ul>
          <p className="text-lv-text-2 text-ui m-0">
            These are samples we made. The teachers are made up.
          </p>
        </Container>
      </Section>

      <Section id="price">
        <Container className="gap-split grid grid-cols-1 lg:grid-cols-2">
          <div className="flex flex-col gap-4">
            <SectionHeading>
              {price ? `${price} once, for one page` : 'Pay once, for one page'}
            </SectionHeading>
            <p className="text-lv-text-2 text-body m-0 leading-relaxed">
              {TUTORS_FEE}
            </p>
            <p className="text-body m-0">
              <Link href="/pricing" className="text-lv-link font-semibold">
                See all prices
              </Link>
            </p>
          </div>
          <TickList lines={TUTORS_GIVES} />
        </Container>
      </Section>

      <Section id="made-for-you" tone="surface">
        <Container className="flex max-w-[48rem] flex-col gap-4">
          <SectionHeading>No time to make it?</SectionHeading>
          <p className="text-lv-text-2 text-lead m-0">
            Tell us what you teach and we’ll make the page for you, for{' '}
            {MADE_FOR_YOU_PRICE} once, in US dollars.
          </p>
          <p className="text-body m-0">
            <Link
              href={MADE_FOR_YOU_PATH}
              className="text-lv-link font-semibold"
            >
              See how that works
            </Link>
          </p>
        </Container>
      </Section>

      <Section id="questions">
        <Container className="flex max-w-[48rem] flex-col gap-5">
          <SectionHeading>Before you start</SectionHeading>
          <FaqList faqs={faqs} openFirst />
        </Container>
      </Section>
    </SiteShell>
  );
}
