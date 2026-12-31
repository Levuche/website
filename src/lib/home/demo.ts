import { startSections, type LayoutId } from './layouts.ts';
import type { MadeBlock } from './blocks.ts';
import { personOf } from './everyone.ts';
import { inLatin } from './latin.ts';
import { lookOf, yourLook, type Yours } from './looks.ts';
import { placesFor, type Own } from '../start/own.ts';
import type {
  Cards,
  LookId,
  Person,
  PersonId,
  SectionId,
  Theme,
  WantId,
} from './people.ts';

/*
 * The page a visitor makes on the home page: what it holds and how each
 * press changes it. It lives in the browser tab (saved.ts) until that is
 * closed, or until they keep it (hand-off.ts).
 */

/**
 * What a free tool worked out (src/lib/tools), shown in place of the made-up
 * person's own: prices as finished words, so they can be in any currency.
 */
export type Made = {
  /** The price of what they sell, and its button. */
  price?: string;
  button?: string;
  booking?: Person['booking'];
  /** The list, a row each with its price. */
  goods?: {
    title: string;
    items: readonly { title: string; text: string; price: string }[];
    button?: string;
    /** Only a list: no row leads anywhere. */
    still?: true;
  };
  /** Their links by name; where each leads is set in the editor. */
  links?: readonly string[];
  /** A finished section in place of one of the page's own. */
  swap?: Partial<Record<SectionId, MadeBlock>>;
};

export type Demo = {
  person: PersonId;
  want: WantId;
  look: LookId;
  /** The colors they picked themselves, kept while they try other looks. */
  yours: Yours | null;
  layout: LayoutId;
  /** What they typed. Empty shows the made-up person's own words. */
  name: string;
  tagline: string;
  title: string;
  body: string;
  price: number;
  sections: SectionId[];
  made?: Made;
  /** What they put on it on /start: their list, number, links and photo. */
  own?: Own;
};

export type DemoAction =
  | { type: 'person'; person: PersonId; want?: WantId }
  | { type: 'want'; want: WantId }
  | { type: 'look'; look: LookId }
  | { type: 'yours'; yours: Yours }
  | { type: 'layout'; layout: LayoutId }
  | { type: 'type'; field: 'name' | 'tagline' | 'title' | 'body'; text: string }
  | { type: 'price'; price: number }
  | { type: 'raise'; by: number }
  | { type: 'switch'; section: SectionId }
  | { type: 'move'; section: SectionId; by: -1 | 1 }
  | { type: 'place'; section: SectionId; beside: SectionId }
  /** Near the top, right after the first section, added if it's not there. */
  | { type: 'early'; section: SectionId }
  /** What is theirs on /start, over what was there. */
  | { type: 'own'; own: Partial<Own> }
  /** What was read from a photo, a line or a site: never over their own words. */
  | { type: 'found'; name: string; tagline: string; own: Partial<Own> }
  /** As it was. */
  | { type: 'back'; to: Demo };

export function startDemo(person: PersonId, want: WantId, name = ''): Demo {
  const { layout, sections, product } = personOf(person);
  return {
    person,
    want,
    look: 'own',
    yours: null,
    layout,
    name,
    tagline: '',
    title: '',
    body: '',
    price: product.price,
    sections: startSections(layout, want, sections),
  };
}

/** The page with what is theirs on it, each in its place. */
export function withTheirs(demo: Demo, own: Own | undefined): Demo {
  if (!own) return demo;
  return { ...demo, own, sections: placesFor(demo.sections, own) };
}

/** Their own mix in their own layout, and the layout's in any other. */
function sectionsFor(person: PersonId, layout: LayoutId, want: WantId) {
  const { layout: theirs, sections } = personOf(person);
  return startSections(layout, want, layout === theirs ? sections : undefined);
}

export function changeDemo(demo: Demo, action: DemoAction): Demo {
  switch (action.type) {
    // Another person is another page, but a name they typed is theirs.
    case 'person':
      return withTheirs(
        startDemo(action.person, action.want ?? demo.want, demo.name),
        demo.own
      );
    case 'want':
      return {
        ...demo,
        want: action.want,
        sections: sectionsFor(demo.person, demo.layout, action.want),
      };
    case 'look':
      return { ...demo, look: action.look };
    case 'yours':
      return { ...demo, look: 'yours', yours: action.yours };
    // Another way to put the page together, with the words they typed.
    case 'layout':
      return {
        ...demo,
        layout: action.layout,
        sections: sectionsFor(demo.person, action.layout, demo.want),
      };
    case 'type':
      return { ...demo, [action.field]: action.text.slice(0, 80) };
    case 'price':
      return { ...demo, price: action.price };
    case 'raise':
      return { ...demo, price: demo.price + action.by };
    case 'switch':
      return {
        ...demo,
        sections: demo.sections.includes(action.section)
          ? demo.sections.filter((id) => id !== action.section)
          : [...demo.sections, action.section],
      };
    case 'move': {
      const from = demo.sections.indexOf(action.section);
      const to = from + action.by;
      if (from < 0 || to < 0 || to >= demo.sections.length) return demo;
      const sections = [...demo.sections];
      [sections[from], sections[to]] = [sections[to], sections[from]];
      return { ...demo, sections };
    }
    case 'early': {
      const sections = demo.sections.filter((id) => id !== action.section);
      sections.splice(1, 0, action.section);
      return { ...demo, sections };
    }
    case 'own':
      return withTheirs(demo, { ...demo.own, ...action.own });
    case 'found': {
      const { reach, ...own } = action.own;
      const named = {
        ...demo,
        name: demo.name.trim() ? demo.name : action.name,
        tagline: demo.tagline.trim() ? demo.tagline : action.tagline,
      };
      return withTheirs(named, {
        ...demo.own,
        ...own,
        ...(reach && !demo.own?.reach?.href ? { reach } : {}),
      });
    }
    case 'back':
      return action.to;
    case 'place': {
      const from = demo.sections.indexOf(action.section);
      const to = demo.sections.indexOf(action.beside);
      if (from < 0 || to < 0 || from === to) return demo;
      const sections = demo.sections.filter((id) => id !== action.section);
      sections.splice(to, 0, action.section);
      return { ...demo, sections };
    }
  }
}

/** The words the page shows: theirs, or the made-up person's. */
export function demoWords(demo: Demo) {
  const person = personOf(demo.person);
  return {
    name: demo.name.trim() || demo.own?.as?.name || person.name,
    tagline: demo.tagline.trim() || demo.own?.as?.tagline || person.tagline,
    title: demo.title.trim() || person.product.title,
    body: demo.body.trim() || person.product.body,
  };
}

export function demoStyle(demo: Pick<Demo, 'person' | 'look' | 'yours'>): {
  theme: Theme;
  cards: Cards;
} {
  if (demo.look === 'own') return personOf(demo.person);
  if (demo.look === 'yours' && demo.yours) return yourLook(demo.yours);
  return lookOf(demo.look);
}

/** The address a name would get. */
export const addressFor = (name: string) =>
  `${handleFor(name) || 'yourname'}.levuche.page`;

/**
 * Letters with no accent to drop, as they're written without one. The app has
 * the same (Levuche/app, src/lib/handle.ts): change the two together.
 */
const PLAIN_LETTERS: Readonly<Record<string, string>> = {
  ß: 'ss',
  æ: 'ae',
  œ: 'oe',
  ø: 'o',
  ł: 'l',
  đ: 'd',
  ð: 'd',
  þ: 'th',
  ı: 'i',
};

/**
 * Its first part, by the app's rules: a to z, 0 to 9 and single hyphens, at
 * most 30 characters.
 */
export function handleFor(name: string): string {
  return inLatin(name)
    .normalize('NFKD')
    .replace(/\p{M}+/gu, '')
    .toLowerCase()
    .replace(/[ßæœøłđðþı]/g, (letter) => PLAIN_LETTERS[letter])
    .replace(/&/g, ' and ')
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 30)
    .replace(/-+$/, '');
}

/**
 * About what a seller gets from one sale to a US card: Levuche's 5%
 * (seller-fee.ts) and Stripe's 2.9% + 30¢ come off. The cents on /fees come
 * from the fee schedule; this is the same sum for a slider.
 */
export function saleOf(price: number) {
  const levuche = Math.round(price * 5) / 100;
  const stripe = Math.round(price * 2.9 + 30) / 100;
  return { levuche, stripe, kept: price - levuche - stripe };
}

export const dollars = (amount: number) => `$${amount.toFixed(2)}`;

/** Where Keep this page goes with no script. With one: hand-off.ts. */
export const START_HREF = '/dashboard';
