import { starts, type Calculator, type Line } from '../calculator.ts';
import { upTo, writeNumber } from '../money.ts';

/** Parts of the finished price for work that stops earlier. */
const SKETCH = 0.4;
const FLAT = 0.7;
/** Added to the base for each more character, and for what is behind them. */
const CHARACTER = 0.5;
const BEHIND: Record<string, number> = { none: 0, simple: 0.25, full: 0.5 };
/** Added to all of that. */
const BUSINESS = 0.5;
const RUSH = 0.25;

/** A finished picture's price, and a small price list to go with it. */
export const artCommission: Calculator = {
  form: 'The picture',
  preview: 'Your page with these prices',
  name: 'Your name as an artist',
  currencies: true,
  panel: { ground: '#FFE1C2', ink: '#27180F' },
  fields: [
    {
      id: 'hours',
      label: 'One finished piece',
      kind: 'number',
      unit: 'hours',
      start: '6',
    },
    {
      id: 'pay',
      label: 'Your pay an hour',
      kind: 'money',
      start: starts('20', '300', { gbp: '16', eur: '18' }),
    },
    {
      id: 'materials',
      label: 'Materials',
      kind: 'money',
      hint: 'Paper, paint, printing.',
      start: '0',
    },
    {
      id: 'characters',
      label: 'More characters',
      kind: 'number',
      hint: 'After the first one.',
      start: '1',
    },
    {
      id: 'behind',
      label: 'Background',
      kind: 'choice',
      start: 'simple',
      wide: true,
      options: [
        ['none', 'None'],
        ['simple', 'Simple'],
        ['full', 'Detailed'],
      ],
    },
    {
      id: 'business',
      label: 'They’ll use it in a business',
      kind: 'tick',
      start: 'no',
      wide: true,
    },
    {
      id: 'rush',
      label: 'They need it fast',
      kind: 'tick',
      start: 'no',
      wide: true,
    },
  ],
  work({ text, number, on, money }) {
    const base = number('hours') * number('pay') + number('materials');
    const more = Math.floor(number('characters'));
    const characters = base * CHARACTER * more;
    const behind = base * (BEHIND[text('behind')] ?? 0);
    const drawn = base + characters + behind;
    const business = on('business') ? drawn * BUSINESS : 0;
    const rush = on('rush') ? drawn * RUSH : 0;
    const full = drawn + business + rush;
    const price = upTo(full);
    const [sketch, flat] = [upTo(full * SKETCH), upTo(full * FLAT)];
    const line = (label: string, amount: number): Line => ({
      label,
      amount,
      value: money(amount),
    });
    const parts = [
      { ...line('The piece itself', base), yours: true },
      line('More characters', characters),
      line('Background', behind),
      line('Business use', business),
      line('Rush', rush),
    ].filter(({ amount }, at) => at === 0 || amount > 0);
    return {
      label: 'Charge',
      big: money(price),
      under: 'For the finished piece',
      parts,
      rows: [
        { label: 'A sketch', value: money(sketch) },
        { label: 'Lines and flat color', value: money(flat) },
      ],
      note: business
        ? 'Write down what the buyer may do with it: where, for how long, and whether they may sell copies.'
        : 'This is for someone to keep or give. If a business will use it, tick that box.',
      copy: `Sketch: ${money(sketch)}\nFlat color: ${money(flat)}\nFinished: ${money(price)}`,
      copyLabel: 'Copy the three prices',
      steps: [
        {
          title: 'The piece itself',
          how: `${writeNumber(number('hours'))} hours at ${money(number('pay'))}, plus materials.`,
          value: money(base),
        },
        {
          title: 'More to draw',
          how: 'Half as much again for each character, and a quarter or a half for the background.',
          value: money(characters + behind),
        },
        {
          title: 'Business use and rush',
          how: 'Half more when a business will use it, and a quarter more in a hurry.',
          value: money(business + rush),
        },
        {
          title: 'What to charge',
          how: 'Everything above, rounded up. A sketch is 40% of it and flat color is 70%.',
          value: money(price),
        },
      ],
      page: {
        group: 'art',
        person: 'illustrator',
        sections: ['profile', 'list', 'gallery', 'form'],
        tagline: 'Commissions are open',
        made: {
          goods: {
            title: 'Commissions',
            button: 'Ask for one',
            items: [
              { title: 'Sketch', text: 'Loose lines', price: money(sketch) },
              {
                title: 'Flat color',
                text: 'Clean lines and color',
                price: money(flat),
              },
              {
                title: 'Finished piece',
                text: 'Light, shadow and background',
                price: money(price),
              },
            ],
          },
        },
      },
    };
  },
};
