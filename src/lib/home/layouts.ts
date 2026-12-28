import type { SectionId, WantId } from './people.ts';

/*
 * How a page is put together. Each kind of person starts from the layout that
 * suits what they do, so no two pages on the first screen share one, and a
 * visitor can switch to any other. A layout is what comes first, which
 * sections follow, how each is drawn (home.css, `[data-l]`) and where they
 * sit on a computer. Every one is made of sections and settings the editor
 * has (blocks.ts turns it into them): never draw one the app can't make.
 */

export type LayoutId =
  | 'menu'
  | 'plan'
  | 'board'
  | 'poster'
  | 'wall'
  | 'shop'
  | 'visits'
  | 'letter'
  | 'classic'
  | 'magazine'
  | 'dates'
  | 'results'
  | 'path'
  | 'lookbook'
  | 'index'
  | 'blocks'
  | 'listen'
  | 'video'
  | 'visit'
  | 'ask';

export type Layout = {
  label: string;
  sections: readonly SectionId[];
  /** On a computer, how many of the ten columns a section takes; 5 if none. */
  wide: Partial<Record<SectionId, number>>;
  /** On a computer, the one section that stands beside all the others. */
  side?: { section: SectionId; at: 'start' | 'end' };
};

export const LAYOUTS: Record<LayoutId, Layout> = {
  // A cafe's board: the name, then what's on today with its prices.
  menu: {
    label: 'Menu',
    sections: ['profile', 'list', 'product', 'map', 'form'],
    wide: { profile: 10, list: 6, product: 4, map: 5, form: 5 },
  },
  // A big promise on a picture, the numbers, then week by week.
  plan: {
    label: 'Plan',
    sections: ['profile', 'stats', 'product', 'steps', 'video'],
    wide: { profile: 10, stats: 10, product: 5, steps: 5, video: 10 },
  },
  // A classroom wall: tiles to press, and what happens on which day.
  board: {
    label: 'Board',
    sections: ['profile', 'links', 'product', 'steps', 'faq'],
    wide: { profile: 4, links: 6, product: 6, steps: 4, faq: 10 },
  },
  // A gig poster: one picture to the edges, a song and the dates.
  poster: {
    label: 'Poster',
    sections: ['profile', 'track', 'dates', 'product', 'form'],
    wide: { track: 6, dates: 6, product: 6, form: 6 },
    side: { section: 'profile', at: 'start' },
  },
  // A gallery: the work first, the name after it.
  wall: {
    label: 'Gallery',
    sections: ['gallery', 'profile', 'product', 'note', 'links'],
    wide: { gallery: 10, profile: 4, product: 6, note: 5, links: 5 },
  },
  // A shop front: a slim bar, one thing in the window, the shelf under it.
  shop: {
    label: 'Shop',
    sections: ['profile', 'product', 'shelf', 'faq', 'form'],
    wide: { profile: 10, product: 10, shelf: 10, faq: 5, form: 5 },
  },
  // Somewhere to go: a portrait, what you can book, before and after.
  visits: {
    label: 'Bookings',
    sections: ['profile', 'list', 'compare', 'map', 'product'],
    wide: { list: 6, compare: 6, map: 6, product: 6 },
    side: { section: 'profile', at: 'end' },
  },
  // A letter: it starts talking, and signs at the end.
  letter: {
    label: 'Letter',
    sections: ['note', 'product', 'links', 'form', 'profile'],
    wide: { note: 6, product: 4, links: 5, form: 5, profile: 10 },
  },
  classic: {
    label: 'Classic',
    sections: ['profile', 'product', 'links', 'video', 'faq'],
    wide: { profile: 4, product: 6, links: 5, video: 5, faq: 10 },
  },
  // A front page: the name between two rules, one story under it.
  magazine: {
    label: 'Magazine',
    sections: ['profile', 'product', 'note', 'links', 'form'],
    wide: { profile: 10, product: 6, note: 4, links: 5, form: 5 },
  },
  // What's next comes first, as big as a calendar page.
  dates: {
    label: 'Dates',
    sections: ['dates', 'profile', 'product', 'list', 'map'],
    wide: { dates: 6, profile: 4, product: 5, list: 5, map: 10 },
  },
  // A dark band of numbers, then the proof.
  results: {
    label: 'Results',
    sections: ['profile', 'stats', 'compare', 'product', 'faq'],
    wide: { profile: 10, stats: 10, compare: 6, product: 4, faq: 10 },
  },
  // One road down the page, a stop for each step.
  path: {
    label: 'Path',
    sections: ['profile', 'steps', 'product', 'booking', 'faq'],
    wide: { product: 6, booking: 6, faq: 6 },
    side: { section: 'steps', at: 'end' },
  },
  // Pictures edge to edge, the name set small and wide over them.
  lookbook: {
    label: 'Lookbook',
    sections: ['profile', 'gallery', 'product', 'shelf', 'booking'],
    wide: { profile: 10, gallery: 6, product: 4, shelf: 10, booking: 5 },
  },
  // The links are the page, in type as big as a headline.
  index: {
    label: 'Index',
    sections: ['links', 'profile', 'product', 'form', 'faq'],
    wide: { links: 10, profile: 4, product: 6, form: 5, faq: 5 },
  },
  // Full blocks of color, with nothing between them.
  blocks: {
    label: 'Color blocks',
    sections: ['profile', 'product', 'stats', 'links', 'form'],
    wide: { profile: 5, product: 5, stats: 10, links: 5, form: 5 },
  },
  // Press play first, read later.
  listen: {
    label: 'Listen',
    sections: ['track', 'profile', 'product', 'dates', 'form'],
    wide: { track: 10, profile: 4, product: 6, dates: 5, form: 5 },
  },
  // A channel: the film on top, whose it is under it.
  video: {
    label: 'Video',
    sections: ['video', 'profile', 'product', 'links', 'form'],
    wide: { video: 10, profile: 10, product: 5, links: 5, form: 10 },
  },
  // Where it is and when it's open, before anything else.
  visit: {
    label: 'Find us',
    sections: ['profile', 'map', 'list', 'product', 'gallery'],
    wide: { profile: 5, map: 5, list: 6, product: 4, gallery: 10 },
  },
  // It answers the question people come with.
  ask: {
    label: 'Answers',
    sections: ['faq', 'profile', 'booking', 'product', 'links'],
    wide: { faq: 10, profile: 4, booking: 6, product: 6, links: 4 },
  },
};

export const LAYOUT_IDS = Object.keys(LAYOUTS) as LayoutId[];

/** What each answer to "I want to …" brings near the top. */
const WANTED: Record<WantId, SectionId> = {
  sell: 'product',
  book: 'booking',
  show: 'gallery',
  links: 'links',
  grow: 'form',
};

/**
 * The sections a page starts with, with what they want early: the layout's,
 * or `own`, a page's own mix.
 */
export function startSections(
  layout: LayoutId,
  want: WantId,
  own: readonly SectionId[] = LAYOUTS[layout].sections
): SectionId[] {
  const sections = [...own];
  const wanted = WANTED[want];
  if (want === 'sell') return sections;
  const others = sections.filter((id) => id !== wanted);
  const at = sections.indexOf(wanted);
  others.splice(at === 0 ? 0 : 1, 0, wanted);
  return others;
}

/** A section's place on a computer: ten columns, rows from the top. */
export type Place = {
  id: SectionId;
  x: number;
  w: number;
  row: number;
  rows: number;
};

/** How many rows the one section beside the others stands next to. */
const BESIDE = 4;

/**
 * Where each section goes on a computer, in order: as many to a row as fit,
 * the last of each row growing to fill it, so no row has a hole.
 */
export function placesOf(
  layout: LayoutId,
  sections: readonly SectionId[]
): Place[] {
  const { wide, side } = LAYOUTS[layout];
  const beside =
    side && sections.length > 1 && sections.includes(side.section)
      ? side
      : undefined;
  // It stands beside the first rows only: past those, a page someone keeps
  // adding to goes on below it, at the full ten columns.
  const inside = (row: number) => beside !== undefined && row < BESIDE;
  const columns = (row: number) => (inside(row) ? 6 : 10);
  const rows: { id: SectionId; w: number }[][] = [];
  let room = 0;
  for (const id of sections) {
    if (id === beside?.section) continue;
    const within = (row: number) =>
      beside && !inside(row) ? 5 : Math.min(columns(row), wide[id] ?? 5);
    let w = within(rows.length - 1);
    if (w > room) {
      w = within(rows.length);
      room = columns(rows.length);
      rows.push([]);
    }
    rows[rows.length - 1].push({ id, w });
    room -= w;
  }
  const places = rows.flatMap((row, at) => {
    const left = inside(at) && beside?.at === 'start' ? 4 : 0;
    let x = left;
    return row.map(({ id, w }, i): Place => {
      const grown = i === row.length - 1 ? left + columns(at) - x : w;
      const place = { id, x, w: grown, row: at, rows: 1 };
      x += grown;
      return place;
    });
  });
  if (beside)
    places.push({
      id: beside.section,
      x: beside.at === 'start' ? 0 : 6,
      w: 4,
      row: 0,
      rows: Math.min(rows.length, BESIDE),
    });
  // In the page's own order, which is how it reads.
  return places.sort((a, b) => sections.indexOf(a.id) - sections.indexOf(b.id));
}
