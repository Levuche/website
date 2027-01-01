import { TOOL_CURRENCIES, type ToolCurrency } from './money.ts';

/*
 * Other companies' fees, for the tools that need them (docs/BUILDBASE.md,
 * `tool-etsy-fees`, `tool-selling-fees` and `tool-company-fees`). The names and numbers are kept in
 * Buildbase, never in this repository, so a fee that changes is corrected
 * there the same day. A record with no check date is left out, since a fee
 * with no date can't be trusted later. Each tool still works with none: it
 * asks for the fee.
 */

/** What Etsy takes in one country, in that country's money. */
export type EtsyCountry = {
  place: string;
  currency: ToolCurrency;
  /** For putting one thing up for sale. */
  listing: number;
  /** Percent of the price and the shipping. */
  sale: number;
  /** Percent and a fixed part for taking the payment. */
  payment: number;
  paymentFixed: number;
  /** Percent, where the country has one. */
  operating: number;
  /** Percent when an ad on another site brought the buyer: usual, and less. */
  ads: number;
  adsLess: number;
  /** The most an ad costs on one sale. */
  adsMost: number;
  checked: string;
};

/** What one place to sell takes, in US dollars. */
export type SellingSite = {
  name: string;
  plan: string;
  monthly: number;
  percent: number;
  fixed: number;
  /** The card fee comes on top of these. */
  cards: boolean;
  checked: string;
};

/** What one company takes from one payment, in one of its ways to be paid. */
export type CompanyFee = {
  /** The tool it is for, by its address. */
  tool: string;
  /** Whose share it is. */
  name: string;
  /** Over a few of them in the list: a country, or the company. */
  group: string;
  label: string;
  currency: ToolCurrency;
  /** Percent of the payment and a fixed part, for the company. */
  percent: number;
  fixed: number;
  /** The same for taking the payment, where that comes on top. */
  cardPercent: number;
  cardFixed: number;
  /** Percent of the fees themselves, where there is tax on them. */
  tax: number;
  /** Percent more when the buyer is in Europe, or in another country. */
  europe: number;
  away: number;
  /** Percent more when the buyer pays in another currency. */
  convert: number;
  /** What the plan costs a month. */
  monthly: number;
  checked: string;
};

export type Facts = {
  etsy: readonly EtsyCountry[];
  sites: readonly SellingSite[];
  companies: readonly CompanyFee[];
  /** The card fee Levuche's own fee page uses as its example. */
  card: { percent: number; fixed: number };
  /** Read so long ago that the page says to look again. */
  old: boolean;
};

export const NO_FACTS: Facts = {
  etsy: [],
  sites: [],
  companies: [],
  card: { percent: 0, fixed: 0 },
  old: false,
};

type Raw = Record<string, unknown>;
const words = (value: unknown) => String(value ?? '').trim();

/** A fee, or null when it isn't one: a wrong record must not count as 0. */
function fee(value: unknown): number | null {
  if (words(value) === '') return 0;
  const number = Number(value);
  return Number.isFinite(number) && number >= 0 ? number : null;
}

/** Each named value as a fee, or null when one of them can't be read. */
function fees<K extends string>(
  record: Raw,
  names: Record<K, string>
): Record<K, number> | null {
  const read = {} as Record<K, number>;
  for (const [key, name] of Object.entries(names) as [K, string][]) {
    const number = fee(record[name]);
    if (number === null) return null;
    read[key] = number;
  }
  return read;
}

export const etsyCountries = (records: readonly Raw[]): EtsyCountry[] =>
  records.flatMap((record) => {
    const place = words(record.place);
    const checked = words(record.checked);
    const currency = words(record.currency).toLowerCase();
    const read = fees(record, {
      listing: 'listing',
      sale: 'sale',
      payment: 'payment',
      paymentFixed: 'payment_fixed',
      operating: 'operating',
      ads: 'ads',
      adsLess: 'ads_less',
      adsMost: 'ads_most',
    });
    if (!place || !checked || !read || !read.sale) return [];
    if (!Object.hasOwn(TOOL_CURRENCIES, currency)) return [];
    return [{ place, checked, currency: currency as ToolCurrency, ...read }];
  });

export const sellingSites = (records: readonly Raw[]): SellingSite[] =>
  records.flatMap((record) => {
    const name = words(record.name);
    const checked = words(record.checked);
    const read = fees(record, {
      monthly: 'monthly',
      percent: 'percent',
      fixed: 'fixed',
    });
    if (!name || !checked || !read) return [];
    return [
      {
        name,
        plan: words(record.plan),
        checked,
        cards: words(record.cards).toLowerCase() !== 'included',
        ...read,
      },
    ];
  });

/** The records for one tool, in the order they are kept. */
export const companyFees = (
  records: readonly Raw[],
  slug: string
): CompanyFee[] =>
  records.flatMap((record) => {
    const tool = words(record.tool);
    const name = words(record.name);
    const label = words(record.label);
    const checked = words(record.checked);
    const currency = words(record.currency).toLowerCase();
    const read = fees(record, {
      percent: 'percent',
      fixed: 'fixed',
      cardPercent: 'card_percent',
      cardFixed: 'card_fixed',
      tax: 'tax',
      europe: 'europe',
      away: 'away',
      convert: 'convert',
      monthly: 'monthly',
    });
    if (tool !== slug || !name || !label || !checked || !read) return [];
    if (!Object.hasOwn(TOOL_CURRENCIES, currency)) return [];
    // A record with its fees left out would say that nothing is taken.
    if (words(record.percent) === '') return [];
    return [
      {
        tool,
        name,
        label,
        checked,
        group: words(record.group),
        currency: currency as ToolCurrency,
        ...read,
      },
    ];
  });

/** After this many days the page says to look at the fees again. */
const FRESH_DAYS = 45;
const DAY = 24 * 60 * 60 * 1000;

/** Whether any was read too long ago, or on a day that can't be read. */
export const isOld = (checked: readonly string[], now: Date): boolean =>
  checked.some((day) => {
    const read = Date.parse(`${day} 00:00Z`);
    return !Number.isFinite(read) || now.getTime() - read > FRESH_DAYS * DAY;
  });

/** The oldest day among them, as it is written. */
export const oldest = (checked: readonly string[]): string =>
  [...checked].sort((a, b) => Date.parse(a) - Date.parse(b))[0] ?? '';
