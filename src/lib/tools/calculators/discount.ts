import { starts, type Calculator } from '../calculator.ts';
import { cents, writeNumber } from '../money.ts';
import { percent } from './engagement.ts';

/** A sale price, and how many more someone has to sell to earn the same. */
export const discount: Calculator = {
  form: 'Your sale',
  preview: 'Your page with the sale price',
  name: 'Your shop’s name',
  currencies: true,
  panel: { ground: '#FFD0C2', ink: '#3A0F08' },
  fields: [
    {
      id: 'item',
      label: 'What’s on sale',
      kind: 'words',
      longest: 60,
      wide: true,
      start: 'Linen apron',
    },
    {
      id: 'price',
      label: 'Price before',
      kind: 'money',
      start: starts('60', '1500'),
    },
    {
      id: 'off',
      label: 'Percent off',
      kind: 'number',
      unit: '%',
      start: '25',
    },
    {
      id: 'again',
      label: 'And a code on top',
      kind: 'number',
      unit: '%',
      hint: 'Leave it at 0 for none.',
      start: '0',
    },
    {
      id: 'cost',
      label: 'What it costs you',
      kind: 'money',
      hint: 'To see what you still earn.',
      start: starts('22', '550'),
    },
  ],
  work({ text, number, money }) {
    const share = (id: string) => Math.min(100, number(id)) / 100;
    const [price, cost] = [cents(number('price')), cents(number('cost'))];
    const [off, again] = [share('off'), share('again')];
    const first = cents(price * (1 - off));
    const now = cents(first * (1 - again));
    const saved = cents(price - now);
    const [was, is] = [cents(price - cost), cents(now - cost)];
    const item = text('item') || 'What’s on sale';
    // For every 10 sold at the full price.
    const same = is > 0 && was > 0 ? Math.ceil((was / is) * 10 - 1e-9) : 0;
    return {
      label: 'Sale price',
      big: money(now),
      under: price
        ? saved
          ? `${money(saved)} off ${money(price)}`
          : 'The same as before'
        : 'Add the price before the sale',
      rows: price
        ? [
            ...(again && off
              ? [
                  {
                    label: 'Both together',
                    value: `${percent(saved, price)} off`,
                  },
                ]
              : []),
            ...(cost
              ? is < 0
                ? [{ label: 'You lose on each', value: money(-is) }]
                : [{ label: 'You still earn on each', value: money(is) }]
              : []),
            ...(cost && same > 10
              ? [
                  {
                    label: 'Sales for the same money, for every 10 before',
                    value: writeNumber(same),
                  },
                ]
              : []),
          ]
        : [],
      note:
        price && cost && is < 0
          ? 'This is less than it costs you. That can be right for the last few on the shelf, and never for something you’ll make again.'
          : again && off
            ? 'Two discounts don’t add up. The second comes off the lower price, so together they are a little less than they sound.'
            : 'A small discount takes a big bite, because it all comes out of your part. Look at how many more you’d have to sell before you print the sign.',
      copy: price ? `${item}: ${money(now)} (was ${money(price)})` : '',
      copyLabel: 'Copy the sale price',
      steps: [
        {
          title: 'The first discount',
          how: `${writeNumber(off * 100)}% off ${money(price)}.`,
          value: money(first),
        },
        {
          title: 'A code on top',
          how: again
            ? `${writeNumber(again * 100)}% off ${money(first)}, not off the first price.`
            : 'None this time.',
          value: money(now),
        },
        {
          title: is < 0 ? 'What you lose on each' : 'What’s left for you',
          how: `It was ${money(Math.max(0, was))} before the sale.`,
          value: money(Math.abs(is)),
        },
      ],
      page: {
        group: 'crafts',
        person: 'sewing',
        layout: 'classic',
        sections: ['profile', 'product', 'gallery', 'form'],
        tagline: 'The sale is on',
        title: item,
        body: saved
          ? `It was ${money(price)}. On sale until they’re gone.`
          : 'On sale until they’re gone.',
        made: { price: money(now), button: 'Get it at this price' },
      },
    };
  },
};
