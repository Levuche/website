import { mix, readable } from './color.ts';
import type { Known } from './everyone.ts';
import type { LayoutId } from './layouts.ts';
import type { More } from './more.ts';
import type { ObjectName } from './objects.ts';
import type { Cards, Person, Picture, SectionId, Theme } from './people.ts';
import { drawScene, sceneWords, type Scene } from './scene.ts';

/*
 * A page for one kind of work ("a beekeeper"), written short: words between
 * bars are a title and what goes with it. made() turns it into the same page
 * the seven on the first screen have. Every name, price and number in
 * niches/ is made up, and the home page says so.
 */
export type Niche = {
  id: string;
  /** In the sentence: "I'm a budgeting coach". */
  who: string;
  /** Before the price of what they sell, where that isn't "$". */
  money?: string;
  /** The language of its words, where that isn't English. */
  language?: string;
  /** What each of the four things in `art` is called in that language. */
  things?: readonly string[];
  page: readonly [name: string, tagline: string];
  /** "#page #cards #words #buttons font corners cards". */
  style: string;
  layout: LayoutId;
  /** What's on their page, in order. What they sell is always there. */
  sections: string;
  /** Four things from their work, for their pictures. The first is theirs. */
  art: readonly [ObjectName, ObjectName, ObjectName, ObjectName];
  sell: readonly [title: string, body: string, price: number, button: string];
  /** What a buyer reads after paying, when what they sell isn't a file. */
  next?: string;
  /** A title, then four of "thing|about it|price". */
  goods: readonly [string, string, string, string, string];
  /** On each of those, when it's booked and not bought. */
  goodsButton?: string;
  /** Two to four of "title|about it". */
  links: readonly string[];
  /** "question|answer". */
  ask: string;
  /** "title|about it", above the email box. */
  form: string;
  note: string;
  book?: readonly [string, string, string, string, string];
  film?: string;
  /** "big number|what it counts", three times. */
  stats?: string;
  /** A title, then three of "when|what". */
  steps?: readonly [string, string, string, string];
  /** Three of "Jan 9|title|where". */
  dates?: readonly [string, string, string];
  track?: readonly [title: string, text: string];
  /** A name, how to find it, then "days|hours". */
  place?: readonly [string, string, ...string[]];
  compare?: string;
};

/** The name each short one in a style has in the page's CSS. */
const INDIAN: Record<string, string> = {
  baloo: 'baloo-2',
  yatra: 'yatra-one',
  vadodara: 'hind-vadodara',
  vaani: 'mukta-vaani',
  gujarati: 'noto-gujarati',
  siliguri: 'hind-siliguri',
  bengali: 'noto-bengali',
  malar: 'mukta-malar',
  tamil: 'noto-tamil',
};

/** Typefaces for one script: `body` for the words, and one of `headings`. */
function indian(
  body: string,
  headings: Record<string, number>,
  nameSize = '36px'
) {
  const stack = (name: string) =>
    `var(--font-home-${name}), system-ui, sans-serif`;
  return Object.fromEntries(
    Object.entries(headings).map(([name, headingWeight]) => [
      name,
      {
        headingFont: stack(INDIAN[name] ?? name),
        bodyFont: stack(body),
        headingWeight,
        nameSize,
      },
    ])
  );
}

const FONTS: Record<
  string,
  Pick<Theme, 'headingFont' | 'nameSize'> & Partial<Theme>
> = {
  fraunces: {
    headingFont: 'var(--font-home-fraunces), Georgia, serif',
    nameSize: '40px',
  },
  anton: {
    headingFont: 'var(--font-home-anton), Impact, sans-serif',
    headingWeight: 400,
    nameSize: '46px',
    nameCase: 'uppercase',
  },
  outfit: {
    headingFont: 'var(--font-home-outfit), system-ui, sans-serif',
    headingWeight: 800,
    nameSize: '40px',
  },
  syne: {
    headingFont: 'var(--font-home-syne), system-ui, sans-serif',
    headingWeight: 800,
    nameSize: '36px',
    numbers: 0.7,
  },
  instrument: {
    headingFont: 'var(--font-home-instrument), Georgia, serif',
    headingWeight: 400,
    nameSize: '48px',
  },
  grotesk: {
    headingFont: 'var(--font-home-grotesk), system-ui, sans-serif',
    bodyFont: 'var(--font-home-grotesk), system-ui, sans-serif',
    nameSize: '37px',
  },
  serif: {
    headingFont: 'var(--font-home-dm-serif), Georgia, serif',
    headingWeight: 400,
    nameSize: '42px',
  },
  sans: {
    headingFont: 'var(--font-home-dm-sans), system-ui, sans-serif',
    nameSize: '37px',
  },
  // With the letters of an Indian language (src/app/india/fonts.ts). Each
  // has Latin ones too, for a name typed in those.
  ...indian('mukta', {
    mukta: 700,
    baloo: 800,
    yatra: 400,
    tiro: 400,
    poppins: 800,
  }),
  ...indian('hind-vadodara', { vadodara: 700, vaani: 800, gujarati: 800 }),
  ...indian('hind-siliguri', { siliguri: 700, bengali: 800 }),
  // Tamil's words are long, and one that doesn't fit is cut in two.
  ...indian('mukta-malar', { malar: 800, tamil: 800 }, '29px'),
};

const CORNERS: Record<
  string,
  Pick<Theme, 'radius' | 'buttonRadius' | 'pictureRadius'>
> = {
  square: { radius: '4px', buttonRadius: '4px', pictureRadius: '4px' },
  soft: { radius: '14px', buttonRadius: '12px', pictureRadius: '26px' },
  round: { radius: '24px', buttonRadius: '99px', pictureRadius: '50%' },
};

function themeOf(style: string): { theme: Theme; cards: Cards } {
  const [background, surface, text, accent, font, corners, cards] =
    style.split(' ');
  return {
    theme: {
      background,
      surface,
      surface2: mix(accent, 16, surface),
      border: mix(text, 24, background),
      text,
      text2: mix(text, 80, background),
      accent,
      onAccent: readable(accent, ['#ffffff', background, text, '#111111']),
      bodyFont: 'var(--font-home-dm-sans), system-ui, sans-serif',
      ...FONTS[font],
      ...CORNERS[corners],
    },
    cards: cards as Cards,
  };
}

/** How each of a niche's pictures is put together: which of its four things. */
const PICTURES: readonly (readonly [things: string, scenes: Scene[]])[] = [
  ['0', ['color', 'rays']], // them
  ['0+1', ['still', 'rays', 'color']], // what they sell
  ['1', ['color', 'still', 'close']],
  ['2', ['still', 'rays', 'color']],
  ['3', ['color', 'close', 'still']],
  ['2+3', ['pattern', 'shelf']],
  ['0', ['close', 'pattern']],
  ['1+0', ['pattern', 'shelf', 'pattern']],
];
export const PICTURE_COUNT = PICTURES.length;

/** Picks one of a list by the niche's name, so pages differ but never change. */
const turn = (id: string, of: number, salt: number) =>
  ([...id].reduce((sum, c) => sum * 31 + c.charCodeAt(0), salt) >>> 3) % of;

function sceneOf(niche: Niche, n: number): readonly [string, Scene] {
  const [things, scenes] = PICTURES[n] ?? PICTURES[0];
  return [
    things
      .split('+')
      .map((at) => niche.art[Number(at)])
      .join('+'),
    scenes[turn(niche.id, scenes.length, n + 7)],
  ];
}

const two = (text: string) => text.split('|') as [string, string];

/** The page a niche has, as everyone else's (everyone.ts). */
export function made(niche: Niche): readonly [string, Known] {
  const { theme, cards } = themeOf(niche.style);
  const pic = (n: number): Picture => [niche.id, n];
  const [title, body, price, button] = niche.sell;
  const [goodsTitle, ...goods] = niche.goods;
  const [bookTitle, bookBody, length, cost, bookButton] = niche.book ?? [
    'Ask me anything',
    'A short call about your own question.',
    '20 min',
    '$25',
    'Pick a time',
  ];
  const [question, answer] = two(niche.ask);
  const [formTitle, formBody] = two(niche.form);
  const [stepsTitle, ...steps] = niche.steps ?? [
    'How it works',
    '1|Pay by card',
    '2|Get the file right away',
    '3|Start today',
  ];
  const [place, how, ...hours] = niche.place ?? [
    'Online only',
    'I answer within a day',
    'Mon to Fri|9 AM to 5 PM',
  ];
  const [trackTitle, trackText] = niche.track ?? [
    'A hello from me',
    '2 minutes',
  ];
  const person: Person = {
    label: niche.who.replace(/^(an?|in an?) /, ''),
    sentence: niche.who,
    ...(niche.money ? { money: niche.money } : {}),
    ...(niche.language ? { language: niche.language } : {}),
    name: niche.page[0],
    tagline: niche.page[1],
    picture: pic(0),
    socials: ['ig', 'play', 'mail'],
    cards,
    layout: niche.layout,
    sections: niche.sections.split(' ') as SectionId[],
    theme,
    product: {
      title,
      body,
      price,
      button,
      picture: pic(1),
      ...(niche.next ? { next: niche.next } : {}),
    },
    booking: {
      title: bookTitle,
      body: bookBody,
      length,
      price: cost,
      button: bookButton,
    },
    links: niche.links.map((link, i) => {
      const [name, about] = two(link);
      return { title: name, body: about, picture: pic([3, 4, 2, 5][i]) };
    }),
    video: {
      title: niche.film ?? 'Come and see how it’s made',
      picture: pic(2),
    },
    form: { title: formTitle, body: formBody },
    faq: { question, answer },
    gallery: [pic(3), pic(6)],
  };
  const more: More = {
    goods: {
      title: goodsTitle,
      button: niche.goodsButton,
      items: goods.map((item, i) => {
        const [name, text, itemPrice] = item.split('|');
        return {
          title: name,
          text,
          price: itemPrice,
          picture: pic([1, 4, 5, 3][i]),
        };
      }),
    },
    dates: (
      niche.dates ?? [
        'Jan 8|Questions and answers|Live, 6 PM',
        'Jan 22|Something new|Out at noon',
        'Feb 5|Questions and answers|Live, 6 PM',
      ]
    ).map((date) => {
      const [when, name, text] = date.split('|');
      const [month, day] = when.split(' ');
      return { day, month, title: name, text };
    }),
    track: { title: trackTitle, text: trackText, picture: pic(2) },
    stats: (niche.stats ?? '1|payment, 0|monthly fees, 24 h|open')
      .split(', ')
      .map((stat) => {
        const [value, label] = two(stat);
        return { value, label };
      }),
    steps: {
      title: stepsTitle,
      items: steps.map((step) => {
        const [when, name] = two(step);
        return { when, title: name };
      }),
    },
    compare: {
      before: pic(7),
      after: pic(1),
      text: niche.compare ?? 'Before, after',
    },
    note: niche.note,
    place: {
      title: place,
      text: how,
      hours: hours.map((one) => {
        const [days, time] = two(one);
        return { days, time };
      }),
    },
  };
  const paint = {
    bg: theme.background,
    surface: theme.surface,
    text: theme.text,
    accent: theme.accent,
  };
  return [
    niche.id,
    {
      person,
      more,
      draw: (n) => drawScene(...sceneOf(niche, n), paint),
      shows: (n) =>
        niche.things
          ? (PICTURES[n] ?? PICTURES[0])[0]
              .split('+')
              .map((at) => niche.things![Number(at)])
              .join(', ')
          : sceneWords(sceneOf(niche, n)[0]),
    },
  ];
}
