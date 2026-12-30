import { starts, type Calculator } from '../calculator.ts';
import { cents, upTo, writeNumber } from '../money.ts';

/** A tattoo's price, the deposit, and what is left after the shop's share. */
export const tattoo: Calculator = {
  form: 'Your tattoo',
  preview: 'Your page with this price',
  name: 'Your name or your shop’s',
  currencies: true,
  panel: { ground: '#E8E4DC', ink: '#0D0D0D' },
  fields: [
    {
      id: 'tattoo',
      label: 'What you are tattooing',
      kind: 'words',
      start: 'Palm-size tattoo',
      wide: true,
    },
    {
      id: 'drawing',
      label: 'Time drawing it',
      kind: 'number',
      unit: 'hours',
      start: '1',
    },
    {
      id: 'inking',
      label: 'Time tattooing',
      kind: 'number',
      unit: 'hours',
      start: '2',
    },
    {
      id: 'rate',
      label: 'Price an hour',
      kind: 'money',
      start: starts('120', '1500', { gbp: '90', eur: '100' }),
    },
    {
      id: 'supplies',
      label: 'Needles and ink',
      kind: 'money',
      start: starts('15', '300', { gbp: '12' }),
    },
    {
      id: 'least',
      label: 'Smallest price',
      kind: 'money',
      start: starts('80', '1000', { gbp: '60' }),
    },
    {
      id: 'share',
      label: 'The shop’s share',
      kind: 'number',
      unit: '%',
      hint: 'Put 0 if you work for yourself.',
      start: '40',
    },
    {
      id: 'deposit',
      label: 'Deposit',
      kind: 'number',
      unit: '%',
      start: '25',
    },
  ],
  work({ text, number, money, currency }) {
    const hours = number('drawing') + number('inking');
    const supplies = number('supplies');
    const work = hours * number('rate');
    const least = number('least');
    const price = upTo(Math.max(least, work + supplies));
    const shop = cents((price * Math.min(100, number('share'))) / 100);
    const kept = Math.max(0, price - shop - supplies);
    const deposit = Math.min(
      price,
      upTo((price * number('deposit')) / 100, currency === 'inr' ? 50 : 5)
    );
    return {
      label: 'Charge',
      big: money(price),
      under: deposit
        ? `Take ${money(deposit)} of it as the deposit`
        : 'With no deposit',
      parts: [
        { label: 'You keep', amount: kept, value: money(kept), yours: true },
        { label: 'The shop’s share', amount: shop, value: money(shop) },
        { label: 'Needles and ink', amount: supplies, value: money(supplies) },
      ],
      note: hours
        ? `You keep ${money(kept / hours)} for each hour, drawing included.`
        : 'Add the hours, and you’ll see what you make for each one.',
      copy: deposit
        ? `${money(price)}, with a ${money(deposit)} deposit`
        : money(price),
      copyLabel: 'Copy the price and deposit',
      steps: [
        {
          title: 'Your hours',
          how: `${writeNumber(hours)} hours at ${money(number('rate'))}, drawing included.`,
          value: money(work),
        },
        {
          title: 'Needles and ink',
          how: 'What you use up on this one.',
          value: money(supplies),
        },
        {
          title: 'What to charge',
          how:
            work + supplies < least
              ? 'Your smallest price, since the hours come to less.'
              : 'Both added up, to a whole number.',
          value: money(price),
        },
        {
          title: 'Deposit',
          how: `${writeNumber(number('deposit'))}% of the price, rounded up. It comes off the bill on the day.`,
          value: money(deposit),
        },
        {
          title: 'What you keep',
          how: `After the shop’s ${writeNumber(Math.min(100, number('share')))}%, and the needles and ink.`,
          value: money(kept),
        },
      ],
      page: {
        group: 'art',
        person: 'tattoo',
        sections: ['profile', 'booking', 'gallery', 'form'],
        tagline: 'Tattoos by appointment',
        made: {
          booking: {
            title: text('tattoo') || 'Your tattoo',
            body: deposit
              ? `A ${money(deposit)} deposit holds your date.`
              : 'Tell me what you have in mind.',
            length: `${writeNumber(Math.max(0.25, number('inking')))} hours`,
            price: `From ${money(price)}`,
            button: 'Ask for a date',
          },
        },
      },
    };
  },
};
