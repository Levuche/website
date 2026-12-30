import type { Metadata } from 'next';
import { MadeForYouForm } from '@/components/made-for-you-form';
import {
  Container,
  Section,
  SectionHeading,
  StepList,
} from '@/components/marketing';
import { SamplePhone, SamplePicture } from '@/components/sample-phone';
import { SiteShell } from '@/components/site-shell';
import { TickList } from '@/components/tick-list';
import { Button } from '@/components/ui/button';
import { pageMetadata } from '@/lib/metadata';
import {
  MADE_FOR_YOU_GIVES,
  MADE_FOR_YOU_HEADLINE,
  MADE_FOR_YOU_LEAVES_OUT,
  MADE_FOR_YOU_LINE,
  MADE_FOR_YOU_PATH,
  MADE_FOR_YOU_PRICE,
  MADE_FOR_YOU_STEPS,
  MADE_FOR_YOU_TITLE,
  SAMPLE_PAGES,
  TUTORS_FEE,
} from '@/lib/tutors-copy';

export const metadata: Metadata = pageMetadata({
  path: MADE_FOR_YOU_PATH,
  title: MADE_FOR_YOU_TITLE,
  description: MADE_FOR_YOU_LINE,
});

/**
 * We make the page, they pay once they've seen it. Its price is ours, in
 * dollars alone, so nothing here reads Buildbase Billing. The words are in
 * src/lib/tutors-copy.ts.
 */
export default function MadeForYouPage() {
  return (
    <SiteShell getStarted={false}>
      <section className="bg-lv-brand text-lv-on-brand pt-hero pb-section">
        <Container className="flex flex-col gap-5">
          <h1 className="text-display m-0 max-w-[18ch]">
            {MADE_FOR_YOU_HEADLINE}
          </h1>
          <p className="max-w-form text-lead m-0">{MADE_FOR_YOU_LINE}</p>
          <div>
            <Button
              asChild
              size="lg"
              variant="accent"
              className="focus-visible:outline-lv-on-brand"
            >
              <a href="#tell-us">Tell us what you teach</a>
            </Button>
          </div>
          <p className="text-ui m-0">
            Six short questions. No payment now. Prices are in US dollars.
          </p>
        </Container>
      </section>

      <Section id="before-and-after">
        <Container className="flex flex-col gap-8">
          <SectionHeading>
            From a list of links to a page that answers
          </SectionHeading>
          <ul className="m-0 grid list-none grid-cols-1 gap-12 p-0 lg:grid-cols-3 lg:gap-8">
            {SAMPLE_PAGES.map((page) => (
              <li key={page.id} className="flex flex-col gap-3">
                <div className="grid max-w-md grid-cols-2 gap-3">
                  <div className="flex flex-col gap-2">
                    <p className="text-ui m-0 font-bold">Before</p>
                    <SamplePhone className="aspect-[3/5]">
                      <PlainList name={page.name} links={page.before} />
                    </SamplePhone>
                  </div>
                  <div className="flex flex-col gap-2">
                    <p className="text-ui m-0 font-bold">After</p>
                    <SamplePhone className="aspect-[3/5]">
                      <SamplePicture id={page.id} alt={page.alt} />
                    </SamplePhone>
                  </div>
                </div>
                <h3 className="text-lead m-0 font-bold">{page.title}</h3>
                <p className="text-lv-text-2 text-body m-0">{page.change}</p>
              </li>
            ))}
          </ul>
          <p className="text-lv-text-2 text-ui m-0">
            These are samples we made. The teachers and their old links are made
            up.
          </p>
        </Container>
      </Section>

      <Section id="included" tone="surface">
        <Container className="gap-split grid grid-cols-1 lg:grid-cols-2">
          <div className="flex flex-col gap-5">
            <SectionHeading>What {MADE_FOR_YOU_PRICE} pays for</SectionHeading>
            <TickList lines={MADE_FOR_YOU_GIVES} />
          </div>
          <div className="flex flex-col gap-5">
            <SectionHeading>What it doesn’t include</SectionHeading>
            <ul className="text-body m-0 flex list-disc flex-col gap-3 ps-5 leading-relaxed">
              {MADE_FOR_YOU_LEAVES_OUT.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
            <p className="text-lv-text-2 text-body m-0 leading-relaxed">
              You can change the page yourself afterwards. {TUTORS_FEE}
            </p>
          </div>
        </Container>
      </Section>

      <Section id="how">
        <Container className="flex flex-col gap-8">
          <SectionHeading>How it goes</SectionHeading>
          <StepList steps={MADE_FOR_YOU_STEPS} />
        </Container>
      </Section>

      <Section id="tell-us" tone="surface">
        <Container className="flex max-w-[48rem] flex-col gap-6">
          <SectionHeading>Tell us what you teach</SectionHeading>
          <MadeForYouForm />
        </Container>
      </Section>
    </SiteShell>
  );
}

/** The plain list of links a sample teacher had. A picture, not real links. */
function PlainList({ name, links }: { name: string; links: string[] }) {
  return (
    <div
      role="img"
      aria-label={`A plain list of links: ${links.join(', ')}`}
      data-layout-ignore="A picture of a page, drawn small"
      className="flex flex-col items-center gap-2 px-2.5 py-5 text-center"
    >
      <span className="bg-lv-line size-11 rounded-full" />
      <span className="text-caption mb-1 font-bold">{name}</span>
      {links.map((link) => (
        <span
          key={link}
          className="bg-lv-surface border-lv-line text-caption w-full rounded-lg border px-1 py-1.5"
        >
          {link}
        </span>
      ))}
    </div>
  );
}
