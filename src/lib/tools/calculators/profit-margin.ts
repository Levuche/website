import { starts, type Calculator } from '../calculator.ts';
import { cents, upTo } from '../money.ts';
import { percent } from './engagement.ts';

/** How much of a price is left, and the price for the share someone wants. */
export const profitMargin: Calculator = {
  form: 'One thing you sell',
  preview: 'Your page with this price',
  name: 'Your shop’s name',
  currencies: true,
  panel: { ground: '#CFE3FF', ink: '#0B1B3B' },
  fields: [
    {
      id: 'item',
      label: 'What it is',
      kind: 'words',
      longest: 60,
      wide: true,
      start: 'Drawer dividers, set of six',
    },
    {
      id: 'price',
      label: 'Your price',
      kind: 'money',
      start: starts('24', '600'),
    },
    {
      id: 'cost',
      label: 'What it costs you',
      kind: 'money',
      hint: 'To make or buy, with its box.',
      start: starts('9', '220'),
    },
    {
      id: 'fees',
      label: 'Fees on a sale',
      kind: 'number',
      unit: '%',
      hint: 'The site and the card. 0 for none.',
      start: '5',
    },
    {
      id: 'want',
      label: 'Margin you’d like',
      kind: 'number',
      unit: '%',
      start: '60',
    },
  ],
  work({ text, number, money, currency }) {
    const [price, cost] = [cents(number('price')), cents(number('cost'))];
    const [fee, want] = [number('fees') / 100, number('want') / 100];
    const fees = cents(price * Math.min(1, fee));
    const left = cents(price - fees - cost);
    const lost = left < 0;
    const margin = percent(Math.max(0, left), price);
    const markup = percent(Math.max(0, price - cost), cost);
    // What is left of each 1 of the price for the cost.
    const room = 1 - fee - want;
    const wanted =
      cost && room > 0.001
        ? upTo(cost / room, currency === 'inr' ? 5 : 0.5)
        : 0;
    const item = text('item') || 'What you sell';
    return {
      label: 'Your margin',
      big: !price ? '0%' : lost ? 'A loss' : margin,
      under: !price
        ? 'Add your price'
        : lost
          ? `Each one you sell costs you ${money(-left)}`
          : `${money(left)} of ${money(price)} is yours`,
      parts:
        price && !lost
          ? [
              { label: 'What it costs you', amount: cost, value: money(cost) },
              { label: 'Fees', amount: fees, value: money(fees) },
              {
                label: 'Yours',
                amount: left,
                value: money(left),
                yours: true,
              },
            ]
          : [],
      rows: [
        ...(cost && price >= cost
          ? [{ label: 'Markup on what it costs you', value: markup }]
          : []),
        ...(wanted
          ? [
              {
                label: `Price for a margin of ${percent(want, 1)}`,
                value: money(wanted),
              },
            ]
          : []),
      ],
      note:
        cost && !wanted
          ? 'No price gives you that margin, because the fees take the rest. Ask for less, or sell where the fees are lower.'
          : 'Margin and markup are not the same number. Margin is a share of the price, markup is added to the cost. If a shop asks for 50%, ask which one it means.',
      copy: price
        ? [
            `${item}: ${money(price)}`,
            lost ? `Loss on each: ${money(-left)}` : `Margin: ${margin}`,
          ].join('\n')
        : '',
      copyLabel: 'Copy the numbers',
      steps: [
        {
          title: 'What comes off the price',
          how: `${money(cost)} for the thing itself, and ${money(fees)} in fees.`,
          value: money(cost + fees),
        },
        {
          title: lost ? 'What you lose' : 'What’s left',
          how: 'The price, less all of that.',
          value: money(Math.abs(left)),
        },
        {
          title: 'Your margin',
          how: 'What’s left, as a share of the price.',
          value: lost ? 'Less than nothing' : margin,
        },
      ],
      page: {
        group: 'money',
        person: 'online-store',
        layout: 'classic',
        sections: ['profile', 'product', 'gallery', 'form'],
        tagline: 'Small things that fit',
        title: item,
        body: 'In stock, and packed by hand.',
        made: { price: money(price), button: 'Get yours' },
      },
    };
  },
};
