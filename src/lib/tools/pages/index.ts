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
import { markupPage } from './markup.ts';
import { characterCountPage } from './character-count.ts';
import { bioSymbolsPage } from './bio-symbols.ts';
import { productDescriptionPage } from './product-description.ts';
import { refundPolicyPage } from './refund-policy.ts';
import { aboutMePage } from './about-me.ts';
import { faqWriterPage } from './faq-writer.ts';
import { salonPricePage } from './salon-price.ts';
import { gigPricePage } from './gig-price.ts';
import { artPrintPricePage } from './art-print-price.ts';
import { workshopPricePage } from './workshop-price.ts';
import { bookingDepositPage } from './booking-deposit.ts';
import { membershipPricePage } from './membership-price.ts';
import { newsletterIncomePage } from './newsletter-income.ts';
import { podcastIncomePage } from './podcast-income.ts';
import { affiliateIncomePage } from './affiliate-income.ts';
import { followersNeededPage } from './followers-needed.ts';
import { launchIncomePage } from './launch-income.ts';
import { artistBioPage } from './artist-bio.ts';
import { freebieIdeasPage } from './freebie-ideas.ts';
import { buttonTextPage } from './button-text.ts';
import { emailLinkPage } from './email-link.ts';
import { callLinkPage } from './call-link.ts';
import { calendarLinkPage } from './calendar-link.ts';
import { newsletterNamesPage } from './newsletter-names.ts';
import { courseNamesPage } from './course-names.ts';
import { videoHooksPage } from './video-hooks.ts';
import { signupNoticePage } from './signup-notice.ts';
import { adLabelPage } from './ad-label.ts';
import { brandPitchPage } from './brand-pitch.ts';
import { couponCodesPage } from './coupon-codes.ts';
import { dmRepliesPage } from './dm-replies.ts';
import { postIdeasPage } from './post-ideas.ts';
import { captionIdeasPage } from './caption-ideas.ts';
import { hashtagIdeasPage } from './hashtag-ideas.ts';
import { youtubeTitlesPage } from './youtube-titles.ts';
import { comingSoonPage } from './coming-soon.ts';
import { eventPagePage } from './event-page.ts';
import { portfolioPagePage } from './portfolio-page.ts';
import { sitePlannerPage } from './site-planner.ts';
import { lineBreaksPage } from './line-breaks.ts';
import { subscribeLinkPage } from './subscribe-link.ts';
import { videoTimeLinkPage } from './video-time-link.ts';
import { mapsLinkPage } from './maps-link.ts';
import { chatLinksPage } from './chat-links.ts';
import { channelNamesPage } from './channel-names.ts';
import { shopNamesPage } from './shop-names.ts';
import { channelDescriptionPage } from './channel-description.ts';
import { tiktokBioPage } from './tiktok-bio.ts';
import { linkedinHeadlinePage } from './linkedin-headline.ts';
import { photoColorsPage } from './photo-colors.ts';
import { gridPlannerPage } from './grid-planner.ts';
import { carouselSplitterPage } from './carousel-splitter.ts';
import { highlightCoversPage } from './highlight-covers.ts';
import { safeZonesPage } from './safe-zones.ts';
import { qrTesterPage } from './qr-tester.ts';
import { contactQrPage } from './contact-qr.ts';
import { phoneMockupPage } from './phone-mockup.ts';
import { postFormatterPage } from './post-formatter.ts';
import { ebookRoyaltyPage } from './ebook-royalty.ts';
import { salesCheckerPage } from './sales-checker.ts';
import { linkWayPage } from './link-way.ts';
import { tiktokMoneyPage } from './tiktok-money.ts';
import { twitchIncomePage } from './twitch-income.ts';
import { linkImportPage } from './link-import.ts';
import { stripeFeesPage } from './stripe-fees.ts';
import { paypalFeesPage } from './paypal-fees.ts';
import { gumroadFeesPage } from './gumroad-fees.ts';
import { supporterFeesPage } from './supporter-fees.ts';
import { indiaFeesPage } from './india-fees.ts';
import { toolsAbout } from '../about.ts';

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
  markupPage,
  characterCountPage,
  bioSymbolsPage,
  productDescriptionPage,
  refundPolicyPage,
  aboutMePage,
  faqWriterPage,
  salonPricePage,
  gigPricePage,
  artPrintPricePage,
  workshopPricePage,
  bookingDepositPage,
  membershipPricePage,
  newsletterIncomePage,
  podcastIncomePage,
  affiliateIncomePage,
  followersNeededPage,
  launchIncomePage,
  artistBioPage,
  freebieIdeasPage,
  buttonTextPage,
  emailLinkPage,
  callLinkPage,
  calendarLinkPage,
  newsletterNamesPage,
  courseNamesPage,
  videoHooksPage,
  signupNoticePage,
  adLabelPage,
  brandPitchPage,
  couponCodesPage,
  dmRepliesPage,
  postIdeasPage,
  captionIdeasPage,
  hashtagIdeasPage,
  youtubeTitlesPage,
  comingSoonPage,
  eventPagePage,
  portfolioPagePage,
  sitePlannerPage,
  lineBreaksPage,
  subscribeLinkPage,
  videoTimeLinkPage,
  mapsLinkPage,
  chatLinksPage,
  channelNamesPage,
  shopNamesPage,
  channelDescriptionPage,
  tiktokBioPage,
  linkedinHeadlinePage,
  photoColorsPage,
  gridPlannerPage,
  carouselSplitterPage,
  highlightCoversPage,
  safeZonesPage,
  qrTesterPage,
  contactQrPage,
  phoneMockupPage,
  postFormatterPage,
  ebookRoyaltyPage,
  salesCheckerPage,
  linkWayPage,
  tiktokMoneyPage,
  twitchIncomePage,
  linkImportPage,
  stripeFeesPage,
  paypalFeesPage,
  gumroadFeesPage,
  supporterFeesPage,
  indiaFeesPage,
];

export const toolBySlug = (slug: string) =>
  TOOLS.find((tool) => tool.slug === slug);

/** The tools for each category of example pages (/examples/<category>). */
const FOR_CATEGORY: Record<CategoryId, readonly ToolPage[]> = {
  food: [cakePage, qrMenuPage, priceListPage],
  fitness: [workshopPricePage, membershipPricePage, whatsappLinkPage],
  music: [gigPricePage, pageMakerPage, mediaKitPage],
  art: [artCommissionPage, photoSessionPage, artPrintPricePage, tattooPage],
  beauty: [salonPricePage, priceListPage, whatsappLinkPage],
  coaching: [coachingPage, tutoringRatePage, coursePricePage],
  digital: [digitalProductPage, refundPolicyPage, sellingFeesPage],
  writers: [podcastNamesPage, aboutMePage, mediaKitPage],
  local: [priceListPage, googleReviewPage, linkQrPage],
  travel: [mediaKitPage, sponsoredPostPage, engagementPage],
};
export const toolsForCategory = (category: CategoryId) =>
  FOR_CATEGORY[category];

/** How many other tools should lead to each tool, so search engines find it. */
const LINKS_IN = 3;
/** How many tools a page adds to its own three to get there. */
const ADDED = 2;

/**
 * Each tool's three, and up to two more that few others lead to. A tool that
 * is short of links is added to the tools it names itself, then to those that
 * name the same ones, then to others of its kind, so the two fit together.
 */
const RELATED: ReadonlyMap<string, readonly string[]> = (() => {
  const lists = new Map<string, string[]>(
    TOOLS.map(({ slug, related }) => [slug, related.slice(0, 3)])
  );
  const linksIn = (slug: string) =>
    [...lists.values()].filter((list) => list.includes(slug)).length;
  for (let goal = 1; goal <= LINKS_IN; goal += 1) {
    for (const tool of TOOLS) {
      const sameKind = TOOLS.filter(({ group }) => group === tool.group);
      const near = [
        ...tool.related,
        ...[...sameKind, ...TOOLS]
          .filter(({ related }) =>
            related.some((slug) => tool.related.includes(slug))
          )
          .map(({ slug }) => slug),
        ...sameKind.map(({ slug }) => slug),
      ];
      for (const slug of near) {
        if (linksIn(tool.slug) >= goal) break;
        const list = lists.get(slug);
        if (!list || slug === tool.slug || list.includes(tool.slug)) continue;
        if (list.length < 3 + ADDED) list.push(tool.slug);
      }
    }
  }
  return lists;
})();

/** Up to five others, the closest first. */
export const relatedTools = ({ slug }: ToolPage): ToolPage[] =>
  (RELATED.get(slug) ?? []).flatMap((other) => toolBySlug(other) ?? []);

const bySlugs = (slugs: readonly string[]): ToolPage[] =>
  slugs.flatMap((slug) => toolBySlug(slug) ?? []);

/** The tools for a blog post, by its title. None when nothing fits. */
export const toolsForPost = (title: string) => bySlugs(toolsAbout(title));

/** The tools for an example page: its own trade first, then its category's. */
export const toolsForExample = (example: {
  category: CategoryId;
  name: string;
  tagline: string;
}) =>
  bySlugs(
    toolsAbout(
      `${example.name}. ${example.tagline}`,
      FOR_CATEGORY[example.category].map(({ slug }) => slug)
    )
  );
