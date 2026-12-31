import { starts, type Calculator } from '../calculator.ts';
import { upTo, writeNumber } from '../money.ts';

const WEEKS = 52;
const DAY = 8;

/** What an hour has to cost, when not every hour is a paid one. */
export const freelanceRate: Calculator = {
  form: 'Your working year',
  preview: 'Your page with this rate',
  name: 'Your name',
  currencies: true,
  panel: { ground: '#D9F2E3', ink: '#0F2E20' },
  fields: [
    {
      id: 'income',
      label: 'You want to earn a month',
      kind: 'money',
      hint: 'Before tax.',
      start: starts('3500', '70000', { gbp: '2800', eur: '3200' }),
    },
    {
      id: 'costs',
      label: 'Your costs a month',
      kind: 'money',
      hint: 'Software, a desk, insurance.',
      start: starts('300', '5000'),
    },
    {
      id: 'hours',
      label: 'Hours you work a week',
      kind: 'number',
      unit: 'hours',
      start: '35',
    },
    {
      id: 'paid',
      label: 'Of those, for clients',
      kind: 'number',
      unit: '%',
      hint: 'The rest is emails, quotes and finding work.',
      start: '60',
    },
    {
      id: 'off',
      label: 'Weeks off a year',
      kind: 'number',
      unit: 'weeks',
      hint: 'Holidays, and being ill.',
      start: '6',
    },
    {
      id: 'project',
      label: 'Hours in a small project',
      kind: 'number',
      unit: 'hours',
      start: '20',
    },
  ],
  work({ number, money, currency }) {
    const step = currency === 'inr' ? 50 : 5;
    const weeks = Math.max(0, WEEKS - number('off'));
    // A week has 168 hours, and a year of them is still a number.
    const week = Math.min(168, number('hours'));
    const share = Math.min(100, number('paid')) / 100;
    const hours = Math.floor(week * share * weeks);
    const needed = (number('income') + number('costs')) * 12;
    const price = hours ? upTo(needed / hours, step) : 0;
    const all = week * weeks;
    const project = number('project');
    return {
      label: 'Charge an hour',
      big: money(price),
      under: hours
        ? `For ${writeNumber(hours)} paid hours a year`
        : 'Add how many hours clients pay for',
      rows: [
        { label: `A day of ${DAY} hours`, value: money(price * DAY) },
        ...(project
          ? [
              {
                label: `A project of ${writeNumber(project)} hours`,
                value: money(price * project),
              },
            ]
          : []),
      ],
      note:
        hours && share < 1
          ? `If you share the year over every hour you work, you get ${money(upTo(needed / all, step))}. That looks fine until you’ve worked a week on quotes and nobody paid for it.`
          : hours
            ? 'You count every hour as a paid one. Most people who work for themselves spend a day or two a week on emails, quotes and finding work.'
            : 'There are no paid hours in this year yet. Check the hours, the share and the weeks off.',
      copy: [
        `An hour: ${money(price)}`,
        `A day: ${money(price * DAY)}`,
        ...(project
          ? [`${writeNumber(project)} hours: ${money(price * project)}`]
          : []),
      ].join('\n'),
      copyLabel: 'Copy the rates',
      steps: [
        {
          title: 'What the year has to bring in',
          how: `${money(number('income'))} for you and ${money(number('costs'))} of costs, for 12 months.`,
          value: money(needed),
        },
        {
          title: 'Hours a client pays for',
          how: `${writeNumber(week)} hours a week for ${writeNumber(weeks)} weeks, and ${writeNumber(share * 100)}% of them.`,
          value: writeNumber(hours),
        },
        {
          title: 'What to charge an hour',
          how: `The first divided by the second, up to the next ${money(step)}.`,
          value: money(price),
        },
      ],
      page: {
        group: 'online',
        person: 'web-designer',
        layout: 'classic',
        sections: ['profile', 'list', 'gallery', 'form'],
        tagline: 'What I do, and what it costs',
        made: {
          goods: {
            title: 'Work with me',
            button: 'Ask',
            items: [
              {
                title: 'By the hour',
                text: 'For small things',
                price: money(price),
              },
              {
                title: 'A day',
                text: `${DAY} hours, just for you`,
                price: money(price * DAY),
              },
              ...(project
                ? [
                    {
                      title: 'A small project',
                      text: `About ${writeNumber(project)} hours`,
                      price: money(price * project),
                    },
                  ]
                : []),
            ],
          },
        },
      },
    };
  },
};
