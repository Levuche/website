import { starts, type Calculator } from '../calculator.ts';
import { cents, writeNumber } from '../money.ts';

const DEARER = 0.1;
/** Past this nobody plans in weeks any more. */
const YEARS = 156;

const sales = (count: number) =>
  `${writeNumber(count)} ${count === 1 ? 'sale' : 'sales'}`;

/** How many sales pay back what someone spent before the first one. */
export const breakEven: Calculator = {
  form: 'What you’re starting',
  preview: 'Your page with this price',
  name: 'Your name or your shop’s',
  currencies: true,
  panel: { ground: '#FFDF4F', ink: '#1A1A1A' },
  fields: [
    {
      id: 'spent',
      label: 'Spent before the first sale',
      kind: 'money',
      hint: 'Tools, stock, a stall, a website.',
      start: starts('400', '12000'),
      wide: true,
    },
    {
      id: 'price',
      label: 'Your price',
      kind: 'money',
      start: starts('25', '600'),
    },
    {
      id: 'cost',
      label: 'What each one costs you',
      kind: 'money',
      start: starts('9', '200'),
    },
    {
      id: 'fees',
      label: 'Fees on a sale',
      kind: 'number',
      unit: '%',
      start: '5',
    },
    {
      id: 'week',
      label: 'Sales in a usual week',
      kind: 'number',
      hint: 'Guess low.',
      start: '6',
    },
  ],
  work({ number, money }) {
    const [spent, price, cost] = ['spent', 'price', 'cost'].map((id) =>
      cents(number(id))
    );
    const fee = Math.min(1, number('fees') / 100);
    /** What one sale at this price leaves, and how many it then takes. */
    const at = (one: number) => {
      const left = cents(one * (1 - fee) - cost);
      return { left, count: left > 0 ? Math.ceil(spent / left - 1e-9) : 0 };
    };
    const [now, more] = [at(price), at(cents(price * (1 + DEARER)))];
    const week = number('week');
    const weeks = week ? Math.ceil(now.count / week) : 0;
    const never = now.left <= 0;
    return {
      label: 'You break even after',
      big: never ? 'Not at this price' : sales(now.count),
      words: never ? true : undefined,
      under: !price
        ? 'Add your price'
        : never
          ? 'One sale leaves nothing to pay the rest back'
          : `Each one after that leaves you ${money(now.left)}`,
      rows: [
        ...(weeks && !never
          ? [
              {
                label: `At ${writeNumber(week)} a week`,
                value:
                  weeks > YEARS
                    ? 'More than 3 years'
                    : `${writeNumber(weeks)} ${weeks === 1 ? 'week' : 'weeks'}`,
              },
            ]
          : []),
        ...(price && more.count
          ? [
              {
                label: `At ${money(price * (1 + DEARER))}, a tenth more`,
                value: sales(more.count),
              },
            ]
          : []),
        ...(never
          ? []
          : [{ label: 'Money in by then', value: money(now.count * price) }]),
      ],
      note: never
        ? 'Raise the price or lower what each one costs you. More sales can’t mend this: every one adds nothing, or takes something away.'
        : 'Your own hours aren’t in here unless you count them. Add an hour’s pay to what each one costs you, and look again.',
      copy: never
        ? ''
        : `${sales(now.count)} at ${money(price)} pay back ${money(spent)}`,
      copyLabel: 'Copy it',
      steps: [
        {
          title: 'What one sale leaves',
          how: `${money(price)}, less ${money(price * fee)} in fees and ${money(cost)} for the thing itself.`,
          value: never ? 'Nothing' : money(now.left),
        },
        {
          title: 'What has to come back',
          how: 'Everything you spend once, before you sell the first one.',
          value: money(spent),
        },
        {
          title: 'Sales to get there',
          how: 'The second divided by the first, up to a whole sale.',
          value: never ? 'None' : sales(now.count),
        },
      ],
      page: {
        group: 'crafts',
        person: 'candles',
        layout: 'classic',
        sections: ['profile', 'product', 'gallery', 'form'],
        tagline: 'New, small and open for orders',
        title: 'The first batch',
        body: 'Made this month. When it’s gone, there will be another.',
        made: { price: money(price), button: 'Get one' },
      },
    };
  },
};
