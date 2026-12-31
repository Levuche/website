/**
 * Which currency Levuche's own prices (a page, several pages, an own domain)
 * show and charge in, by the visitor's country. Pure rules only, so the two
 * Workers, the pages and the tests share them.
 *
 * - `currencyOf`: a country's own currency, from the table below. It says
 *   nothing about what's on sale.
 * - `currencyOnSale`: that currency once **every** add-on in Buildbase has a
 *   price in it, US dollars until then. So a currency goes on sale the moment
 *   it is switched on in Buildbase and every add-on has a price in it, with
 *   no change here.
 *
 * Levuche/app keeps the same table (src/lib/place-currency.ts): change both
 * together. What creators sell isn't this: it keeps the currency its creator
 * chose.
 */
import type { IAddOn } from '@buildbase/sdk';

/** What everyone without a currency of their own sees and pays. */
export const DEFAULT_CURRENCY = 'usd';

/** Each currency and the countries (ISO 3166) that use it. */
const COUNTRIES: Record<string, string> = {
  aed: 'AE',
  aud: 'AU CC CX KI NF NR TV',
  brl: 'BR',
  cad: 'CA',
  chf: 'CH LI',
  czk: 'CZ',
  dkk: 'DK FO GL',
  eur: 'AD AT AX BE BG BL CY DE EE ES FI FR GF GP GR HR IE IT LT LU LV MC ME MF MQ MT NL PM PT RE SI SK SM TF VA XK YT',
  gbp: 'GB GG IM JE',
  hkd: 'HK',
  inr: 'IN',
  jpy: 'JP',
  mxn: 'MX',
  nok: 'BV NO SJ',
  nzd: 'CK NU NZ PN TK',
  pln: 'PL',
  sek: 'SE',
  sgd: 'SG',
  thb: 'TH',
  try: 'TR',
  zar: 'ZA',
};

const BY_COUNTRY = new Map(
  Object.entries(COUNTRIES).flatMap(([currency, countries]) =>
    countries.split(' ').map((country) => [country, currency] as const)
  )
);

/**
 * The currency of a country as Cloudflare names it ("IN"). Dollars for one
 * that has no line above and for a place that can't be told (none, "XX" and
 * Tor's "T1").
 */
export const currencyOf = (country: unknown): string =>
  (typeof country === 'string' &&
    BY_COUNTRY.get(country.trim().toUpperCase())) ||
  DEFAULT_CURRENCY;

/** One of ours, or dollars for anything else a header might say. */
export const knownCurrency = (value: string | null | undefined): string =>
  value && Object.hasOwn(COUNTRIES, value) ? value : DEFAULT_CURRENCY;

/**
 * Carries the visitor's currency from the Workers to the page that draws the
 * prices (prices-here.ts). The Workers write it and nothing sent by a
 * visitor to near/worker.ts gets past it.
 */
export const CURRENCY_HEADER = 'x-levuche-currency';

/**
 * The live site, where only Cloudflare says which country a visitor is in.
 * On any other address (the test site, a preview) the cookie
 * `lv-test-country` can stand in for it, with a two-letter code such as "IN".
 * The app uses the same name.
 */
const LIVE_HOST = 'levuche.com';

/**
 * The pages that draw a price in the visitor's currency. Each has a kept copy
 * for each currency (page-cache.ts), so a page that starts to read
 * `pricesHere` must be added here, or one visitor would get another's price.
 */
const PRICE_PATHS = new Set(['/', '/pricing', '/get-found', '/affiliates']);

/** The free tools: their sums start in the visitor's currency, too. */
export const isToolsPage = (pathname: string): boolean =>
  /^\/tools(?:\/[a-z0-9-]+)?$/.test(pathname);

export const showsPrices = (pathname: string): boolean =>
  PRICE_PATHS.has(pathname) || isToolsPage(pathname);

/** The visitor's country: Cloudflare's word, or the test cookie. */
function countryOf(request: Request): unknown {
  const cookie =
    new URL(request.url).hostname !== LIVE_HOST
      ? /(?:^|;\s*)lv-test-country=([A-Za-z0-9]{2})(?:;|$)/.exec(
          request.headers.get('cookie') ?? ''
        )?.[1]
      : undefined;
  return (
    cookie ?? (request as unknown as { cf?: { country?: unknown } }).cf?.country
  );
}

/**
 * The request with the visitor's currency on it, for a page with prices; any
 * other request as it came. `fromNear` is for the site's own Worker: the one
 * near the visitor has already said, and only it knows where they are.
 */
export function withCurrency(
  request: Request,
  { fromNear = false } = {}
): Request {
  if (request.method !== 'GET' && request.method !== 'HEAD') return request;
  if (!showsPrices(new URL(request.url).pathname)) return request;
  const said = fromNear ? request.headers.get(CURRENCY_HEADER) : null;
  const currency = said ? knownCurrency(said) : currencyOf(countryOf(request));
  const headers = new Headers(request.headers);
  headers.set(CURRENCY_HEADER, currency);
  return new Request(request, { headers });
}

/** "US dollars", "Indian rupees": a currency's name in a sentence. */
export const currencyName = (currency: string): string =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency.toUpperCase(),
    currencyDisplay: 'name',
  })
    .formatToParts(2)
    .find((part) => part.type === 'currency')?.value ?? currency.toUpperCase();

/** "$9" for whole amounts, "$12.50" otherwise. */
export function formatPrice(minor: number, currency: string): string {
  return formatMajor(minor / 10 ** decimalsOf(currency), currency);
}

const decimalsOf = (currency: string): number =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency.toUpperCase(),
  }).resolvedOptions().maximumFractionDigits ?? 2;

/** The same from major units: 9 reads "$9". */
export const formatMajor = (major: number, currency: string): string =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency.toUpperCase(),
    minimumFractionDigits: Number.isInteger(major) ? 0 : decimalsOf(currency),
  }).format(major);

type Priced = Pick<IAddOn, 'pricingVariants' | 'items'>;

const pricesOf = (addOn: Priced, currency: string) =>
  addOn.pricingVariants.find((v) => v.currency.toLowerCase() === currency)
    ?.prices as Partial<Record<string, number>> | undefined;

/**
 * `currency` when every add-on on sale has a price in it, else dollars, so no
 * page ever mixes two currencies and the app agrees.
 */
export const currencyOnSale = (
  addOns: readonly Priced[],
  currency: string
): string =>
  addOns.length > 0 &&
  addOns.every((addOn) =>
    Object.values(pricesOf(addOn, currency) ?? {}).some((p) => p != null)
  )
    ? currency
    : DEFAULT_CURRENCY;

/**
 * Words written with our dollar prices ("Is the $9 really paid once?") as
 * they read in `currency`. Only the price of an add-on is changed. Any other
 * amount, such as an example sale, stays as written, and so does the yearly
 * limit on the sales fee ($149): it is set in dollars for everyone.
 */
export function wordsIn(
  text: string,
  addOns: readonly Priced[],
  currency: string
): string {
  if (currency === DEFAULT_CURRENCY) return text;
  const own = new Map<string, string>();
  for (const addOn of addOns) {
    // The upgrade to several pages is sold in the app alone, and its $20 is
    // also what our example sales cost.
    const grants = (addOn.items ?? []).map(({ itemSlug }) => itemSlug);
    const upgrade = grants.includes('pages') && !grants.includes('site');
    const here = pricesOf(addOn, currency)?.oneTime;
    const dollars = pricesOf(addOn, DEFAULT_CURRENCY)?.oneTime;
    if (!upgrade && here != null && dollars != null)
      own.set(
        formatPrice(dollars, DEFAULT_CURRENCY),
        formatPrice(here, currency)
      );
  }
  return text.replace(
    /\$\d[\d,]*(?:\.\d+)?/g,
    // "$9," and "$9." in a sentence: the amount without what follows it.
    (found) => {
      const amount = found.replace(/,$/, '');
      return (own.get(amount) ?? amount) + found.slice(amount.length);
    }
  );
}

/**
 * How many of `currency` stand for a dollar on the home page's slider of what
 * people pay a month now: our own price's ratio, rounded to 1, 2 or 5 and
 * zeros, so its steps stay round (100 for rupees).
 */
export function roundRate(here: number, dollars: number): number {
  const rate = here / dollars;
  if (!Number.isFinite(rate) || rate <= 0) return 1;
  const ten = 10 ** Math.floor(Math.log10(rate));
  const step = [1, 2, 5, 10].reduce((best, next) =>
    Math.abs(Math.log(next / (rate / ten))) <
    Math.abs(Math.log(best / (rate / ten)))
      ? next
      : best
  );
  return Math.max(1, step * ten);
}
