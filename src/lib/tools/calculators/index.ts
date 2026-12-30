import type { Calculator } from '../calculator.ts';
import { artCommission } from './art-commission.ts';
import { cake } from './cake.ts';
import { handmade } from './handmade.ts';
import { payOnce } from './pay-once.ts';
import { tattoo } from './tattoo.ts';

/** Each tool's sum, by its address. A few KB each, so they come together. */
export const CALCULATORS = {
  'cake-price-calculator': cake,
  'tattoo-price-calculator': tattoo,
  'art-commission-price-calculator': artCommission,
  'handmade-price-calculator': handmade,
  'monthly-or-pay-once': payOnce,
} satisfies Record<string, Calculator>;

export type ToolSlug = keyof typeof CALCULATORS;
export const isTool = (slug: string): slug is ToolSlug =>
  Object.hasOwn(CALCULATORS, slug);
