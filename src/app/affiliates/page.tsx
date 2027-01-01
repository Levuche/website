import type { Faq } from '@buildbase/sdk/server';
import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import Link from 'next/link';
import { FaqList } from '@/components/faq-list';
import {
  Container,
  FeatureList,
  Section,
  SectionHeading,
  StepList,
} from '@/components/marketing';
import { NotKept } from '@/components/not-kept';
import { SiteShell } from '@/components/site-shell';
import { buttonVariants } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  type AffiliateTerms,
  commissionRows,
  exampleCustomer,
  MIN_PAYOUT_MINOR,
  percentOf,
} from '@/lib/affiliate';
import { getAffiliateTerms } from '@/lib/billing';
import { SESSION_COOKIE_NAME } from '@/lib/buildbase';
import { currencyName, DEFAULT_CURRENCY, formatPrice } from '@/lib/currency';
import { pageMetadata } from '@/lib/metadata';
import { pricesHere } from '@/lib/prices-here';
import { SELLER_FEE, SELLER_FEE_UP_TO } from '@/lib/seller-fee';
import { appUrl } from '@/lib/site';

export async function generateMetadata(): Promise<Metadata> {
  const percent = percentOf(await getAffiliateTerms());
  return pageMetadata({
    path: '/affiliates',
    title: 'Affiliate program',
    image: '/og/affiliates.png',
    description: `Join the Levuche affiliate program for free. Share your link and earn ${percent} of everything the people you bring pay Levuche, for as long as they buy.`,
  });
}

// The program's terms, the add-ons and their prices come from Buildbase on
// each request (src/lib/billing.ts), so what an add-on earns is always its
// price in the visitor's currency times the rate Buildbase pays.
export const dynamic = 'force-dynamic';

/** The terms in the words the page says them with. */
const inWords = (terms: AffiliateTerms) => ({
  percent: percentOf(terms),
  minPayout: formatPrice(MIN_PAYOUT_MINOR, terms.currency),
  paidIn: currencyName(terms.currency),
  paidBy: terms.payoutMethods.join(' or '),
  windowDays: terms.windowDays,
  holdDays: terms.holdDays,
});

/**
 * Where joining happens: the app's join screen (app#571), where anyone
 * signed in joins and gets their link and code. Someone signed out is
 * asked to sign in first and lands back on it.
 */
const JOIN_HREF = `${appUrl}/affiliates`;

const questionsFor = ({
  percent,
  minPayout,
  paidIn,
  paidBy,
  windowDays,
  holdDays,
}: ReturnType<typeof inWords>): Faq[] =>
  (
    [
      {
        question: 'Do I need a Levuche page to join?',
        answer:
          'No. Anyone can join, free, and you never have to make or publish a page. Sign in, join on the Affiliates screen in the app, and your link and code are ready straight away.',
      },
      {
        question: 'What counts as a sale?',
        answer: `Everything a customer you brought pays Levuche: their page, and every extra they buy later, today’s and ones we add in future. Yearly extras pay you again each year they renew. You earn ${percent} of what they pay, after any discount and before tax.`,
      },
      {
        question: 'Do I earn on what a creator sells from their page?',
        answer: `No. Levuche’s ${SELLER_FEE} fee on a creator’s own sales${SELLER_FEE_UP_TO} isn’t part of the program. Your ${percent} is on what people pay Levuche for their pages and extras.`,
      },
      {
        question: 'Do sales from Europe count?',
        answer:
          'Only some. In the EEA, the UK and Switzerland, a visitor’s referral is kept only if they allow marketing cookies, and our cookie banner doesn’t always ask about those. So expect many sales from there not to count. Everywhere else, your link counts as described above.',
      },
      {
        question: 'How long do I keep a customer?',
        answer: `For good. Once someone who followed your link makes their first purchase, every later purchase of theirs is yours too, with no new click needed. Before that first purchase, your link counts for ${windowDays} days in the same browser, and the last affiliate link they followed wins.`,
      },
      {
        question: 'When and how am I paid?',
        answer: `What you earn is held for ${holdDays} days in case of a refund. After that it joins your balance, and once your balance reaches ${minPayout} it is paid by ${paidBy}, in ${paidIn}. A smaller balance keeps growing until it gets there.`,
      },
      {
        question: 'What if a customer gets a refund?',
        answer:
          'What you earned on the refunded part is taken back. If it was already paid, it comes off your next payout.',
      },
      {
        question: 'Can I earn on my own purchases?',
        answer:
          'No. Purchases by you, your own accounts, your household or a page team you belong to earn nothing.',
      },
      {
        question: 'How may I promote Levuche?',
        answer:
          'Honestly, with your own link, and saying that you’re paid when people buy. Bidding on “Levuche” in search ads, coupon and deal sites, spam and pretending to be Levuche are not allowed. The [affiliate terms](/affiliate-terms) have the full list.',
      },
    ] as const
  ).map((faq, i) => ({
    ...faq,
    _id: `affiliate-faq-${i}`,
    faqId: `affiliate-faq-${i}`,
    archived: false,
  })) as unknown as Faq[];

export default async function AffiliatesPage() {
  // In the visitor's currency, as the people they bring from the same place pay.
  const [{ addOns, currency }, terms] = await Promise.all([
    pricesHere(),
    getAffiliateTerms(),
  ]);
  const said = inWords(terms);
  const { percent, minPayout, paidIn, paidBy, windowDays, holdDays } = said;
  const rows = commissionRows(addOns, terms, currency);
  const example = exampleCustomer(rows);
  const maybeSignedIn = Boolean(
    (await cookies()).get(SESSION_COOKIE_NAME)?.value
  );

  const join = (size: 'default' | 'lg' = 'lg', variant?: 'accent') => (
    <a
      href={JOIN_HREF}
      className={buttonVariants({ size, variant })}
      data-affiliate-join
    >
      Join free
    </a>
  );

  return (
    <SiteShell maybeSignedIn={maybeSignedIn}>
      {rows.length ? null : <NotKept />}
      <section className="pt-hero pb-section overflow-x-clip">
        <Container className="gap-split grid grid-cols-[repeat(auto-fit,minmax(min(100%,340px),1fr))] items-center">
          <div className="flex flex-col gap-5">
            <p className="text-lv-text-2 text-small m-0 font-semibold tracking-wide uppercase">
              Levuche affiliate program
            </p>
            <h1 className="text-display m-0">
              Earn {percent} of every purchase by the people you bring
            </h1>
            <p className="text-lv-text-2 max-w-form text-lead m-0">
              Share your link. When someone you sent buys their Levuche page,
              you earn {percent}. When they add their own domain, or any other
              extra, now or years from now, you earn {percent} of that too.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              {join()}
              <Link
                href="/affiliate-terms"
                className={buttonVariants({ size: 'lg', variant: 'ghost' })}
              >
                Read the terms
              </Link>
            </div>
            <p className="text-lv-text-3 text-small m-0">
              Free to join. No page and no audience minimum needed.
            </p>
          </div>
          <Card
            className="rounded-panel p-card flex flex-col gap-5"
            aria-label="The program at a glance"
          >
            <p className="m-0 flex items-baseline gap-3">
              <strong className="text-price">{percent}</strong>
              <span className="text-lv-text-2 text-body">
                of every purchase, for the customer’s lifetime
              </span>
            </p>
            <dl className="border-lv-line m-0 grid grid-cols-2 gap-x-6 gap-y-4 border-t pt-5">
              {[
                ['Link counts for', `${windowDays} days`],
                ['Held for refunds', `${holdDays} days`],
                ['Paid from', `${minPayout} balance`],
                ['By', paidBy],
              ].map(([term, value]) => (
                <div key={term} className="flex flex-col gap-0.5">
                  <dt className="text-lv-text-3 text-small">{term}</dt>
                  <dd className="text-lead m-0 font-bold">{value}</dd>
                </div>
              ))}
            </dl>
          </Card>
        </Container>
      </section>

      {rows.length > 0 && (
        <Section id="earnings" tone="surface">
          <Container className="flex flex-col gap-6">
            <div className="flex max-w-[60ch] flex-col gap-3">
              <SectionHeading>What you earn on each purchase</SectionHeading>
              <p className="text-lv-text-2 text-lead m-0">
                Every extra Levuche sells pays you {percent}, including the ones
                we add later. This list is read from what’s on sale today.
              </p>
              <p
                className="text-lv-text-2 text-body m-0"
                data-affiliate-currency
              >
                {currency === DEFAULT_CURRENCY
                  ? 'These prices are in US dollars. Some people pay in another currency, such as rupees in India.'
                  : `These prices are in ${currencyName(currency)}, as people in your country pay them. Most people elsewhere pay in US dollars.`}{' '}
                You earn {percent} of what they paid, and we pay you in {paidIn}
                .
              </p>
            </div>
            <div className="bg-lv-surface border-lv-line rounded-card overflow-x-auto border">
              <table className="text-body w-full min-w-120 border-collapse">
                <caption className="sr-only">
                  What a customer pays for each extra, and what you earn
                </caption>
                <thead>
                  <tr className="text-lv-text-3 text-left">
                    <th
                      scope="col"
                      className="py-3 font-semibold max-sm:px-3 sm:px-5"
                    >
                      Extra
                    </th>
                    <th
                      scope="col"
                      className="py-3 font-semibold max-sm:px-3 sm:px-5"
                    >
                      Customer pays
                    </th>
                    <th
                      scope="col"
                      className="py-3 font-semibold max-sm:px-3 sm:px-5"
                    >
                      You earn
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr
                      key={row.key}
                      className="border-lv-line border-t"
                      data-commission-row={row.key}
                    >
                      <th
                        scope="row"
                        className="py-4 text-left font-semibold max-sm:px-3 sm:px-5"
                      >
                        {row.name}
                      </th>
                      <td className="text-lv-text-2 py-4 max-sm:px-3 sm:px-5">
                        <span className="whitespace-nowrap">{row.price}</span>{' '}
                        {row.per}
                      </td>
                      <td className="py-4 max-sm:px-3 sm:px-5">
                        <strong className="whitespace-nowrap">
                          {row.earn}
                        </strong>{' '}
                        <span className="text-lv-text-2 max-sm:block">
                          {row.renews ? `${row.per}, every renewal` : 'once'}
                        </span>
                      </td>
                    </tr>
                  ))}
                  <tr className="border-lv-line border-t">
                    <th
                      scope="row"
                      className="py-4 text-left font-semibold max-sm:px-3 sm:px-5"
                    >
                      Every extra we launch later
                    </th>
                    <td className="text-lv-text-2 py-4 max-sm:px-3 sm:px-5">
                      Its price
                    </td>
                    <td className="py-4 max-sm:px-3 sm:px-5">
                      <strong>{percent}</strong>{' '}
                      <span className="text-lv-text-2">of it</span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            {rows.length > 1 && (
              <Card
                className="rounded-panel p-card flex flex-col gap-2"
                data-affiliate-example
              >
                <h3 className="text-lead m-0 font-bold">
                  One customer, buying everything above
                </h3>
                <p className="text-lv-text-2 text-body m-0 leading-relaxed">
                  You earn{' '}
                  <strong className="text-lv-text">
                    {formatPrice(example.firstYear, currency)}
                  </strong>{' '}
                  in their first year
                  {example.everyYear > 0 ? (
                    <>
                      , then{' '}
                      <strong className="text-lv-text">
                        {formatPrice(example.everyYear, currency)}
                      </strong>{' '}
                      every year they renew
                    </>
                  ) : null}
                  .
                </p>
                <p className="text-lv-text-2 text-small m-0 leading-relaxed">
                  This is an example, not a typical result. What you earn
                  depends on how many people you bring and what they buy.
                </p>
              </Card>
            )}
          </Container>
        </Section>
      )}

      <Section id="how">
        <Container className="flex flex-col gap-10">
          <SectionHeading>Start earning in three steps</SectionHeading>
          <StepList
            steps={[
              {
                title: 'Sign up and join',
                body: 'Make a free Levuche account and join the program. You don’t need a page of your own.',
              },
              {
                title: 'Get your link and code',
                body: 'Your dashboard has your link, levuche.com/?ref=YOURCODE, to share anywhere. Add it to any levuche.com page.',
              },
              {
                title: 'Earn on every purchase',
                body: `Each customer you bring is yours for good. Watch what you earn arrive in your dashboard, and get paid once your balance reaches ${minPayout}.`,
              },
            ]}
          />
        </Container>
      </Section>

      <Section id="why" tone="surface">
        <Container className="flex flex-col gap-10">
          <SectionHeading>Why affiliates like it</SectionHeading>
          <FeatureList
            features={[
              {
                title: 'Lifetime customers',
                body: 'You earn on a customer’s first purchase and on every one after it, with no expiry.',
              },
              {
                title: 'Every extra counts',
                body: `The page, their own domain and every extra we launch later all pay ${percent}.`,
              },
              {
                title: 'Easy to recommend',
                body: 'A creator’s own website for a one-time price, no monthly fee. People say yes to that.',
              },
              {
                title: 'Clear numbers',
                body: 'Your dashboard shows every commission, what’s held, what’s ready and what’s paid.',
              },
            ]}
          />
        </Container>
      </Section>

      <Section id="questions">
        <Container className="flex max-w-[48rem] flex-col gap-4">
          <SectionHeading>Questions</SectionHeading>
          <FaqList faqs={questionsFor(said)} openFirst />
        </Container>
      </Section>

      <Section tone="brand">
        <Container className="flex flex-col items-start gap-5">
          <SectionHeading>Ready to earn {percent} for life?</SectionHeading>
          <p className="text-lead m-0 max-w-[50ch] opacity-90">
            Ask to join, free, get your link, and every customer you bring keeps
            paying you.
          </p>
          <div className="flex flex-wrap gap-3">{join('lg', 'accent')}</div>
        </Container>
      </Section>
    </SiteShell>
  );
}
