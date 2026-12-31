import { starts, type Calculator } from '../calculator.ts';
import { cents, upTo, writeNumber } from '../money.ts';

/** One evening of music: the hours around it, everybody's pay, the van. */
export const gigPrice: Calculator = {
  form: 'One gig',
  preview: 'Your page for bookings',
  name: 'Your name or your band’s',
  currencies: true,
  panel: { ground: '#F4EFE1', ink: '#141414' },
  fields: [
    {
      id: 'what',
      label: 'What you play',
      kind: 'words',
      longest: 50,
      wide: true,
      start: 'Wedding set, two parts',
    },
    {
      id: 'playing',
      label: 'Hours you play',
      kind: 'number',
      start: '2',
    },
    {
      id: 'around',
      label: 'Hours around it',
      kind: 'number',
      hint: 'Driving, setting up, waiting.',
      start: '4',
    },
    {
      id: 'people',
      label: 'How many of you',
      kind: 'number',
      hint: 'With the one at the sound desk.',
      start: '3',
    },
    {
      id: 'pay',
      label: 'Pay an hour, each',
      kind: 'money',
      start: starts('30', '800'),
    },
    {
      id: 'costs',
      label: 'Fuel, food, a room',
      kind: 'money',
      start: starts('80', '2500'),
    },
    {
      id: 'gear',
      label: 'For gear and repairs',
      kind: 'number',
      unit: '%',
      start: '10',
    },
    {
      id: 'deposit',
      label: 'Deposit to keep the date',
      kind: 'number',
      unit: '%',
      start: '30',
      wide: true,
    },
  ],
  work({ text, number, money, currency }) {
    const [playing, around, pay, costs] = [
      'playing',
      'around',
      'pay',
      'costs',
    ].map(number);
    const people = Math.max(1, Math.floor(number('people')));
    const step = currency === 'inr' ? 100 : 5;
    const hours = playing + around;
    const wages = cents(hours * pay * people);
    const gear = cents((wages * number('gear')) / 100);
    const price = upTo(wages + costs + gear, step);
    const deposit = cents(
      Math.min(price, upTo((price * number('deposit')) / 100, step))
    );
    const spare = Math.max(0, cents(price - wages - costs - gear));
    const kept = cents(gear + spare);
    const what = text('what') || 'One gig';
    const longer = upTo(
      price + pay * people * (1 + number('gear') / 100),
      step
    );
    return {
      label: 'Ask for',
      big: money(price),
      under: hours
        ? `${money(cents(wages / people))} each, for ${writeNumber(hours)} hours of your day`
        : 'Add the hours',
      parts: [
        {
          label: people > 1 ? `Pay for ${writeNumber(people)}` : 'Your pay',
          amount: wages,
          value: money(wages),
          yours: true,
        },
        { label: 'On the way', amount: costs, value: money(costs) },
        { label: 'Gear', amount: kept, value: money(kept) },
      ],
      rows: [
        { label: 'Deposit to keep the date', value: money(deposit) },
        {
          label: 'Left to pay on the day',
          value: money(cents(price - deposit)),
        },
        { label: 'One hour longer, in all', value: money(longer) },
      ],
      note:
        around > playing
          ? 'Most of your day is around the music, and few people who book you know that. Say what time you load the van, and the price makes sense.'
          : 'Ask who brings the speakers before you say a price. If it’s you, that’s another hour and a bigger car.',
      copy: [
        `${what}, ${writeNumber(playing)} hours: ${money(price)}`,
        `Deposit to keep the date: ${money(deposit)}`,
        `One hour longer: ${money(longer)}`,
      ].join('\n'),
      copyLabel: 'Copy the offer',
      steps: [
        {
          title: 'Everybody’s hours',
          how: `${writeNumber(people)} × ${writeNumber(hours)} hours at ${money(pay)}.`,
          value: money(wages),
        },
        {
          title: 'With getting there',
          how: 'Fuel, something to eat and a room if it’s late.',
          value: money(cents(wages + costs)),
        },
        {
          title: 'With strings, cables, repairs',
          how: `${writeNumber(number('gear'))}% of the pay, then up to the next ${writeNumber(step)}.`,
          value: money(price),
        },
      ],
      page: {
        group: 'music',
        person: 'band',
        layout: 'classic',
        sections: ['profile', 'track', 'booking', 'form'],
        tagline: 'For weddings, small rooms and big evenings',
        made: {
          booking: {
            title: what,
            body: `${money(deposit)} keeps your date. The rest is paid on the day.`,
            length: `${writeNumber(playing)} ${playing === 1 ? 'hour' : 'hours'}`,
            price: money(price),
            button: 'Ask for your date',
          },
        },
      },
    };
  },
};
