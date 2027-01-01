import { starts, type Calculator } from '../calculator.ts';
import { cents, upTo, writeNumber } from '../money.ts';
import { percent } from './engagement.ts';

/** From what something costs to a price, for a shop and for the shop's shop. */
export const markup: Calculator = {
  form: 'What you buy or make',
  preview: 'Your page with this price',
  name: 'Your shop’s name',
  currencies: true,
  panel: { ground: '#F6C945', ink: '#3B1D00' },
  fields: [
    {
      id: 'item',
      label: 'What it is',
      kind: 'words',
      longest: 60,
      wide: true,
      start: 'Enamel mug',
    },
    {
      id: 'cost',
      label: 'What you paid for it',
      kind: 'money',
      hint: 'With delivery to you.',
      start: starts('6', '160'),
    },
    {
      id: 'markup',
      label: 'Your markup',
      kind: 'number',
      unit: '%',
      hint: '100% doubles it.',
      start: '120',
    },
    {
      id: 'tax',
      label: 'Sales tax on top',
      kind: 'number',
      unit: '%',
      hint: '0 if you don’t charge it.',
      start: '0',
    },
    {
      id: 'count',
      label: 'How many you have',
      kind: 'number',
      start: '24',
    },
  ],
  work({ text, number, money, currency }) {
    const [cost, rate, tax] = [
      cents(number('cost')),
      number('markup') / 100,
      number('tax') / 100,
    ];
    const count = Math.floor(number('count'));
    const added = cents(cost * rate);
    const price = cents(cost + added);
    const asked = cents(price * (1 + tax));
    const step = currency === 'inr' ? 5 : 0.5;
    const round = upTo(asked, step);
    const item = text('item') || 'What you sell';
    const pieces = `${writeNumber(count)} ${count === 1 ? 'piece' : 'pieces'}`;
    return {
      label: 'Sell it for',
      big: money(asked),
      under: cost
        ? tax
          ? `${money(price)} and ${money(cents(asked - price))} in tax`
          : `${money(added)} more than you paid`
        : 'Add what you paid for it',
      parts: cost
        ? [
            { label: 'What you paid', amount: cost, value: money(cost) },
            {
              label: 'Your markup',
              amount: added,
              value: money(added),
              yours: true,
            },
            ...(tax
              ? [
                  {
                    label: 'Tax, not yours',
                    amount: cents(asked - price),
                    value: money(cents(asked - price)),
                  },
                ]
              : []),
          ]
        : [],
      rows: cost
        ? [
            { label: 'The same as a margin of', value: percent(added, price) },
            ...(round > asked
              ? [{ label: 'Up to a rounder price', value: money(round) }]
              : []),
            ...(count
              ? [
                  {
                    label: `Left from all ${pieces}`,
                    value: money(cents(added * count)),
                  },
                ]
              : []),
          ]
        : [],
      note: 'The markup has to pay for more than you. The stall, the bags, the card fee and the ones that break all come out of it, so what’s left at the end is less.',
      copy: cost ? `${item}: ${money(asked)}` : '',
      copyLabel: 'Copy the price',
      steps: [
        {
          title: 'What you paid',
          how: 'For one, with its share of the delivery.',
          value: money(cost),
        },
        {
          title: 'Add the markup',
          how: `${writeNumber(rate * 100)}% of ${money(cost)} is ${money(added)}.`,
          value: money(price),
        },
        {
          title: 'Add the tax',
          how: tax
            ? `${writeNumber(tax * 100)}% of ${money(price)}. You pass it on.`
            : 'None this time.',
          value: money(asked),
        },
      ],
      page: {
        group: 'beauty',
        person: 'thrift',
        layout: 'classic',
        sections: ['profile', 'product', 'gallery', 'form'],
        tagline: 'Picked one by one',
        title: item,
        body: count ? `${pieces}, and then it’s gone.` : 'In stock now.',
        made: { price: money(asked), button: 'Get one' },
      },
    };
  },
};
