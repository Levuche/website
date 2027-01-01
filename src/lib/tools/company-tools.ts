import type { ToolSlug } from './calculators/index.ts';

/**
 * The fee calculators named after a company. Each reads its records from
 * `tool-company-fees` (docs/BUILDBASE.md), and asks for the fee without any.
 */
export const COMPANY_TOOLS: readonly ToolSlug[] = [
  'stripe-fee-calculator',
  'paypal-fee-calculator',
  'gumroad-fee-calculator',
  'patreon-and-ko-fi-fee-calculator',
  'topmate-and-instamojo-fee-calculator',
];
