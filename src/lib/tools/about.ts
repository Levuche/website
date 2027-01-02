import type { ToolSlug } from './calculators/index.ts';

/*
 * Which free tools go with a blog post or an example page, from the words in
 * its title and its line. So a new post gets its links by itself, and nobody
 * keeps a list of posts here. No other imports, so the tests share it.
 */

/** Words to look for, and the tools they lead to. The closest come first. */
const ABOUT: readonly (readonly [words: RegExp, tools: readonly ToolSlug[]])[] =
  [
    // What someone makes or does.
    [/\btattoos?\b/, ['tattoo-price-calculator', 'booking-deposit-calculator']],
    [
      /\b(cakes?|bakery|bakers?|bakes?|sourdough|loaves)\b/,
      ['cake-price-calculator'],
    ],
    [
      /\b(on commission|illustrat\w+|watercolour|murals?|pixel art)\b/,
      ['art-commission-price-calculator'],
    ],
    [
      /\b(caf[eé]s?|coffee|diner|restaurants?|fish bar|ice cream|samosas)(?!\w)/,
      ['qr-code-menu-maker'],
    ],
    [/\b(prints|zines?|risograph|linocut)\b/, ['art-print-price-calculator']],
    [
      /\b(photography|photographed|photo|portraits)\b/,
      ['photo-session-price-calculator'],
    ],
    [
      /\b(ceramics|embroidery|knitwear|jewellery|perfumes|pickles|ferments)\b/,
      ['handmade-price-calculator'],
    ],
    [/\b(classes|workshops?)\b/, ['workshop-price-calculator']],
    [
      /\b(hair|barbers?|nails?|brows?|lash|make-?up|mehndi|braids)\b/,
      ['salon-price-calculator', 'booking-deposit-calculator'],
    ],
    [
      /\b(tutors?|tutoring|ielts|spanish|lessons from|lesson at a time)\b/,
      ['tutoring-rate-calculator'],
    ],
    [
      /\b(coaching|income for coaches)\b/,
      ['coaching-price-calculator', 'membership-price-calculator'],
    ],
    [
      /\b(courses?|learn to code)\b/,
      ['course-price-calculator', 'course-name-ideas'],
    ],
    [
      /\b(podcasts?|pod|interviews with)\b/,
      ['podcast-income-calculator', 'podcast-name-ideas'],
    ],
    [
      /\b(ebooks?|your book|a novel|serial novel)\b/,
      ['ebook-royalty-calculator', 'free-download-ideas'],
    ],
    [
      /\b(newsletters?|inbox|essays?|letters)\b/,
      ['newsletter-income-calculator', 'newsletter-name-ideas'],
    ],
    [
      /\b(yoga|fitness)\b/,
      ['workshop-price-calculator', 'membership-price-calculator'],
    ],
    [
      /\b(reels?|youtube)\b.*\b(ideas|scripts)\b|\bscripts\b/,
      ['video-hook-ideas', 'youtube-title-ideas'],
    ],
    // A company a post names, where a tool names it too.
    [/\bgumroad\b/, ['gumroad-fee-calculator', 'selling-fees-compared']],
    [/\betsy\b/, ['etsy-fee-calculator', 'selling-fees-compared']],
    [
      /\btopmate\b/,
      ['topmate-and-instamojo-fee-calculator', 'coaching-price-calculator'],
    ],
    // What someone wants to do.
    [/\bqr codes?\b/, ['link-qr-code-maker', 'qr-code-tester']],
    [/\bdeposits?\b/, ['booking-deposit-calculator']],
    [
      /\bdms\b/,
      ['price-list-maker', 'quick-replies-for-sellers', 'whatsapp-link-maker'],
    ],
    [
      /\b(short links?|sent the click)\b/,
      ['campaign-link-builder', 'where-does-this-link-go'],
    ],
    [
      /\b(on google|people search)\b/,
      ['link-in-bio-checker', 'link-preview-checker'],
    ],
    [/\bsocial proof\b/, ['testimonial-maker', 'google-review-link-generator']],
    [
      /\b(pre-sell|launch)\b/,
      ['launch-income-planner', 'coming-soon-page-maker'],
    ],
    [
      /\bsmall audience\b/,
      ['followers-needed-calculator', 'launch-income-planner'],
    ],
    [/\bsales page\b/, ['sales-page-checker', 'button-text-ideas']],
    [
      /\b(card payments?|payment links?|taking payments|checkout page)\b/,
      ['stripe-fee-calculator', 'paypal-fee-calculator'],
    ],
    [/\b(sign-ups?)\b/, ['email-sign-up-notice', 'free-download-ideas']],
    [
      /\b(digital (products?|downloads?)|templates?|itineraries|presets?|prompts)\b/,
      ['digital-product-price-finder', 'refund-policy-maker'],
    ],
    [
      /\$\d+ a month\b|\b(alternatives?|monthly|pay once|pay-once|for life|costs?|pricing)\b/,
      ['monthly-or-pay-once', 'selling-fees-compared'],
    ],
    [
      /\b(small business(es)?|local)\b/,
      ['post-ideas-for-small-businesses', 'google-review-link-generator'],
    ],
    [/\b(closed|closes)\b/, ['link-in-bio-importer', 'link-in-bio-page-maker']],
    [
      /\b(storefront|shop|store|sell(ing)?)\b/,
      ['selling-fees-compared', 'product-description-writer'],
    ],
    [
      /\b(one page|one-page|website|web designer)\b/,
      ['one-page-website-planner', 'link-in-bio-page-maker'],
    ],
    [/\b(instagram)\b/, ['instagram-bio-generator', 'link-in-bio-checker']],
    [
      /\b(link in bio|link-in-bio|bio page|bio link|levuche vs)\b/,
      ['link-in-bio-page-maker', 'link-in-bio-importer', 'link-in-bio-checker'],
    ],
  ];

/** How many go on a page at most. */
const MOST = 3;

/**
 * Up to three tools for a page with these words: one for each thing it is
 * about, then the second choices, then `others`. None when nothing fits.
 */
export function toolsAbout(
  words: string,
  others: readonly string[] = []
): string[] {
  const text = words.toLowerCase().replace(/[‘’]/g, "'");
  const found = ABOUT.flatMap(([look, tools]) =>
    look.test(text) ? [tools] : []
  );
  const first = found.map(([tool]) => tool);
  const rest = found.flatMap(([, ...more]) => more);
  return [...new Set<string>([...first, ...rest, ...others])].slice(0, MOST);
}

/** Every tool this can lead to, for the tests. */
export const TOOLS_ABOUT: readonly string[] = ABOUT.flatMap(
  ([, tools]) => tools
);
