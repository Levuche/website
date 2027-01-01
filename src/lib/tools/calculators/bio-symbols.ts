import type { Calculator } from '../calculator.ts';

/**
 * Signs in every phone's own letters. Five are a picture too, so U+FE0E asks
 * for the plain one.
 */
export const SYMBOLS: readonly {
  id: string;
  label: string;
  signs: readonly (readonly [sign: string, name: string])[];
}[] = [
  {
    id: 'arrows',
    label: 'Arrows to a link',
    signs: [
      ['↓', 'Down'],
      ['↳', 'Down and right'],
      ['→', 'Right'],
      ['↗\uFE0E', 'Up and right'],
      ['➜', 'Heavy, right'],
      ['⤵\uFE0E', 'Curving down'],
    ],
  },
  {
    id: 'stars',
    label: 'Stars and sparkles',
    signs: [
      ['✦', 'Four points, filled'],
      ['✧', 'Four points, open'],
      ['★', 'Star, filled'],
      ['☆', 'Star, open'],
      ['✶', 'Six points'],
      ['✺', 'Sixteen points'],
    ],
  },
  {
    id: 'dots',
    label: 'Dots between words',
    signs: [
      ['·', 'Small dot'],
      ['•', 'Round dot'],
      ['◦', 'Open dot'],
      ['▪\uFE0E', 'Square dot'],
      ['◆', 'Diamond, filled'],
      ['◇', 'Diamond, open'],
    ],
  },
  {
    id: 'nature',
    label: 'Flowers, suns and hearts',
    signs: [
      ['✿', 'Flower, filled'],
      ['❀', 'Flower, open'],
      ['❋', 'Flower with drops'],
      ['☼', 'Sun'],
      ['☾', 'Moon'],
      ['♡', 'Heart, open'],
    ],
  },
  {
    id: 'work',
    label: 'For work',
    signs: [
      ['✓', 'Check mark'],
      ['✕', 'Cross'],
      ['✂\uFE0E', 'Scissors'],
      ['✎', 'Pencil'],
      ['☎\uFE0E', 'Phone'],
      ['♪', 'Note'],
    ],
  },
];
/** The words between two signs, as a line of its own. */
const DIVIDERS: readonly (readonly [string, (sign: string) => string])[] = [
  ['Short', (sign) => `${sign} ${sign} ${sign}`],
  ['With a line', (sign) => `─── ${sign} ───`],
  ['Long', (sign) => `${sign}─────────────${sign}`],
  ['Dotted', (sign) => `· · · ${sign} · · ·`],
];

const START = ['Birthday cakes in Leeds', 'Order two weeks ahead', 'Prices'];

/** Signs to copy one by one, and someone's own lines with them in place. */
export const bioSymbols: Calculator = {
  form: 'Your lines',
  preview: 'The same lines on your page',
  name: 'Your name',
  currencies: false,
  sample: '30 symbols',
  panel: { ground: '#EDE3F2', ink: '#33243D' },
  fields: [
    {
      id: 'kind',
      label: 'Which kind',
      kind: 'choice',
      wide: true,
      start: 'stars',
      options: SYMBOLS.map(({ id, label }) => [id, label] as const),
    },
    {
      id: 'one',
      label: 'First line',
      kind: 'words',
      longest: 60,
      wide: true,
      start: START[0],
    },
    {
      id: 'two',
      label: 'Second line',
      kind: 'words',
      longest: 60,
      wide: true,
      start: START[1],
    },
    {
      id: 'last',
      label: 'Last line, over your link',
      kind: 'words',
      longest: 60,
      wide: true,
      start: START[2],
    },
  ],
  work({ text }) {
    const set = SYMBOLS.find(({ id }) => id === text('kind')) ?? SYMBOLS[1];
    const sign = set.signs[0][0];
    const [one, two, last] = ['one', 'two', 'last'].map(text);
    const bio = [
      ...[one, two].filter(Boolean).map((line) => `${sign} ${line}`),
      ...(last ? [`${last} ↓`] : []),
    ].join('\n');
    return {
      label: 'Your bio with them',
      words: true,
      big: bio.split('\n')[0] || `${sign} ${sign} ${sign}`,
      under: 'Press Copy beside the ones you like',
      lists: [
        ...(bio
          ? [
              {
                title: 'Your lines',
                items: bio
                  .split('\n')
                  .map((line) => ({ label: line, value: '', copy: line })),
              },
            ]
          : []),
        {
          title: set.label,
          items: set.signs.map(([label, note]) => ({
            label,
            note,
            value: '',
            copy: label,
          })),
        },
        {
          title: 'Dividers',
          items: DIVIDERS.map(([note, write]) => ({
            label: write(sign),
            note,
            value: '',
            copy: write(sign),
          })),
        },
      ],
      note: 'Someone who can’t see hears some of these read out by name: “black four-pointed star, birthday cakes”. One at the start of a line is fine. Ten in a row are ten names.',
      copy: bio,
      copyLabel: 'Copy your bio',
      advice: true,
      steps: [
        {
          title: 'Pick one and stay with it',
          how: 'The same sign in front of each line reads as a list. A different one each time reads as noise.',
        },
        {
          title: 'Keep the arrow for the link',
          how: 'An arrow says “press here”. Use it once, on the line over your link, and it does its job.',
        },
        {
          title: 'Look at it on two phones',
          how: 'A few phones draw some signs as a colored picture. If yours does, take the plainer one beside it.',
        },
      ],
      page: {
        group: 'shows',
        person: 'asmr',
        layout: 'classic',
        sections: ['profile', 'links', 'gallery', 'form'],
        tagline: one || 'What I make, and where to get it',
        made: { links: [last || 'Prices', two || 'How to order', 'Ask me'] },
      },
    };
  },
};
