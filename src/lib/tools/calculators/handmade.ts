import { starts, type Calculator } from '../calculator.ts';
import { cents, upTo, writeNumber } from '../money.ts';

/** A handmade item's price once the selling site has taken its part. */
export const handmade: Calculator = {
  form: 'What you make',
  preview: 'Your page with this price',
  name: 'Your shop’s name',
  currencies: true,
  panel: { ground: '#F6D9D5', ink: '#3B1420' },
  fields: [
    {
      id: 'item',
      label: 'Name of the item',
      kind: 'words',
      start: 'Crochet tote bag',
      wide: true,
    },
    {
      id: 'materials',
      label: 'Materials',
      kind: 'money',
      start: starts('8', '250', { gbp: '6.50', eur: '7.50' }),
    },
    {
      id: 'packing',
      label: 'Packing',
      kind: 'money',
      start: starts('1.50', '40'),
    },
    {
      id: 'hours',
      label: 'Time for one',
      kind: 'number',
      unit: 'hours',
      start: '1.25',
    },
    {
      id: 'pay',
      label: 'Your pay an hour',
      kind: 'money',
      start: starts('16', '200', { gbp: '13', eur: '14' }),
    },
    {
      id: 'profit',
      label: 'Profit on top',
      kind: 'number',
      unit: '%',
      start: '25',
    },
    {
      id: 'fees',
      label: 'Selling fees',
      kind: 'number',
      unit: '%',
      hint: 'What the site you sell on takes.',
      start: '10',
    },
  ],
  work({ text, number, money }) {
    const [materials, packing] = [number('materials'), number('packing')];
    const time = number('hours') * number('pay');
    const cost = materials + packing + time;
    const before = cost * (1 + number('profit') / 100);
    const asked = number('fees');
    // All of the price or more: nothing would be left at any price.
    const share = asked < 100 ? asked : 0;
    const price = upTo(before / (1 - share / 100));
    const fee = cents((price * share) / 100);
    const left = price - fee;
    const resale = upTo(before);
    return {
      label: 'Charge',
      big: money(price),
      under: fee
        ? `${money(left)} is left after ${money(fee)} in fees`
        : 'With no selling fees',
      parts: [
        { label: 'Materials', amount: materials, value: money(materials) },
        { label: 'Packing', amount: packing, value: money(packing) },
        { label: 'Your time', amount: time, value: money(time) },
        {
          label: 'Profit',
          amount: Math.max(0, left - cost),
          value: money(Math.max(0, left - cost)),
          yours: true,
        },
        { label: 'Selling fees', amount: fee, value: money(fee) },
      ],
      rows: [{ label: 'For a shop that sells it on', value: money(resale) }],
      note:
        share !== asked
          ? 'Fees of 100% or more leave nothing, so they are left out here. Try a smaller number.'
          : fee
            ? 'The price for a shop leaves out the fees, since the shop sells it for you.'
            : 'If you sell on a site that takes a share, type its percentage in the form.',
      copy: money(price),
      copyLabel: 'Copy the price',
      steps: [
        {
          title: 'What it costs you',
          how: `Materials, packing and ${writeNumber(number('hours'))} hours at ${money(number('pay'))}.`,
          value: money(cost),
        },
        {
          title: 'Profit',
          how: `${writeNumber(number('profit'))}% on top, for tools, mistakes and slow weeks.`,
          value: money(before - cost),
        },
        {
          title: 'Selling fees',
          how: share
            ? `${writeNumber(share)}% of the price you ask, so the price has to grow to cover it.`
            : 'None here, so nothing is added for them.',
          value: money(fee),
        },
        {
          title: 'What to charge',
          how: 'All of it, rounded up to a whole number.',
          value: money(price),
        },
      ],
      page: {
        group: 'money',
        person: 'handmade-seller',
        layout: 'results',
        sections: ['profile', 'product', 'gallery', 'form'],
        tagline: 'Made by hand, one at a time',
        title: text('item') || 'What you make',
        body: 'Made by hand and posted to you.',
        made: { price: money(price), button: 'Buy it' },
      },
    };
  },
};
