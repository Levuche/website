import { starts, type Calculator } from '../calculator.ts';
import { oldest, type EtsyCountry, type Facts } from '../facts.ts';
import {
  cents,
  TOOL_CURRENCIES,
  writeMoney,
  writeNumber,
  type ToolCurrency,
} from '../money.ts';

const percent = (amount: number, share: number) =>
  cents((amount * share) / 100);

/** What a seller types when no fees are known here: one share for all. */
const byHand: Calculator['fields'] = [
  {
    id: 'share',
    label: 'Fees in percent',
    kind: 'number',
    unit: '%',
    hint: 'All of them added up, from your shop’s payment page.',
    start: '',
  },
  {
    id: 'fixed',
    label: 'Fixed fees',
    kind: 'money',
    hint: 'For the listing and the payment.',
    start: '',
  },
];

function known(countries: readonly EtsyCountry[]): Calculator['fields'] {
  const first = (currency: ToolCurrency) =>
    String(
      Math.max(
        0,
        countries.findIndex((one) => one.currency === currency)
      )
    );
  const currencies = Object.keys(TOOL_CURRENCIES) as ToolCurrency[];
  return [
    {
      id: 'country',
      label: 'Where your bank account is',
      kind: 'choice',
      wide: true,
      start: Object.fromEntries(
        currencies.map((currency) => [currency, first(currency)])
      ) as Record<ToolCurrency, string>,
      options: countries.map(({ place }, at) => [String(at), place] as const),
    },
  ];
}

const ADS: Calculator['fields'][number] = {
  id: 'ad',
  label: 'Did an Etsy ad on another site bring the buyer?',
  kind: 'choice',
  wide: true,
  start: 'no',
  options: [
    ['no', 'No'],
    ['yes', 'Yes, at the usual rate'],
    ['less', 'Yes, at the lower rate for bigger shops'],
  ],
};

const MONEY: Calculator['fields'] = [
  {
    id: 'price',
    label: 'Price of the item',
    kind: 'money',
    start: starts('30', '1500'),
  },
  {
    id: 'shipping',
    label: 'Shipping they pay',
    kind: 'money',
    start: starts('5', '100'),
  },
  {
    id: 'cost',
    label: 'What it costs you',
    kind: 'money',
    hint: 'Materials and packing.',
    start: starts('12', '600'),
  },
  {
    id: 'postage',
    label: 'Postage you pay',
    kind: 'money',
    start: starts('5', '100'),
  },
];

/** What is left of one Etsy sale, with each fee on its own line. */
export const etsyFees: Calculator = {
  form: 'Your sale',
  preview: 'Your own page with this item',
  name: 'Your shop’s name',
  currencies: true,
  panel: { ground: '#F6D9D5', ink: '#3B1420' },
  fields: [...MONEY, ...byHand],
  given: ({ etsy }: Facts) =>
    etsy.length
      ? {
          currencies: false,
          fields: [...known(etsy), ...MONEY, ADS],
          currencyOf: (text) => etsy[Number(text('country'))]?.currency,
        }
      : {},
  work({ text, number, money: write, currency, facts }) {
    const country = facts.etsy.length
      ? (facts.etsy[Number(text('country'))] ?? facts.etsy[0])
      : null;
    const money = country
      ? (amount: number) => writeMoney(amount, country.currency)
      : write;
    const order = cents(number('price') + number('shipping'));
    const costs = cents(number('cost') + number('postage'));

    let fees: { label: string; how: string; amount: number }[];
    if (country) {
      const ad = country && facts.etsy.length ? text('ad') : 'no';
      const rate =
        ad === 'yes' ? country.ads : ad === 'less' ? country.adsLess : 0;
      const most = country.adsMost || Infinity;
      fees = [
        {
          label: 'Listing',
          how: 'For putting one item up for sale.',
          amount: country.listing,
        },
        {
          label: 'Etsy’s share of the sale',
          how: `${writeNumber(country.sale)}% of the price and the shipping.`,
          amount: percent(order, country.sale),
        },
        {
          label: 'Taking the payment',
          how: `${writeNumber(country.payment)}% and ${money(country.paymentFixed)}.`,
          amount: cents(percent(order, country.payment) + country.paymentFixed),
        },
        ...(country.operating
          ? [
              {
                label: 'Operating fee',
                how: `${writeNumber(country.operating)}%, which Etsy adds in some countries.`,
                amount: percent(order, country.operating),
              },
            ]
          : []),
        ...(rate
          ? [
              {
                label: 'The ad',
                how: `${writeNumber(rate)}%, only when an ad brought the buyer.`,
                amount: Math.min(most, percent(order, rate)),
              },
            ]
          : []),
      ];
    } else {
      fees = [
        {
          label: 'Fees in percent',
          how: `${writeNumber(Math.min(100, number('share')))}% of the price and the shipping.`,
          amount: percent(order, Math.min(100, number('share'))),
        },
        {
          label: 'Fixed fees',
          how: 'For the listing and the payment.',
          amount: cents(number('fixed')),
        },
      ];
    }
    // Nothing sold, nothing taken but the listing.
    if (!order)
      fees = fees.map((one) =>
        one.label === 'Listing' ? one : { ...one, amount: 0 }
      );
    const taken = cents(fees.reduce((sum, { amount }) => sum + amount, 0));
    const kept = cents(order - taken);
    const profit = cents(kept - costs);
    const less = (amount: number) =>
      amount < 0 ? `${money(-amount)} short` : money(amount);
    // No fee is known or typed yet, so nothing says what they keep.
    const before = !country && !text('share') && !text('fixed');
    const label = before ? 'Before fees' : 'You keep';
    const checked = country ? oldest([country.checked]) : '';
    return {
      label,
      big: less(kept),
      under: before
        ? 'Type your fees to see what you keep'
        : profit < 0
          ? `${money(-profit)} less than it costs you`
          : `${money(profit)} after your own costs`,
      parts: [
        {
          label,
          amount: Math.max(0, kept),
          value: less(kept),
          yours: true,
        },
        ...fees.map(({ label, amount }) => ({
          label,
          amount,
          value: money(amount),
        })),
      ],
      note: country
        ? `Fees read on ${checked}.${facts.old ? ' That’s a while ago, so check them on Etsy too.' : ''} Sales tax, tax on the fees and changing currency aren’t counted.`
        : 'Type the fees from your shop’s payment page. Sales tax and changing currency aren’t counted.',
      copy: [
        `Order: ${money(order)}`,
        ...fees.map(({ label, amount }) => `${label}: ${money(amount)}`),
        `${label}: ${less(kept)}`,
      ].join('\n'),
      copyLabel: 'Copy the sale, line by line',
      steps: [
        {
          title: 'What the buyer pays',
          how: 'The price and the shipping. Fees are taken from both.',
          value: money(order),
        },
        ...fees.map(({ label, how, amount }) => ({
          title: label,
          how,
          value: money(amount),
        })),
        {
          title: 'What you keep',
          how: `Before the ${money(costs)} it costs you to make and post.`,
          value: less(kept),
        },
      ],
      page: {
        group: 'money',
        person: 'handmade-seller',
        layout: 'shop',
        sections: ['profile', 'product', 'gallery', 'form'],
        tagline: 'Made by hand, one at a time',
        title: 'Handmade for you',
        body: 'Made by hand and posted to you.',
        made: {
          price: writeMoney(number('price'), country?.currency ?? currency),
          button: 'Buy it',
        },
      },
    };
  },
};
