import { starts, type Calculator } from '../calculator.ts';
import { cents, writeNumber } from '../money.ts';

/** One launch week: who hears of it, who buys early, and what is left. */
export const launchIncome: Calculator = {
  form: 'Your launch',
  preview: 'Your page for launch week',
  name: 'Your name or your shop’s',
  currencies: true,
  panel: { ground: '#FFFFFF', ink: '#0B1B3B' },
  fields: [
    {
      id: 'item',
      label: 'What you’re launching',
      kind: 'words',
      longest: 60,
      wide: true,
      start: 'The weeknight cookbook',
    },
    {
      id: 'emails',
      label: 'People on your list',
      kind: 'number',
      start: '600',
    },
    {
      id: 'emailBuy',
      label: 'Of those, buy',
      kind: 'number',
      unit: '%',
      start: '3',
    },
    { id: 'followers', label: 'Followers', kind: 'number', start: '3000' },
    {
      id: 'followBuy',
      label: 'Of those, buy',
      kind: 'number',
      unit: '%',
      start: '0.3',
    },
    {
      id: 'price',
      label: 'Your price',
      kind: 'money',
      start: starts('39', '900'),
    },
    {
      id: 'off',
      label: 'Off for the first days',
      kind: 'number',
      unit: '%',
      hint: '0 for none.',
      start: '20',
    },
    {
      id: 'costs',
      label: 'What it cost to make',
      kind: 'money',
      start: starts('120', '4000'),
    },
    {
      id: 'fees',
      label: 'Fees on a sale',
      kind: 'number',
      unit: '%',
      start: '5',
    },
  ],
  work({ text, number, money }) {
    const share = (id: string) => Math.min(100, number(id)) / 100;
    const price = cents(number('price'));
    const early = cents(price * (1 - share('off')));
    /** A week in which `times` as many buy. Half of them come early. */
    const week = (times: number) => {
      const list = number('emails') * share('emailBuy');
      const rest = number('followers') * share('followBuy');
      const sales = Math.round((list + rest) * times);
      const first = share('off') ? Math.round(sales / 2) : 0;
      const paid = cents(first * early + (sales - first) * price);
      return {
        sales,
        first,
        paid,
        left: cents(paid * (1 - share('fees')) - number('costs')),
      };
    };
    const [slow, plan, good] = [0.5, 1, 1.5].map(week);
    const item = text('item') || 'Something new';
    const said = ({ left }: { left: number }) =>
      left < 0 ? `${money(-left)} short` : money(left);
    const count = (many: number) =>
      `${writeNumber(many)} ${many === 1 ? 'sale' : 'sales'}`;
    return {
      label: 'After the week you have',
      big: plan.left < 0 ? 'A loss' : money(plan.left),
      under:
        plan.left < 0
          ? `${money(-plan.left)} short, from ${count(plan.sales)}`
          : `From ${count(plan.sales)}, with the costs paid`,
      bars: [
        {
          label: `A slow week, ${count(slow.sales)}`,
          amount: Math.max(0, slow.left),
          value: said(slow),
        },
        {
          label: `As planned, ${count(plan.sales)}`,
          amount: Math.max(0, plan.left),
          value: said(plan),
          yours: true,
        },
        {
          label: `A good week, ${count(good.sales)}`,
          amount: Math.max(0, good.left),
          value: said(good),
        },
      ],
      rows: [
        ...(share('off')
          ? [{ label: 'The price in the first days', value: money(early) }]
          : []),
        { label: 'Paid by buyers', value: money(plan.paid) },
      ],
      note:
        slow.left < 0
          ? 'In a slow week this doesn’t pay for itself. Sell it to ten people before you finish it, and you’ll know which week you’re in.'
          : 'People on your list buy far more often than followers do. A month before you launch, ask everyone to join it.',
      copy: [
        `${item}: ${money(price)}`,
        ...(share('off') ? [`First days: ${money(early)}`] : []),
        `Plan: ${count(plan.sales)}, ${said(plan)} left`,
      ].join('\n'),
      copyLabel: 'Copy the plan',
      steps: [
        {
          title: 'Who buys',
          how: `${writeNumber(share('emailBuy') * 100)}% of ${writeNumber(number('emails'))} on your list, and ${writeNumber(share('followBuy') * 100)}% of ${writeNumber(number('followers'))} followers.`,
          value: count(plan.sales),
        },
        {
          title: 'What they pay',
          how: share('off')
            ? `Half of them in the first days at ${money(early)}, the others at ${money(price)}.`
            : `Each ${money(price)}.`,
          value: money(plan.paid),
        },
        {
          title: 'What’s left',
          how: `Less ${writeNumber(share('fees') * 100)}% in fees and ${money(number('costs'))} to make it.`,
          value: said(plan),
        },
      ],
      page: {
        group: 'money',
        person: 'online-store',
        layout: 'classic',
        sections: ['profile', 'product', 'gallery', 'form'],
        tagline: 'New this week',
        title: item,
        body: share('off') ? `${money(price)} from next week.` : 'Out now.',
        made: {
          price: money(share('off') ? early : price),
          button: 'Get it first',
        },
      },
    };
  },
};
