import { artCommissionPage } from './art-commission.ts';
import { cakePage } from './cake.ts';
import { handmadePage } from './handmade.ts';
import { payOncePage } from './pay-once.ts';
import { tattooPage } from './tattoo.ts';
import type { ToolPage } from './types.ts';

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
  payOncePage,
];

export const toolBySlug = (slug: string) =>
  TOOLS.find((tool) => tool.slug === slug);

/** Up to three others, the closest first. */
export const relatedTools = ({ related }: ToolPage): ToolPage[] =>
  related.flatMap((slug) => toolBySlug(slug) ?? []).slice(0, 3);
