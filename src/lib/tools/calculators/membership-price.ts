import { starts, type Calculator } from '../calculator.ts';
import { cents, upTo, writeNumber } from '../money.ts';

/** A month of a club, for the members someone really expects. */
export const membershipPrice: Calculator = {
  form: 'Your club',
  preview: 'Your page for members',
  name: 'Your club’s name',
  currencies: true,
  panel: { ground: '#DCD6F7', ink: '#221A45' },
  fields: [
    {
      id: 'members',
      label: 'Members you expect',
      kind: 'number',
      hint: 'In half a year, not one day.',
      start: '60',
    },
    {
      id: 'leave',
      label: 'Leave each month',
      kind: 'number',
      unit: '%',
      start: '5',
    },
    {
      id: 'hours',
      label: 'Your hours a month',
      kind: 'number',
      hint: 'Calls, posts, answers.',
      start: '12',
    },
    {
      id: 'pay',
      label: 'Your pay an hour',
      kind: 'money',
      start: starts('25', '500'),
    },
    {
      id: 'tools',
      label: 'Tools and rooms',
      kind: 'money',
      hint: 'A month.',
      start: starts('40', '1500'),
    },
    {
      id: 'fees',
      label: 'Fees on a payment',
      kind: 'number',
      unit: '%',
      start: '8',
    },
    {
      id: 'profit',
      label: 'Profit on top',
      kind: 'number',
      unit: '%',
      start: '20',
      wide: true,
    },
  ],
  work({ number, money, currency }) {
    const [hours, pay, tools] = ['hours', 'pay', 'tools'].map(number);
    const members = Math.max(1, Math.floor(number('members')));
    const fee = Math.min(0.9, number('fees') / 100);
    const leave = Math.min(100, number('leave')) / 100;
    const step = currency === 'inr' ? 10 : 1;
    const time = cents(hours * pay);
    const cost = cents(time + tools);
    const each = cents(cost / members);
    const price = upTo((each * (1 + number('profit') / 100)) / (1 - fee), step);
    const kept = cents(price * members * (1 - fee) - tools);
    const joins = Math.ceil(members * leave - 1e-9);
    const year = cents(price * 10);
    const count = `${writeNumber(members)} ${members === 1 ? 'member' : 'members'}`;
    return {
      label: 'Charge a month',
      big: money(price),
      under:
        kept >= 0
          ? `${money(kept)} a month for you, from ${count}`
          : `${money(-kept)} short with ${count}`,
      parts: [
        {
          label: 'Your time',
          amount: cents(time / members),
          value: money(cents(time / members)),
          yours: true,
        },
        {
          label: 'Tools and rooms',
          amount: cents(tools / members),
          value: money(cents(tools / members)),
        },
        {
          label: 'Fees',
          amount: cents(price * fee),
          value: money(cents(price * fee)),
        },
        {
          label: 'Profit',
          amount: Math.max(0, cents(price * (1 - fee) - each)),
          value: money(Math.max(0, cents(price * (1 - fee) - each))),
          yours: true,
        },
      ],
      rows: [
        { label: 'A year, for the price of ten months', value: money(year) },
        ...(joins
          ? [
              {
                label: `New members a month to stay at ${writeNumber(members)}`,
                value: writeNumber(joins),
              },
            ]
          : []),
        ...(leave
          ? [
              {
                label: 'Someone stays for about',
                value: `${writeNumber(Math.max(1, Math.round(1 / leave)))} ${Math.round(1 / leave) > 1 ? 'months' : 'month'}`,
              },
            ]
          : []),
      ],
      note:
        joins > members / 5
          ? 'So many leave that you’d spend the month finding new ones. Ask the last three why they left before you change the price.'
          : 'A club is work every month, also in the one when you’re ill. Promise what you can keep up, such as one call and one letter, and give more when you can.',
      copy: `${money(price)} a month, or ${money(year)} a year`,
      copyLabel: 'Copy the prices',
      steps: [
        {
          title: 'What a month costs you',
          how: `${writeNumber(hours)} hours at ${money(pay)}, and ${money(tools)} for tools and rooms.`,
          value: money(cost),
        },
        {
          title: 'Shared by the members',
          how: `By ${count}.`,
          value: money(each),
        },
        {
          title: 'With profit and fees',
          how: `${writeNumber(number('profit'))}% on top, and enough that ${writeNumber(fee * 100)}% can go off it.`,
          value: money(price),
        },
      ],
      page: {
        group: 'money',
        person: 'leadership-coach',
        layout: 'classic',
        sections: ['profile', 'product', 'faq', 'form'],
        tagline: 'A small club that meets every month',
        title: 'One month in the club',
        body: `Or ${money(year)} for a year. Leave any time.`,
        made: {
          price: money(price),
          button: 'Join',
          swap: {
            faq: {
              type: 'faq-list',
              props: {
                items: [
                  {
                    question: 'Can I leave when I like?',
                    answer:
                      'Yes. You keep what you’ve paid for until the end of the month.',
                    open: true,
                  },
                ],
              },
            },
          },
        },
      },
    };
  },
};
