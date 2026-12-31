import { artCommissionPage } from './art-commission.ts';
import { cakePage } from './cake.ts';
import { etsyFeesPage } from './etsy-fees.ts';
import { handmadePage } from './handmade.ts';
import { linkCheckerPage } from './link-checker.ts';
import { mediaKitPage } from './media-kit.ts';
import { pageMakerPage } from './page-maker.ts';
import { payOncePage } from './pay-once.ts';
import { priceListPage } from './price-list.ts';
import { sellingFeesPage } from './selling-fees.ts';
import { tattooPage } from './tattoo.ts';
import type { ToolPage } from './types.ts';
import { whatsappLinkPage } from './whatsapp-link.ts';

export { TOOL_GROUPS } from './types.ts';
export type { ToolGroup, ToolPage } from './types.ts';

/**
 * The free tools, in the order /tools and the footer list them. One that is
 * here is live: add it once its page is ready.
 */
export const TOOLS: readonly ToolPage[] = [
  cakePage,
  tattooPage,
  artCommissionPage,
  handmadePage,
  priceListPage,
  whatsappLinkPage,
  pageMakerPage,
  mediaKitPage,
  linkCheckerPage,
  etsyFeesPage,
  sellingFeesPage,
  payOncePage,
];

export const toolBySlug = (slug: string) =>
  TOOLS.find((tool) => tool.slug === slug);

/** Up to three others, the closest first. */
export const relatedTools = ({ related }: ToolPage): ToolPage[] =>
  related.flatMap((slug) => toolBySlug(slug) ?? []).slice(0, 3);
