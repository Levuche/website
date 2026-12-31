import { writeRows, type Calculator, type Row } from '../calculator.ts';
import { amountIn, type ToolCurrency } from '../money.ts';

/** What the page's own section holds (Levuche/ui, media-kit). */
const MOST_NUMBERS = 6;

/** "12,400", "12.4K" or "1.2 m", as a number. */
export function countIn(text: string): number {
  const [, unit] = /\d\s*([kmb])\b/i.exec(text) ?? [];
  const times = { k: 1e3, m: 1e6, b: 1e9 }[unit?.toLowerCase() ?? ''] ?? 1;
  return amountIn(text) * times;
}

/** 12,400 as "12.4K", the way a profile shows it. */
export const shortCount = (count: number): string =>
  new Intl.NumberFormat('en-US', {
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(Math.round(count));

const packages = (prices: readonly string[]) =>
  writeRows([
    { name: 'One reel', price: prices[0] },
    { name: 'Three stories', price: prices[1] },
    { name: 'A post and a link for 30 days', price: prices[2] },
  ]);
const DOLLARS = packages(['250', '120', '']);
const START: Record<ToolCurrency, string> = {
  usd: DOLLARS,
  eur: DOLLARS,
  gbp: packages(['200', '95', '']),
  inr: packages(['12000', '6000', '']),
  cad: DOLLARS,
  aud: DOLLARS,
};

const cell = (row: Row, id: string) => (row[id] ?? '').trim();

/** A creator's numbers and prices, for the brands who ask. */
export const mediaKit: Calculator = {
  form: 'Your numbers',
  preview: 'Your page with this kit',
  name: 'Your name',
  nameFirst: true,
  currencies: true,
  panel: { ground: '#F9C6D3', ink: '#2B1022' },
  fields: [
    {
      id: 'about',
      label: 'What you make',
      kind: 'words',
      longest: 120,
      wide: true,
      start: 'Short videos about traveling alone',
    },
    {
      id: 'apps',
      label: 'Followers',
      kind: 'rows',
      wide: true,
      max: 4,
      add: 'Add an app',
      start: writeRows([
        { app: 'Instagram', count: '12,400' },
        { app: 'YouTube', count: '3,900' },
      ]),
      columns: [
        { id: 'app', label: 'App', kind: 'words', longest: 24 },
        { id: 'count', label: 'Followers', kind: 'number', longest: 14 },
      ],
    },
    {
      id: 'views',
      label: 'Views on a usual post',
      kind: 'number',
      longest: 14,
      start: '5,200',
    },
    {
      id: 'month',
      label: 'True in',
      kind: 'words',
      longest: 24,
      hint: 'Such as January 2027.',
      start: '',
    },
    {
      id: 'facts',
      label: 'Who follows you',
      kind: 'rows',
      wide: true,
      max: 3,
      add: 'Add a fact',
      start: writeRows([{ value: '62%', label: 'Aged 25 to 34' }]),
      columns: [
        {
          id: 'label',
          label: 'What it says',
          kind: 'words',
          longest: 40,
          wide: true,
        },
        { id: 'value', label: 'Number', kind: 'number', longest: 12 },
      ],
    },
    {
      id: 'packages',
      label: 'What a brand can book',
      kind: 'rows',
      wide: true,
      max: 6,
      add: 'Add one',
      start: START,
      columns: [
        {
          id: 'name',
          label: 'What they get',
          kind: 'words',
          longest: 60,
          wide: true,
        },
        { id: 'price', label: 'Price', kind: 'money', longest: 16 },
      ],
    },
    {
      id: 'email',
      label: 'Email for brands',
      kind: 'words',
      keys: 'email',
      longest: 80,
      wide: true,
      hint: 'On the paper and in the copy only. It doesn’t go to the page.',
      start: '',
    },
  ],
  work({ text, rows, money, name }) {
    const apps = rows('apps')
      .map((row) => ({
        app: cell(row, 'app'),
        count: countIn(cell(row, 'count')),
      }))
      .filter(({ app, count }) => app && count);
    const views = countIn(text('views'));
    const total = apps.reduce((sum, { count }) => sum + count, 0);
    const all = [
      ...apps.map(({ app, count }) => ({
        value: shortCount(count),
        label: `${app} followers`,
      })),
      ...(views
        ? [{ value: shortCount(views), label: 'Views on a usual post' }]
        : []),
      ...rows('facts')
        .map((row) => ({
          value: cell(row, 'value'),
          label: cell(row, 'label'),
        }))
        .filter(({ value, label }) => value && label),
    ];
    const numbers = all.slice(0, MOST_NUMBERS);
    const rates = rows('packages')
      .map((row) => {
        const typed = cell(row, 'price');
        return {
          name: cell(row, 'name'),
          price: !typed
            ? 'On request'
            : /\d/.test(typed)
              ? money(amountIn(typed))
              : typed,
        };
      })
      .filter((rate) => rate.name);
    const about = text('about');
    const month = text('month');
    const email = text('email');
    const line = [about, month && `Numbers from ${month}.`, email]
      .filter(Boolean)
      .join(' · ');
    return {
      label: 'People who follow you',
      big: shortCount(total),
      under: views
        ? `${shortCount(views)} views on a usual post`
        : 'Add your usual views, since brands ask for them',
      lists: [
        ...(numbers.length ? [{ title: 'Numbers', items: numbers }] : []),
        ...(rates.length
          ? [
              {
                title: 'What a brand can book',
                items: rates.map((rate) => ({
                  label: rate.name,
                  value: rate.price,
                })),
              },
            ]
          : []),
      ],
      print: { title: name || 'Media kit', line },
      note:
        all.length > MOST_NUMBERS
          ? `A kit holds ${MOST_NUMBERS} numbers, so the last ${all.length - MOST_NUMBERS === 1 ? 'one is' : `${all.length - MOST_NUMBERS} are`} left out.`
          : month
            ? 'Use true numbers. Brands look them up before they pay.'
            : 'Say which month the numbers are from. Brands trust a number with a date.',
      copy: [
        name || undefined,
        about || undefined,
        '',
        ...numbers.map(({ value, label }) => `${label}: ${value}`),
        month ? `Numbers from ${month}` : undefined,
        ...(rates.length
          ? ['', ...rates.map((rate) => `${rate.name}: ${rate.price}`)]
          : []),
        ...(email ? ['', email] : []),
      ]
        .filter((one) => one !== undefined)
        .join('\n')
        .trim(),
      copyLabel: 'Copy it for an email',
      advice: true,
      steps: [
        {
          title: 'Followers',
          how: 'From each app, added up. Someone who follows you twice counts twice, so say “followers”, not “people reached”.',
          value: shortCount(total),
        },
        {
          title: 'Views',
          how: 'Take your last ten posts, leave out the best and the worst, and use the middle.',
          value: views ? shortCount(views) : 'None yet',
        },
        {
          title: 'What it costs',
          how: 'A brand reads the price and the work together. Say what they get in a few words.',
          value: `${rates.length} to book`,
        },
      ],
      page: {
        group: 'travel',
        person: 'solo-travel',
        layout: 'classic',
        sections: ['profile', 'stats', 'gallery', 'form'],
        tagline: about,
        made: {
          swap: {
            stats: {
              type: 'media-kit',
              props: {
                title: 'Work with me',
                numbers,
                ...(month ? { asOf: month } : {}),
                rates,
                href: 'https://example.com/your-link',
                buttonLabel: 'Ask about a post',
              },
            },
          },
        },
      },
    };
  },
};
