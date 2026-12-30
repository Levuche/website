import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import Link from 'next/link';
import '@/components/home/home.css';
import { homeFonts } from '@/app/home-fonts';
import { FaqList } from '@/components/faq-list';
import { IndiaDemo, IndiaStart } from '@/components/home/india-demo';
import { KeepBar, KeepDialog } from '@/components/home/keep-page';
import { StillHere } from '@/components/home/price';
import { Container } from '@/components/marketing';
import { SiteShell } from '@/components/site-shell';
import { SESSION_COOKIE_NAME } from '@/lib/buildbase';
import { getAddOns, pageOnce } from '@/lib/billing';
import { indiaPerson } from '@/lib/home/niches/india';
import {
  INDIA_GIVES,
  INDIA_LINE,
  INDIA_PRICE,
  INDIA_STEPS,
  indiaFaqs,
  indiaHeadline,
  indiaRules,
} from '@/lib/india-copy';
import { pageMetadata } from '@/lib/metadata';
import { cn } from '@/lib/utils';

/** For ads only: search engines have the home page. */
export const metadata: Metadata = {
  ...pageMetadata({
    path: '/india',
    title: 'Your business on one page',
    description: INDIA_LINE,
  }),
  robots: { index: false, follow: true },
};

// `?for=tuition` picks whose page the phone opens on, in the HTML already.
export const dynamic = 'force-dynamic';

/**
 * The page ads in India open: the home page's "make it" first screen with
 * Indian businesses, then what a page has, the price and a few questions.
 * Its rules are in src/lib/india-copy.ts.
 */
export default async function IndiaPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const start = indiaPerson((await searchParams).for);
  const maybeSignedIn = Boolean(
    (await cookies()).get(SESSION_COOKIE_NAME)?.value
  );
  // Rupees for everyone who opens it, wherever they are, never dollars.
  const price = pageOnce(await getAddOns(), 'inr') || INDIA_PRICE;
  return (
    <IndiaDemo start={start} className={cn('lv-home', homeFonts)}>
      <SiteShell
        getStarted={false}
        maybeSignedIn={maybeSignedIn}
        nightFooter
        fewLinks
      >
        <IndiaStart
          headline={indiaHeadline(price)}
          line={INDIA_LINE}
          small="Making it is free. You pay when you put it online. No monthly fee. The businesses here are made up."
        />

        <div className="after">
          <section id="what" className="bnd add">
            <Container>
              <h2>What people see when they open your link.</h2>
              <dl className="kit6">
                {INDIA_GIVES.map(([name, about]) => (
                  <div key={name}>
                    <dt>{name}</dt>
                    <dd>{about}</dd>
                  </div>
                ))}
              </dl>
            </Container>
          </section>

          <section id="price" className="bnd cost">
            <Container className="g">
              <div>
                <p className="big9 rs">{price}</p>
                <h2>Once, for one page.</h2>
                <p className="lead">
                  Make it and send friends a private preview for free. You pay
                  when you put it online, and you can get all your money back
                  within 14 days.
                </p>
                <p className="small">This is the price in India.</p>
                <p className="small">
                  <Link href="/refunds" className="more">
                    How refunds work
                  </Link>
                </p>
              </div>
              <StillHere steps={INDIA_STEPS} />
            </Container>
          </section>

          <section id="questions" className="bnd">
            <Container className="qs">
              <h2>Questions</h2>
              <FaqList faqs={indiaFaqs(price)} openFirst />
            </Container>
          </section>

          <section id="terms" className="bnd">
            <Container className="qs">
              <h2>The rules, in short</h2>
              <div className="rules">
                <ul>
                  {indiaRules(price).map((rule) => (
                    <li key={rule}>{rule}</li>
                  ))}
                </ul>
                <p className="small">
                  This is a short version. The full terms are the ones that
                  count.{' '}
                  <Link href="/terms" className="more">
                    Read the full terms
                  </Link>
                </p>
              </div>
            </Container>
          </section>
        </div>
      </SiteShell>
      <KeepBar />
      <KeepDialog page="/india" price={price} />
    </IndiaDemo>
  );
}
