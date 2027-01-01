import { environmentId, type IAddOn } from '@buildbase/sdk';
import seed from '../../content/buildbase/billing.json';
import { buildbase } from '@/lib/buildbase-config';
import {
  AFFILIATE,
  type AffiliateTerms,
  affiliateTermsFrom,
} from '@/lib/affiliate';
import { DEFAULT_CURRENCY, formatPrice, wordsIn } from '@/lib/currency';
import { renderMarkdown } from '@/lib/markdown';
import { addOnFeatures } from '@/lib/page-choice';

/**
 * Prices on levuche.com come from Buildbase Billing, never from content:
 *
 * - Add-ons (Billing, Add-ons): what a person buys once, such as the $9
 *   lifetime "Levuche" add-on. Read from the public add-on list.
 * - Plans (Billing, Plans, grouped in Billing, Pricing groups): anything
 *   that renews. Read from the pricing group `BILLING.pricingGroup`; while
 *   that group has no published version the page shows no plans.
 *
 * Both are public routes (no token, cached five minutes by Buildbase), so
 * they work wherever NEXT_PUBLIC_BUILDBASE_ORG_ID is set, in the
 * environment NEXT_PUBLIC_BUILDBASE_ENVIRONMENT names. With no org set (a
 * local run, or a preview before setup) the sample in
 * content/buildbase/billing.json stands in, so the page matches the boards.
 * The catalog itself is changed only in the console (docs/BUILDBASE.md).
 *
 * Each helper takes the currency to read a price in, dollars unless told. A
 * page that shows a visitor's own gets it from `pricesHere`
 * (src/lib/prices-here.ts); the Markdown twins and llms.txt stay in dollars.
 *
 * None of our prices is typed anywhere else. Copy names one ("{price}", see `wordsIn`
 * in src/lib/currency.ts), and the sample is also what stands in while
 * Buildbase can't be asked (`soldOrSample`): keep its prices as Buildbase has
 * them, it is the one copy of them in this repo.
 */
export const BILLING = {
  pricingGroup: 'levuche',
} as const;

/** One card on the pricing page, from an add-on or a plan. */
export interface Offer {
  key: string;
  name: string;
  /** Sanitised HTML: the description, one line per point. */
  featuresHtml: string;
  badge: string;
  /** Formatted prices: "$9", "$12.50". Empty when not sold that way. */
  once: string;
  monthly: string;
  yearly: string;
  /** Monthly and yearly in minor units, for the "save N%" switch. */
  monthlyMinor: number | null;
  yearlyMinor: number | null;
  /** An add-on bought from the card; null for a plan. */
  addOnSlug: string | null;
  /** Who an add-on is sold to: a person, or their workspace. */
  payerType: 'user' | 'workspace';
  /**
   * The features an add-on switches on (`site` for the page add-on), so the
   * Buy button can tell a page that already has them. Empty for a plan.
   */
  grants: string[];
  isFree: boolean;
  /**
   * An extra for a page that is already bought, such as the yearly own
   * domain (Levuche/app#590): sold in the app, on the page it's for, never
   * from this site, so its card leads there instead of to a checkout.
   */
  extra: boolean;
}

/** A pricing group row: a billing product the plans include. */
export interface CompareRow {
  name: string;
  values: string[];
}

type PublicPlanVersion = {
  _id: string;
  name: string;
  isFreemium?: boolean;
  plan?: { _id: string; slug: string };
  pricingVariants?: Array<{
    currency: string;
    basePricing?: Partial<Record<string, number>>;
  }>;
  features?: Record<string, boolean>;
  limits?: Record<string, number>;
  quotas?: Record<string, { monthly?: { included?: number } } | undefined>;
};

type PublicPlanItem = {
  _id: string;
  name: string;
  slug: string;
  type: string;
  sortOrder?: number;
  category?: { sortOrder?: number };
};

function linesHtml(text: string | undefined): string {
  const lines = (text ?? '')
    .split('\n')
    .map((line) => line.replace(/^\s*[-*]\s+/, '').trim())
    .filter(Boolean);
  return lines.length
    ? renderMarkdown(lines.map((line) => `- ${line}`).join('\n')).html
    : '';
}

const isConfigured = /^[0-9a-f]{24}$/i.test(buildbase.orgId);

/*
 * Billing answers kept in memory for 5 minutes, per Worker instance. Not
 * Next's fetch cache (`next: { revalidate }`): on Workers that cache is
 * OpenNext's read-only staticAssetsIncrementalCache, and every write to it
 * logged "Failed to set to read-only cache" (about 800 a day on
 * levuche.com). Only finished answers are kept, never a pending promise,
 * since a promise started in one request can't be awaited by another.
 * The pages that read billing have an edge copy too (src/lib/page-cache.ts).
 */
const BILLING_TTL_MS = 5 * 60 * 1000;
const billingCache = new Map<string, { value: unknown; until: number }>();

async function getPublic<T>(
  path: string,
  route: 'public' | 'guest' = 'public'
): Promise<T | null> {
  const org = environmentId(buildbase.orgId, buildbase.environment);
  const url = `${buildbase.serverUrl.replace(/\/$/, '')}/api/v1/${route}/${org}/${path}`;
  const kept = billingCache.get(url);
  if (kept && kept.until > Date.now()) return kept.value as T | null;
  try {
    const res = await fetch(url, {
      signal: AbortSignal.timeout(10_000),
      cache: 'no-store',
    });
    if (res.status === 404) {
      billingCache.set(url, {
        value: null,
        until: Date.now() + BILLING_TTL_MS,
      });
      return null;
    }
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const value = (await res.json()) as T;
    billingCache.set(url, { value, until: Date.now() + BILLING_TTL_MS });
    return value;
  } catch (error) {
    console.warn(
      `Buildbase billing: ${path} unavailable:`,
      error instanceof Error ? error.message : String(error)
    );
    return null;
  }
}

/** The add-ons on sale, each with its price in every currency it has one in. */
export async function getAddOns(): Promise<IAddOn[]> {
  if (!isConfigured) return seed.addOns as unknown as IAddOn[];
  const body = await getPublic<{ addOns?: IAddOn[] }>('add-ons');
  return body?.addOns ?? [];
}

/** The add-ons to say a price from: the sample's while none could be read. */
export const soldOrSample = (addOns: IAddOn[]): IAddOn[] =>
  addOns.length ? addOns : (seed.addOns as unknown as IAddOn[]);

/** Fills our prices into copy in dollars, for the pages agents read. */
export async function dollarWords(): Promise<(text: string) => string> {
  const addOns = soldOrSample(await getAddOns());
  return (text) => wordsIn(text, addOns, DEFAULT_CURRENCY);
}

/**
 * What the Levuche affiliate program pays, as Buildbase has it now: its rate,
 * its click window, its hold, how it pays and in which currency. A change to
 * the program there reaches /affiliates without a deploy. The program is named
 * by NEXT_PUBLIC_AFFILIATE_PROGRAM_ID (docs/DEPLOY.md); without it, and while
 * Buildbase doesn't answer, the terms in src/lib/affiliate.ts stand in.
 */
export async function getAffiliateTerms(): Promise<AffiliateTerms> {
  const id = buildbase.affiliateProgramId;
  if (!isConfigured || !id) return AFFILIATE;
  const body = await getPublic<unknown>(`affiliate-programs/${id}`, 'guest');
  const terms = affiliateTermsFrom(body, id);
  if (!terms) console.warn('Buildbase billing: no affiliate terms to show');
  return terms ?? AFFILIATE;
}

export async function getPlanGroup(): Promise<{
  plans: PublicPlanVersion[];
  items: PublicPlanItem[];
}> {
  if (!isConfigured) return { plans: [], items: [] };
  const body = await getPublic<{
    plans?: PublicPlanVersion[];
    items?: PublicPlanItem[];
  }>(`plans/${encodeURIComponent(BILLING.pricingGroup)}`);
  return { plans: body?.plans ?? [], items: body?.items ?? [] };
}

/**
 * The add-ons levuche.com shows as cards: only those that make a page live
 * (grant `site`). Extras for a bought page (own domain, no badge, and any
 * future add-on that doesn't grant `site`) stay off the public site by
 * default; each is offered with its price on its own screen in the app
 * (owner's decision, 8 Dec 2026: extras and their prices on the public page
 * made visitors curious and could put them off the $9 page). The own domain
 * is the one exception (`ownDomainPrice`).
 */
export function publicOffers(
  addOns: IAddOn[],
  currency: string = DEFAULT_CURRENCY
): Offer[] {
  return addOns
    .map((addOn) => addOnOffer(addOn, currency))
    .filter((o): o is Offer => o !== null && !o.extra);
}

/** What one page costs in `currency` ("₹900"), or empty with no price in it. */
export function pageOnce(addOns: IAddOn[], currency: string): string {
  return (
    publicOffers(addOns, currency).find(
      (offer) => offer.once && !offer.grants.includes('pages')
    )?.once ?? ''
  );
}

/** `pageOnce`, with the sample's price while Buildbase has none to give. */
export const pageOnceOrSample = (addOns: IAddOn[], currency: string): string =>
  pageOnce(addOns, currency) || pageOnce(soldOrSample([]), currency);

/** Whether any extra for a bought page is on sale (see publicOffers). */
export function hasExtras(addOns: IAddOn[]): boolean {
  return addOns.some((addOn) => addOnOffer(addOn)?.extra === true);
}

/**
 * What an own domain costs a year ("$12"), or empty when none is on sale.
 * The one extra whose price levuche.com shows, on /pricing and /get-found
 * (owner, 26 Dec 2026).
 */
export function ownDomainPrice(
  addOns: IAddOn[],
  currency: string = DEFAULT_CURRENCY
): string {
  for (const addOn of addOns) {
    const offer = addOnOffer(addOn, currency);
    if (offer?.extra && offer.yearly && offer.grants.includes('domain'))
      return offer.yearly;
  }
  return '';
}

export function addOnOffer(
  addOn: IAddOn,
  currency: string = DEFAULT_CURRENCY
): Offer | null {
  const variant = addOn.pricingVariants.find(
    (v) => v.currency.toLowerCase() === currency
  );
  const prices = variant?.prices ?? {};
  // A time-boxed add-on of a year (the own domain) reads as a yearly price.
  const shape = (addOn as { shape?: string }).shape;
  const days = (addOn as { validityDays?: number }).validityDays;
  const year = shape === 'one_time' && days === 365;
  const oneTime = year ? undefined : prices.oneTime;
  const monthly = prices.monthly;
  const yearly = year ? prices.oneTime : prices.yearly;
  if (oneTime == null && monthly == null && yearly == null) return null;
  const grants = addOnFeatures(addOn);
  return {
    key: `add-on-${addOn.slug}`,
    name: addOn.name,
    featuresHtml: linesHtml(
      addOn.description && wordsIn(addOn.description, [addOn], currency)
    ),
    badge: addOn.badge ?? '',
    once: oneTime != null ? formatPrice(oneTime, currency) : '',
    monthly: monthly != null ? formatPrice(monthly, currency) : '',
    yearly: yearly != null ? formatPrice(yearly, currency) : '',
    monthlyMinor: monthly ?? null,
    yearlyMinor: yearly ?? null,
    addOnSlug: addOn.slug,
    payerType: addOn.payerType,
    grants,
    isFree: false,
    extra: !grants.includes('site'),
  };
}

export function planOffer(
  plan: PublicPlanVersion,
  currency: string = DEFAULT_CURRENCY
): Offer | null {
  const variant = plan.pricingVariants?.find(
    (v) => v.currency.toLowerCase() === currency
  );
  if (!variant && !plan.isFreemium) return null;
  const monthly = variant?.basePricing?.monthly;
  const yearly = variant?.basePricing?.yearly;
  const free = plan.isFreemium === true || (monthly === 0 && !yearly);
  return {
    key: `plan-${plan._id}`,
    name: plan.name,
    featuresHtml: '',
    badge: '',
    once: '',
    monthly: free
      ? 'Free'
      : monthly != null
        ? formatPrice(monthly, currency)
        : '',
    yearly: free ? 'Free' : yearly != null ? formatPrice(yearly, currency) : '',
    monthlyMinor: monthly ?? null,
    yearlyMinor: yearly ?? null,
    addOnSlug: null,
    payerType: 'workspace',
    grants: [],
    isFree: free,
    extra: false,
  };
}

/** What each plan gives for each billing product, as the console orders them. */
export function compareRows(
  plans: PublicPlanVersion[],
  items: PublicPlanItem[]
): CompareRow[] {
  const ordered = [...items].sort(
    (a, b) =>
      (a.category?.sortOrder ?? 0) - (b.category?.sortOrder ?? 0) ||
      (a.sortOrder ?? 0) - (b.sortOrder ?? 0)
  );
  const cell = (plan: PublicPlanVersion, item: PublicPlanItem): string => {
    if (item.type === 'feature') {
      return plan.features?.[item.slug] === true ? 'Yes' : '—';
    }
    if (item.type === 'limit') {
      const value = plan.limits?.[item.slug];
      if (value == null || value === 0) return '—';
      return value === -1 ? 'Unlimited' : String(value);
    }
    if (item.type === 'quota') {
      const included = plan.quotas?.[item.slug]?.monthly?.included;
      if (included == null || included === 0) return '—';
      return included === -1 ? 'Unlimited' : `${included} a month`;
    }
    return '—';
  };
  return ordered
    .map((item) => ({
      name: item.name,
      values: plans.map((p) => cell(p, item)),
    }))
    .filter((row) => row.values.some((v) => v !== '—'));
}
