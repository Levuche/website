import { starts, type Calculator } from '../calculator.ts';
import { cents, upTo, writeNumber } from '../money.ts';

/** One service in a chair: time, products, a part of the rent and profit. */
export const salonPrice: Calculator = {
  form: 'One service',
  preview: 'Your page with this price',
  name: 'Your salon’s name',
  currencies: true,
  panel: { ground: '#C9F2E7', ink: '#0B2B2B' },
  fields: [
    {
      id: 'service',
      label: 'What it is',
      kind: 'words',
      longest: 50,
      wide: true,
      start: 'Gel manicure',
    },
    {
      id: 'minutes',
      label: 'In the chair',
      kind: 'number',
      unit: 'min',
      start: '60',
    },
    {
      id: 'clean',
      label: 'Cleaning up after',
      kind: 'number',
      unit: 'min',
      start: '15',
    },
    {
      id: 'pay',
      label: 'Your pay an hour',
      kind: 'money',
      start: starts('22', '300', { gbp: '18' }),
    },
    {
      id: 'products',
      label: 'Products you use up',
      kind: 'money',
      hint: 'For one person.',
      start: starts('5', '120'),
    },
    {
      id: 'rent',
      label: 'Rent and bills a month',
      kind: 'money',
      hint: 'The room, power, booking tools.',
      start: starts('900', '18000'),
    },
    {
      id: 'people',
      label: 'People you see a month',
      kind: 'number',
      start: '90',
    },
    {
      id: 'profit',
      label: 'Profit on top',
      kind: 'number',
      unit: '%',
      hint: 'For new tools and quiet weeks.',
      start: '15',
      wide: true,
    },
  ],
  work({ text, number, money, currency }) {
    const [minutes, clean, pay, products, rent, people] = [
      'minutes',
      'clean',
      'pay',
      'products',
      'rent',
      'people',
    ].map(number);
    const step = currency === 'inr' ? 10 : 1;
    const time = cents(((minutes + clean) / 60) * pay);
    const share = people ? cents(rent / people) : 0;
    const cost = cents(time + products + share);
    const price = upTo(cost * (1 + number('profit') / 100), step);
    const profit = Math.max(0, cents(price - cost));
    const hour = minutes + clean;
    const service = text('service') || 'One service';
    const perDay = hour ? Math.floor((8 * 60) / hour) : 0;
    return {
      label: 'Charge',
      big: money(price),
      under: hour
        ? `For ${writeNumber(minutes)} min in the chair, ${writeNumber(hour)} in all`
        : 'Add how long it takes',
      parts: [
        { label: 'Your time', amount: time, value: money(time), yours: true },
        { label: 'Products', amount: products, value: money(products) },
        { label: 'Rent and bills', amount: share, value: money(share) },
        { label: 'Profit', amount: profit, value: money(profit), yours: true },
      ],
      rows: [
        ...(perDay
          ? [
              {
                label: 'Fit in an 8 hour day, with no break',
                value: writeNumber(perDay),
              },
            ]
          : []),
        {
          label: 'If they don’t come, you lose',
          value: money(cents(time + share)),
        },
      ],
      note:
        share > time
          ? 'The rent takes more of this price than you do. More people a month changes that, or a chair rented by the day.'
          : 'If the salon down the road is cheaper, look at how long theirs takes. A lower price often means less time, and people feel that.',
      copy: `${service}, ${writeNumber(minutes)} min: ${money(price)}`,
      copyLabel: 'Copy the price',
      steps: [
        {
          title: 'Your time, with the cleaning',
          how: `${writeNumber(hour)} min at ${money(pay)} an hour.`,
          value: money(time),
        },
        {
          title: 'With products and rent',
          how: people
            ? `${money(products)} used up, and ${money(rent)} shared by ${writeNumber(people)} people.`
            : `${money(products)} used up. Add how many people you see to share the rent.`,
          value: money(cost),
        },
        {
          title: 'With your profit',
          how: `${writeNumber(number('profit'))}% on top, then up to a round price.`,
          value: money(price),
        },
      ],
      page: {
        group: 'beauty',
        person: 'nails',
        layout: 'classic',
        sections: ['profile', 'booking', 'gallery', 'form'],
        tagline: 'Pick a time that suits you',
        made: {
          booking: {
            title: service,
            body: 'Clean tools, no rush, and a chair that’s yours for the whole time.',
            length: `${writeNumber(minutes)} min`,
            price: money(price),
            button: 'Pick a time',
          },
        },
      },
    };
  },
};
