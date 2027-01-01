import type { Calculator, Line, Recipe } from '../calculator.ts';
import { oldest, type CompanyFee, type Facts } from '../facts.ts';
import {
  cents,
  TOOL_CURRENCIES,
  writeMoney,
  writeNumber,
  type ToolCurrency,
} from '../money.ts';

/** Percent of the payment, and a fixed part on top. */
export type Rate = readonly [percent: number, fixed: number];

/** What a payment of this much leaves, and what to ask so this much is left. */
export const feeOf = (amount: number, [percent, fixed]: Rate) =>
  amount > 0 ? Math.min(amount, cents((amount * percent) / 100 + fixed)) : 0;
export const askFor = (keep: number, [percent, fixed]: Rate) =>
  keep > 0 && percent < 100
    ? Math.ceil(((keep + fixed) / (1 - percent / 100)) * 100 - 1e-6) / 100
    : 0;

/** The company's own share, then taking the payment, each with its tax. */
type Rates = { own: Rate; card: Rate };
const both = ({ own, card }: Rates): Rate => [
  own[0] + card[0],
  own[1] + card[1],
];
function ratesOf(
  one: CompanyFee,
  { buyer, convert }: { buyer: string; convert: boolean }
): Rates {
  const tax = 1 + one.tax / 100;
  const more =
    (buyer === 'europe' ? one.europe : buyer === 'away' ? one.away : 0) +
    (convert ? one.convert : 0);
  return {
    own: [(one.percent + more) * tax, one.fixed * tax],
    card: [one.cardPercent * tax, one.cardFixed * tax],
  };
}

const AMOUNT: Record<ToolCurrency, string> = {
  usd: '50',
  eur: '50',
  gbp: '50',
  inr: '1000',
  cad: '50',
  aud: '50',
};
const CURRENCIES = Object.keys(TOOL_CURRENCIES) as ToolCurrency[];
const each = (start: (currency: ToolCurrency) => string) =>
  Object.fromEntries(
    CURRENCIES.map((currency) => [currency, start(currency)])
  ) as Record<ToolCurrency, string>;

const amountField = (
  label: string,
  start: Record<ToolCurrency, string>
): Calculator['fields'][number] => ({
  id: 'amount',
  label,
  kind: 'money',
  start,
});
const TIMES: Calculator['fields'][number] = {
  id: 'times',
  label: 'How many a month',
  kind: 'number',
  start: '10',
};

/** What someone types when no fees are known here. */
const byHand = (where: string): Calculator['fields'] => [
  {
    id: 'share',
    label: 'Fees in percent',
    kind: 'number',
    unit: '%',
    hint: `All of them added up, from ${where}.`,
    start: '',
  },
  {
    id: 'fixed',
    label: 'Fixed fees',
    kind: 'money',
    hint: 'For each payment.',
    start: '',
  },
];

/** The form once the fees are known: one list of ways to be paid. */
function known(
  companies: readonly CompanyFee[],
  amount: string,
  start: Record<ToolCurrency, string>,
  which: string
): Calculator['fields'] {
  const first = (currency: ToolCurrency) =>
    Math.max(
      0,
      companies.findIndex((one) => one.currency === currency)
    );
  const options = companies.map((one, at) => ({
    group: one.group,
    option: [String(at), one.label] as const,
  }));
  const groups = [...new Set(options.map(({ group }) => group))];
  return [
    amountField(
      amount,
      each((currency) => start[companies[first(currency)].currency])
    ),
    TIMES,
    {
      id: 'way',
      label: which,
      kind: 'choice',
      wide: true,
      start: each((currency) => String(first(currency))),
      ...(groups.some(Boolean)
        ? {
            groups: groups.map((label) => ({
              label,
              options: options
                .filter(({ group }) => group === label)
                .map(({ option }) => option),
            })),
          }
        : { options: options.map(({ option }) => option) }),
    },
    ...(companies.some(({ europe, away }) => europe || away)
      ? [
          {
            id: 'buyer',
            label: 'The buyer is in',
            kind: 'choice' as const,
            wide: true,
            start: 'home',
            options: [
              ['home', 'The same country as you'],
              ['europe', 'Another country, in Europe'],
              ['away', 'Another country, outside Europe'],
            ] as const,
          },
        ]
      : []),
    ...(companies.some(({ convert }) => convert)
      ? [
          {
            id: 'convert',
            label: 'They pay in another currency than yours',
            kind: 'tick' as const,
            wide: true,
            start: 'no',
          },
        ]
      : []),
  ];
}

/** What a company named in the tool leaves of one payment, and of a month. */
function companyTool({
  who,
  where,
  amount = 'What the buyer pays',
  start = AMOUNT,
  which,
  panel,
  page,
  last,
}: {
  /** As the tool says it: "Stripe", "Patreon or Ko-fi". */
  who: string;
  /** Where someone finds their own fee. */
  where: string;
  amount?: string;
  /** What is in that box at first. */
  start?: Record<ToolCurrency, string>;
  /** Over the list of ways to be paid. */
  which: string;
  panel: Calculator['panel'];
  page: Omit<Recipe, 'made'> & { button: string };
  /** What isn't counted. */
  last: string;
}): Calculator {
  return {
    form: 'One payment',
    preview: 'Your own page with this price',
    name: 'Your name or shop',
    currencies: true,
    panel,
    fields: [amountField(amount, start), TIMES, ...byHand(where)],
    given: ({ companies }: Facts) =>
      companies.length
        ? {
            currencies: false,
            fields: known(companies, amount, start, which),
            currencyOf: (text) => companies[Number(text('way'))]?.currency,
          }
        : {},
    work({ text, number, on, money: write, currency, facts }) {
      const { companies } = facts;
      const one = companies.length
        ? (companies[Number(text('way'))] ?? companies[0])
        : null;
      const money = one
        ? (value: number) => writeMoney(value, one.currency)
        : write;
      const paid = Math.min(number('amount'), 1e7);
      const times = Math.min(100_000, Math.round(number('times')));
      const how = {
        buyer: companies.some(({ europe, away }) => europe || away)
          ? text('buyer')
          : 'home',
        convert: companies.some(({ convert }) => convert) && on('convert'),
      };
      const rates: Rates = one
        ? ratesOf(one, how)
        : {
            own: [Math.min(100, number('share')), number('fixed')],
            card: [0, 0],
          };
      const rate = both(rates);
      const fee = feeOf(paid, rate);
      const kept = cents(paid - fee);
      const card = Math.min(fee, feeOf(paid, rates.card));
      const monthly = one?.monthly ?? 0;
      const month = cents(kept * times - monthly);
      const less = (value: number) =>
        value < 0 ? `${money(-value)} short` : money(value);
      const said = ([percent, fixed]: Rate) =>
        [
          ...(percent || !fixed ? [`${writeNumber(cents(percent))}%`] : []),
          ...(fixed ? [money(fixed)] : []),
        ].join(' and ');
      const line = (label: string, value: number): Line => ({
        label,
        amount: value,
        value: money(value),
      });
      const name = one?.name ?? who;
      const shares = [
        line(one ? name : 'Fees', cents(fee - card)),
        ...(rates.card[0] || rates.card[1]
          ? [line('Taking the payment', card)]
          : []),
      ];
      // No fee is known or typed yet, so nothing says what they keep.
      const before = !one && !text('share') && !text('fixed');
      const label = before ? 'Before fees' : 'You keep';
      const share = paid ? Math.round((fee / paid) * 1000) / 10 : 0;
      // The same month in each way with the same money, the best first.
      const others = one
        ? companies
            .filter(({ currency }) => currency === one.currency)
            .map((other) => {
              const left = cents(paid - feeOf(paid, both(ratesOf(other, how))));
              return {
                name: other.label,
                sale: left,
                month: cents(left * times - other.monthly),
              };
            })
            .sort((a, b) => b.month - a.month)
        : [];
      const taxed = one?.tax
        ? ` The ${writeNumber(one.tax)}% tax on the fees is in them.`
        : '';
      const checked = oldest(companies.map((each) => each.checked));
      return {
        label,
        big: money(kept),
        under: before
          ? 'Type the fees to see what you keep'
          : `The fees are ${money(fee)}`,
        parts: [{ ...line(label, kept), yours: true }, ...shares],
        rows: [
          { label: 'The fees as a share', value: `${writeNumber(share)}%` },
          {
            label: `To keep ${money(paid)}, ask`,
            value: money(askFor(paid, rate)),
          },
          {
            label: `From ${writeNumber(times)} a month`,
            value: less(month),
          },
        ],
        ...(others.length > 1
          ? {
              lists: [
                {
                  title: `Left from ${writeNumber(times)} a month, best first`,
                  items: others.map(({ name, sale, month }) => ({
                    label: name,
                    note: `${money(sale)} from one`,
                    value: less(month),
                  })),
                },
              ],
            }
          : {}),
        note: one
          ? `Fees read on ${checked}.${facts.old ? ` That’s a while ago, so check them with ${who} too.` : ''} ${last}`
          : `Type the fees from ${where}. ${last}`,
        copy: paid
          ? [
              `They pay: ${money(paid)}`,
              ...shares.map((part) => `${part.label}: ${part.value}`),
              `${label}: ${money(kept)}`,
            ].join('\n')
          : '',
        copyLabel: 'Copy the sum, line by line',
        steps: [
          {
            title: 'The payment',
            how: 'What the buyer sees and pays.',
            value: money(paid),
          },
          {
            title: one ? `${name}’s share` : 'The fees',
            how: `${said(rates.own)}.${rates.own[1] ? ' The fixed part is the same for a small payment and a big one, so small ones cost more.' : ''}${taxed}`,
            value: shares[0].value,
          },
          ...(shares[1]
            ? [
                {
                  title: 'Taking the payment',
                  how: `${said(rates.card)}, for the card or the wallet they pay with.`,
                  value: shares[1].value,
                },
              ]
            : []),
          {
            title: 'What you keep',
            how: monthly
              ? `From one. The plan costs ${money(monthly)} a month, and that’s taken off the month’s sum, not here.`
              : 'Before your own costs and your income tax.',
            value: money(kept),
          },
        ],
        page: (({ button, ...recipe }) => ({
          ...recipe,
          made: { price: writeMoney(paid, one?.currency ?? currency), button },
        }))(page),
      };
    },
  };
}

export const stripeFees = companyTool({
  who: 'Stripe',
  where: 'your Stripe account',
  which: 'Your business is in',
  panel: { ground: '#DDE5FF', ink: '#111A3F' },
  last: 'Some cards cost more, like the ones companies use. Your account shows what you really pay.',
  page: {
    group: 'online',
    person: 'ux-designer',
    layout: 'classic',
    sections: ['profile', 'product', 'links', 'form'],
    tagline: 'Pay by card, right here',
    title: 'What you sell',
    body: 'Say in one line what they get.',
    button: 'Buy it',
  },
});

export const paypalFees = companyTool({
  who: 'PayPal',
  where: 'PayPal’s page with its fees',
  which: 'How they pay',
  panel: { ground: '#2E294E', ink: '#F7F5FF' },
  last: 'When the money has to be changed into your currency, PayPal takes more for that, and it isn’t counted here.',
  page: {
    group: 'local',
    person: 'phone-repair',
    layout: 'classic',
    sections: ['profile', 'product', 'links', 'form'],
    tagline: 'Prices first, then pay',
    title: 'What you sell',
    body: 'Say in one line what they get.',
    button: 'Buy it',
  },
});

export const gumroadFees = companyTool({
  who: 'Gumroad',
  where: 'Gumroad’s page with its fees',
  which: 'How the buyer found you',
  panel: { ground: '#F7D3E4', ink: '#3A1028' },
  last: 'Sales tax and a helper’s share aren’t counted.',
  page: {
    group: 'art',
    person: 'presets',
    layout: 'shop',
    sections: ['profile', 'product', 'gallery', 'form'],
    tagline: 'Files you can use today',
    title: 'My download',
    body: 'Yours to keep, sent right after you pay.',
    button: 'Buy it',
  },
});

export const supporterFees = companyTool({
  who: 'Patreon or Ko-fi',
  where: 'the page with your plan’s fees',
  amount: 'What one person gives',
  start: { usd: '10', eur: '10', gbp: '10', inr: '500', cad: '10', aud: '10' },
  which: 'Where, and how',
  panel: { ground: '#FFE0CC', ink: '#3B1A0E' },
  last: 'Tax and the cost of moving the money to your bank aren’t counted.',
  page: {
    group: 'art',
    person: 'illustrator',
    layout: 'classic',
    sections: ['profile', 'product', 'links', 'form'],
    tagline: 'Drawings, and how they’re made',
    title: 'Support my work',
    body: 'It pays for paper, ink and time.',
    button: 'Support me',
  },
});

export const indiaFees = companyTool({
  who: 'Topmate or Instamojo',
  where: 'the page with your plan’s fees',
  which: 'Where, and what you sell',
  panel: { ground: '#D9EFDF', ink: '#10321F' },
  last: 'A plan with a price of its own isn’t counted.',
  page: {
    group: 'money',
    person: 'career-coach',
    layout: 'classic',
    sections: ['profile', 'product', 'links', 'form'],
    tagline: 'One call, one clear next step',
    title: 'A call with me',
    body: 'Bring your question. Leave with a plan.',
    button: 'Book a call',
  },
});
