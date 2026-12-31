import { starts, type Calculator } from '../calculator.ts';
import { upTo, writeNumber } from '../money.ts';

/** What to charge for a cake: what goes in, the hours, then profit. */
export const cake: Calculator = {
  form: 'Your cake',
  preview: 'Your page with this price',
  name: 'Your bakery’s name',
  currencies: true,
  panel: { ground: '#FFD6E8', ink: '#4A0E2E' },
  fields: [
    {
      id: 'cake',
      label: 'Name of the cake',
      kind: 'words',
      start: 'Two-tier birthday cake',
      wide: true,
    },
    { id: 'serves', label: 'Serves', kind: 'number', start: '12' },
    {
      id: 'ingredients',
      label: 'Ingredients',
      kind: 'money',
      start: starts('14', '450', { gbp: '11', eur: '13' }),
    },
    {
      id: 'box',
      label: 'Box and board',
      kind: 'money',
      start: starts('5', '120', { gbp: '4' }),
    },
    {
      id: 'hours',
      label: 'Time it takes',
      kind: 'number',
      unit: 'hours',
      start: '2.5',
    },
    {
      id: 'pay',
      label: 'Your pay an hour',
      kind: 'money',
      start: starts('15', '200', { gbp: '13', eur: '14' }),
    },
    {
      id: 'profit',
      label: 'Profit on top',
      kind: 'number',
      unit: '%',
      start: '20',
    },
  ],
  work({ text, number, money }) {
    const [ingredients, box] = [number('ingredients'), number('box')];
    const bought = ingredients + box;
    const time = number('hours') * number('pay');
    const cost = bought + time;
    const profit = (cost * number('profit')) / 100;
    const price = upTo(cost + profit);
    const serves = number('serves');
    const without = bought * (1 + number('profit') / 100);
    return {
      label: 'Charge',
      big: money(price),
      under: serves
        ? `About ${money(price / serves)} a serving`
        : 'Add how many it serves',
      parts: [
        {
          label: 'Ingredients',
          amount: ingredients,
          value: money(ingredients),
        },
        { label: 'Box and board', amount: box, value: money(box) },
        { label: 'Your time', amount: time, value: money(time) },
        { label: 'Profit', amount: profit, value: money(profit), yours: true },
      ],
      note: time
        ? `Leave out your time and you would charge only ${money(without)}. The rest is your work.`
        : 'You haven’t added any time. Put in your hours, so you get paid for the work.',
      copy: money(price),
      copyLabel: 'Copy the price',
      steps: [
        {
          title: 'What you buy',
          how: 'Ingredients, plus the box and board.',
          value: money(bought),
        },
        {
          title: 'What your time costs',
          how: `${writeNumber(number('hours'))} hours at ${money(number('pay'))} an hour.`,
          value: money(time),
        },
        {
          title: 'Profit',
          how: `${writeNumber(number('profit'))}% of the ${money(cost)} it costs you.`,
          value: money(profit),
        },
        {
          title: 'What to charge',
          how:
            money(cost + profit) === money(price)
              ? 'Everything above, added up.'
              : `${money(cost + profit)}, rounded up to a whole number.`,
          value: money(price),
        },
      ],
      page: {
        group: 'food',
        person: 'cake-maker',
        layout: 'results',
        sections: ['profile', 'product', 'gallery', 'form'],
        tagline: 'Cakes made to order',
        title: text('cake') || 'Your cake',
        body: serves
          ? `Serves ${writeNumber(serves)}. Made to order.`
          : 'Made to order.',
        made: { price: money(price), button: 'Order this cake' },
      },
    };
  },
};
