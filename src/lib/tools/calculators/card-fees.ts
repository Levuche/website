import type { Calculator, Line } from '../calculator.ts';
import { cents, type ToolCurrency } from '../money.ts';

/** Percent of the payment, and a fixed part on top. */
export type Rate = readonly [percent: number, fixed: number];

/** What a payment of this much leaves, and what to ask so this much is left. */
export const feeOf = (amount: number, [percent, fixed]: Rate) =>
  amount > 0 ? Math.min(amount, cents((amount * percent) / 100 + fixed)) : 0;
export const askFor = (keep: number, [percent, fixed]: Rate) =>
  keep > 0
    ? Math.ceil(((keep + fixed) / (1 - percent / 100)) * 100 - 1e-6) / 100
    : 0;

type Buyer = 'home' | 'europe' | 'away';
type Place = {
  label: string;
  currency: ToolCurrency;
  rates: Record<Buyer, Rate>;
  convert: number;
};
/* From Stripe's own price pages for each place, read in December 2026. */
export const STRIPE: Record<string, Place> = {
  us: {
    label: 'United States',
    currency: 'usd',
    rates: { home: [2.9, 0.3], europe: [4.4, 0.3], away: [4.4, 0.3] },
    convert: 1,
  },
  uk: {
    label: 'United Kingdom',
    currency: 'gbp',
    rates: { home: [1.5, 0.2], europe: [2.5, 0.2], away: [3.15, 0.2] },
    convert: 2,
  },
  eu: {
    label: 'A country with the euro',
    currency: 'eur',
    rates: { home: [1.5, 0.25], europe: [1.5, 0.25], away: [3.15, 0.25] },
    convert: 2,
  },
  in: {
    label: 'India',
    currency: 'inr',
    rates: { home: [2, 0], europe: [3, 0], away: [3, 0] },
    convert: 2,
  },
};

/** What Stripe takes from one card payment, and what to ask to keep it all. */
export const stripeFees: Calculator = {
  form: 'One payment',
  preview: 'A page with this price',
  name: 'Your name or shop',
  currencies: false,
  currencyOf: (text) => STRIPE[text('place')]?.currency,
  panel: { ground: '#DDE5FF', ink: '#111A3F' },
  fields: [
    {
      id: 'amount',
      label: 'What the buyer pays',
      kind: 'money',
      wide: true,
      start: {
        usd: '50',
        gbp: '50',
        eur: '50',
        inr: '2000',
        cad: '50',
        aud: '50',
      },
    },
    {
      id: 'place',
      label: 'Your business is in',
      kind: 'choice',
      wide: true,
      start: 'us',
      options: Object.entries(STRIPE).map(
        ([id, { label }]) => [id, label] as const
      ),
    },
    {
      id: 'buyer',
      label: 'The buyer’s card is from',
      kind: 'choice',
      wide: true,
      start: 'home',
      options: [
        ['home', 'The same country'],
        ['europe', 'Another country in the EU'],
        ['away', 'Anywhere else'],
      ],
    },
    {
      id: 'convert',
      label: 'They pay in another currency than yours',
      kind: 'tick',
      start: 'no',
    },
  ],
  work({ text, number, on, money }) {
    const place = STRIPE[text('place')] ?? STRIPE.us;
    const buyer =
      (['home', 'europe', 'away'] as const).find(
        (id) => id === text('buyer')
      ) ?? 'home';
    const [percent, fixed] = place.rates[buyer];
    const rate: Rate = [percent + (on('convert') ? place.convert : 0), fixed];
    return answerFor({
      amount: Math.min(number('amount'), 1e7),
      rate,
      money,
      who: 'Stripe',
      read: 'December 2026',
      ask:
        place.currency === 'inr'
          ? 'India’s GST comes on top of the fee.'
          : 'Cards for companies and premium cards can cost more in Europe.',
    });
  },
};

type Way = 'checkout' | 'goods' | 'card' | 'code';
/* From PayPal's own fee pages for each country, last changed October 1, 2026. */
const PAYPAL: Record<
  'us' | 'uk',
  {
    label: string;
    currency: ToolCurrency;
    rates: Record<Way, Rate>;
    europe: number;
    away: number;
  }
> = {
  us: {
    label: 'United States',
    currency: 'usd',
    rates: {
      checkout: [3.49, 0.49],
      goods: [2.99, 0],
      card: [2.99, 0.49],
      code: [2.29, 0.09],
    },
    europe: 1.5,
    away: 1.5,
  },
  uk: {
    label: 'United Kingdom',
    currency: 'gbp',
    rates: {
      checkout: [2.9, 0.3],
      goods: [2.9, 0.3],
      card: [1.2, 0.3],
      code: [1.5, 0.1],
    },
    europe: 1.29,
    away: 1.99,
  },
};
const WAYS: readonly (readonly [Way, string])[] = [
  ['checkout', 'The PayPal button or an invoice'],
  ['goods', 'Sent to you for goods or services'],
  ['card', 'A card, without a PayPal account'],
  ['code', 'A QR code in person'],
];

/** What PayPal takes from one payment, and what to ask to keep it all. */
export const paypalFees: Calculator = {
  form: 'One payment',
  preview: 'A page with this price',
  name: 'Your name or shop',
  currencies: false,
  currencyOf: (text) => (text('place') === 'uk' ? 'gbp' : 'usd'),
  panel: { ground: '#2E294E', ink: '#F7F5FF' },
  fields: [
    {
      id: 'amount',
      label: 'What the buyer pays',
      kind: 'money',
      wide: true,
      start: '100',
    },
    {
      id: 'place',
      label: 'Your account is in',
      kind: 'choice',
      wide: true,
      start: 'us',
      options: [
        ['us', PAYPAL.us.label],
        ['uk', PAYPAL.uk.label],
      ],
    },
    {
      id: 'way',
      label: 'They pay with',
      kind: 'choice',
      wide: true,
      start: 'checkout',
      options: WAYS,
    },
    {
      id: 'buyer',
      label: 'The buyer is in',
      kind: 'choice',
      wide: true,
      start: 'home',
      options: [
        ['home', 'The same country'],
        ['europe', 'The EU'],
        ['away', 'Anywhere else'],
      ],
    },
  ],
  work({ text, number, money }) {
    const place = text('place') === 'uk' ? PAYPAL.uk : PAYPAL.us;
    const way = WAYS.find(([id]) => id === text('way'))?.[0] ?? 'checkout';
    const amount = Math.min(number('amount'), 1e7);
    // In the UK a small payment by code has a rate of its own.
    const [percent, fixed] =
      place === PAYPAL.uk && way === 'code' && amount <= 10
        ? ([2, 0.05] as const)
        : place.rates[way];
    const more =
      text('buyer') === 'europe'
        ? place.europe
        : text('buyer') === 'away'
          ? place.away
          : 0;
    return answerFor({
      amount,
      rate: [percent + more, fixed],
      money,
      who: 'PayPal',
      read: 'October 2026',
      ask: 'If the money has to be changed into your currency, PayPal takes about 3 to 4% more for that.',
    });
  },
};

function answerFor({
  amount,
  rate,
  money,
  who,
  read,
  ask,
}: {
  amount: number;
  rate: Rate;
  money: (amount: number) => string;
  who: string;
  /** When its price page was read. */
  read: string;
  ask: string;
}) {
  const [percent, fixed] = rate;
  const fee = feeOf(amount, rate);
  const kept = cents(amount - fee);
  const whole = askFor(amount, rate);
  const line = (label: string, value: number): Line => ({
    label,
    amount: value,
    value: money(value),
  });
  const share = amount ? Math.round((fee / amount) * 1000) / 10 : 0;
  const said = `${Math.round(percent * 100) / 100}%${fixed ? ` and ${money(fixed)}` : ''}`;
  return {
    label: 'You keep',
    big: money(kept),
    under: `The fee is ${money(fee)}`,
    parts: [{ ...line('Yours', kept), yours: true }, line(who, fee)],
    rows: [
      { label: 'The fee as a share', value: `${share}%` },
      { label: `To keep ${money(amount)}, ask`, value: money(whole) },
      {
        label: 'Ten sales like this',
        value: `${money(cents(fee * 10))} in fees`,
      },
    ],
    note: `The rate here is ${said}, from ${who}’s own price page as of ${read}. ${ask} Your account shows what you really pay.`,
    copy: amount
      ? `${money(amount)}, less ${money(fee)} for ${who}, leaves ${money(kept)}.`
      : '',
    copyLabel: 'Copy the sum',
    steps: [
      {
        title: 'The payment',
        how: 'What the buyer sees and pays.',
        value: money(amount),
      },
      {
        title: 'The share',
        how: `${Math.round(percent * 100) / 100}% of it.`,
        value: `− ${money(cents(fee - Math.min(fee, fixed)))}`,
      },
      {
        title: 'The fixed part',
        how: fixed
          ? 'The same for a small payment and a big one. That’s why small ones cost more.'
          : 'There is none here.',
        value: fixed ? `− ${money(Math.min(fee, fixed))}` : money(0),
      },
      {
        title: 'Yours',
        how: 'Before your own costs and taxes.',
        value: money(kept),
      },
    ],
    page: {
      group: who === 'Stripe' ? ('online' as const) : ('local' as const),
      person: who === 'Stripe' ? 'ux-designer' : 'phone-repair',
      layout: 'classic' as const,
      sections: ['profile', 'product', 'links', 'form'] as const,
      tagline: 'Pay by card, right here',
      title: 'What you sell',
      body: 'Say in one line what they get.',
      made: {
        price: money(amount),
        button: 'Buy it',
        links: ['What’s in it', 'Questions', 'Write to me'],
      },
    },
  };
}
