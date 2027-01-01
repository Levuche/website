import { starts, type Calculator } from '../calculator.ts';
import { cents, writeNumber } from '../money.ts';

/** What links to other people's things earn, step by step. */
export const affiliateIncome: Calculator = {
  form: 'Your links',
  preview: 'Your page of things you like',
  name: 'Your name or your page’s',
  currencies: true,
  panel: { ground: '#F2F2F2', ink: '#121212' },
  fields: [
    {
      id: 'people',
      label: 'People who see it',
      kind: 'number',
      hint: 'A month.',
      start: '3000',
    },
    {
      id: 'press',
      label: 'Press a link',
      kind: 'number',
      unit: '%',
      start: '4',
    },
    {
      id: 'buy',
      label: 'Then buy',
      kind: 'number',
      unit: '%',
      hint: 'Of those who pressed.',
      start: '3',
    },
    {
      id: 'basket',
      label: 'What they spend',
      kind: 'money',
      start: starts('60', '1500'),
    },
    {
      id: 'share',
      label: 'Your share',
      kind: 'number',
      unit: '%',
      hint: 'The shop tells you.',
      start: '8',
    },
    {
      id: 'back',
      label: 'Sent back',
      kind: 'number',
      unit: '%',
      hint: 'You don’t get paid for those.',
      start: '10',
    },
  ],
  work({ number, money }) {
    const share = (id: string) => Math.min(100, number(id)) / 100;
    const presses = number('people') * share('press');
    const sales = presses * share('buy');
    const each = cents(number('basket') * share('share'));
    const all = cents(sales * number('basket') * share('share'));
    const total = cents(all * (1 - share('back')));
    const round = Math.round(sales * 10) / 10;
    const hundred = presses ? cents((total / presses) * 100) : 0;
    const own = cents(number('basket') / 4);
    const same = own ? Math.ceil(total / own - 1e-9) : 0;
    return {
      label: 'A month',
      big: money(total),
      under: `From about ${writeNumber(round)} ${round === 1 ? 'sale' : 'sales'}`,
      rows: [
        { label: 'People who press', value: writeNumber(Math.round(presses)) },
        { label: 'You get for one sale', value: money(each) },
        { label: 'For every 100 presses', value: money(hundred) },
        ...(same
          ? [
              {
                label: `Sales of your own ${money(own)} thing for the same`,
                value: writeNumber(same),
              },
            ]
          : []),
      ],
      note: 'Say that you earn from the link, right beside it. Many countries ask for it, and people who like you don’t mind. They mind finding out later.',
      copy: `${writeNumber(Math.round(presses))} presses, about ${writeNumber(round)} ${round === 1 ? 'sale' : 'sales'}: ${money(total)} a month`,
      copyLabel: 'Copy the numbers',
      steps: [
        {
          title: 'They press',
          how: `${writeNumber(share('press') * 100)}% of ${writeNumber(number('people'))} people.`,
          value: writeNumber(Math.round(presses)),
        },
        {
          title: 'Some of them buy',
          how: `${writeNumber(share('buy') * 100)}% of those who pressed.`,
          value: writeNumber(round),
        },
        {
          title: 'You get your share',
          how: `${writeNumber(share('share') * 100)}% of ${money(number('basket'))}, for each.`,
          value: money(all),
        },
        {
          title: 'Less what goes back',
          how: `${writeNumber(share('back') * 100)}% of it.`,
          value: money(total),
        },
      ],
      page: {
        group: 'online',
        person: 'tech-reviewer',
        layout: 'classic',
        sections: ['profile', 'links', 'gallery', 'form'],
        tagline: 'Things I use. I earn a little if you buy one.',
        made: {
          links: [
            'What I use every day',
            'Good and not expensive',
            'What I’d not buy again',
          ],
        },
      },
    };
  },
};
