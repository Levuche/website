import { starts, type Calculator } from '../calculator.ts';
import { cents, upTo, writeNumber } from '../money.ts';

const people = (count: number) =>
  `${writeNumber(count)} ${count === 1 ? 'person' : 'people'}`;

/** One seat in a class, priced for a room that isn't full. */
export const workshopPrice: Calculator = {
  form: 'Your workshop',
  preview: 'Your page with this class',
  name: 'Your name or your studio’s',
  currencies: true,
  panel: { ground: '#D6B8A5', ink: '#32170C' },
  fields: [
    {
      id: 'title',
      label: 'What it is',
      kind: 'words',
      longest: 60,
      wide: true,
      start: 'Make your first bowl',
    },
    { id: 'hours', label: 'Hours with people', kind: 'number', start: '3' },
    {
      id: 'prepare',
      label: 'Hours around it',
      kind: 'number',
      hint: 'Shopping, setting up, cleaning.',
      start: '4',
    },
    {
      id: 'pay',
      label: 'Your pay an hour',
      kind: 'money',
      start: starts('30', '500'),
    },
    {
      id: 'room',
      label: 'The room',
      kind: 'money',
      hint: '0 if it’s yours.',
      start: starts('90', '2500'),
    },
    {
      id: 'each',
      label: 'Materials for each',
      kind: 'money',
      hint: 'And tea.',
      start: starts('8', '200'),
    },
    { id: 'seats', label: 'Seats', kind: 'number', start: '10' },
    {
      id: 'full',
      label: 'How full it gets',
      kind: 'number',
      unit: '%',
      hint: 'Not how full you hope.',
      start: '70',
    },
    {
      id: 'fees',
      label: 'Fees on a sale',
      kind: 'number',
      unit: '%',
      start: '5',
    },
  ],
  work({ text, number, money, currency }) {
    const [hours, prepare, pay, room, each] = [
      'hours',
      'prepare',
      'pay',
      'room',
      'each',
    ].map(number);
    const seats = Math.max(1, Math.floor(number('seats')));
    const come = Math.max(
      1,
      Math.round((seats * Math.min(100, number('full'))) / 100)
    );
    const fee = Math.min(0.9, number('fees') / 100);
    const step = currency === 'inr' ? 50 : 5;
    const time = cents((hours + prepare) * pay);
    const fixed = cents(time + room);
    const price = upTo((fixed / come + each) / (1 - fee), step);
    /** What one more person leaves, after their clay and the fees. */
    const adds = cents(price * (1 - fee) - each);
    const enough = adds > 0 ? Math.ceil(fixed / adds - 1e-9) : 0;
    const left = cents(adds * seats - room);
    const title = text('title') || 'Your workshop';
    const long = `${writeNumber(hours)} ${hours === 1 ? 'hour' : 'hours'}`;
    return {
      label: 'Charge a seat',
      big: money(price),
      under: `With ${people(come)} in a room for ${writeNumber(seats)}`,
      parts: [
        {
          label: 'Your time',
          amount: cents(time / come),
          value: money(cents(time / come)),
          yours: true,
        },
        {
          label: 'The room',
          amount: cents(room / come),
          value: money(cents(room / come)),
        },
        { label: 'Materials', amount: each, value: money(each) },
        {
          label: 'Fees, and what’s over',
          amount: Math.max(0, cents(price - fixed / come - each)),
          value: money(Math.max(0, cents(price - fixed / come - each))),
        },
      ],
      rows: [
        ...(enough
          ? [{ label: 'Go ahead with at least', value: people(enough) }]
          : []),
        ...(left > 0
          ? [{ label: 'Yours if every seat is taken', value: money(left) }]
          : []),
      ],
      note:
        enough > seats
          ? 'Even a full room doesn’t pay for this one. A shorter class, a cheaper room or two groups on one day would.'
          : 'Say on the page how many have to sign up, and by which day you decide. Then calling it off is a rule, and nobody is upset.',
      copy: `${title}, ${long}: ${money(price)}`,
      copyLabel: 'Copy the price',
      steps: [
        {
          title: 'Your time, all of it',
          how: `${writeNumber(hours)} hours with people and ${writeNumber(prepare)} around it, at ${money(pay)}.`,
          value: money(time),
        },
        {
          title: 'With the room',
          how: 'The same whether two come or ten.',
          value: money(fixed),
        },
        {
          title: 'Shared by who comes',
          how: `By ${people(come)}, not by all ${writeNumber(seats)} seats, and ${money(each)} of materials each.`,
          value: money(cents(fixed / come + each)),
        },
        {
          title: 'With fees, to a round price',
          how: `So that ${writeNumber(fee * 100)}% can go off it.`,
          value: money(price),
        },
      ],
      page: {
        group: 'crafts',
        person: 'potter',
        layout: 'classic',
        sections: ['profile', 'booking', 'gallery', 'form'],
        tagline: 'Small classes, all of it included',
        made: {
          booking: {
            title,
            body: `${writeNumber(seats)} seats. Materials and tea are in the price.`,
            length: long,
            price: money(price),
            button: 'Save a seat',
          },
        },
      },
    };
  },
};
