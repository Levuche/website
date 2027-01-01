import { starts, type Calculator } from '../calculator.ts';
import { cents, writeNumber } from '../money.ts';

/** A month of a podcast: ads that sell, and listeners who help. */
export const podcastIncome: Calculator = {
  form: 'Your show',
  preview: 'Your page for the show',
  name: 'Your show’s name',
  currencies: true,
  panel: { ground: '#FFD9A0', ink: '#2C1608' },
  fields: [
    {
      id: 'plays',
      label: 'Plays of an episode',
      kind: 'number',
      hint: 'In its first month.',
      start: '800',
    },
    { id: 'episodes', label: 'Episodes a month', kind: 'number', start: '4' },
    { id: 'ads', label: 'Ads in each', kind: 'number', start: '2' },
    {
      id: 'rate',
      label: 'Paid for 1,000 plays',
      kind: 'money',
      hint: 'For one ad that you read out.',
      start: starts('20', '600'),
    },
    {
      id: 'sold',
      label: 'Ads you really sell',
      kind: 'number',
      unit: '%',
      start: '60',
    },
    {
      id: 'help',
      label: 'Listeners who pay',
      kind: 'number',
      unit: '%',
      start: '1',
    },
    {
      id: 'price',
      label: 'They pay a month',
      kind: 'money',
      start: starts('5', '150'),
    },
    {
      id: 'costs',
      label: 'What a month costs you',
      kind: 'money',
      hint: 'Hosting, editing, coffee for guests.',
      start: starts('30', '1000'),
    },
  ],
  work({ number, money }) {
    const [plays, episodes, ads, rate, price, costs] = [
      'plays',
      'episodes',
      'ads',
      'rate',
      'price',
      'costs',
    ].map(number);
    const share = (id: string) => Math.min(100, number(id)) / 100;
    const spots = ads * episodes * share('sold');
    const one = cents((plays / 1000) * rate);
    const fromAds = cents((plays / 1000) * rate * spots);
    const helpers = Math.floor(plays * share('help'));
    const fromHelp = cents(helpers * price);
    const total = cents(fromAds + fromHelp);
    const left = cents(total - costs);
    const more = rate && spots ? Math.ceil((costs / (rate * spots)) * 1000) : 0;
    return {
      label: 'A month',
      big: money(total),
      under:
        left >= 0
          ? `${money(left)} once it’s paid for itself`
          : `${money(-left)} less than it costs you`,
      parts: [
        { label: 'From ads', amount: fromAds, value: money(fromAds) },
        {
          label: 'From listeners',
          amount: fromHelp,
          value: money(fromHelp),
          yours: true,
        },
      ],
      rows: [
        { label: 'One ad is worth', value: money(one) },
        { label: 'Listeners who pay', value: writeNumber(helpers) },
        ...(more
          ? [
              {
                label: 'Plays for ads to cover the costs',
                value: writeNumber(more),
              },
            ]
          : []),
      ],
      note:
        plays < 5000
          ? 'At this size, something of your own can earn more than ads do. A live evening, a guide or an hour of your time needs far fewer listeners.'
          : 'At this size a brand may come to you. Know what one ad is worth before they name a number.',
      copy: `${writeNumber(plays)} plays an episode, ${writeNumber(episodes)} a month. One ad: ${money(one)}.`,
      copyLabel: 'Copy it for a brand',
      steps: [
        {
          title: 'One ad',
          how: `${writeNumber(plays)} plays at ${money(rate)} for 1,000.`,
          value: money(one),
        },
        {
          title: 'The ones you sell',
          how: `${writeNumber(share('sold') * 100)}% of ${writeNumber(ads * episodes)} a month.`,
          value: money(fromAds),
        },
        {
          title: 'With the listeners',
          how: `${writeNumber(helpers)} of them at ${money(price)}, before fees.`,
          value: money(total),
        },
      ],
      page: {
        group: 'shows',
        person: 'podcaster',
        layout: 'classic',
        sections: ['profile', 'track', 'links', 'form'],
        tagline: 'New every week',
        made: {
          links: ['Listen from the start', 'Help the show', 'Put an ad in it'],
        },
      },
    };
  },
};
