import type { Calculator } from '../calculator.ts';
import { amountIn, cents, writeMoney } from '../money.ts';

/** A UPI ID: a name, an @ and the bank's or the app's part, with no dot. */
export const upiId = (typed: string): string => {
  const id = typed.trim();
  return /^[a-z0-9._-]{2,256}@[a-z][a-z0-9]{1,63}$/i.test(id) ? id : '';
};

/**
 * What a UPI app reads from a code (the UPI linking specification): who, how
 * much and what for. A space has to be %20, so URLSearchParams can't write it.
 */
export function upiLink(who: {
  id: string;
  name: string;
  amount: number;
  note: string;
}): string {
  const parts = [
    ['pa', who.id],
    ['pn', who.name],
    ['am', who.amount ? cents(who.amount).toFixed(2) : ''],
    ['cu', 'INR'],
    ['tn', who.note],
  ];
  return `upi://pay?${parts
    .filter(([, value]) => value)
    .map(
      ([key, value]) =>
        `${key}=${encodeURIComponent(value).replace(/%40/g, '@')}`
    )
    .join('&')}`;
}

/** A code for the counter or the stall that people pay with any UPI app. */
export const upiQr: Calculator = {
  form: 'Who gets paid',
  preview: 'Your page with your prices',
  name: 'Your name, as your bank has it',
  nameFirst: true,
  currencies: false,
  only: 'inr',
  sample: 'Scan and pay',
  panel: { ground: '#FFD84D', ink: '#2A2200' },
  fields: [
    {
      id: 'id',
      label: 'UPI ID',
      kind: 'words',
      longest: 120,
      wide: true,
      hint: 'It has an @ in the middle. Your payment app shows it under your profile.',
      start: '',
    },
    {
      id: 'amount',
      label: 'Amount',
      kind: 'money',
      hint: 'Leave it empty and they type it.',
      start: '',
    },
    {
      id: 'note',
      label: 'What it’s for',
      kind: 'words',
      longest: 50,
      hint: 'Shows on both phones.',
      start: '',
    },
  ],
  work({ text, name }) {
    const typed = text('id');
    const id = upiId(typed);
    const amount = amountIn(text('amount'));
    const note = text('note');
    const ready = Boolean(id && name);
    const href = ready ? upiLink({ id, name, amount, note }) : '';
    const price = writeMoney(amount, 'inr');
    return {
      label: 'Your code',
      big: ready
        ? amount
          ? `Asks for ${price}`
          : 'They type the amount'
        : typed && !id
          ? 'That isn’t a UPI ID yet'
          : 'One code, any UPI app',
      words: true,
      under: ready
        ? `Paid to ${id}`
        : typed && !id
          ? 'It looks like name@bank, with no dot after the @'
          : id
            ? 'Now add the name your bank has for you'
            : 'Type your UPI ID to get it',
      link: ready ? { href, name: 'upi-qr-code' } : undefined,
      print: ready
        ? {
            title: name,
            line: [id, amount ? price : '', note].filter(Boolean).join(' · '),
            code: href,
          }
        : undefined,
      note: ready
        ? 'Pay yourself ₹1 with it before you print it. The app shows the name your bank has, and it should be yours. Some apps also say that the code isn’t from a bank, which is right.'
        : 'The code is made on your phone, and we never see your ID. It can only bring money in: nobody can take any out with it.',
      copy: ready ? id : '',
      copyLabel: 'Copy the UPI ID',
      advice: true,
      steps: [
        {
          title: 'Try it with ₹1',
          how: 'Scan it with another phone and check the name before you pay. One wrong letter pays someone else.',
        },
        {
          title: 'Wait for your own phone to say so',
          how: 'A screenshot of a payment is easy to fake. Hand things over when the money shows in your app.',
        },
        {
          title: 'Look at it every morning',
          how: 'At a stall, someone can stick another code over yours. Scan your own once a day.',
        },
        {
          title: 'Never enter your PIN to get paid',
          how: 'You need it only to pay. Whoever asks for it so that you can receive money wants to take it.',
        },
      ],
      page: {
        group: 'local',
        person: 'cafe',
        layout: 'classic',
        sections: ['profile', 'links', 'gallery', 'form'],
        tagline: note || 'What we sell, and how to order',
        made: { links: ['Today’s prices', 'Order for later', 'Find us'] },
      },
    };
  },
};
