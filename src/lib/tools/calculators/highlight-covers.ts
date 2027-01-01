import type { Calculator } from '../calculator.ts';
import { writeRows } from '../calculator.ts';
import type { Sheet } from '../pictures.ts';

const PAIRS: Record<
  string,
  { label: string; ground: string; ring: string; ink: string }
> = {
  clay: {
    label: 'Clay and cream',
    ground: '#B5532F',
    ring: '#F6E7DA',
    ink: '#7A3115',
  },
  night: {
    label: 'Night and gold',
    ground: '#1B1F3B',
    ring: '#F2C14E',
    ink: '#1B1F3B',
  },
  forest: {
    label: 'Forest and mint',
    ground: '#1F4D3A',
    ring: '#D5EFDF',
    ink: '#1F4D3A',
  },
  rose: {
    label: 'Rose and wine',
    ground: '#F3C6CF',
    ring: '#7B1E3A',
    ink: '#FFFFFF',
  },
  sky: {
    label: 'Sky and white',
    ground: '#8EC5E8',
    ring: '#FFFFFF',
    ink: '#0F3E5E',
  },
  plain: {
    label: 'Black and white',
    ground: '#FFFFFF',
    ring: '#111111',
    ink: '#FFFFFF',
  },
};
const START = writeRows([
  { name: 'Prices', sign: '💷' },
  { name: 'Cakes', sign: '🎂' },
  { name: 'Dates', sign: '' },
  { name: 'Kind words', sign: '💛' },
]);
/** A story's own size. Only a circle in the middle shows on the profile. */
const [WIDE, HIGH] = [1080, 1920];
const ROUND = 620;

/** One cover for each highlight, all in the same two colors. */
export const highlightCovers: Calculator = {
  form: 'Your highlights',
  preview: 'A page in the same spirit',
  name: 'Your name or brand',
  currencies: false,
  sample: 'One color, one sign each',
  panel: { ground: '#EFE1D9', ink: '#2E1C1A' },
  fields: [
    {
      id: 'covers',
      label: 'One for each',
      kind: 'rows',
      max: 8,
      add: 'Add another',
      columns: [
        { id: 'name', label: 'Its name', kind: 'words', longest: 15 },
        { id: 'sign', label: 'A sign or emoji', kind: 'words', longest: 8 },
      ],
      start: START,
    },
    {
      id: 'pair',
      label: 'Colors',
      kind: 'choice',
      wide: true,
      start: 'clay',
      options: Object.entries(PAIRS).map(
        ([id, { label }]) => [id, label] as const
      ),
    },
  ],
  work({ rows, text }) {
    const { ground, ring, ink } = PAIRS[text('pair')] ?? PAIRS.clay;
    const covers = rows('covers')
      .map(({ name = '', sign = '' }) => ({
        name: name.trim(),
        sign: sign.trim(),
      }))
      .filter(({ name, sign }) => name || sign);
    const items: Sheet[] = covers.map(({ name, sign }, at) => ({
      file: `cover-${at + 1}`,
      label: `Cover for ${name || sign}`,
      width: WIDE,
      height: HIGH,
      clear: true,
      marks: [
        { kind: 'fill', color: ground, at: [0, 0, WIDE, HIGH] },
        {
          kind: 'fill',
          color: ring,
          at: [(WIDE - ROUND) / 2, (HIGH - ROUND) / 2, ROUND, ROUND],
          round: ROUND / 2,
        },
        // Without a sign, the first letter does.
        {
          kind: 'words',
          text: sign || [...name][0].toUpperCase(),
          x: WIDE / 2,
          y: HIGH / 2 + 12,
          size: 300,
          most: ROUND * 0.7,
          bold: true,
          color: ink,
        },
      ],
    }));
    const long = covers.find(({ name }) => [...name].length > 11)?.name;
    return {
      label: 'Ready to use',
      big: `${items.length} ${items.length === 1 ? 'cover' : 'covers'}`,
      under: '1,080 × 1,920 each, like a story',
      sheets: { across: 4, items },
      note: long
        ? `“${long}” is long, and a phone may cut it off. Up to about 11 letters are safe.`
        : 'The profile shows only a circle in the middle, so the sign stays well inside it.',
      copy: '',
      copyLabel: '',
      advice: true,
      steps: [
        {
          title: 'Save them to your phone',
          how: 'Open this page there, and press Save under each one.',
        },
        {
          title: 'Change the cover',
          how: 'On your profile, hold a highlight and press “Edit highlight”, then “Edit cover”. Pick the picture from your phone.',
        },
        {
          title: 'Four are enough',
          how: 'Prices, work, dates, what people say. The fifth one is off the screen on most phones.',
        },
      ],
      page: {
        group: 'beauty',
        person: 'lash-brow',
        layout: 'classic',
        sections: ['profile', 'links', 'gallery', 'form'],
        tagline: 'The same colors, all the way',
        made: {
          links: covers
            .slice(0, 3)
            .map(({ name, sign }) => name || sign)
            .concat(covers.length ? [] : ['Prices']),
        },
      },
    };
  },
};
