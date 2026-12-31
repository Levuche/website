import { starts, type Calculator } from '../calculator.ts';
import { upTo, writeNumber } from '../money.ts';

const STEP = 5;
const WEEKS = 52;

/** What one session has to cost for the month someone wants. */
export const coaching: Calculator = {
  form: 'Your month',
  preview: 'Your page with this price',
  name: 'Your name',
  currencies: true,
  panel: { ground: '#DCD6F7', ink: '#221A45' },
  fields: [
    {
      id: 'income',
      label: 'You want to earn a month',
      kind: 'money',
      hint: 'Before tax.',
      start: starts('3000', '60000', { gbp: '2400', eur: '2700' }),
    },
    {
      id: 'costs',
      label: 'Your costs a month',
      kind: 'money',
      hint: 'Tools, training, a room.',
      start: starts('200', '3000'),
    },
    {
      id: 'sessions',
      label: 'Paid sessions a week',
      kind: 'number',
      hint: 'In a usual week.',
      start: '8',
    },
    {
      id: 'off',
      label: 'Weeks off a year',
      kind: 'number',
      unit: 'weeks',
      start: '6',
    },
    {
      id: 'length',
      label: 'One session',
      kind: 'number',
      unit: 'min',
      start: '60',
    },
    {
      id: 'prepare',
      label: 'Notes before and after',
      kind: 'number',
      unit: 'min',
      start: '30',
    },
    {
      id: 'pack',
      label: 'Sessions in a package',
      kind: 'number',
      start: '6',
    },
    {
      id: 'less',
      label: 'Less in a package',
      kind: 'number',
      unit: '%',
      start: '10',
    },
  ],
  work({ number, money }) {
    const weeks = Math.max(0, WEEKS - number('off'));
    const year = Math.floor(number('sessions') * weeks);
    const needed = (number('income') + number('costs')) * 12;
    const price = year ? upTo(needed / year, STEP) : 0;
    const minutes = number('length');
    const hours = (minutes + number('prepare')) / 60;
    const pack = Math.floor(number('pack'));
    const less = Math.min(100, number('less')) / 100;
    const together = upTo(price * pack * (1 - less), STEP);
    const length = `${writeNumber(minutes)} min`;
    return {
      label: 'Charge',
      big: money(price),
      under: !year
        ? 'Add how many sessions you have in a week'
        : hours
          ? `${money(price / hours)} for each hour you work`
          : 'For one session',
      rows:
        pack > 1
          ? [
              {
                label: `${writeNumber(pack)} sessions together`,
                value: money(together),
              },
              {
                label: 'Each of those',
                value: money(together / pack),
              },
            ]
          : [],
      note: year
        ? `This needs ${writeNumber(number('sessions'))} paid sessions in a usual week. With half of them, you’d take in ${money((price * year) / 24)} a month before your costs.`
        : 'There are no paid weeks in this year yet. Check the sessions and the weeks off.',
      copy: [
        `One session, ${length}: ${money(price)}`,
        ...(pack > 1
          ? [`${writeNumber(pack)} sessions: ${money(together)}`]
          : []),
      ].join('\n'),
      copyLabel: 'Copy the prices',
      steps: [
        {
          title: 'What the year has to bring in',
          how: `${money(number('income'))} for you and ${money(number('costs'))} of costs, for 12 months.`,
          value: money(needed),
        },
        {
          title: 'Sessions you can sell',
          how: `${writeNumber(number('sessions'))} a week for ${writeNumber(weeks)} weeks.`,
          value: writeNumber(year),
        },
        {
          title: 'What to charge',
          how: `The first divided by the second, up to the next ${STEP}.`,
          value: money(price),
        },
      ],
      page: {
        group: 'money',
        person: 'leadership-coach',
        sections: ['profile', 'booking', 'list', 'form'],
        tagline: 'One-to-one, on video',
        made: {
          booking: {
            title: 'One session',
            body: 'Bring the thing you’re stuck on. Leave with a next step.',
            length,
            price: money(price),
            button: 'Pick a time',
          },
          goods: {
            title: 'Work with me',
            button: 'Start',
            items: [
              { title: 'One session', text: length, price: money(price) },
              ...(pack > 1
                ? [
                    {
                      title: `${writeNumber(pack)} sessions`,
                      text: 'At your own pace',
                      price: money(together),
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
