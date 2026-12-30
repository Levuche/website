/*
 * What one page costs in a country's own money, and the one place that says
 * so. A country that isn't here pays the price in Buildbase Billing
 * (src/lib/billing.ts). Amounts are in the smallest unit, as Buildbase
 * keeps them: 90000 paise is ₹900.
 */
export const COUNTRY_PRICES = {
  IN: { currency: 'INR', locale: 'en-IN', page: 90000 },
} as const;

export type PricedCountry = keyof typeof COUNTRY_PRICES;

/** "₹900" */
export function pagePrice(country: PricedCountry): string {
  const { currency, locale, page } = COUNTRY_PRICES[country];
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    maximumFractionDigits: page % 100 ? 2 : 0,
  }).format(page / 100);
}
