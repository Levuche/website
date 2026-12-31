import { starts, type Calculator } from '../calculator.ts';
import { cents, upTo, writeNumber } from '../money.ts';

/** Where theirs sits between the lowest and the highest price like it. */
const PLACE: Record<string, number> = { less: 0, same: 0.5, more: 1 };

/** A template's, guide's or ebook's price: between what others ask and what it cost. */
export const digitalProduct: Calculator = {
  form: 'What you made',
  preview: 'Your page with this price',
  name: 'Your name or your shop’s',
  currencies: true,
  panel: { ground: '#D7EFEA', ink: '#12302B' },
  fields: [
    {
      id: 'title',
      label: 'What it is',
      kind: 'words',
      longest: 60,
      wide: true,
      start: 'The week page',
    },
    {
      id: 'low',
      label: 'Lowest price you see',
      kind: 'money',
      hint: 'For something like it.',
      start: starts('15', '299'),
    },
    {
      id: 'high',
      label: 'Highest price you see',
      kind: 'money',
      start: starts('39', '799'),
    },
    {
      id: 'beside',
      label: 'Beside those, yours does',
      kind: 'choice',
      wide: true,
      start: 'same',
      options: [
        ['less', 'Less: it’s smaller or simpler'],
        ['same', 'About the same'],
        ['more', 'More: it saves more work'],
      ],
    },
    {
      id: 'hours',
      label: 'Making it took',
      kind: 'number',
      unit: 'hours',
      start: '20',
    },
    {
      id: 'pay',
      label: 'Your pay an hour',
      kind: 'money',
      start: starts('25', '400', { gbp: '20' }),
    },
    {
      id: 'copies',
      label: 'Copies you could sell',
      kind: 'number',
      hint: 'In the first half year. Guess low.',
      start: '50',
      wide: true,
    },
  ],
  work({ text, number, money }) {
    const [one, other] = [number('low'), number('high')];
    // One box empty: the other is all they know. Swapped: read both ways.
    const low = Math.min(one || other, other || one);
    const high = Math.max(one, other);
    const work = cents(number('hours') * number('pay'));
    const copies = Math.floor(number('copies'));
    const each = copies ? work / copies : 0;
    const place = low + (high - low) * (PLACE[text('beside')] ?? 0.5);
    const price = upTo(high ? place : each);
    const paid = price ? Math.ceil(work / price) : 0;
    const title = text('title') || 'Your download';
    return {
      label: 'Charge',
      big: money(price),
      under: high
        ? low === high
          ? `Like the one you found, at ${money(high)}`
          : `Others like it cost ${money(low)} to ${money(high)}`
        : 'Enough to pay for your time',
      bars: high
        ? [
            { label: 'The lowest', amount: low, value: money(low) },
            { label: 'Yours', amount: price, value: money(price), yours: true },
            { label: 'The highest', amount: high, value: money(high) },
          ]
        : [],
      rows: [
        {
          label: 'Sales that pay for your time',
          value: price ? writeNumber(paid) : 'None yet',
        },
      ],
      note: !high
        ? 'Add what others like it cost. People compare before they buy.'
        : copies && price < each
          ? `With ${writeNumber(copies)} sales, it needs ${money(upTo(each))} to pay for your hours. Make it do more, or take less time over the next one.`
          : 'Start here and look again after 20 sales. If nobody says it’s too much, ask for more.',
      copy: money(price),
      copyLabel: 'Copy the price',
      steps: [
        {
          title: 'What others ask',
          how: 'The lowest and the highest you found for something like it.',
          value: !high
            ? 'None yet'
            : low === high
              ? money(high)
              : `${money(low)} to ${money(high)}`,
        },
        {
          title: 'Where yours goes',
          how: 'At the low end if it does less, in the middle if it does the same, and at the top if it does more.',
          value: money(price),
        },
        {
          title: 'What your time cost',
          how: `${writeNumber(number('hours'))} hours at ${money(number('pay'))}.`,
          value: money(work),
        },
        {
          title: 'Sales that pay for it',
          how: 'Your time divided by the price. Card fees aren’t counted.',
          value: price ? writeNumber(paid) : 'None yet',
        },
      ],
      advice: true,
      page: {
        group: 'art',
        person: 'notion',
        sections: ['profile', 'product', 'steps', 'form'],
        tagline: 'Made once, yours to keep',
        title,
        body: 'Sent to your email right after you pay.',
        made: { price: money(price), button: 'Get it' },
      },
    };
  },
};
