import type { Calculator } from '../calculator.ts';
import { cents, writeNumber } from '../money.ts';

/** What people report for 1,000 counted views. TikTok gives no number. */
const [LOW, HIGH] = [0.4, 1];

/** What a month of views may pay, beside what a product would. */
export const tiktokMoney: Calculator = {
  form: 'Your month',
  preview: 'A page with your own product',
  name: 'Your name on TikTok',
  currencies: false,
  only: 'usd',
  panel: { ground: '#FF7AA8', ink: '#2B0415' },
  fields: [
    {
      id: 'views',
      label: 'Views on videos over a minute',
      kind: 'number',
      wide: true,
      hint: 'In a month. Shorter videos aren’t paid.',
      start: '400000',
    },
    {
      id: 'part',
      label: 'Views that count',
      kind: 'number',
      unit: '%',
      start: '50',
    },
    {
      id: 'pay',
      label: 'Paid per 1,000',
      kind: 'money',
      hint: 'Leave it empty for the usual range.',
      start: '',
    },
    {
      id: 'title',
      label: 'Something of your own you could sell',
      kind: 'words',
      longest: 60,
      wide: true,
      start: 'My recipe book',
    },
    { id: 'price', label: 'Its price', kind: 'money', wide: true, start: '15' },
  ],
  work({ number, text, money }) {
    const views = Math.min(Math.floor(number('views')), 1e11);
    const part = Math.min(100, number('part'));
    const counted = Math.round((views * part) / 100);
    const own = number('pay');
    const [low, high] = own ? [own, own] : [LOW, HIGH];
    const [least, most] = [
      cents((counted / 1000) * low),
      cents((counted / 1000) * high),
    ];
    const price = number('price');
    const middle = (least + most) / 2;
    const sales = price ? Math.ceil(cents(middle / price)) : 0;
    const round = (amount: number) =>
      money(amount >= 100 ? Math.round(amount) : amount);
    return {
      label: 'TikTok may pay about',
      big: least === most ? round(most) : `${round(least)} to ${round(most)}`,
      words: least !== most,
      under: 'For that month, before tax',
      rows: [
        { label: 'Views that count', value: writeNumber(counted) },
        {
          label: `Sales at ${money(price)} for the same`,
          value: sales ? writeNumber(sales) : 'None yet',
        },
        ...(sales && views > sales
          ? [
              {
                label: 'That’s one sale in',
                value: `${writeNumber(Math.floor(views / sales))} views`,
              },
            ]
          : []),
      ],
      note: `TikTok doesn’t say what it pays. ${own ? 'This uses the number you typed.' : `${money(LOW)} to ${money(HIGH)} per 1,000 counted views is what people report in 2026.`} Your own is in TikTok Studio, and it changes with the topic, the country and how long people watch.`,
      copy: `${writeNumber(views)} views: about ${least === most ? round(most) : `${round(least)} to ${round(most)}`}`,
      copyLabel: 'Copy it',
      steps: [
        {
          title: 'Your views',
          how: 'On videos over a minute, in a month.',
          value: writeNumber(views),
        },
        {
          title: 'The ones that count',
          how: `${writeNumber(part)}% of them. A view counts when someone new watches for more than a few seconds, in a country TikTok pays for.`,
          value: writeNumber(counted),
        },
        {
          title: 'Per 1,000 of those',
          how: own ? 'What you typed.' : 'What people report.',
          value: own ? money(own) : `${money(LOW)} to ${money(HIGH)}`,
        },
        {
          title: 'Your month',
          how: 'The two put together.',
          value:
            least === most ? round(most) : `${round(least)} to ${round(most)}`,
        },
      ],
      page: {
        group: 'fitness',
        person: 'dance',
        layout: 'classic',
        sections: ['profile', 'product', 'form'],
        tagline: 'You saw it in the video',
        title: text('title') || 'My recipe book',
        body: 'Sent to your email right after you pay.',
        made: { price: money(price), button: 'Get it' },
      },
    };
  },
};
