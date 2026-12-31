import { starts, type Calculator } from '../calculator.ts';
import { cents, writeNumber } from '../money.ts';

/** Read out loud or copied by hand, none of these is taken for another. */
const CLEAR = 'ACDEFGHJKLMNPQRTUVWXY34679';

/** The same word gives the same codes, so a list can be made again. */
export function onceCodes(word: string, many: number): string[] {
  let seed = 2166136261;
  for (const sign of word)
    seed = Math.imul(seed ^ sign.codePointAt(0)!, 16777619) >>> 0;
  const next = () => {
    seed = (seed + 0x6d2b79f5) >>> 0;
    let mix = Math.imul(seed ^ (seed >>> 15), seed | 1);
    mix ^= mix + Math.imul(mix ^ (mix >>> 7), mix | 61);
    return ((mix ^ (mix >>> 14)) >>> 0) / 4294967296;
  };
  const codes = new Set<string>();
  while (codes.size < many) {
    const signs = Array.from(
      { length: 8 },
      () => CLEAR[Math.floor(next() * CLEAR.length)]
    ).join('');
    codes.add(`${signs.slice(0, 4)}-${signs.slice(4)}`);
  }
  return [...codes];
}

const word = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[^A-Za-z0-9]/g, '')
    .toUpperCase()
    .slice(0, 10);

/** Codes people can say, and ten that work once each. */
export const couponCodes: Calculator = {
  form: 'Your offer',
  preview: 'Your page with the code on it',
  name: 'Your shop’s name',
  currencies: true,
  sample: '18 codes',
  panel: { ground: '#F6D9D5', ink: '#3B1420' },
  fields: [
    {
      id: 'word',
      label: 'A word people know you by',
      kind: 'words',
      longest: 20,
      wide: true,
      start: 'Maple',
    },
    {
      id: 'off',
      label: 'How much off',
      kind: 'number',
      unit: '%',
      start: '15',
    },
    {
      id: 'price',
      label: 'A usual order',
      kind: 'money',
      start: starts('40', '900'),
    },
    {
      id: 'until',
      label: 'It ends',
      kind: 'words',
      longest: 40,
      wide: true,
      hint: 'A day beats “soon”.',
      start: 'on Sunday night',
    },
  ],
  work({ text, number, money }) {
    const own = word(text('word')) || 'SHOP';
    const off = Math.min(100, Math.round(number('off')));
    const price = cents(number('price'));
    const saved = cents((price * off) / 100);
    const end = off ? String(off) : '';
    const spoken = [
      ...new Set(
        [
          own,
          'THANKS',
          'HELLO',
          'BACK',
          'FRIEND',
          'MARKET',
          'FIRST',
          'EARLY',
          'TREAT',
        ].map((one) => `${one}${end}`)
      ),
    ].slice(0, 8);
    const once = onceCodes(own, 10);
    const until = text('until');
    const line = `${off ? `${writeNumber(off)}% off` : 'Something off'} with the code ${spoken[0]}${until ? `, until ${until.replace(/^(until|on)\s+/i, '')}` : ''}.`;
    const code = (label: string) => ({ label, value: '', copy: label });
    return {
      label: 'Your code',
      words: true,
      big: spoken[0],
      under:
        price && saved
          ? `${money(saved)} off an order of ${money(price)}`
          : 'Short enough to say out loud',
      lists: [
        { title: 'To say and to print', items: spoken.map(code) },
        { title: 'To use once each', items: once.map(code) },
        { title: 'To put beside it', items: [code(line)] },
      ],
      note: 'These are only the words. Set each code up where you take the money, with the same percent and the same last day, and try it once yourself.',
      copy: [...spoken, '', ...once].join('\n'),
      copyLabel: 'Copy all the codes',
      advice: true,
      steps: [
        {
          title: 'One code for each place',
          how: 'MARKET15 on the stall and THANKS15 in the box. At the end of the month you know which one brought people back.',
        },
        {
          title: 'Give it an end',
          how: 'A code with no last day is found by someone in two years. A day also gives people a reason to buy now.',
        },
        {
          title: 'Once each, for a person',
          how: 'For someone whose parcel broke, send one that works a single time. A word would be on a coupon site by evening.',
        },
        {
          title: 'Count what it costs you',
          how: 'The discount comes out of your part. See how many more you’d have to sell with the discount calculator.',
        },
      ],
      page: {
        group: 'money',
        person: 'handmade-seller',
        layout: 'classic',
        sections: ['profile', 'note', 'links', 'gallery'],
        tagline: 'A little something for you',
        made: {
          links: ['See what’s new', 'How to use the code', 'Ask me'],
          swap: {
            note: {
              type: 'text-block',
              props: {
                text: line,
                tone: 'plain',
                textStyles: { text: { size: 19, lineHeight: 1.45 } },
              },
            },
          },
        },
      },
    };
  },
};
