import { starts, type Calculator } from '../calculator.ts';
import { writeNumber } from '../money.ts';

/** What a monthly page or store adds up to, beside paying once. */
export const payOnce: Calculator = {
  form: 'What you pay now',
  preview: 'Your page, paid for once',
  name: 'Your name or your shop’s',
  currencies: false,
  ours: true,
  panel: { ground: '#E2E2DB', ink: '#111111' },
  fields: [
    {
      id: 'monthly',
      label: 'Price a month',
      kind: 'money',
      start: starts('12', '999'),
    },
    {
      id: 'months',
      label: 'You’ll keep it for',
      kind: 'number',
      unit: 'months',
      start: '12',
    },
  ],
  work({ number, money, once }) {
    const monthly = number('monthly');
    const months = Math.floor(number('months'));
    const total = monthly * months;
    const saved = total - once.amount;
    const month = monthly ? Math.max(1, Math.ceil(once.amount / monthly)) : 0;
    const plural = months === 1 ? 'month' : 'months';
    return {
      label: `Paying each month, over ${writeNumber(months)} ${plural}`,
      big: money(total),
      under:
        saved > 0
          ? `${money(saved)} more than ${once.text} once`
          : saved === 0
            ? `The same as ${once.text} once`
            : `${money(-saved)} less than ${once.text} once`,
      bars: [
        { label: 'Each month', amount: total, value: money(total) },
        {
          label: 'Once, with Levuche',
          amount: once.amount,
          value: once.text,
          yours: true,
        },
      ],
      note: !monthly
        ? 'You pay nothing now, so there’s nothing to save on the price.'
        : month <= Math.max(months, 1)
          ? `Paying once costs less from month ${writeNumber(month + (once.amount % monthly === 0 ? 1 : 0))}.`
          : 'For so short a time, paying each month costs less.',
      copy: `${money(total)} over ${writeNumber(months)} ${plural}, or ${once.text} once`,
      copyLabel: 'Copy the answer',
      steps: [
        {
          title: 'Paying each month',
          how: `${money(monthly)} a month for ${writeNumber(months)} ${plural}.`,
          value: money(total),
        },
        {
          title: 'Paying once',
          how: 'One page on Levuche, with nothing to pay each month.',
          value: once.text,
        },
        {
          title:
            saved >= 0 ? 'What paying once saves' : 'What paying once adds',
          how: 'The first line and the second, one taken from the other.',
          value: money(Math.abs(saved)),
        },
      ],
      page: {
        group: null,
        person: 'maker',
        sections: ['profile', 'links', 'product', 'form'],
        tagline: 'Everything I make, on one page',
        made: { price: money(once.currency === 'inr' ? 499 : 15) },
      },
    };
  },
};
