import { starts, type Calculator } from '../calculator.ts';
import { cents, writeNumber } from '../money.ts';

/** A price for a course that pays for making it and for helping people. */
export const coursePrice: Calculator = {
  form: 'Your course',
  preview: 'Your page with this course',
  name: 'Your name',
  currencies: true,
  panel: { ground: '#CDEFE0', ink: '#0E2E22' },
  fields: [
    {
      id: 'title',
      label: 'Name of the course',
      kind: 'words',
      longest: 60,
      wide: true,
      start: 'Six weeks of better photos',
    },
    {
      id: 'make',
      label: 'Hours to make it',
      kind: 'number',
      unit: 'hours',
      hint: 'Planning, recording and editing.',
      start: '40',
    },
    {
      id: 'pay',
      label: 'Your pay an hour',
      kind: 'money',
      start: starts('40', '500', { gbp: '32' }),
    },
    {
      id: 'costs',
      label: 'Other costs',
      kind: 'money',
      hint: 'A microphone, software, a designer.',
      start: starts('200', '3000'),
    },
    {
      id: 'people',
      label: 'People in the first year',
      kind: 'number',
      hint: 'Guess low.',
      start: '60',
    },
    {
      id: 'help',
      label: 'Help for each person',
      kind: 'number',
      unit: 'min',
      hint: 'Questions, calls, looking at their work.',
      start: '30',
    },
    {
      id: 'fees',
      label: 'Fees on a sale',
      kind: 'number',
      unit: '%',
      hint: 'Where you sell it, and the card.',
      start: '10',
    },
  ],
  work({ text, number, money, currency }) {
    // 59 or 599: just under a round number, and never under what it needs.
    const step = currency === 'inr' ? 100 : 10;
    const people = Math.floor(number('people'));
    const making = cents(number('make') * number('pay') + number('costs'));
    const help = cents((number('help') / 60) * number('pay'));
    const fees = Math.min(90, number('fees')) / 100;
    const share = people ? making / people : 0;
    const least = cents((share + help) / (1 - fees));
    const price = least ? Math.ceil((least + 1) / step) * step - 1 : 0;
    const left = cents(price * (1 - fees));
    const earned = Math.max(0, left - help);
    const paidBack = price && earned ? Math.ceil(making / earned) : 0;
    const title = text('title') || 'Your course';
    return {
      label: 'Charge',
      big: money(price),
      under: price
        ? `It pays for making it after ${writeNumber(paidBack)} ${paidBack === 1 ? 'sale' : 'sales'}`
        : 'Add how long it takes to make',
      parts: price
        ? [
            { label: 'Making it', amount: share, value: money(share) },
            { label: 'Helping them', amount: help, value: money(help) },
            {
              label: 'Fees',
              amount: cents(price * fees),
              value: money(price * fees),
            },
            {
              label: 'Left over',
              amount: Math.max(0, cents(left - help - share)),
              value: money(Math.max(0, left - help - share)),
              yours: true,
            },
          ]
        : [],
      rows: [
        {
          label: people
            ? `If ${writeNumber(people)} people buy it`
            : 'If nobody buys it',
          value: money(left * people),
        },
      ],
      note: !people
        ? 'With nobody in it yet, there is no one to share the work of making it. Put in a number you’d bet on.'
        : 'This is the least it should cost, not the most. If it gets someone a job or a paying client, look at what that is worth to them.',
      copy: `${title}: ${money(price)}`,
      copyLabel: 'Copy the price',
      steps: [
        {
          title: 'What it takes to make',
          how: `${writeNumber(number('make'))} hours at ${money(number('pay'))}, and ${money(number('costs'))} of other costs.`,
          value: money(making),
        },
        {
          title: 'Each person’s share',
          how: `Shared over ${writeNumber(people)} people, with ${writeNumber(number('help'))} minutes of help for each.`,
          value: money(share + help),
        },
        {
          title: 'Add the fees',
          how: `${writeNumber(fees * 100)}% of the price goes to where you sell it and to the card.`,
          value: money(least),
        },
        {
          title: 'What to charge',
          how: 'Up to the next price that ends in 9.',
          value: money(price),
        },
      ],
      page: {
        group: 'learning',
        person: 'speaking-coach',
        layout: 'classic',
        sections: ['profile', 'product', 'video', 'form'],
        tagline: 'One lesson at a time, at your own pace',
        title,
        body: 'Start today and watch it as often as you like.',
        made: { price: money(price), button: 'Join the course' },
      },
    };
  },
};
