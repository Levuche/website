import { cn } from '@/lib/utils';
import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import Link from 'next/link';
import { FromTheBlog } from '@/components/content/from-the-blog';
import { FaqList } from '@/components/faq-list';
import { JsonLd } from '@/components/json-ld';
import { PricingPlans } from '@/components/pricing-plans';
import { SiteShell } from '@/components/site-shell';
import { TrackGoal } from '@/components/track-goal';
import {
  compareRows,
  getPlanGroup,
  hasExtras,
  ownDomainPrice,
  planOffer,
  publicOffers,
  type Offer,
} from '@/lib/billing';
import { postsBeside } from '@/lib/blog-hubs';
import { SESSION_COOKIE_NAME } from '@/lib/buildbase';
import { CONTENT, getContentTree, getFaqs } from '@/lib/content';
import {
  CHECKOUT_LINE,
  FREE_TO_BUILD_LINE,
  PAGE_INCLUDES,
  REFUND_LINE,
  pricingHeading,
} from '@/lib/hero-copy';
import { GET_FOUND_PATH, OWN_DOMAIN_ROW } from '@/lib/get-found';
import { pageMetadata } from '@/lib/metadata';
import { pricesHere } from '@/lib/prices-here';
import {
  SELLER_FEE,
  SELLER_FEE_LINE,
  SELLER_FEE_UP_TO,
} from '@/lib/seller-fee';
import { appJsonLd, faqJsonLd } from '@/lib/site-seo';

export async function generateMetadata(): Promise<Metadata> {
  const { words } = await pricesHere();
  return pageMetadata({
    path: '/pricing',
    title: words('Pricing: {price} once for your link in bio page'),
    image: '/og/pricing.png',
    description: words(
      `Build for free, then pay {price} once to publish your link-in-bio page. No monthly fee. When you sell a product, Levuche takes ${SELLER_FEE} of the sale${SELLER_FEE_UP_TO}, plus Stripe’s card fee.`
    ),
  });
}

// The cards and the compare table come from Buildbase Billing (add-ons and
// the pricing group, src/lib/billing.ts); the questions from Content, FAQs.
// Parts with nothing in Buildbase are left out.
export const dynamic = 'force-dynamic';

export default async function PricingPage() {
  const [{ addOns, currency, words }, group, asked, blog] = await Promise.all([
    pricesHere(),
    getPlanGroup(),
    getFaqs(CONTENT.faqs.pricing),
    getContentTree('blogs'),
  ]);
  // Written with the dollar prices in Buildbase Content.
  const questions = asked.map((faq) => ({
    ...faq,
    question: words(faq.question),
    answer: words(faq.answer),
  }));
  const plans = group.plans.filter(
    (plan) => planOffer(plan, currency) !== null
  );
  const planOffers = plans
    .map((plan) => planOffer(plan, currency))
    .filter((o): o is Offer => o !== null);
  const offers = [...publicOffers(addOns, currency), ...planOffers];
  const columns = planOffers.map((o) => o.name);
  const rows = columns.length > 1 ? compareRows(plans, group.items) : [];
  const onlyOnce = offers.length > 0 && offers.every((o) => o.once);
  const extras = hasExtras(addOns);
  const domainPrice = ownDomainPrice(addOns, currency);
  const compare = rows.length > 0 && columns.length > 0;
  // Only a visitor who sent a session cookie can turn out signed in, so only
  // their header and add-on card hold places while that's checked. A hint
  // for the layout, never for access.
  const maybeSignedIn = Boolean(
    (await cookies()).get(SESSION_COOKIE_NAME)?.value
  );

  // What the page says, for search engines: the price and the questions.
  const app = appJsonLd(offers, currency);
  const faq = faqJsonLd(questions);

  return (
    <SiteShell current="pricing" maybeSignedIn={maybeSignedIn}>
      <TrackGoal name="pricing_view" />
      {app ? <JsonLd data={app} /> : null}
      {faq ? <JsonLd data={faq} /> : null}
      <div
        className={cn(
          'max-w-layout px-gutter mx-auto flex flex-col gap-7 pt-7 pb-16',
          // With nothing to compare, the questions sit beside the plans on a
          // desktop instead of under them, so the page isn't all on the left.
          // The heading spans both columns.
          // Two cards need the wider column, and room for it: they sit
          // beside the questions only on wide screens, else above them.
          // Three or more always sit above the questions, in one row on a
          // desktop, so none is left alone on a second row.
          !compare &&
            offers.length <= 2 &&
            (offers.length === 2
              ? 'xl:grid xl:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] xl:items-start xl:gap-x-12 xl:[&>:first-child]:col-span-2'
              : 'lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-start lg:gap-x-12 lg:[&>:first-child]:col-span-2')
        )}
      >
        <PricingPlans
          offers={offers}
          maybeSignedIn={maybeSignedIn}
          currency={currency}
          checkoutNote={
            <>
              {CHECKOUT_LINE} <span data-refund-line>{REFUND_LINE}</span>{' '}
              <Link href="/refunds" className="text-lv-link underline">
                Refund policy
              </Link>
            </>
          }
          includes={PAGE_INCLUDES}
          footnote={
            extras &&
            // With its price right below, the domain isn't named twice.
            (domainPrice
              ? 'Optional extras are added in the app after you buy.'
              : 'Optional extras, such as your own domain, are added in the app after you buy.')
          }
          below={
            domainPrice && <OwnDomainRow price={domainPrice} offers={offers} />
          }
          intro={
            <div className="max-w-form flex flex-col gap-2.5">
              <h1 className="text-h1 m-0">{pricingHeading(offers.length)}</h1>
              {onlyOnce && (
                <>
                  <p className="text-lv-text-2 text-body m-0 leading-relaxed">
                    Pay once. No monthly fee.
                  </p>
                  <p className="text-lv-text-2 text-body m-0 leading-relaxed">
                    {FREE_TO_BUILD_LINE}
                  </p>
                </>
              )}
              {/* Selling's fee, said where people decide (#501). */}
              <p
                className="text-lv-text-2 text-body m-0 leading-relaxed"
                data-seller-fee
              >
                {words(SELLER_FEE_LINE)}
              </p>
              {offers.length === 0 && (
                <p className="text-lv-text-2 text-body m-0 leading-relaxed">
                  Plans are being finalised. Get started now and pick one when
                  you’re ready to publish.
                </p>
              )}
            </div>
          }
        />

        <div
          className={cn(
            'grid grid-cols-1 items-start gap-8',
            compare && 'lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]'
          )}
        >
          {compare && (
            <section className="flex flex-col gap-3">
              <h2 className="text-title m-0">Compare plans</h2>
              <div className="overflow-x-auto">
                <table className="text-body w-full border-collapse">
                  <thead>
                    <tr className="text-lv-text-3 text-left">
                      <th scope="col" className="px-2 py-2.5 font-semibold">
                        Feature
                      </th>
                      {columns.map((name, i) => (
                        <th
                          key={`${i}-${name}`}
                          scope="col"
                          className="px-2 py-2.5 font-semibold"
                        >
                          {name}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="text-lv-text-2">
                    {rows.map((row, r) => (
                      <tr
                        key={`${r}-${row.name}`}
                        className="border-lv-line border-t last:border-b"
                      >
                        <th
                          scope="row"
                          className="text-lv-text px-2 py-2.75 text-left font-semibold"
                        >
                          {row.name}
                        </th>
                        {row.values.map((value, i) => (
                          <td key={i} className="px-2 py-2.75">
                            {value}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}
          {questions.length > 0 && (
            <section className="flex flex-col gap-2.5">
              <h2 className="text-h3 m-0 mb-0.5">Questions</h2>
              <FaqList faqs={questions} openFirst />
              <p className="text-lv-text-2 text-body m-0 mt-2 leading-relaxed">
                Selling from your page? The{' '}
                <Link
                  href="/docs/guides/selling"
                  className="text-lv-link font-semibold"
                >
                  Selling guide
                </Link>{' '}
                covers payouts, refunds, taxes and disputes.
              </p>
            </section>
          )}
        </div>
      </div>
      <FromTheBlog posts={postsBeside(blog.all, currency)} className="pt-0" />
    </SiteShell>
  );
}

/**
 * The own domain, the one extra with its price here (owner, 26 Dec 2026):
 * a quiet row under the cards, not a card, so the page itself stays what
 * there is to buy.
 */
function OwnDomainRow({ price, offers }: { price: string; offers: Offer[] }) {
  return (
    <section
      data-own-domain
      aria-labelledby="own-domain-title"
      className={cn(
        'border-lv-line rounded-card flex min-w-0 flex-col gap-1.5 border p-5',
        offers.length === 1 && 'max-w-narrow'
      )}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 id="own-domain-title" className="text-body m-0 font-bold">
          {OWN_DOMAIN_ROW.title}
        </h2>
        <p className="text-body m-0 whitespace-nowrap">
          <strong className="tabular-nums">{price}</strong> a year
        </p>
      </div>
      <p className="text-lv-text-2 text-small m-0 leading-relaxed">
        {OWN_DOMAIN_ROW.body}
      </p>
      <Link
        href={GET_FOUND_PATH}
        className="text-lv-link text-small inline-flex min-h-6 items-center self-start font-semibold"
      >
        {OWN_DOMAIN_ROW.link}
      </Link>
    </section>
  );
}
