import { starts, type Calculator } from '../calculator.ts';
import { cents, writeNumber } from '../money.ts';

/** To two digits: 21,493 people is a guess, 22,000 says so. */
export const roughly = (count: number) => {
  if (count < 100) return Math.ceil(count);
  const step = 10 ** (Math.floor(Math.log10(count)) - 1);
  return Math.ceil(count / step - 1e-9) * step;
};

/** From the money someone wants back to the followers that takes. */
export const followersNeeded: Calculator = {
  form: 'What you’re after',
  preview: 'Your page with one thing on it',
  name: 'Your name',
  currencies: true,
  panel: { ground: '#FFE066', ink: '#24204A' },
  fields: [
    {
      id: 'want',
      label: 'You’d like a month',
      kind: 'money',
      start: starts('1000', '30000'),
    },
    {
      id: 'price',
      label: 'You sell something at',
      kind: 'money',
      start: starts('25', '600'),
    },
    {
      id: 'fees',
      label: 'Fees on a sale',
      kind: 'number',
      unit: '%',
      start: '5',
    },
    {
      id: 'posts',
      label: 'Posts that lead to it',
      kind: 'number',
      hint: 'A month.',
      start: '8',
    },
    {
      id: 'see',
      label: 'Followers who see one',
      kind: 'number',
      unit: '%',
      start: '10',
    },
    {
      id: 'press',
      label: 'Of those, open the link',
      kind: 'number',
      unit: '%',
      start: '4',
    },
    {
      id: 'buy',
      label: 'Of those, buy',
      kind: 'number',
      unit: '%',
      start: '5',
      wide: true,
    },
  ],
  work({ number, money }) {
    const [want, price] = [number('want'), number('price')];
    const share = (id: string) => Math.min(100, number(id)) / 100;
    const each = cents(price * (1 - share('fees')));
    const sales = each > 0 ? Math.ceil(want / each - 1e-9) : 0;
    /** Sales a month for each follower. */
    const rate = number('posts') * share('see') * share('press') * share('buy');
    const need = (count: number) => (rate > 0 ? roughly(count / rate) : 0);
    const now = need(sales);
    const twice =
      each > 0
        ? Math.ceil(want / cents(price * 2 * (1 - share('fees'))) - 1e-9)
        : 0;
    const never = !now && want > 0;
    return {
      label: 'You’d need about',
      big: never ? 'No answer yet' : writeNumber(now),
      words: never ? true : undefined,
      under: never
        ? 'Each box has to be more than 0'
        : `followers, for ${writeNumber(sales)} ${sales === 1 ? 'sale' : 'sales'} a month`,
      rows: never
        ? []
        : [
            {
              label: `At ${money(cents(price * 2))}, twice the price`,
              value: writeNumber(need(twice)),
            },
            {
              label: 'If twice as many open the link',
              value: writeNumber(rate > 0 ? roughly(sales / (rate * 2)) : 0),
            },
            {
              label: 'People on the page a month',
              value: writeNumber(
                share('buy') > 0 ? Math.ceil(sales / share('buy') - 1e-9) : 0
              ),
            },
          ],
      note: 'These shares are a start, and yours can be far from them. A small account that talks to people often does better than a big one that posts at them. Put in your own from last month.',
      copy: never
        ? ''
        : `About ${writeNumber(now)} followers for ${money(want)} a month, with something at ${money(price)}`,
      copyLabel: 'Copy it',
      steps: [
        {
          title: 'Sales you need',
          how: `${money(want)}, at ${money(each)} left from each.`,
          value: writeNumber(sales),
        },
        {
          title: 'People on your page',
          how: `${writeNumber(share('buy') * 100)}% of them buy.`,
          value: writeNumber(
            share('buy') > 0 ? Math.ceil(sales / share('buy') - 1e-9) : 0
          ),
        },
        {
          title: 'Followers',
          how: `${writeNumber(number('posts'))} posts a month, seen by ${writeNumber(share('see') * 100)}%, and ${writeNumber(share('press') * 100)}% of those open the link.`,
          value: never ? 'None yet' : writeNumber(now),
        },
      ],
      page: {
        group: 'fitness',
        person: 'focus-coach',
        layout: 'classic',
        sections: ['profile', 'product', 'links', 'form'],
        tagline: 'One good thing, and how to get it',
        made: {
          price: money(price),
          button: 'Get it',
          links: ['Start here for free', 'What people say', 'Ask me'],
        },
      },
    };
  },
};
