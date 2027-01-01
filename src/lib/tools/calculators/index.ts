import type { Calculator } from '../calculator.ts';
import { artCommission } from './art-commission.ts';
import { bioFonts } from './bio-fonts.ts';
import { businessCard } from './business-card.ts';
import { businessNames } from './business-names.ts';
import { cake } from './cake.ts';
import { campaignLinks } from './campaign-links.ts';
import { coaching } from './coaching.ts';
import { coursePrice } from './course-price.ts';
import { digitalProduct } from './digital-product.ts';
import { emailSignature } from './email-signature.ts';
import { engagement } from './engagement.ts';
import { etsyFees } from './etsy-fees.ts';
import { freelanceRate } from './freelance-rate.ts';
import { googleReview } from './google-review.ts';
import { handmade } from './handmade.ts';
import { instagramBio } from './instagram-bio.ts';
import { linkChecker } from './link-checker.ts';
import { linkPreview } from './link-preview.ts';
import { linkQr } from './link-qr.ts';
import { mediaKit } from './media-kit.ts';
import { pageMaker } from './page-maker.ts';
import { payOnce } from './pay-once.ts';
import { photoSession } from './photo-session.ts';
import { podcastNames } from './podcast-names.ts';
import { priceList } from './price-list.ts';
import { qrMenu } from './qr-menu.ts';
import { sellingFees } from './selling-fees.ts';
import { tattoo } from './tattoo.ts';
import { ugcRate } from './ugc-rate.ts';
import { upiQr } from './upi-qr.ts';
import { whatsappLink } from './whatsapp-link.ts';
import { youtubeMoney } from './youtube-money.ts';
import { profitMargin } from './profit-margin.ts';
import { breakEven } from './break-even.ts';
import { discount } from './discount.ts';
import { wifiQr } from './wifi-qr.ts';
import { usernames } from './usernames.ts';
import { slogans } from './slogans.ts';
import { wordsToMinutes } from './words-to-minutes.ts';
import { tutoringRate } from './tutoring-rate.ts';
import { sponsoredPost } from './sponsored-post.ts';
import { testimonial } from './testimonial.ts';
import { markup } from './markup.ts';
import { characterCount } from './character-count.ts';
import { bioSymbols } from './bio-symbols.ts';
import { productDescription } from './product-description.ts';
import { refundPolicy } from './refund-policy.ts';
import { aboutMe } from './about-me.ts';
import { faqWriter } from './faq-writer.ts';
import { salonPrice } from './salon-price.ts';
import { gigPrice } from './gig-price.ts';
import { artPrintPrice } from './art-print-price.ts';
import { workshopPrice } from './workshop-price.ts';
import { bookingDeposit } from './booking-deposit.ts';
import { membershipPrice } from './membership-price.ts';
import { newsletterIncome } from './newsletter-income.ts';
import { podcastIncome } from './podcast-income.ts';
import { affiliateIncome } from './affiliate-income.ts';
import { followersNeeded } from './followers-needed.ts';
import { launchIncome } from './launch-income.ts';
import { artistBio } from './artist-bio.ts';
import { freebieIdeas } from './freebie-ideas.ts';
import { buttonText } from './button-text.ts';
import { emailLink } from './email-link.ts';
import { callLink } from './call-link.ts';
import { calendarLink } from './calendar-link.ts';
import { newsletterNames } from './newsletter-names.ts';
import { courseNames } from './course-names.ts';
import { videoHooks } from './video-hooks.ts';
import { signupNotice } from './signup-notice.ts';
import { adLabel } from './ad-label.ts';
import { brandPitch } from './brand-pitch.ts';
import { couponCodes } from './coupon-codes.ts';
import { dmReplies } from './dm-replies.ts';
import { postIdeas } from './post-ideas.ts';
import { captionIdeas } from './caption-ideas.ts';
import { hashtagIdeas } from './hashtag-ideas.ts';
import { youtubeTitles } from './youtube-titles.ts';
import { comingSoon } from './coming-soon.ts';
import { eventPage } from './event-page.ts';
import { portfolioPage } from './portfolio-page.ts';
import { sitePlanner } from './site-planner.ts';
import { lineBreaks } from './line-breaks.ts';
import { subscribeLink, videoTimeLink } from './youtube-links.ts';
import { mapsLink } from './maps-link.ts';
import { chatLinks } from './chat-links.ts';
import { channelNames } from './channel-names.ts';
import { shopNames } from './shop-names.ts';
import { channelDescription } from './channel-description.ts';
import { tiktokBio } from './tiktok-bio.ts';
import { linkedinHeadline } from './linkedin-headline.ts';
import { photoColors } from './photo-colors.ts';
import { gridPlanner } from './grid-planner.ts';
import { carouselSplitter } from './carousel-splitter.ts';
import { highlightCovers } from './highlight-covers.ts';
import { safeZones } from './safe-zones.ts';
import { qrTester } from './qr-tester.ts';
import { contactQr } from './contact-qr.ts';
import { phoneMockup } from './phone-mockup.ts';
import { postFormatter } from './post-formatter.ts';
import { ebookRoyalty } from './ebook-royalty.ts';
import { salesChecker } from './sales-checker.ts';
import { linkWay } from './link-way.ts';
import { tiktokMoney } from './tiktok-money.ts';
import { twitchIncome } from './twitch-income.ts';
import { linkImport } from './link-import.ts';
import {
  gumroadFees,
  indiaFees,
  paypalFees,
  stripeFees,
  supporterFees,
} from './company-fees.ts';

/** Each tool's sum, by its address. A few KB each, so they come together. */
export const CALCULATORS = {
  'cake-price-calculator': cake,
  'tattoo-price-calculator': tattoo,
  'art-commission-price-calculator': artCommission,
  'handmade-price-calculator': handmade,
  'monthly-or-pay-once': payOnce,
  'price-list-maker': priceList,
  'whatsapp-link-maker': whatsappLink,
  'link-in-bio-page-maker': pageMaker,
  'media-kit-maker': mediaKit,
  'link-in-bio-checker': linkChecker,
  'etsy-fee-calculator': etsyFees,
  'selling-fees-compared': sellingFees,
  'photo-session-price-calculator': photoSession,
  'coaching-price-calculator': coaching,
  'digital-product-price-finder': digitalProduct,
  'ugc-rate-calculator': ugcRate,
  'podcast-name-ideas': podcastNames,
  'bio-fonts': bioFonts,
  'youtube-money-calculator': youtubeMoney,
  'instagram-bio-generator': instagramBio,
  'google-review-link-generator': googleReview,
  'link-preview-checker': linkPreview,
  'link-qr-code-maker': linkQr,
  'digital-business-card-maker': businessCard,
  'qr-code-menu-maker': qrMenu,
  'upi-qr-code-maker': upiQr,
  'email-signature-maker': emailSignature,
  'campaign-link-builder': campaignLinks,
  'engagement-rate-calculator': engagement,
  'freelance-rate-calculator': freelanceRate,
  'course-price-calculator': coursePrice,
  'business-name-ideas': businessNames,
  'profit-margin-calculator': profitMargin,
  'break-even-calculator': breakEven,
  'discount-calculator': discount,
  'wifi-qr-code-maker': wifiQr,
  'username-ideas': usernames,
  'slogan-ideas': slogans,
  'words-to-minutes-calculator': wordsToMinutes,
  'tutoring-rate-calculator': tutoringRate,
  'sponsored-post-rate-calculator': sponsoredPost,
  'testimonial-maker': testimonial,
  'markup-calculator': markup,
  'character-counter': characterCount,
  'symbols-for-bios': bioSymbols,
  'product-description-writer': productDescription,
  'refund-policy-maker': refundPolicy,
  'about-me-writer': aboutMe,
  'faq-writer': faqWriter,
  'salon-price-calculator': salonPrice,
  'gig-price-calculator': gigPrice,
  'art-print-price-calculator': artPrintPrice,
  'workshop-price-calculator': workshopPrice,
  'booking-deposit-calculator': bookingDeposit,
  'membership-price-calculator': membershipPrice,
  'newsletter-income-calculator': newsletterIncome,
  'podcast-income-calculator': podcastIncome,
  'affiliate-income-calculator': affiliateIncome,
  'followers-needed-calculator': followersNeeded,
  'launch-income-planner': launchIncome,
  'artist-bio-writer': artistBio,
  'free-download-ideas': freebieIdeas,
  'button-text-ideas': buttonText,
  'email-link-maker': emailLink,
  'call-and-text-link-maker': callLink,
  'add-to-calendar-link-maker': calendarLink,
  'newsletter-name-ideas': newsletterNames,
  'course-name-ideas': courseNames,
  'video-hook-ideas': videoHooks,
  'email-sign-up-notice': signupNotice,
  'ad-and-affiliate-label-maker': adLabel,
  'brand-pitch-email': brandPitch,
  'coupon-code-maker': couponCodes,
  'quick-replies-for-sellers': dmReplies,
  'post-ideas-for-small-businesses': postIdeas,
  'caption-ideas': captionIdeas,
  'hashtag-ideas': hashtagIdeas,
  'youtube-title-ideas': youtubeTitles,
  'coming-soon-page-maker': comingSoon,
  'event-page-maker': eventPage,
  'portfolio-page-maker': portfolioPage,
  'one-page-website-planner': sitePlanner,
  'instagram-line-break-maker': lineBreaks,
  'youtube-subscribe-link-maker': subscribeLink,
  'youtube-time-link-maker': videoTimeLink,
  'map-and-directions-link-maker': mapsLink,
  'telegram-and-messenger-link-maker': chatLinks,
  'youtube-channel-name-ideas': channelNames,
  'etsy-shop-name-ideas': shopNames,
  'youtube-channel-description-writer': channelDescription,
  'tiktok-bio-ideas': tiktokBio,
  'linkedin-headline-ideas': linkedinHeadline,
  'color-palette-from-photo': photoColors,
  'instagram-grid-planner': gridPlanner,
  'carousel-splitter': carouselSplitter,
  'highlight-cover-maker': highlightCovers,
  'safe-zone-checker': safeZones,
  'qr-code-tester': qrTester,
  'contact-qr-code-maker': contactQr,
  'phone-mockup-maker': phoneMockup,
  'linkedin-text-formatter': postFormatter,
  'ebook-royalty-calculator': ebookRoyalty,
  'sales-page-checker': salesChecker,
  'where-does-this-link-go': linkWay,
  'tiktok-money-calculator': tiktokMoney,
  'twitch-income-calculator': twitchIncome,
  'link-in-bio-importer': linkImport,
  'stripe-fee-calculator': stripeFees,
  'paypal-fee-calculator': paypalFees,
  'gumroad-fee-calculator': gumroadFees,
  'patreon-and-ko-fi-fee-calculator': supporterFees,
  'topmate-and-instamojo-fee-calculator': indiaFees,
} satisfies Record<string, Calculator>;

export type ToolSlug = keyof typeof CALCULATORS;
export const isTool = (slug: string): slug is ToolSlug =>
  Object.hasOwn(CALCULATORS, slug);
