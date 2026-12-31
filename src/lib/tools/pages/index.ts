import type { CategoryId } from '../../examples/types.ts';
import { artCommissionPage } from './art-commission.ts';
import { bioFontsPage } from './bio-fonts.ts';
import { cakePage } from './cake.ts';
import { coachingPage } from './coaching.ts';
import { digitalProductPage } from './digital-product.ts';
import { etsyFeesPage } from './etsy-fees.ts';
import { googleReviewPage } from './google-review.ts';
import { handmadePage } from './handmade.ts';
import { instagramBioPage } from './instagram-bio.ts';
import { linkCheckerPage } from './link-checker.ts';
import { linkPreviewPage } from './link-preview.ts';
import { mediaKitPage } from './media-kit.ts';
import { pageMakerPage } from './page-maker.ts';
import { payOncePage } from './pay-once.ts';
import { photoSessionPage } from './photo-session.ts';
import { podcastNamesPage } from './podcast-names.ts';
import { priceListPage } from './price-list.ts';
import { sellingFeesPage } from './selling-fees.ts';
import { tattooPage } from './tattoo.ts';
import type { ToolPage } from './types.ts';
import { ugcRatePage } from './ugc-rate.ts';
import { whatsappLinkPage } from './whatsapp-link.ts';
import { youtubeMoneyPage } from './youtube-money.ts';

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
  photoSessionPage,
  coachingPage,
  digitalProductPage,
  ugcRatePage,
  podcastNamesPage,
  bioFontsPage,
  youtubeMoneyPage,
  instagramBioPage,
  googleReviewPage,
  linkPreviewPage,
];

export const toolBySlug = (slug: string) =>
  TOOLS.find((tool) => tool.slug === slug);

/** The tools for each category of example pages (/examples/<category>). */
const FOR_CATEGORY: Record<CategoryId, readonly ToolPage[]> = {
  food: [cakePage, priceListPage],
  fitness: [priceListPage, whatsappLinkPage],
  music: [pageMakerPage, mediaKitPage],
  art: [artCommissionPage, photoSessionPage, handmadePage, tattooPage],
  beauty: [priceListPage, ugcRatePage, whatsappLinkPage],
  coaching: [coachingPage, priceListPage, linkCheckerPage],
  digital: [digitalProductPage, sellingFeesPage, payOncePage],
  writers: [podcastNamesPage, mediaKitPage, linkCheckerPage],
  local: [priceListPage, googleReviewPage, whatsappLinkPage],
  travel: [mediaKitPage, pageMakerPage],
};
export const toolsForCategory = (category: CategoryId) =>
  FOR_CATEGORY[category];

/** Up to three others, the closest first. */
export const relatedTools = ({ related }: ToolPage): ToolPage[] =>
  related.flatMap((slug) => toolBySlug(slug) ?? []).slice(0, 3);
