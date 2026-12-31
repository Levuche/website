import { starts, type Calculator } from '../calculator.ts';
import { upTo, writeNumber } from '../money.ts';

/** Prices go up to the next one of these: 463 is 465. */
const STEP = 5;

/** A photo session's price, with a shorter and a longer one beside it. */
export const photoSession: Calculator = {
  form: 'The session',
  preview: 'Your page with these prices',
  name: 'Your name or your studio’s',
  currencies: true,
  panel: { ground: '#F5D6A0', ink: '#2F1C0A' },
  fields: [
    {
      id: 'shoot',
      label: 'Taking photos',
      kind: 'number',
      unit: 'hours',
      start: '1',
    },
    {
      id: 'edit',
      label: 'Choosing and editing',
      kind: 'number',
      unit: 'hours',
      start: '3',
    },
    {
      id: 'around',
      label: 'Messages and travel',
      kind: 'number',
      unit: 'hours',
      start: '1',
    },
    {
      id: 'pay',
      label: 'Your pay an hour',
      kind: 'money',
      start: starts('40', '800', { gbp: '30', eur: '35' }),
    },
    {
      id: 'costs',
      label: 'What you pay for it',
      kind: 'money',
      hint: 'Fuel, a room, prints.',
      start: starts('25', '1000', { gbp: '20' }),
    },
    {
      id: 'gear',
      label: 'For your gear',
      kind: 'number',
      unit: '%',
      hint: 'Cameras, lenses, software.',
      start: '20',
    },
    {
      id: 'photos',
      label: 'Finished photos they get',
      kind: 'number',
      start: '20',
      wide: true,
    },
  ],
  work({ number, money }) {
    const [shoot, edit, around, pay, costs, photos] = [
      'shoot',
      'edit',
      'around',
      'pay',
      'costs',
      'photos',
    ].map(number);
    const share = number('gear') / 100;
    /** A session `long` times this one. The messages and the trip stay. */
    const session = (long: number) => {
      const hours = around + (shoot + edit) * long;
      const time = hours * pay;
      const gear = (time + costs) * share;
      return { hours, time, gear, price: upTo(time + costs + gear, STEP) };
    };
    const [half, full, double] = [session(0.5), session(1), session(2)];
    const count = Math.floor(photos);
    const pictures = (many: number) =>
      many >= 1 ? `${writeNumber(Math.floor(many))} photos` : 'A few photos';
    return {
      label: 'Charge',
      big: money(full.price),
      under: count
        ? `About ${money(full.price / count)} a photo, for ${writeNumber(count)}`
        : 'Add how many photos they get',
      parts: [
        {
          label: 'Your time',
          amount: full.time,
          value: money(full.time),
          yours: true,
        },
        { label: 'What you pay for it', amount: costs, value: money(costs) },
        { label: 'Your gear', amount: full.gear, value: money(full.gear) },
      ],
      rows: [
        { label: 'Half as long', value: money(half.price) },
        { label: 'Twice as long', value: money(double.price) },
      ],
      note: shoot
        ? `You take photos for ${writeNumber(shoot)} ${shoot === 1 ? 'hour' : 'hours'} and work for ${writeNumber(full.hours)}. The price has to pay for all of it.`
        : 'Add the hours you take photos for.',
      copy: [
        `Short session: ${money(half.price)}`,
        `Session: ${money(full.price)}`,
        `Long session: ${money(double.price)}`,
      ].join('\n'),
      copyLabel: 'Copy the three prices',
      steps: [
        {
          title: 'Your time',
          how: `${writeNumber(full.hours)} hours at ${money(pay)}: photos, editing, messages and travel.`,
          value: money(full.time),
        },
        {
          title: 'What you pay for it',
          how: 'What this one session costs you.',
          value: money(costs),
        },
        {
          title: 'Your gear',
          how: `${writeNumber(number('gear'))}% on top, for the camera you’ll have to replace one day.`,
          value: money(full.gear),
        },
        {
          title: 'What to charge',
          how: `Everything above, up to the next ${STEP}. The other two change the hours and keep one trip.`,
          value: money(full.price),
        },
      ],
      page: {
        group: 'art',
        person: 'photographer',
        layout: 'visits',
        sections: ['profile', 'list', 'gallery', 'form'],
        tagline: 'Photos you’ll want on the wall',
        made: {
          goods: {
            title: 'Sessions',
            button: 'Book',
            items: [
              {
                title: 'Short session',
                text: pictures(count / 2),
                price: money(half.price),
              },
              {
                title: 'Session',
                text: pictures(count),
                price: money(full.price),
              },
              {
                title: 'Long session',
                text: pictures(count * 2),
                price: money(double.price),
              },
            ],
          },
        },
      },
    };
  },
};
