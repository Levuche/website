import type { PageWordsInput } from '@levuche/ui';
import { india } from '../home/niches/india.ts';
import type { Niche } from '../home/niche.ts';
import type { HomeWords } from '../home/words.ts';

/*
 * One language of /india. The page (src/app/india) is the same for all of
 * them: everything it says, its sky, its twelve businesses and their colors
 * come from a pack. To add a language, write its pack beside hi.ts, put it in
 * index.ts and give its script typefaces in src/app/india/fonts.ts. TypeScript
 * asks for every part and packs.test.ts checks they fit and can be read.
 *
 * A pack is plain data, since the server sends it to the browser. "{price}"
 * in its words is ₹900 (india-page.tsx asks Buildbase), and no pack says another
 * price for Levuche or anything about selling on it (the owner, 29 Dec 2026).
 */

/** What the ads say a page costs, for when Buildbase has no rupee price. */
export const INDIA_PRICE = '₹900';

/** What an ad's `?for=` can name. */
export const KINDS = [
  'restaurant',
  'cafe',
  'baker',
  'tiffin',
  'shop',
  'welder',
  'mehendi',
  'online-seller',
  'yoga',
  'tuition',
  'video-editor',
  'musician',
] as const;
export type Kind = (typeof KINDS)[number];

/** A business in its own language: its words and colors. */
export type Business = Pick<
  Niche,
  'who' | 'page' | 'style' | 'sell' | 'goods' | 'links' | 'ask' | 'note'
> &
  Partial<
    Pick<Niche, 'film' | 'stats' | 'steps' | 'dates' | 'track' | 'place'>
  > & {
    /** What its pictures show: the four things in `art`, in order. */
    things: readonly [string, string, string, string];
  };

type Pair = readonly [title: string, text: string];

export type IndiaPack = {
  /** Its language tag, and the last part of its address. */
  language: string;
  /** Its name in itself: "हिन्दी". */
  own: string;
  /** The first screen's color. Dark words go on it. */
  sky: string;
  /** What "free" is, where a price would be. */
  free: string;
  title: string;
  /** A new line in it stays one on the page. */
  headline: string;
  line: string;
  small: string;
  gives: { title: string; items: readonly Pair[] };
  price: {
    title: string;
    text: string;
    refunds: string;
    /**
     * Whose price it is, since checkout elsewhere charges that country's.
     * Said to everyone: whoever checks an ad must see the page visitors see.
     */
    where: string;
  };
  steps: readonly string[];
  questions: { title: string; items: readonly Pair[] };
  /** The terms in a few plain lines, and that the full ones are what counts. */
  terms: {
    title: string;
    items: readonly string[];
    note: string;
    full: string;
  };
  header: {
    skip: string;
    menu: string;
    help: string;
    contact: string;
    logIn: string;
    dashboard: string;
    language: string;
  };
  footer: {
    label: string;
    terms: string;
    privacy: string;
    cookies: string;
    refunds: string;
    owner: string;
  };
  words: HomeWords;
  /** What the editor's sections say themselves, where ui has no words for it. */
  sections?: PageWordsInput;
  businesses: readonly Niche[];
};

/**
 * Businesses in a language, on the same twelve pages the English ones have:
 * the layout, the sections and the pictures are theirs.
 */
export const businesses = (
  language: string,
  words: Record<Kind, Business>
): Niche[] =>
  KINDS.map((kind) => {
    const { layout, sections, art } = india.find(
      ({ id }) => id === `in-${kind}`
    )!;
    return {
      ...words[kind],
      id: `${language}-${kind}`,
      language,
      money: '₹',
      layout,
      sections,
      art,
      // No page here has an email box.
      form: '|',
    };
  });

/** Who the page opens on: who an ad's `?for=` names, or the first. */
export const openOn = (pack: IndiaPack, asked: unknown): string => {
  const at = KINDS.findIndex((kind) => kind === asked);
  return pack.businesses[Math.max(0, at)].id;
};
