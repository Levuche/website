'use client';

import { useState } from 'react';
import { GetStarted } from '@/components/auth-buttons';
import { BuyAddOn } from '@/components/buy-add-on';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import { Card, CardHeader, CardTitle } from '@/components/ui/card';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import type { Offer } from '@/lib/billing';
import { MORE_PAGES_LINE } from '@/lib/hero-copy';
import { oncePer } from '@/lib/page-choice';
import { cn } from '@/lib/utils';

type Period = 'monthly' | 'yearly';

/** A card's button: at the bottom, full width, and a long label wraps
 * inside its outline instead of spilling out. */
const CARD_BUTTON = 'mt-auto h-auto w-full py-2 text-center whitespace-normal';

/**
 * The pricing cards, one per Buildbase Billing offer (src/lib/billing.ts):
 * an add-on shows "$9 once" with a Buy button, a plan shows its monthly or
 * yearly price. The first card is drawn as the main one.
 */
export function PricingPlans({
  intro,
  offers,
  currency,
  maybeSignedIn = true,
  checkoutNote,
  footnote,
  includes = [],
  below,
}: {
  intro: React.ReactNode;
  /** Who takes the payment, right under the first card's button. */
  checkoutNote?: React.ReactNode;
  /** A quiet line at the bottom of the first card, under its button. */
  footnote?: React.ReactNode;
  /** More of what the price includes, under the first card's own lines. */
  includes?: readonly string[];
  /** Under the cards, as wide as they are: the own domain's row. */
  below?: React.ReactNode;
  offers: Offer[];
  currency: string;
  /** The request carried a session cookie (see BuyAddOn). */
  maybeSignedIn?: boolean;
}) {
  const hasYearly = offers.some((o) => o.yearly && !o.once);
  const hasMonthly = offers.some((o) => o.monthly && !o.once);
  // "Yearly, save N%": the best saving over twelve monthly payments.
  const saving = Math.max(
    0,
    ...offers.map((o) =>
      o.monthlyMinor && o.yearlyMinor
        ? Math.round((1 - o.yearlyMinor / (o.monthlyMinor * 12)) * 100)
        : 0
    )
  );
  const [period, setPeriod] = useState<Period>(
    hasMonthly || !hasYearly ? 'monthly' : 'yearly'
  );

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-6">
        {intro}
        {hasMonthly && hasYearly && (
          <ToggleGroup
            type="single"
            aria-label="Billing period"
            value={period}
            // Ignore a press on the chosen option, which would clear it.
            onValueChange={(next) => next && setPeriod(next as Period)}
          >
            <ToggleGroupItem value="monthly">Monthly</ToggleGroupItem>
            <ToggleGroupItem value="yearly">
              {saving > 0 ? `Yearly, save ${saving}%` : 'Yearly'}
            </ToggleGroupItem>
          </ToggleGroup>
        )}
      </div>

      {offers.length > 0 && (
        <div className="flex min-w-0 flex-col gap-5">
          <div
            className={cn(
              'grid grid-cols-1 gap-5',
              offers.length === 1
                ? 'max-w-narrow'
                : // As many cards in a row as fit at 16rem each, never fewer
                  // than one: a long title, price or line can't squeeze a card
                  // into a one-word column (the pricing break of 8 Dec 2026).
                  'grid-cols-[repeat(auto-fit,minmax(min(100%,16rem),1fr))]'
            )}
          >
            {offers.map((offer, index) => {
              const main = index === 0 && offers.length > 1;
              const price =
                offer.once ||
                (period === 'monthly' ? offer.monthly : offer.yearly) ||
                offer.monthly ||
                offer.yearly;
              const per = offer.once
                ? offer.addOnSlug
                  ? oncePer(offer)
                  : 'once'
                : offer.isFree
                  ? ''
                  : price === offer.yearly && period === 'yearly'
                    ? 'a year'
                    : 'a month';
              const lead = main || offers.length === 1;
              const variant = lead ? 'default' : 'outline';
              const size = lead ? 'lg' : 'default';
              return (
                <Card
                  key={offer.key}
                  className={cn(
                    // min-w-0: a long word wraps inside the card, never past it.
                    'rounded-card min-w-0',
                    main
                      ? 'border-primary bg-lv-surface-2 border-2 p-5.75'
                      : 'bg-card p-6'
                  )}
                >
                  <CardHeader>
                    <CardTitle>
                      <h2 className="text-lead m-0 font-bold">{offer.name}</h2>
                    </CardTitle>
                    {offer.badge && <Badge>{offer.badge}</Badge>}
                  </CardHeader>
                  {price && (
                    <p className="m-0 flex flex-wrap items-baseline gap-x-1.5">
                      <span className="text-price tabular-nums">{price}</span>
                      {per && (
                        <span className="text-lv-text-2 text-small whitespace-nowrap">
                          {per}
                        </span>
                      )}
                    </p>
                  )}
                  {offer.featuresHtml && (
                    <div
                      className="lv-plan-features"
                      dangerouslySetInnerHTML={{ __html: offer.featuresHtml }}
                    />
                  )}
                  {index === 0 && offer.once && includes.length > 0 && (
                    <div className="lv-plan-features" data-includes>
                      <ul>
                        {includes.map((line) => (
                          <li key={line}>{line}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {offer.addOnSlug ? (
                    <BuyAddOn
                      slug={offer.addOnSlug}
                      payerType={offer.payerType}
                      grants={offer.grants}
                      currency={currency}
                      label={`Get ${offer.name}`}
                      maybeSignedIn={maybeSignedIn}
                      className={buttonVariants({
                        variant,
                        size,
                        className: CARD_BUTTON,
                      })}
                    />
                  ) : (
                    <GetStarted
                      variant={variant}
                      size={size}
                      className={CARD_BUTTON}
                    />
                  )}
                  {index === 0 && checkoutNote && (
                    <p className="text-lv-text-2 text-small m-0 text-center">
                      {checkoutNote}
                    </p>
                  )}
                  {offer.grants.includes('pages') && (
                    <p className="text-lv-text-2 text-small m-0 text-center">
                      {MORE_PAGES_LINE}
                    </p>
                  )}
                  {index === 0 && footnote && (
                    <p className="text-lv-text-2 text-small m-0 text-center">
                      {footnote}
                    </p>
                  )}
                </Card>
              );
            })}
          </div>
          {below}
        </div>
      )}
    </>
  );
}
