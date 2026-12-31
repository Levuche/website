import { starts, type Calculator, type Line } from '../calculator.ts';
import { cents, writeNumber } from '../money.ts';

/** What a channel's ads pay, and how many sales of their own make the same. */
export const youtubeMoney: Calculator = {
  form: 'Your channel',
  preview: 'A page with your own product',
  name: 'Your channel’s name',
  currencies: true,
  panel: { ground: '#FFE1DC', ink: '#2B0A06' },
  fields: [
    {
      id: 'views',
      label: 'Views a month',
      kind: 'number',
      hint: 'On your long videos.',
      start: '50000',
    },
    {
      id: 'pay',
      label: 'You keep per 1,000',
      kind: 'money',
      hint: 'YouTube Studio calls it RPM.',
      start: starts('3', '75'),
    },
    {
      id: 'shorts',
      label: 'Shorts views a month',
      kind: 'number',
      start: '100000',
    },
    {
      id: 'shortsPay',
      label: 'Shorts pay per 1,000',
      kind: 'money',
      start: starts('0.05', '3'),
    },
    {
      id: 'title',
      label: 'Something of your own you could sell',
      kind: 'words',
      longest: 60,
      wide: true,
      start: 'My shot list',
    },
    {
      id: 'price',
      label: 'Its price',
      kind: 'money',
      start: starts('19', '399'),
      wide: true,
    },
  ],
  work({ text, number, money }) {
    const views = Math.floor(number('views'));
    const shorts = Math.floor(number('shorts'));
    const long = cents((views / 1000) * number('pay'));
    const short = cents((shorts / 1000) * number('shortsPay'));
    const ads = cents(long + short);
    const price = number('price');
    const sales = price ? Math.ceil(cents(ads / price)) : 0;
    const seen = views + shorts;
    const line = (label: string, amount: number): Line => ({
      label,
      amount,
      value: money(amount),
    });
    return {
      label: 'Ads pay about',
      big: money(ads),
      under: 'A month',
      parts: [
        { ...line('Long videos', long), yours: true },
        line('Shorts', short),
      ].filter(({ amount }, at) => at === 0 || amount > 0),
      rows: [
        { label: 'In a year', value: money(cents(ads * 12)) },
        {
          label: `Sales a month at ${money(price)} to match`,
          value: sales ? writeNumber(sales) : 'None yet',
        },
      ],
      note:
        sales && seen > sales
          ? `That’s one sale in every ${writeNumber(Math.floor(seen / sales))} views, before card fees. You can’t raise what ads pay, but you can add something to sell.`
          : 'Add your views, what you keep per 1,000 and a price, and the two sit side by side.',
      copy: `Ads: about ${money(ads)} a month`,
      copyLabel: 'Copy it',
      steps: [
        {
          title: 'Long videos',
          how: `${writeNumber(views)} views, and ${money(number('pay'))} for each 1,000.`,
          value: money(long),
        },
        {
          title: 'Shorts',
          how: `${writeNumber(shorts)} views, and ${money(number('shortsPay'))} for each 1,000.`,
          value: money(short),
        },
        {
          title: 'The same from sales',
          how: `What the ads pay, divided by ${money(price)}, up to a whole sale. Card fees aren’t counted.`,
          value: sales ? writeNumber(sales) : 'None yet',
        },
        {
          title: 'A month of ads',
          how: 'Long videos and Shorts together. It moves with the season, and is often highest before the holidays.',
          value: money(ads),
        },
      ],
      page: {
        group: 'online',
        person: 'youtube-coach',
        layout: 'classic',
        sections: ['profile', 'product', 'form'],
        tagline: 'The things I use in my videos',
        title: text('title') || 'My shot list',
        body: 'Sent to your email right after you pay.',
        made: { price: money(price), button: 'Get it' },
      },
    };
  },
};
