import { LOOKS, PEOPLE, WANTS } from './people.ts';
import type {
  Cards,
  LookId,
  PersonId,
  SectionId,
  Theme,
  WantId,
} from './people.ts';

/*
 * The page a visitor makes on the home page: what it holds and how each
 * press changes it. Nothing here is kept or sent anywhere: it lives in the
 * browser until the page is closed.
 */

export type Demo = {
  person: PersonId;
  want: WantId;
  look: LookId;
  /** What they typed. Empty shows the made-up person's own words. */
  name: string;
  tagline: string;
  title: string;
  body: string;
  price: number;
  sections: SectionId[];
};

export type DemoAction =
  | { type: 'person'; person: PersonId; want?: WantId }
  | { type: 'want'; want: WantId }
  | { type: 'look'; look: LookId }
  | { type: 'type'; field: 'name' | 'tagline' | 'title' | 'body'; text: string }
  | { type: 'price'; price: number }
  | { type: 'switch'; section: SectionId }
  | { type: 'move'; section: SectionId; by: -1 | 1 }
  | { type: 'place'; section: SectionId; beside: SectionId };

export function startDemo(person: PersonId, want: WantId, name = ''): Demo {
  return {
    person,
    want,
    look: 'own',
    name,
    tagline: '',
    title: '',
    body: '',
    price: PEOPLE[person].product.price,
    sections: [...WANTS[want].sections],
  };
}

export function changeDemo(demo: Demo, action: DemoAction): Demo {
  switch (action.type) {
    // Another person is another page, but a name they typed is theirs.
    case 'person':
      return startDemo(action.person, action.want ?? demo.want, demo.name);
    case 'want':
      return {
        ...demo,
        want: action.want,
        sections: [...WANTS[action.want].sections],
      };
    case 'look':
      return { ...demo, look: action.look };
    case 'type':
      return { ...demo, [action.field]: action.text.slice(0, 80) };
    case 'price':
      return { ...demo, price: action.price };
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
  const person = PEOPLE[demo.person];
  return {
    name: demo.name.trim() || person.name,
    tagline: demo.tagline.trim() || person.tagline,
    title: demo.title.trim() || person.product.title,
    body: demo.body.trim() || person.product.body,
  };
}

export function demoStyle(demo: Pick<Demo, 'person' | 'look'>): {
  theme: Theme;
  cards: Cards;
} {
  return demo.look === 'own' ? PEOPLE[demo.person] : LOOKS[demo.look];
}

/**
 * The address a name would get, by the app's rules: a to z, 0 to 9 and
 * single hyphens, at most 30 characters.
 */
export function addressFor(name: string): string {
  const handle = name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/&/g, ' and ')
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 30)
    .replace(/-+$/, '');
  return `${handle || 'yourname'}.levuche.page`;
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

/** Where Start my page goes: /dashboard sends it on to the app. */
export function startHref(person: PersonId): string {
  const from = PEOPLE[person].startFrom;
  return `/dashboard?${new URLSearchParams(from)}`;
}

/**
 * Whether they can try it with no email: a copy of one of Levuche's own
 * example pages starts as a guest, one from /examples after signing up.
 */
export const startsFree = (person: PersonId) =>
  'showcase' in PEOPLE[person].startFrom;
