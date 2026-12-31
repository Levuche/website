import type { CategoryId } from '../../examples/types.ts';
import { artCommissionPage } from './art-commission.ts';
import { bioFontsPage } from './bio-fonts.ts';
import { businessCardPage } from './business-card.ts';
import { businessNamesPage } from './business-names.ts';
import { cakePage } from './cake.ts';
import { campaignLinksPage } from './campaign-links.ts';
import { coachingPage } from './coaching.ts';
import { coursePricePage } from './course-price.ts';
import { digitalProductPage } from './digital-product.ts';
import { emailSignaturePage } from './email-signature.ts';
import { engagementPage } from './engagement.ts';
import { etsyFeesPage } from './etsy-fees.ts';
import { freelanceRatePage } from './freelance-rate.ts';
import { googleReviewPage } from './google-review.ts';
import { handmadePage } from './handmade.ts';
import { instagramBioPage } from './instagram-bio.ts';
import { linkCheckerPage } from './link-checker.ts';
import { linkPreviewPage } from './link-preview.ts';
import { linkQrPage } from './link-qr.ts';
import { mediaKitPage } from './media-kit.ts';
import { pageMakerPage } from './page-maker.ts';
import { payOncePage } from './pay-once.ts';
import { photoSessionPage } from './photo-session.ts';
import { podcastNamesPage } from './podcast-names.ts';
import { priceListPage } from './price-list.ts';
import { qrMenuPage } from './qr-menu.ts';
import { sellingFeesPage } from './selling-fees.ts';
import { tattooPage } from './tattoo.ts';
import type { ToolPage } from './types.ts';
import { ugcRatePage } from './ugc-rate.ts';
import { upiQrPage } from './upi-qr.ts';
import { whatsappLinkPage } from './whatsapp-link.ts';
import { youtubeMoneyPage } from './youtube-money.ts';
import { profitMarginPage } from './profit-margin.ts';
import { breakEvenPage } from './break-even.ts';
import { discountPage } from './discount.ts';
import { wifiQrPage } from './wifi-qr.ts';
import { usernamesPage } from './usernames.ts';
import { slogansPage } from './slogans.ts';
import { wordsToMinutesPage } from './words-to-minutes.ts';
import { tutoringRatePage } from './tutoring-rate.ts';
import { sponsoredPostPage } from './sponsored-post.ts';
import { testimonialPage } from './testimonial.ts';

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
  linkQrPage,
  businessCardPage,
  qrMenuPage,
  upiQrPage,
  emailSignaturePage,
  campaignLinksPage,
  engagementPage,
  freelanceRatePage,
  coursePricePage,
  businessNamesPage,
  profitMarginPage,
  breakEvenPage,
  discountPage,
  wifiQrPage,
  usernamesPage,
  slogansPage,
  wordsToMinutesPage,
  tutoringRatePage,
  sponsoredPostPage,
  testimonialPage,
];

export const toolBySlug = (slug: string) =>
  TOOLS.find((tool) => tool.slug === slug);

/** The tools for each category of example pages (/examples/<category>). */
const FOR_CATEGORY: Record<CategoryId, readonly ToolPage[]> = {
  food: [cakePage, qrMenuPage, priceListPage],
  fitness: [priceListPage, whatsappLinkPage, wordsToMinutesPage],
  music: [pageMakerPage, mediaKitPage, usernamesPage],
  art: [artCommissionPage, photoSessionPage, handmadePage, tattooPage],
  beauty: [priceListPage, ugcRatePage, whatsappLinkPage],
  coaching: [coachingPage, tutoringRatePage, coursePricePage],
  digital: [digitalProductPage, coursePricePage, sellingFeesPage],
  writers: [podcastNamesPage, mediaKitPage, linkCheckerPage],
  local: [priceListPage, googleReviewPage, linkQrPage],
  travel: [mediaKitPage, sponsoredPostPage, engagementPage],
};
export const toolsForCategory = (category: CategoryId) =>
  FOR_CATEGORY[category];

/** Up to three others, the closest first. */
export const relatedTools = ({ related }: ToolPage): ToolPage[] =>
  related.flatMap((slug) => toolBySlug(slug) ?? []).slice(0, 3);
