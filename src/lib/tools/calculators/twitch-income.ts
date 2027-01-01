import type { Calculator, Line } from '../calculator.ts';
import { cents, writeNumber } from '../money.ts';

/*
 * What Twitch charges and pays in the United States, from its own posts and
 * price list as of October 2026: a first-tier sub is $5.99 on the web, a
 * Prime one pays $2.25 and a Bit one cent.
 */
export const TWITCH = { sub: 5.99, prime: 2.25, bit: 0.01 } as const;
const SHARES: readonly (readonly [string, string])[] = [
  ['50', 'Half, as at the start'],
  ['60', '60%, from 100 Plus Points'],
  ['70', '70%, from 300 Plus Points'],
];

/** A month on Twitch: subs, Prime, Bits, ads and tips. */
export const twitchIncome: Calculator = {
  form: 'Your month',
  preview: 'A page for between streams',
  name: 'Your channel’s name',
  currencies: false,
  only: 'usd',
  panel: { ground: '#6A00F4', ink: '#FFFFFF' },
  fields: [
    {
      id: 'subs',
      label: 'Paid subs',
      kind: 'number',
      hint: 'The first tier, gifts too.',
      start: '40',
    },
    { id: 'prime', label: 'Prime subs', kind: 'number', start: '15' },
    {
      id: 'share',
      label: 'Your share of a sub',
      kind: 'choice',
      wide: true,
      start: '50',
      options: SHARES,
    },
    { id: 'bits', label: 'Bits', kind: 'number', start: '3000' },
    {
      id: 'ads',
      label: 'From ads',
      kind: 'money',
      hint: 'Your dashboard shows it.',
      start: '10',
    },
    { id: 'tips', label: 'Tips outside Twitch', kind: 'money', start: '25' },
    { id: 'hours', label: 'Hours live', kind: 'number', start: '48' },
  ],
  work({ number, text, money }) {
    const count = (id: string) => Math.min(Math.floor(number(id)), 1e7);
    const share = Number(
      SHARES.find(([id]) => id === text('share'))?.[0] ?? 50
    );
    const each = (TWITCH.sub * share) / 100;
    const [subs, prime, bits, hours] = [
      count('subs'),
      count('prime'),
      count('bits'),
      number('hours'),
    ];
    const line = (label: string, amount: number): Line => ({
      label,
      amount: cents(amount),
      value: money(cents(amount)),
    });
    const parts = [
      { ...line('Subs', subs * each), yours: true },
      line('Prime subs', prime * TWITCH.prime),
      line('Bits', bits * TWITCH.bit),
      line('Ads', number('ads')),
      line('Tips', number('tips')),
    ];
    const total = cents(parts.reduce((sum, { amount }) => sum + amount, 0));
    const twitch = cents(total - parts[4].amount);
    return {
      label: 'Your month is about',
      big: money(total),
      under: hours
        ? `${money(cents(total / hours))} for each hour live`
        : 'Before tax',
      parts: parts.filter(({ amount }, at) => at === 0 || amount > 0),
      rows: [
        { label: 'One more sub brings', value: money(cents(each)) },
        { label: 'In a year like this', value: money(cents(total * 12)) },
        ...(twitch < 50 ? [{ label: 'Paid out', value: 'Once it’s $50' }] : []),
      ],
      note: 'It’s worked out with prices in the United States, on the web. Subs bought in the app or from cheaper countries bring less, and so do taxes and card fees that Twitch takes off first.',
      copy: `About ${money(total)} a month on Twitch`,
      copyLabel: 'Copy it',
      steps: [
        {
          title: 'Subs',
          how: `${writeNumber(subs)} at ${money(TWITCH.sub)}, and ${share}% of that is yours.`,
          value: parts[0].value,
        },
        {
          title: 'Prime subs',
          how: `${writeNumber(prime)} at ${money(TWITCH.prime)} each, for people in the United States and Canada.`,
          value: parts[1].value,
        },
        {
          title: 'Bits',
          how: `${writeNumber(bits)}, one cent each.`,
          value: parts[2].value,
        },
        {
          title: 'Ads and tips',
          how: 'As you typed them.',
          value: money(cents(parts[3].amount + parts[4].amount)),
        },
        {
          title: 'Your month',
          how: 'All of it together.',
          value: money(total),
        },
      ],
      page: {
        group: 'shows',
        person: 'streamer',
        layout: 'classic',
        sections: ['profile', 'links', 'gallery', 'form'],
        tagline: 'When I’m live, and what to do until then',
        made: { links: ['Watch me live', 'My next streams', 'Things I use'] },
      },
    };
  },
};
