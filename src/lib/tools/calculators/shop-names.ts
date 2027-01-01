import type { Calculator } from '../calculator.ts';
import { bare } from '../words.ts';
import { asTitle } from './podcast-names.ts';

/** Etsy's own rule: up to 20 characters, no spaces and no marks. */
export const ETSY_MOST = 20;
export const shopName = (words: string) =>
  asTitle(
    words
      .normalize('NFD')
      .replace(/\p{M}/gu, '')
      .replace(/&/g, ' And ')
      .replace(/[^A-Za-z0-9\s]/g, '')
  )
    .split(/\s+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join('');
const apart = (name: string) => name.replace(/(?<=[a-z0-9])(?=[A-Z])/g, ' ');

/** The second word in “Fern and Wick”, by what is made. */
const PARTNERS: [RegExp, string][] = [
  [/candle/i, 'Wick'],
  [/knit|yarn|wool/i, 'Wool'],
  [/print|art|card/i, 'Ink'],
  [/wood/i, 'Oak'],
];

/** Names that Etsy takes as they are, from a thing and a word. */
export const shopNames: Calculator = {
  form: 'Your shop',
  preview: 'Your own page, with the first name',
  name: 'Your first name',
  currencies: false,
  sample: '12 that fit',
  panel: { ground: '#E3E8E4', ink: '#1B2422' },
  fields: [
    {
      id: 'make',
      label: 'What you make, in one word',
      kind: 'words',
      longest: 14,
      wide: true,
      hint: '“Candles”, “knits”, “prints”.',
      start: 'candles',
    },
    {
      id: 'word',
      label: 'A word you like',
      kind: 'words',
      longest: 12,
      wide: true,
      hint: 'A plant, a street, an animal, a color.',
      start: 'fern',
    },
  ],
  work({ text, name }) {
    const [make, word] = [
      shopName(bare(text('make'))),
      shopName(bare(text('word'))),
    ];
    const [thing, like] = [make || 'Things', word || 'Fern'];
    const partner = PARTNERS.find(([kind]) => kind.test(thing))?.[1] ?? 'Co';
    const own = shopName(name.split(/\s+/)[0] ?? '');
    const all = [
      `${like}${thing}`,
      `${like}And${partner}`,
      own && `${thing}By${own}`,
      own && `${own}And${like}`,
      `Little${like}${thing}`,
      `${like}Lane`,
      `The${like}Shelf`,
      `${like}Made`,
      `Slow${thing}`,
      `${like}AndCo`,
      `HelloFrom${like}`,
      `Studio${like}`,
      `${like}House`,
      `${thing}AndTea`,
      `Good${thing}Only`,
      `${like}Table`,
      `North${like}`,
      `${like}Row`,
    ].filter(
      (one): one is string =>
        Boolean(one) &&
        String(one).length <= ETSY_MOST &&
        String(one).length >= 4
    );
    const names = [...new Set(all)].slice(0, 12);
    return {
      label: `The first of ${names.length}`,
      words: true,
      big: names[0] ?? 'Try a shorter word',
      under: names[0]
        ? `${names[0].length} of ${ETSY_MOST} characters`
        : 'Etsy takes up to 20 characters',
      lists: [
        {
          title: 'As Etsy takes them',
          items: names.map((label) => ({
            label,
            note: `${apart(label)}, ${label.length} characters`,
            value: '',
            copy: label,
          })),
        },
      ],
      note: 'Type the name into Etsy’s own search and into Google before you fall for it. Etsy tells you if it’s free when you type it into your shop’s settings. A business with the same name somewhere else can still ask you to change yours.',
      copy: names.join('\n'),
      copyLabel: 'Copy all of them',
      advice: true,
      steps: [
        {
          title: 'Read it without the capitals',
          how: 'In the address it’s all small letters. Look if two words make a third one you don’t want.',
        },
        {
          title: 'Don’t name the first product',
          how: '“FernCandles” is clear today. If you’ll sell soap next year, take “FernLane”.',
        },
        {
          title: 'Take the web address too',
          how: 'Etsy is one place to sell. Your own page under the same name is where people come back.',
        },
      ],
      page: {
        group: 'beauty',
        person: 'jewelry',
        layout: 'classic',
        sections: ['profile', 'links', 'gallery', 'form'],
        tagline: names[0] ? apart(names[0]) : 'Made by hand',
        made: { links: ['What’s new', 'My shop on Etsy', 'Made to order'] },
      },
    };
  },
};
