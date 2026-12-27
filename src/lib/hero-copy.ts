/**
 * The home hero's words, in one place, so the page, its Markdown twin
 * (/index.md), the home metadata and the site description agree (owner,
 * 11 Dec 2026: one headline for every platform, not only Instagram).
 *
 * The headline is fixed. The line under it rotates, over and over, through
 * the apps where creators post and sell (`HeroPlatforms`).
 * The whole line, every place included, is in the HTML as
 * `HERO_PLATFORM_LINE`, so search engines, screen readers and visitors who
 * turn off motion read it at once.
 */

export const HERO_HEADLINE = 'One page for everything you share and sell.';

/** The places the line moves through, in order. */
export const HERO_PLATFORMS = [
  'Instagram',
  'TikTok',
  'YouTube',
  'Facebook',
  'X',
  'Threads',
  'Telegram',
  'WhatsApp',
  'Pinterest',
  'Snapchat',
  'LinkedIn',
  'Twitch',
  'Discord',
  'your newsletter',
] as const;

/** Where the line stops: the point of the list. */
export const HERO_PLATFORMS_END = 'anywhere you post';

/** The words before the moving place. Keep "link in bio": people search it. */
export const HERO_PLATFORM_LEAD = 'Your link in bio for';

/** The whole line, as search, screen readers and reduced motion get it. */
export const HERO_PLATFORM_LINE = `${HERO_PLATFORM_LEAD} ${HERO_PLATFORMS.join(
  ', '
)} and ${HERO_PLATFORMS_END}.`;

/** The line under it, the same for every visitor: building is free, said
 * where people decide (website#301, #393). */
export const HERO_PRICE_LINE =
  'Build it for free. Pay $9 once when you publish. No monthly fee.';

/** The same on /pricing and its Markdown twin, a little fuller. */
export const FREE_TO_BUILD_LINE =
  'Building your page and sharing a private preview are free. You pay when you publish.';

/** Beside the price, on the card and in the twin (website#397). */
export const CHECKOUT_LINE = 'Secure checkout by Stripe.';

/** Under it: the Refund policy's rule since version 1.2 (website#392). */
export const REFUND_LINE =
  'Get all your money back within 14 days of paying, for any reason.';

/** What Levuche is, in a sentence: the site's description and post ends. */
export const SITE_DESCRIPTION =
  'Levuche is one page for everything you share and sell: your link in bio for Instagram, TikTok, YouTube and anywhere you post, in your brand. Sell your prompts, guides and other products from it too.';

/** The home page's search description: under 160 characters. */
export const HOME_DESCRIPTION =
  'One page for your links and what you sell: your link in bio for Instagram, TikTok, YouTube and anywhere you post. Pay $9 once. No monthly fee.';

/** The words that rotate in the line, in order, over and over. */
export const HERO_ROTATE_WORDS: readonly string[] = [
  ...HERO_PLATFORMS,
  HERO_PLATFORMS_END,
];

/** How long each word shows: quicker than Word Rotate's 2500, since the
 * list is long (owner's list, 11 Dec 2026). */
export const HERO_ROTATE_MS = 1800;

/**
 * The pricing page's heading: one card, or one page beside several pages.
 * The page and its Markdown twin say the same.
 */
export const pricingHeading = (offers: number) =>
  offers > 1 ? 'One page, or several' : 'One price for your page';

/**
 * Under the several-pages card: a page already paid for isn't bought again
 * here (page-choice.ts), it pays only the rest in the app.
 */
export const MORE_PAGES_LINE =
  'Already paid for your page? Add more pages to it in the app.';

/**
 * What the price includes, on the first card of /pricing and in its twin,
 * after the lines Buildbase Billing gives (website#302). "Today" is the
 * promise the owner chose (website#291): nothing here speaks of sections
 * that come later. Facts from the pricing questions and the docs; change
 * them together.
 */
export const PAGE_INCLUDES = [
  'Every section is included today, up to 60 on a page',
  'All six looks, in light and dark',
  'Short links, QR codes, stats and forms',
  'A team of up to 10 people',
  'Online for as long as Levuche runs',
] as const;
