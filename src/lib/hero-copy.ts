/**
 * The home hero's words, in one place, so the page, its Markdown twin
 * (/index.md), the home metadata and the site description agree (owner,
 * 11 Dec 2026: one headline for every platform, not only Instagram).
 *
 * The headline is fixed. The line under it types the places a creator
 * posts, one at a time (`HeroPlatforms`), and stops on the last one.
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

/** The line under it, the same for every visitor. */
export const HERO_PRICE_LINE = 'Pay $9 once. No monthly fee.';

/** What Levuche is, in a sentence: the site's description and post ends. */
export const SITE_DESCRIPTION =
  'Levuche is one page for everything you share and sell: your link in bio for Instagram, TikTok, YouTube and anywhere you post, in your brand. Sell your prompts, guides and other products from it too.';

/** The home page's search description: under 160 characters. */
export const HOME_DESCRIPTION =
  'One page for your links and what you sell: your link in bio for Instagram, TikTok, YouTube and anywhere you post. Pay $9 once. No monthly fee.';

/** Typing speeds, in milliseconds: one letter typed, one letter taken back,
 * and the pause on each whole place before it's taken back. */
/** The words that rotate in the line, in order; it stops on the last. */
export const HERO_ROTATE_WORDS: readonly string[] = [
  ...HERO_PLATFORMS,
  `${HERO_PLATFORMS_END}.`,
];

/**
 * How the words rotate: `delay` before the first change, `step` between
 * words and `slide` for each word's slide in and out.
 */
export const HERO_ROTATE = { delay: 300, step: 1000, slide: 250 } as const;

/** Moving for longer than this would need a pause button (WCAG 2.2.2). */
export const HERO_MOTION_LIMIT = 5000;

/** How long the rotation moves, from the line coming on screen. */
export function heroRotateMs(
  rotate: { delay: number; step: number; slide: number } = HERO_ROTATE
): number {
  return (
    rotate.delay + rotate.step * (HERO_ROTATE_WORDS.length - 1) + rotate.slide
  );
}
