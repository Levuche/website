import { starts, type Calculator } from '../calculator.ts';
import { cents, upTo, writeNumber } from '../money.ts';

/** How much to ask up front: what a late cancel would cost, on average. */
export const bookingDeposit: Calculator = {
  form: 'One booking',
  preview: 'Your page with the deposit on it',
  name: 'Your name or your studio’s',
  currencies: true,
  panel: { ground: '#F7DAD9', ink: '#3A1A24' },
  fields: [
    {
      id: 'what',
      label: 'What people book',
      kind: 'words',
      longest: 60,
      wide: true,
      start: 'Wedding flowers, one day',
    },
    {
      id: 'price',
      label: 'The whole price',
      kind: 'money',
      start: starts('300', '15000'),
    },
    {
      id: 'bought',
      label: 'You buy ahead for it',
      kind: 'money',
      hint: 'What you can’t send back.',
      start: starts('45', '3000'),
    },
    {
      id: 'refill',
      label: 'Late cancels you fill',
      kind: 'number',
      unit: '%',
      hint: 'Of ten, how many times someone else takes the day.',
      start: '60',
    },
    {
      id: 'days',
      label: 'Free to cancel until',
      kind: 'number',
      unit: 'days',
      hint: 'Before the day.',
      start: '14',
    },
  ],
  work({ text, number, money, currency }) {
    const price = cents(number('price'));
    const bought = Math.min(price, cents(number('bought')));
    const empty = 1 - Math.min(100, number('refill')) / 100;
    const days = Math.floor(number('days'));
    const step = currency === 'inr' ? 100 : 5;
    const work = cents(price - bought);
    const lost = cents(bought + work * empty);
    const deposit = Math.min(price, upTo(lost, step));
    const rest = cents(price - deposit);
    const share = price ? Math.round((deposit / price) * 100) : 0;
    const what = text('what') || 'Your booking';
    const until = days
      ? `${writeNumber(days)} ${days === 1 ? 'day' : 'days'} before`
      : 'the day itself';
    const rule = `To keep your date I ask for ${money(deposit)} now, and ${money(rest)} on the day. You can cancel until ${until} and get all of it back. After that I keep the deposit, because the day is hard to fill again.`;
    return {
      label: 'Ask up front for',
      big: money(deposit),
      under: price
        ? `${writeNumber(share)}% of the price`
        : 'Add the whole price',
      parts: [
        { label: 'What you buy ahead', amount: bought, value: money(bought) },
        {
          label: 'For the day you may not fill',
          amount: cents(Math.max(0, deposit - bought)),
          value: money(cents(Math.max(0, deposit - bought))),
          yours: true,
        },
      ],
      rows: [
        { label: 'Left to pay on the day', value: money(rest) },
        { label: 'You could lose without one', value: money(price) },
      ],
      lists: price
        ? [
            {
              title: 'To send',
              items: [{ label: rule, value: '', copy: rule }],
            },
          ]
        : [],
      note:
        share > 60
          ? 'That’s a lot to ask of someone who hasn’t met you. Take part of it now and part of it a month before.'
          : 'A deposit isn’t a punishment. It’s for the shopping you’ve done and the people you’ve said no to, and most customers understand that when you say it.',
      copy: price ? rule : '',
      copyLabel: 'Copy the message',
      steps: [
        {
          title: 'What’s already spent',
          how: 'You buy it for this person, and you can’t send it back.',
          value: money(bought),
        },
        {
          title: 'The day that stays empty',
          how: `You fill ${writeNumber(100 - Math.round(empty * 100))}% of late cancels, so ${writeNumber(empty * 100)}% of the other ${money(work)} is at risk.`,
          value: money(cents(work * empty)),
        },
        {
          title: 'Both, up to a round number',
          how: `Up to the next ${writeNumber(step)}, and never more than the price.`,
          value: money(deposit),
        },
      ],
      page: {
        group: 'family',
        person: 'wedding-planner',
        layout: 'classic',
        sections: ['profile', 'booking', 'gallery', 'form'],
        tagline: 'Your date is yours once it’s booked',
        made: {
          booking: {
            title: what,
            body: `${money(price)} in all. The rest is paid on the day.`,
            length: 'Deposit',
            price: money(deposit),
            button: 'Keep my date',
          },
        },
      },
    };
  },
};
