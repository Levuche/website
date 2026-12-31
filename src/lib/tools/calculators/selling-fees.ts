import {
  SELLER_FEE,
  SELLER_FEE_LIMIT,
  SELLER_FEE_LIMIT_SALES,
} from '../../seller-fee.ts';
import type { Calculator } from '../calculator.ts';
import { oldest, type Facts, type SellingSite } from '../facts.ts';
import { amountIn, cents, writeNumber } from '../money.ts';

type Card = Facts['card'];
/** What a month leaves, and what one sale leaves, at one place. */
type Left = { name: string; plan: string; sale: number; month: number };

const SHARE = amountIn(SELLER_FEE);
const LIMIT = amountIn(SELLER_FEE_LIMIT);

const taken = (price: number, percent: number, fixed: number) =>
  cents((price * percent) / 100) + fixed;

/** At a place with one share and one price a month. */
function leftAt(
  site: Omit<SellingSite, 'checked'>,
  price: number,
  sales: number,
  card: Card
): Left {
  const fee = taken(price, site.percent, site.fixed);
  const cards = site.cards ? taken(price, card.percent, card.fixed) : 0;
  const sale = cents(price - fee - cards);
  return {
    name: site.name,
    plan: site.plan,
    sale,
    month: cents(sale * sales - site.monthly),
  };
}

/** On Levuche its share stops at the year's limit: the average month. */
function leftHere(
  price: number,
  sales: number,
  card: Card,
  once: string
): Left {
  const cards = taken(price, card.percent, card.fixed);
  const share = cents((price * SHARE) / 100);
  const year = Math.min(LIMIT, share * sales * 12);
  return {
    name: 'Levuche',
    plan: `${once} once`,
    sale: cents(price - cards - share),
    month: cents((price - cards) * sales - year / 12),
  };
}

const MINE = 'What you use now';

const bestFirst = (all: readonly Left[]) =>
  [...all].sort((a, b) => b.month - a.month);
/** Everyone level at the top. */
const best = (all: readonly Left[]) => {
  const [first] = bestFirst(all);
  return all.filter(({ month }) => month === first.month);
};
const named = (all: readonly Left[]) =>
  all
    .map(({ name, plan }) => (plan ? `${name} (${plan})` : name))
    .join(', ')
    .replace(MINE, MINE.toLowerCase());

/** What a month leaves at each place to sell, the best first. */
export const sellingFees: Calculator = {
  form: 'What you sell',
  preview: 'Your page with this price',
  name: 'Your name or your shop’s',
  currencies: false,
  /** The other places' prices are in dollars. */
  only: 'usd',
  sample: 'Best first',
  panel: { ground: '#DDE6FF', ink: '#101C4A' },
  fields: [
    { id: 'price', label: 'Price', kind: 'money', start: '20' },
    {
      id: 'sales',
      label: 'Sales a month',
      kind: 'number',
      start: '10',
    },
    {
      id: 'monthly',
      label: 'What you pay a month now',
      kind: 'money',
      hint: 'For the site you sell on.',
      start: '',
    },
    {
      id: 'share',
      label: 'Its share of a sale',
      kind: 'number',
      unit: '%',
      hint: 'Before the card fee.',
      start: '',
    },
  ],
  work({ text, number, money, facts, once }) {
    const { card, sites } = facts;
    const price = number('price');
    const sales = Math.min(100_000, Math.round(number('sales')));
    const theirs = text('monthly') !== '' || text('share') !== '';
    const all = (at: number): Left[] => [
      leftHere(price, at, card, once.currency === 'usd' ? once.text : '$9'),
      ...sites.map((site) => leftAt(site, price, at, card)),
      ...(theirs
        ? [
            leftAt(
              {
                name: MINE,
                plan: '',
                monthly: number('monthly'),
                percent: Math.min(100, number('share')),
                fixed: 0,
                cards: true,
              },
              price,
              at,
              card
            ),
          ]
        : []),
    ];
    const now = all(sales);
    const top = best(now);
    const names = (list: readonly Left[]) =>
      list
        .map(({ name, plan }) => name + plan)
        .sort()
        .join();
    // The next number of sales at which somewhere else leaves the most.
    let change = 0;
    if (price && sales && now.length > 1)
      for (let at = sales + 1; at <= sales + 500; at++) {
        const next = best(all(at));
        if (!next.some((one) => names(top).includes(one.name + one.plan))) {
          change = at;
          break;
        }
      }
    const less = (amount: number) =>
      amount < 0 ? `${money(-amount)} short` : money(amount);
    const list = bestFirst(now);
    const checked = oldest(sites.map((site) => site.checked));
    const cardFee = `${writeNumber(card.percent)}% and ${money(card.fixed)}`;
    return {
      // With nothing to compare it isn't the most of anything.
      label: `${now.length > 1 ? 'Most left' : 'Left'} from ${writeNumber(sales)} ${sales === 1 ? 'sale' : 'sales'} a month`,
      big: less(list[0].month),
      under:
        top.length > 2
          ? `At ${top.length} places, level with each other`
          : `With ${named(top)}`,
      lists: [
        {
          title: 'Left in a month, best first',
          items: list.map(({ name, plan, sale, month }) => ({
            label: plan ? `${name}, ${plan}` : name,
            note: `${less(sale)} from one sale`,
            value: less(month),
          })),
        },
      ],
      note: [
        change
          ? `From ${writeNumber(change)} sales a month, ${named(best(all(change)))} leaves the most.`
          : now.length > 1
            ? 'More sales don’t change who comes first.'
            : 'Type what you use now to see it beside Levuche.',
        checked
          ? `Prices read on ${checked}.${facts.old ? ' That’s a while ago, so check them on each site too.' : ''}`
          : '',
      ]
        .filter(Boolean)
        .join(' '),
      copy: list
        .map(
          ({ name, plan, month }) =>
            `${plan ? `${name}, ${plan}` : name}: ${less(month)} a month`
        )
        .join('\n'),
      copyLabel: 'Copy the list',
      advice: true,
      steps: [
        {
          title: 'What one sale leaves',
          how: `With ${named([list[0]])}: the price, less its share and the card fee. The card fee here is ${cardFee}, for a US card. Where a site’s share has it inside, it isn’t taken twice.`,
          value: less(list[0].sale),
        },
        {
          title: 'Times your sales, less the price a month',
          how: 'A price a month is taken once, however many you sell. That’s why the order changes with your sales.',
          value: `${writeNumber(sales)} a month`,
        },
        {
          title: 'On Levuche, a year at a time',
          how: `Its ${SELLER_FEE} stops at ${SELLER_FEE_LIMIT} a year, after ${SELLER_FEE_LIMIT_SALES} of sales, so this is the average month. What you pay once for the page isn’t counted.`,
          value: `${SELLER_FEE}, then 0%`,
        },
      ],
      page: {
        group: 'online',
        person: 'maker',
        layout: 'shop',
        sections: ['profile', 'product', 'gallery', 'form'],
        tagline: 'One link for everything I sell',
        title: 'My download',
        body: 'Yours to keep, sent right after you pay.',
        made: { price: money(price), button: 'Buy it' },
      },
    };
  },
};
