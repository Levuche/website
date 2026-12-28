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
  /**
   * On a computer, the one section that stands beside the others: a picture
   * from top to bottom (`whole`), or the first of a column of its own.
   */
  side?: { section: SectionId; at: 'start' | 'end'; whole?: boolean };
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
    wide: { profile: 10, stats: 10, product: 3, steps: 3, video: 4 },
  },
  // A classroom wall: tiles to press, and what happens on which day.
  board: {
    label: 'Board',
    sections: ['profile', 'links', 'product', 'steps', 'faq'],
    wide: { profile: 4, links: 6, product: 5, steps: 5, faq: 10 },
  },
  // A gig poster: one picture to the edges, a song and the dates.
  poster: {
    label: 'Poster',
    sections: ['profile', 'track', 'dates', 'product', 'form'],
    wide: { track: 6, dates: 6, product: 6, form: 6 },
    side: { section: 'profile', at: 'start', whole: true },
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
    wide: { profile: 10, product: 4, shelf: 6, faq: 5, form: 5 },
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
    wide: { profile: 10, gallery: 5, product: 5, shelf: 10, booking: 5 },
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
    wide: { video: 6, profile: 4, product: 5, links: 5, form: 10 },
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

/** A section's place on a computer: ten columns, and rows from the top. */
export type Place = {
  id: SectionId;
  x: number;
  w: number;
  y: number;
  h: number;
};

/** About how tall a section is at `w` of the ten columns, in pixels. */
export type Tall = (id: SectionId, w: number) => number;

/** A grid row and the space under it, in the editor (ui's GRID_ROW). */
export const ROW = 64;
/** The space between two sections. */
export const GAP = 16;
/** A column and the space beside it, on a page 1088 px wide. */
export const COLUMN = (1088 + GAP) / 10;

/** How many sections can stand in the wide column beside `side`. */
const BESIDE = 4;
/** A shorter column takes more in only when this much would be empty. */
const EMPTY = 120;
/** What a big picture alone across the page counts as, beside that. */
const ALONE = 500;
/** With more sections than this, each takes the next one beside it. */
const FEW = 9;
/** How far the shorter column may run past the taller one. */
const PAST = 48;

/** How far down the page to look for what can stand there. */
const NEXT = 4;

/** What can stand in a narrow column under something else. */
const STANDS: readonly SectionId[] = [
  'product',
  'links',
  'form',
  'faq',
  'note',
  'map',
  'booking',
  'tips',
  'track',
  'stats',
  'steps',
  'video',
];
/** What takes the whole row only when nothing can stand beside it. */
const YIELDS: readonly SectionId[] = ['faq', 'form'];
/** What is far too big across the whole page. */
const BIG: readonly SectionId[] = ['video', 'compare', 'gallery', 'product'];

type Column = { x: number; w: number; ids: SectionId[] };

/** The smallest rows the editor keeps a section at (ui's BLOCK_SIZES). */
const least = (id: SectionId) =>
  id === 'profile' || id === 'video' || id === 'compare'
    ? 3
    : id === 'note' || id === 'faq'
      ? 1
      : 2;

const rowsOf = (px: number) => Math.round((px + GAP) / ROW);

/**
 * Where each section goes on a computer: as many to a row as fit, the last
 * of each row growing to fill it. Where one is much taller than the one
 * beside it, the next sections that fit stand under the shorter one, so a
 * page has no big empty places. On a phone they are one under another, in
 * their own order.
 */
export function placesOf(
  layout: LayoutId,
  sections: readonly SectionId[],
  tall: Tall
): Place[] {
  const { wide, side } = LAYOUTS[layout];
  const left = [...sections];
  const bands: Column[][] = [];
  const height = ({ ids, w }: Column) =>
    ids.reduce((sum, id) => sum + tall(id, w) + GAP, -GAP);
  // Half a page fits three things to buy in a row, which leaves the fourth
  // on a row of its own.
  const wants = (id: SectionId) => wide[id] ?? (id === 'shelf' ? 10 : 5);

  /** How much is empty under the shorter of two, less than none if it's over. */
  const gap = (short: Column, long: Column) => height(long) - height(short);
  /** Which of `from` fills the space under `short` best, or -1. */
  const filler = (short: Column, long: Column, from: SectionId[]) => {
    let best = -1;
    let empty = gap(short, long);
    if (empty < EMPTY) return best;
    from.slice(0, NEXT).forEach((id, at) => {
      if (!STANDS.includes(id)) return;
      const over = gap(short, long) - GAP - tall(id, short.w);
      // Never leaves a picture alone, as wide as the page.
      const rest = from.filter((other) => other !== id);
      if (over < -PAST || (rest.length === 1 && BIG.includes(rest[0]))) return;
      if (Math.abs(over) >= empty) return;
      best = at;
      empty = Math.abs(over);
    });
    return best;
  };

  if (side && left.length > 1 && left.includes(side.section)) {
    left.splice(left.indexOf(side.section), 1);
    const start = side.at === 'start';
    const one: Column = { x: start ? 0 : 6, w: 4, ids: [side.section] };
    const main: Column = { x: start ? 4 : 0, w: 6, ids: [left.shift()!] };
    /** Whether the main column can take the next one, with no big gap left. */
    const grows = () => {
      if (side.whole) return gap(one, main) < EMPTY;
      const longer = { ...main, ids: [...main.ids, left[0]] };
      return (
        gap(one, longer) < EMPTY || filler(one, longer, left.slice(1)) >= 0
      );
    };
    while (left.length > 0) {
      const at = side.whole ? -1 : filler(one, main, left);
      if (at >= 0) one.ids.push(...left.splice(at, 1));
      else if (main.ids.length < BESIDE && grows())
        main.ids.push(left.shift()!);
      else break;
    }
    bands.push([one, main]);
  }

  /** The row the first of `from` starts, beside the one at `at` after it. */
  const rowOf = ([first, ...rest]: SectionId[], at: number) => {
    // A small one makes room for a big one further down, to stand beside it,
    // unless this layout is about it going all the way across.
    const big = at > 0 && BIG.includes(rest[at]) && wants(rest[at]) <= 6;
    const w =
      big && STANDS.includes(first) && wide[first] !== 10
        ? Math.min(wants(first), 10 - wants(rest[at]))
        : wants(first);
    const row: Column[] = [{ x: 0, w, ids: [first] }];
    let room = 10 - w;
    const fits = (id: SectionId) =>
      wants(id) <= room ||
      (row.length === 1 && room >= 4 && YIELDS.includes(id));
    for (let i = at; i < rest.length && fits(rest[i]); i = 0) {
      const [id] = rest.splice(i, 1);
      const w = Math.min(room, wants(id));
      row.push({ x: 10 - room, w, ids: [id] });
      room -= w;
    }
    // Alone, a big one asks for half the row and would get all of it.
    let empty = row.length === 1 && room > 0 && BIG.includes(first) ? ALONE : 0;
    row[row.length - 1].w += room;
    if (row.length === 2) {
      const [short, long] = gap(row[0], row[1]) > 0 ? row : [row[1], row[0]];
      for (let i; (i = filler(short, long, rest)) >= 0;)
        short.ids.push(...rest.splice(i, 1));
      empty = Math.abs(gap(short, long));
    }
    return { row, rest, empty: empty < EMPTY ? 0 : empty };
  };

  /** The rows with the least empty space in all, in order where it can be. */
  const rowsFrom = (from: SectionId[]): { rows: Column[][]; empty: number } => {
    if (from.length === 0) return { rows: [], empty: 0 };
    let best = { rows: [] as Column[][], empty: Infinity };
    const tries = from.length > FEW ? 1 : Math.min(NEXT, from.length);
    for (let at = 0; at < tries; at++) {
      const { row, rest, empty } = rowOf(from, at);
      if (at > 0 && row.length === 1) continue;
      const next = rowsFrom(rest);
      const all = empty + next.empty + at * 20;
      if (all < best.empty) best = { rows: [row, ...next.rows], empty: all };
      if (all === 0) break;
    }
    return best;
  };
  bands.push(...rowsFrom(left).rows);

  let y = 0;
  const places = bands.flatMap((columns) => {
    const own = columns.map(({ ids, w }) =>
      ids.map((id) => Math.max(least(id), rowsOf(tall(id, w))))
    );
    const sum = (rows: number[]) => rows.reduce((all, one) => all + one, 0);
    const longest = Math.max(...columns.map(height));
    // Rows left empty under a shorter column take up all the space it has
    // left (the grid's rows are as tall as what's in them), so what stands
    // in it stays close together. A small difference makes its last one
    // taller, so both end on the same line. So does a color block or a
    // picture from top to bottom, whatever the difference.
    const open = columns.map(
      (column) =>
        columns.length === 2 &&
        layout !== 'blocks' &&
        !(side?.whole && column.ids[0] === side.section) &&
        longest - height(column) > (column.ids.length > 1 ? ROW : EMPTY)
    );
    const most = Math.max(...own.map((rows, i) => sum(rows) + +open[i]));
    const top = y;
    y += most;
    return columns.flatMap(({ x, w, ids }, column) => {
      const rows = own[column];
      if (!open[column]) rows[rows.length - 1] += most - sum(rows);
      let at = top;
      return ids.map((id, i): Place => {
        const place = { id, x, w, y: at, h: rows[i] };
        at += rows[i];
        return place;
      });
    });
  });
  // In the page's own order, which is how it reads on a phone.
  return places.sort((a, b) => sections.indexOf(a.id) - sections.indexOf(b.id));
}
