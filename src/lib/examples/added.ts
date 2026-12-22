/*
 * When each example page joined the gallery, so it can show the newest
 * first. The catalog's own order can't tell: a new page goes last in its
 * category, so that no earlier page's layout or theme moves.
 */

/**
 * The pages added after the gallery opened (2 Dec 2026, the first 20 brands
 * of each category), the newest group first, each by its address under
 * /examples/.
 *
 * A page that isn't here, nor one of the first 20, counts as newer than all
 * of these, so new pages lead the gallery with nothing to change. When you
 * add pages, put the ones before them in a group here.
 */
export const ADDED_LATER: { added: string; pages: string[] }[] = [
  {
    // Pages in columns (#626).
    added: '2026-12-22',
    pages: [
      'food/basil-and-brass',
      'music/night-tram-sound',
      'art/quarry-press',
      'coaching/clearwater-coaching',
      'writers/lantern-letters',
    ],
  },
  {
    // Twelve more Christmas pages (#606).
    added: '2026-12-17',
    pages: [
      'food/little-lantern-bakery',
      'music/candlelight-carols',
      'music/for-mum-from-all-of-us',
      'art/fireside-knits',
      'beauty/holly-and-hue',
      'coaching/calm-christmas-planner',
      'digital/pine-and-pixel',
      'writers/merry-christmas-grandma',
      'local/evergreen-flower-shop',
      'local/juniper-books',
      'travel/our-first-christmas',
      'travel/twelve-days-of-maya',
    ],
  },
  {
    // The first three Christmas pages (#605).
    added: '2026-12-17',
    pages: [
      'food/clove-and-crumb-kitchen',
      'local/hollyberry-cafe',
      'travel/for-sam-with-love',
    ],
  },
  {
    // Pages of tiles (#269).
    added: '2026-12-08',
    pages: [
      'food/crumb-and-ember',
      'food/pickle-lantern',
      'fitness/northlight-reps',
      'fitness/tidewater-stretch',
      'music/amber-reverb',
      'music/copper-hollow',
      'art/inkwell-orchard',
      'art/paper-comet',
      'beauty/dewpoint-atelier',
      'beauty/gloss-and-gather',
      'coaching/second-draft-days',
      'coaching/quiet-compass',
      'digital/pixel-larder',
      'digital/tabstop-supply',
      'writers/margin-weather',
      'writers/the-slow-chapter',
      'local/kettle-and-kerb',
      'local/fern-street-repairs',
      'travel/saltmap-journal',
      'travel/last-light-trails',
    ],
  },
];

const GROUP = new Map(
  ADDED_LATER.flatMap((group, at) =>
    group.pages.map((page) => [page, at] as const)
  )
);

/**
 * `examples` with the newest first. `opening` has the addresses the gallery
 * opened with, which go last. Pages added together keep their order.
 */
export function sortNewestFirst<T extends { category: string; slug: string }>(
  examples: readonly T[],
  opening: ReadonlySet<string>
): T[] {
  // Array.sort keeps the order of equal items.
  const age = ({ category, slug }: T) => {
    const page = `${category}/${slug}`;
    return GROUP.get(page) ?? (opening.has(page) ? ADDED_LATER.length : -1);
  };
  return [...examples].sort((a, b) => age(a) - age(b));
}
