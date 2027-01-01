'use client';

import dynamic from 'next/dynamic';
import type { ComponentType } from 'react';
import { deskOf, type DeskProps } from '@/components/tools/tool-desk';
import type { ToolSlug } from '@/lib/tools/calculators';

/**
 * Each tool with its own sum, loaded on its own page only. Importing
 * CALCULATORS here would bring every tool's sum and words to each tool's
 * page. A new tool needs its line here, and the types say so.
 */
const DESKS: Record<ToolSlug, ComponentType<DeskProps>> = {
  'cake-price-calculator': dynamic(() =>
    import('@/lib/tools/calculators/cake').then((all) =>
      deskOf('cake-price-calculator', all.cake)
    )
  ),
  'tattoo-price-calculator': dynamic(() =>
    import('@/lib/tools/calculators/tattoo').then((all) =>
      deskOf('tattoo-price-calculator', all.tattoo)
    )
  ),
  'art-commission-price-calculator': dynamic(() =>
    import('@/lib/tools/calculators/art-commission').then((all) =>
      deskOf('art-commission-price-calculator', all.artCommission)
    )
  ),
  'handmade-price-calculator': dynamic(() =>
    import('@/lib/tools/calculators/handmade').then((all) =>
      deskOf('handmade-price-calculator', all.handmade)
    )
  ),
  'monthly-or-pay-once': dynamic(() =>
    import('@/lib/tools/calculators/pay-once').then((all) =>
      deskOf('monthly-or-pay-once', all.payOnce)
    )
  ),
  'price-list-maker': dynamic(() =>
    import('@/lib/tools/calculators/price-list').then((all) =>
      deskOf('price-list-maker', all.priceList)
    )
  ),
  'whatsapp-link-maker': dynamic(() =>
    import('@/lib/tools/calculators/whatsapp-link').then((all) =>
      deskOf('whatsapp-link-maker', all.whatsappLink)
    )
  ),
  'link-in-bio-page-maker': dynamic(() =>
    import('@/lib/tools/calculators/page-maker').then((all) =>
      deskOf('link-in-bio-page-maker', all.pageMaker)
    )
  ),
  'media-kit-maker': dynamic(() =>
    import('@/lib/tools/calculators/media-kit').then((all) =>
      deskOf('media-kit-maker', all.mediaKit)
    )
  ),
  'link-in-bio-checker': dynamic(() =>
    import('@/lib/tools/calculators/link-checker').then((all) =>
      deskOf('link-in-bio-checker', all.linkChecker)
    )
  ),
  'etsy-fee-calculator': dynamic(() =>
    import('@/lib/tools/calculators/etsy-fees').then((all) =>
      deskOf('etsy-fee-calculator', all.etsyFees)
    )
  ),
  'selling-fees-compared': dynamic(() =>
    import('@/lib/tools/calculators/selling-fees').then((all) =>
      deskOf('selling-fees-compared', all.sellingFees)
    )
  ),
  'photo-session-price-calculator': dynamic(() =>
    import('@/lib/tools/calculators/photo-session').then((all) =>
      deskOf('photo-session-price-calculator', all.photoSession)
    )
  ),
  'coaching-price-calculator': dynamic(() =>
    import('@/lib/tools/calculators/coaching').then((all) =>
      deskOf('coaching-price-calculator', all.coaching)
    )
  ),
  'digital-product-price-finder': dynamic(() =>
    import('@/lib/tools/calculators/digital-product').then((all) =>
      deskOf('digital-product-price-finder', all.digitalProduct)
    )
  ),
  'ugc-rate-calculator': dynamic(() =>
    import('@/lib/tools/calculators/ugc-rate').then((all) =>
      deskOf('ugc-rate-calculator', all.ugcRate)
    )
  ),
  'podcast-name-ideas': dynamic(() =>
    import('@/lib/tools/calculators/podcast-names').then((all) =>
      deskOf('podcast-name-ideas', all.podcastNames)
    )
  ),
  'bio-fonts': dynamic(() =>
    import('@/lib/tools/calculators/bio-fonts').then((all) =>
      deskOf('bio-fonts', all.bioFonts)
    )
  ),
  'youtube-money-calculator': dynamic(() =>
    import('@/lib/tools/calculators/youtube-money').then((all) =>
      deskOf('youtube-money-calculator', all.youtubeMoney)
    )
  ),
  'instagram-bio-generator': dynamic(() =>
    import('@/lib/tools/calculators/instagram-bio').then((all) =>
      deskOf('instagram-bio-generator', all.instagramBio)
    )
  ),
  'google-review-link-generator': dynamic(() =>
    import('@/lib/tools/calculators/google-review').then((all) =>
      deskOf('google-review-link-generator', all.googleReview)
    )
  ),
  'link-preview-checker': dynamic(() =>
    import('@/lib/tools/calculators/link-preview').then((all) =>
      deskOf('link-preview-checker', all.linkPreview)
    )
  ),
  'link-qr-code-maker': dynamic(() =>
    import('@/lib/tools/calculators/link-qr').then((all) =>
      deskOf('link-qr-code-maker', all.linkQr)
    )
  ),
  'digital-business-card-maker': dynamic(() =>
    import('@/lib/tools/calculators/business-card').then((all) =>
      deskOf('digital-business-card-maker', all.businessCard)
    )
  ),
  'qr-code-menu-maker': dynamic(() =>
    import('@/lib/tools/calculators/qr-menu').then((all) =>
      deskOf('qr-code-menu-maker', all.qrMenu)
    )
  ),
  'upi-qr-code-maker': dynamic(() =>
    import('@/lib/tools/calculators/upi-qr').then((all) =>
      deskOf('upi-qr-code-maker', all.upiQr)
    )
  ),
  'email-signature-maker': dynamic(() =>
    import('@/lib/tools/calculators/email-signature').then((all) =>
      deskOf('email-signature-maker', all.emailSignature)
    )
  ),
  'campaign-link-builder': dynamic(() =>
    import('@/lib/tools/calculators/campaign-links').then((all) =>
      deskOf('campaign-link-builder', all.campaignLinks)
    )
  ),
  'engagement-rate-calculator': dynamic(() =>
    import('@/lib/tools/calculators/engagement').then((all) =>
      deskOf('engagement-rate-calculator', all.engagement)
    )
  ),
  'freelance-rate-calculator': dynamic(() =>
    import('@/lib/tools/calculators/freelance-rate').then((all) =>
      deskOf('freelance-rate-calculator', all.freelanceRate)
    )
  ),
  'course-price-calculator': dynamic(() =>
    import('@/lib/tools/calculators/course-price').then((all) =>
      deskOf('course-price-calculator', all.coursePrice)
    )
  ),
  'business-name-ideas': dynamic(() =>
    import('@/lib/tools/calculators/business-names').then((all) =>
      deskOf('business-name-ideas', all.businessNames)
    )
  ),
  'profit-margin-calculator': dynamic(() =>
    import('@/lib/tools/calculators/profit-margin').then((all) =>
      deskOf('profit-margin-calculator', all.profitMargin)
    )
  ),
  'break-even-calculator': dynamic(() =>
    import('@/lib/tools/calculators/break-even').then((all) =>
      deskOf('break-even-calculator', all.breakEven)
    )
  ),
  'discount-calculator': dynamic(() =>
    import('@/lib/tools/calculators/discount').then((all) =>
      deskOf('discount-calculator', all.discount)
    )
  ),
  'wifi-qr-code-maker': dynamic(() =>
    import('@/lib/tools/calculators/wifi-qr').then((all) =>
      deskOf('wifi-qr-code-maker', all.wifiQr)
    )
  ),
  'username-ideas': dynamic(() =>
    import('@/lib/tools/calculators/usernames').then((all) =>
      deskOf('username-ideas', all.usernames)
    )
  ),
  'slogan-ideas': dynamic(() =>
    import('@/lib/tools/calculators/slogans').then((all) =>
      deskOf('slogan-ideas', all.slogans)
    )
  ),
  'words-to-minutes-calculator': dynamic(() =>
    import('@/lib/tools/calculators/words-to-minutes').then((all) =>
      deskOf('words-to-minutes-calculator', all.wordsToMinutes)
    )
  ),
  'tutoring-rate-calculator': dynamic(() =>
    import('@/lib/tools/calculators/tutoring-rate').then((all) =>
      deskOf('tutoring-rate-calculator', all.tutoringRate)
    )
  ),
  'sponsored-post-rate-calculator': dynamic(() =>
    import('@/lib/tools/calculators/sponsored-post').then((all) =>
      deskOf('sponsored-post-rate-calculator', all.sponsoredPost)
    )
  ),
  'testimonial-maker': dynamic(() =>
    import('@/lib/tools/calculators/testimonial').then((all) =>
      deskOf('testimonial-maker', all.testimonial)
    )
  ),
  'markup-calculator': dynamic(() =>
    import('@/lib/tools/calculators/markup').then((all) =>
      deskOf('markup-calculator', all.markup)
    )
  ),
  'character-counter': dynamic(() =>
    import('@/lib/tools/calculators/character-count').then((all) =>
      deskOf('character-counter', all.characterCount)
    )
  ),
  'symbols-for-bios': dynamic(() =>
    import('@/lib/tools/calculators/bio-symbols').then((all) =>
      deskOf('symbols-for-bios', all.bioSymbols)
    )
  ),
  'product-description-writer': dynamic(() =>
    import('@/lib/tools/calculators/product-description').then((all) =>
      deskOf('product-description-writer', all.productDescription)
    )
  ),
  'refund-policy-maker': dynamic(() =>
    import('@/lib/tools/calculators/refund-policy').then((all) =>
      deskOf('refund-policy-maker', all.refundPolicy)
    )
  ),
  'about-me-writer': dynamic(() =>
    import('@/lib/tools/calculators/about-me').then((all) =>
      deskOf('about-me-writer', all.aboutMe)
    )
  ),
  'faq-writer': dynamic(() =>
    import('@/lib/tools/calculators/faq-writer').then((all) =>
      deskOf('faq-writer', all.faqWriter)
    )
  ),
  'salon-price-calculator': dynamic(() =>
    import('@/lib/tools/calculators/salon-price').then((all) =>
      deskOf('salon-price-calculator', all.salonPrice)
    )
  ),
  'gig-price-calculator': dynamic(() =>
    import('@/lib/tools/calculators/gig-price').then((all) =>
      deskOf('gig-price-calculator', all.gigPrice)
    )
  ),
  'art-print-price-calculator': dynamic(() =>
    import('@/lib/tools/calculators/art-print-price').then((all) =>
      deskOf('art-print-price-calculator', all.artPrintPrice)
    )
  ),
  'workshop-price-calculator': dynamic(() =>
    import('@/lib/tools/calculators/workshop-price').then((all) =>
      deskOf('workshop-price-calculator', all.workshopPrice)
    )
  ),
  'booking-deposit-calculator': dynamic(() =>
    import('@/lib/tools/calculators/booking-deposit').then((all) =>
      deskOf('booking-deposit-calculator', all.bookingDeposit)
    )
  ),
  'membership-price-calculator': dynamic(() =>
    import('@/lib/tools/calculators/membership-price').then((all) =>
      deskOf('membership-price-calculator', all.membershipPrice)
    )
  ),
  'newsletter-income-calculator': dynamic(() =>
    import('@/lib/tools/calculators/newsletter-income').then((all) =>
      deskOf('newsletter-income-calculator', all.newsletterIncome)
    )
  ),
  'podcast-income-calculator': dynamic(() =>
    import('@/lib/tools/calculators/podcast-income').then((all) =>
      deskOf('podcast-income-calculator', all.podcastIncome)
    )
  ),
  'affiliate-income-calculator': dynamic(() =>
    import('@/lib/tools/calculators/affiliate-income').then((all) =>
      deskOf('affiliate-income-calculator', all.affiliateIncome)
    )
  ),
  'followers-needed-calculator': dynamic(() =>
    import('@/lib/tools/calculators/followers-needed').then((all) =>
      deskOf('followers-needed-calculator', all.followersNeeded)
    )
  ),
  'launch-income-planner': dynamic(() =>
    import('@/lib/tools/calculators/launch-income').then((all) =>
      deskOf('launch-income-planner', all.launchIncome)
    )
  ),
  'artist-bio-writer': dynamic(() =>
    import('@/lib/tools/calculators/artist-bio').then((all) =>
      deskOf('artist-bio-writer', all.artistBio)
    )
  ),
  'free-download-ideas': dynamic(() =>
    import('@/lib/tools/calculators/freebie-ideas').then((all) =>
      deskOf('free-download-ideas', all.freebieIdeas)
    )
  ),
  'button-text-ideas': dynamic(() =>
    import('@/lib/tools/calculators/button-text').then((all) =>
      deskOf('button-text-ideas', all.buttonText)
    )
  ),
  'email-link-maker': dynamic(() =>
    import('@/lib/tools/calculators/email-link').then((all) =>
      deskOf('email-link-maker', all.emailLink)
    )
  ),
  'call-and-text-link-maker': dynamic(() =>
    import('@/lib/tools/calculators/call-link').then((all) =>
      deskOf('call-and-text-link-maker', all.callLink)
    )
  ),
  'add-to-calendar-link-maker': dynamic(() =>
    import('@/lib/tools/calculators/calendar-link').then((all) =>
      deskOf('add-to-calendar-link-maker', all.calendarLink)
    )
  ),
  'newsletter-name-ideas': dynamic(() =>
    import('@/lib/tools/calculators/newsletter-names').then((all) =>
      deskOf('newsletter-name-ideas', all.newsletterNames)
    )
  ),
  'course-name-ideas': dynamic(() =>
    import('@/lib/tools/calculators/course-names').then((all) =>
      deskOf('course-name-ideas', all.courseNames)
    )
  ),
  'video-hook-ideas': dynamic(() =>
    import('@/lib/tools/calculators/video-hooks').then((all) =>
      deskOf('video-hook-ideas', all.videoHooks)
    )
  ),
  'email-sign-up-notice': dynamic(() =>
    import('@/lib/tools/calculators/signup-notice').then((all) =>
      deskOf('email-sign-up-notice', all.signupNotice)
    )
  ),
  'ad-and-affiliate-label-maker': dynamic(() =>
    import('@/lib/tools/calculators/ad-label').then((all) =>
      deskOf('ad-and-affiliate-label-maker', all.adLabel)
    )
  ),
  'brand-pitch-email': dynamic(() =>
    import('@/lib/tools/calculators/brand-pitch').then((all) =>
      deskOf('brand-pitch-email', all.brandPitch)
    )
  ),
  'coupon-code-maker': dynamic(() =>
    import('@/lib/tools/calculators/coupon-codes').then((all) =>
      deskOf('coupon-code-maker', all.couponCodes)
    )
  ),
  'quick-replies-for-sellers': dynamic(() =>
    import('@/lib/tools/calculators/dm-replies').then((all) =>
      deskOf('quick-replies-for-sellers', all.dmReplies)
    )
  ),
  'post-ideas-for-small-businesses': dynamic(() =>
    import('@/lib/tools/calculators/post-ideas').then((all) =>
      deskOf('post-ideas-for-small-businesses', all.postIdeas)
    )
  ),
  'caption-ideas': dynamic(() =>
    import('@/lib/tools/calculators/caption-ideas').then((all) =>
      deskOf('caption-ideas', all.captionIdeas)
    )
  ),
  'hashtag-ideas': dynamic(() =>
    import('@/lib/tools/calculators/hashtag-ideas').then((all) =>
      deskOf('hashtag-ideas', all.hashtagIdeas)
    )
  ),
  'youtube-title-ideas': dynamic(() =>
    import('@/lib/tools/calculators/youtube-titles').then((all) =>
      deskOf('youtube-title-ideas', all.youtubeTitles)
    )
  ),
  'coming-soon-page-maker': dynamic(() =>
    import('@/lib/tools/calculators/coming-soon').then((all) =>
      deskOf('coming-soon-page-maker', all.comingSoon)
    )
  ),
  'event-page-maker': dynamic(() =>
    import('@/lib/tools/calculators/event-page').then((all) =>
      deskOf('event-page-maker', all.eventPage)
    )
  ),
  'portfolio-page-maker': dynamic(() =>
    import('@/lib/tools/calculators/portfolio-page').then((all) =>
      deskOf('portfolio-page-maker', all.portfolioPage)
    )
  ),
  'one-page-website-planner': dynamic(() =>
    import('@/lib/tools/calculators/site-planner').then((all) =>
      deskOf('one-page-website-planner', all.sitePlanner)
    )
  ),
  'instagram-line-break-maker': dynamic(() =>
    import('@/lib/tools/calculators/line-breaks').then((all) =>
      deskOf('instagram-line-break-maker', all.lineBreaks)
    )
  ),
  'youtube-subscribe-link-maker': dynamic(() =>
    import('@/lib/tools/calculators/youtube-links').then((all) =>
      deskOf('youtube-subscribe-link-maker', all.subscribeLink)
    )
  ),
  'youtube-time-link-maker': dynamic(() =>
    import('@/lib/tools/calculators/youtube-links').then((all) =>
      deskOf('youtube-time-link-maker', all.videoTimeLink)
    )
  ),
  'map-and-directions-link-maker': dynamic(() =>
    import('@/lib/tools/calculators/maps-link').then((all) =>
      deskOf('map-and-directions-link-maker', all.mapsLink)
    )
  ),
  'telegram-and-messenger-link-maker': dynamic(() =>
    import('@/lib/tools/calculators/chat-links').then((all) =>
      deskOf('telegram-and-messenger-link-maker', all.chatLinks)
    )
  ),
  'youtube-channel-name-ideas': dynamic(() =>
    import('@/lib/tools/calculators/channel-names').then((all) =>
      deskOf('youtube-channel-name-ideas', all.channelNames)
    )
  ),
  'etsy-shop-name-ideas': dynamic(() =>
    import('@/lib/tools/calculators/shop-names').then((all) =>
      deskOf('etsy-shop-name-ideas', all.shopNames)
    )
  ),
  'youtube-channel-description-writer': dynamic(() =>
    import('@/lib/tools/calculators/channel-description').then((all) =>
      deskOf('youtube-channel-description-writer', all.channelDescription)
    )
  ),
  'tiktok-bio-ideas': dynamic(() =>
    import('@/lib/tools/calculators/tiktok-bio').then((all) =>
      deskOf('tiktok-bio-ideas', all.tiktokBio)
    )
  ),
  'linkedin-headline-ideas': dynamic(() =>
    import('@/lib/tools/calculators/linkedin-headline').then((all) =>
      deskOf('linkedin-headline-ideas', all.linkedinHeadline)
    )
  ),
  'color-palette-from-photo': dynamic(() =>
    import('@/lib/tools/calculators/photo-colors').then((all) =>
      deskOf('color-palette-from-photo', all.photoColors)
    )
  ),
  'instagram-grid-planner': dynamic(() =>
    import('@/lib/tools/calculators/grid-planner').then((all) =>
      deskOf('instagram-grid-planner', all.gridPlanner)
    )
  ),
  'carousel-splitter': dynamic(() =>
    import('@/lib/tools/calculators/carousel-splitter').then((all) =>
      deskOf('carousel-splitter', all.carouselSplitter)
    )
  ),
  'highlight-cover-maker': dynamic(() =>
    import('@/lib/tools/calculators/highlight-covers').then((all) =>
      deskOf('highlight-cover-maker', all.highlightCovers)
    )
  ),
  'safe-zone-checker': dynamic(() =>
    import('@/lib/tools/calculators/safe-zones').then((all) =>
      deskOf('safe-zone-checker', all.safeZones)
    )
  ),
  'qr-code-tester': dynamic(() =>
    import('@/lib/tools/calculators/qr-tester').then((all) =>
      deskOf('qr-code-tester', all.qrTester)
    )
  ),
  'contact-qr-code-maker': dynamic(() =>
    import('@/lib/tools/calculators/contact-qr').then((all) =>
      deskOf('contact-qr-code-maker', all.contactQr)
    )
  ),
  'phone-mockup-maker': dynamic(() =>
    import('@/lib/tools/calculators/phone-mockup').then((all) =>
      deskOf('phone-mockup-maker', all.phoneMockup)
    )
  ),
  'linkedin-text-formatter': dynamic(() =>
    import('@/lib/tools/calculators/post-formatter').then((all) =>
      deskOf('linkedin-text-formatter', all.postFormatter)
    )
  ),
  'ebook-royalty-calculator': dynamic(() =>
    import('@/lib/tools/calculators/ebook-royalty').then((all) =>
      deskOf('ebook-royalty-calculator', all.ebookRoyalty)
    )
  ),
  'sales-page-checker': dynamic(() =>
    import('@/lib/tools/calculators/sales-checker').then((all) =>
      deskOf('sales-page-checker', all.salesChecker)
    )
  ),
  'where-does-this-link-go': dynamic(() =>
    import('@/lib/tools/calculators/link-way').then((all) =>
      deskOf('where-does-this-link-go', all.linkWay)
    )
  ),
  'tiktok-money-calculator': dynamic(() =>
    import('@/lib/tools/calculators/tiktok-money').then((all) =>
      deskOf('tiktok-money-calculator', all.tiktokMoney)
    )
  ),
  'twitch-income-calculator': dynamic(() =>
    import('@/lib/tools/calculators/twitch-income').then((all) =>
      deskOf('twitch-income-calculator', all.twitchIncome)
    )
  ),
  'link-in-bio-importer': dynamic(() =>
    import('@/lib/tools/calculators/link-import').then((all) =>
      deskOf('link-in-bio-importer', all.linkImport)
    )
  ),
  'stripe-fee-calculator': dynamic(() =>
    import('@/lib/tools/calculators/company-fees').then((all) =>
      deskOf('stripe-fee-calculator', all.stripeFees)
    )
  ),
  'paypal-fee-calculator': dynamic(() =>
    import('@/lib/tools/calculators/company-fees').then((all) =>
      deskOf('paypal-fee-calculator', all.paypalFees)
    )
  ),
  'gumroad-fee-calculator': dynamic(() =>
    import('@/lib/tools/calculators/company-fees').then((all) =>
      deskOf('gumroad-fee-calculator', all.gumroadFees)
    )
  ),
  'patreon-and-ko-fi-fee-calculator': dynamic(() =>
    import('@/lib/tools/calculators/company-fees').then((all) =>
      deskOf('patreon-and-ko-fi-fee-calculator', all.supporterFees)
    )
  ),
  'topmate-and-instamojo-fee-calculator': dynamic(() =>
    import('@/lib/tools/calculators/company-fees').then((all) =>
      deskOf('topmate-and-instamojo-fee-calculator', all.indiaFees)
    )
  ),
};

/** A tool's form, its answer and its page (tool-desk.tsx). */
export function ToolDesk({ slug, ...desk }: { slug: ToolSlug } & DeskProps) {
  const Desk = DESKS[slug];
  return <Desk {...desk} />;
}
