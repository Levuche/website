import { CONTENT, getCollection } from '@/lib/content';
import { fallbackFeeSchedule, getFeeSchedule } from '@/lib/fees';
import { readStandIn } from '@/lib/stand-in';
import type { ToolSlug } from '@/lib/tools/calculators';
import { COMPANY_TOOLS } from '@/lib/tools/company-tools';
import {
  companyFees,
  etsyCountries,
  isOld,
  NO_FACTS,
  sellingSites,
  type Facts,
} from '@/lib/tools/facts';

type Raw = Record<string, unknown>;

/** The records, or in the end-to-end tests the made-up ones. */
async function recordsOf(
  key: 'toolEtsyFees' | 'toolSellingFees' | 'toolCompanyFees'
) {
  const text = await readStandIn('tool-fees.json');
  if (text) return (JSON.parse(text) as Record<string, Raw[]>)[key] ?? [];
  return getCollection<Raw>(CONTENT.collections[key]);
}

/** What a tool needs to know about other companies. Most need nothing. */
export async function factsFor(slug: ToolSlug): Promise<Facts> {
  if (slug === 'etsy-fee-calculator') {
    const etsy = etsyCountries(await recordsOf('toolEtsyFees'));
    const days = etsy.map(({ checked }) => checked);
    return { ...NO_FACTS, etsy, old: isOld(days, new Date()) };
  }
  if (slug === 'selling-fees-compared') {
    const [records, schedule] = await Promise.all([
      recordsOf('toolSellingFees'),
      getFeeSchedule(),
    ]);
    const sites = sellingSites(records);
    const { percentBps, fixedMinor } = (schedule ?? fallbackFeeSchedule())
      .stripeEstimate;
    return {
      ...NO_FACTS,
      sites,
      card: { percent: percentBps / 100, fixed: fixedMinor / 100 },
      old: isOld(
        sites.map(({ checked }) => checked),
        new Date()
      ),
    };
  }
  if (COMPANY_TOOLS.includes(slug)) {
    const companies = companyFees(await recordsOf('toolCompanyFees'), slug);
    const days = companies.map(({ checked }) => checked);
    return { ...NO_FACTS, companies, old: isOld(days, new Date()) };
  }
  return NO_FACTS;
}
