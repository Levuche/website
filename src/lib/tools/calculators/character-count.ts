import type { Calculator } from '../calculator.ts';
import { writeNumber } from '../money.ts';
import { withArticle } from '../words.ts';

/**
 * What each place takes at most, in characters, as two sites that keep such
 * lists had it in December 2026. LinkedIn and TikTok captions are left out:
 * those two didn't agree.
 */
const PLACES: Record<string, { label: string; most: number }> = {
  'ig-bio': { label: 'Instagram bio', most: 150 },
  'ig-caption': { label: 'Instagram caption', most: 2200 },
  'tt-bio': { label: 'TikTok bio', most: 80 },
  'x-post': { label: 'A post on X', most: 280 },
  'x-bio': { label: 'A bio on X', most: 160 },
  'yt-title': { label: 'YouTube title', most: 100 },
  'yt-text': { label: 'YouTube description', most: 5000 },
};
/** Not limits: past this, a search or a phone cuts the line. */
const SHOWN = [
  { label: 'Page title in Google', most: 60 },
  { label: 'Page description in Google', most: 155 },
];

const letters = new Intl.Segmenter('en', { granularity: 'grapheme' });
/** As a person counts: a smiley is one, whatever it is made of. */
export const signs = (text: string) => [...letters.segment(text)].length;

const SAMPLE =
  'Birthday cakes in Leeds, made to order. Two weeks’ notice, please. Prices and dates below.';

const many = (count: number, one: string) =>
  `${writeNumber(count)} ${one}${count === 1 ? '' : 's'}`;

/** "an Instagram bio", "a bio on X". */
const inside = (label: string) =>
  label.startsWith('A ') ? `a ${label.slice(2)}` : withArticle(label);

/** How long a text is, and whether it fits where it's going. */
export const characterCount: Calculator = {
  form: 'Your text',
  preview: 'The same words on your page',
  name: 'Your name',
  currencies: false,
  sample: 'Does it fit?',
  panel: { ground: '#E7E9FF', ink: '#15163A' },
  fields: [
    {
      id: 'text',
      label: 'Type or paste it',
      kind: 'long',
      longest: 50_000,
      wide: true,
      hint: 'It stays on this page.',
      start: SAMPLE,
    },
    {
      id: 'place',
      label: 'Where it’s going',
      kind: 'choice',
      wide: true,
      start: 'ig-bio',
      options: Object.entries(PLACES).map(
        ([id, { label }]) => [id, label] as const
      ),
    },
  ],
  work({ text }) {
    const typed = text('text');
    const id = Object.hasOwn(PLACES, text('place')) ? text('place') : 'ig-bio';
    const { label, most } = PLACES[id];
    const count = signs(typed);
    const left = most - count;
    const words = typed
      .split(/\s+/)
      .filter((word) => /[\p{L}\p{N}]/u.test(word)).length;
    const lines = typed ? typed.split('\n').length : 0;
    const tells = (one: number) =>
      one >= count
        ? `${writeNumber(one - count)} left`
        : `${writeNumber(count - one)} too many`;
    const first = typed
      .split('\n')[0]
      .slice(0, 110)
      .replace(/(?<=^.{100,})\s+\S*$/, '');
    return {
      label: 'Your text has',
      big: many(count, 'character'),
      under: count
        ? left >= 0
          ? `Fits in ${inside(label)}, with ${writeNumber(left)} left`
          : `${writeNumber(-left)} too many for ${inside(label)}`
        : 'Type something to count it',
      rows: [
        { label: 'Words', value: writeNumber(words) },
        { label: 'Lines', value: writeNumber(lines) },
        {
          label: 'Without spaces',
          value: writeNumber(signs(typed.replace(/\s/g, ''))),
        },
      ],
      lists: [
        {
          title: 'Where it fits',
          items: Object.values(PLACES).map(({ label: name, most: at }) => ({
            label: name,
            note: `Up to ${writeNumber(at)}`,
            value: tells(at),
          })),
        },
        {
          title: 'Before it’s cut short',
          items: SHOWN.map(({ label: name, most: at }) => ({
            label: name,
            note: `About ${writeNumber(at)} are shown`,
            value: tells(at),
          })),
        },
      ],
      note: 'An emoji counts as one here. Some apps count it as two or more, so leave a little room if you use many. The limits are as they were in December 2026.',
      copy: typed,
      copyLabel: 'Copy your text',
      advice: true,
      steps: [
        {
          title: 'Say it first, then explain',
          how: 'Most apps show a line or two and hide the rest behind “more”. What you do and where goes in the first one.',
        },
        {
          title: 'Cut the words that start it',
          how: '“Welcome to my page” and “I’m so happy to say” can go. The next sentence is usually the good one.',
        },
        {
          title: 'Move the rest to a page',
          how: 'Prices, dates and answers don’t fit in a bio. Put them on one page and give the bio its link.',
        },
      ],
      page: {
        group: 'money',
        person: 'freelancer',
        layout: 'classic',
        sections: ['profile', 'links', 'gallery', 'form'],
        tagline: first || 'What I do, and how to book',
        made: { links: ['Prices', 'Dates that are free', 'Ask me'] },
      },
    };
  },
};
