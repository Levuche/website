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
export const HERO_TYPING = { type: 45, erase: 18, hold: 450 } as const;

/** Typing longer than this would need a pause button (WCAG 2.2.2). */
export const HERO_TYPING_LIMIT = 5000;

/**
 * Every frame of the typing, in order: the text to show and how long to
 * show it. Each place is typed letter by letter, held, and taken back; the
 * last is typed and stays. The whole run is under `HERO_TYPING_LIMIT`
 * (hero-copy.test.ts).
 */
export function heroTypingFrames(
  speed: { type: number; erase: number; hold: number } = HERO_TYPING
): { text: string; ms: number }[] {
  const frames: { text: string; ms: number }[] = [];
  for (const place of HERO_PLATFORMS) {
    for (let i = 1; i <= place.length; i += 1)
      frames.push({
        text: place.slice(0, i),
        ms: i === place.length ? speed.hold : speed.type,
      });
    for (let i = place.length - 1; i >= 0; i -= 1)
      frames.push({ text: place.slice(0, i), ms: speed.erase });
  }
  const end = `${HERO_PLATFORMS_END}.`;
  for (let i = 1; i <= end.length; i += 1)
    frames.push({
      text: end.slice(0, i),
      ms: i === end.length ? 0 : speed.type,
    });
  return frames;
}
