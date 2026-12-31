import { starts, type Calculator } from '../calculator.ts';
import { cents, writeNumber } from '../money.ts';

/** A month of a newsletter: the ads in it, and the readers who pay. */
export const newsletterIncome: Calculator = {
  form: 'Your newsletter',
  preview: 'Your page to sign up on',
  name: 'Your newsletter’s name',
  currencies: true,
  panel: { ground: '#FBF4E6', ink: '#26201A' },
  fields: [
    {
      id: 'readers',
      label: 'People on your list',
      kind: 'number',
      start: '2000',
    },
    {
      id: 'open',
      label: 'Open it',
      kind: 'number',
      unit: '%',
      hint: 'Your sending tool shows it.',
      start: '40',
    },
    { id: 'issues', label: 'Letters a month', kind: 'number', start: '4' },
    { id: 'ads', label: 'Ads in each', kind: 'number', start: '1' },
    {
      id: 'rate',
      label: 'Paid for 1,000 opens',
      kind: 'money',
      hint: 'What a brand pays you for one ad.',
      start: starts('25', '800'),
    },
    {
      id: 'paid',
      label: 'Readers who pay',
      kind: 'number',
      unit: '%',
      start: '2',
    },
    {
      id: 'price',
      label: 'They pay a month',
      kind: 'money',
      start: starts('5', '150'),
    },
    {
      id: 'fees',
      label: 'Fees on that',
      kind: 'number',
      unit: '%',
      start: '10',
    },
  ],
  work({ number, money }) {
    const [readers, issues, ads, rate, price] = [
      'readers',
      'issues',
      'ads',
      'rate',
      'price',
    ].map(number);
    const share = (id: string) => Math.min(100, number(id)) / 100;
    const opens = Math.floor(readers * share('open'));
    const fromAds = cents((opens / 1000) * rate * ads * issues);
    const paying = Math.floor(readers * share('paid'));
    const fromReaders = cents(paying * price * (1 - share('fees')));
    const total = cents(fromAds + fromReaders);
    const count = (many: number, one: string) =>
      `${writeNumber(many)} ${one}${many === 1 ? '' : 's'}`;
    return {
      label: 'A month',
      big: money(total),
      under: readers
        ? `${money(readers ? cents(total / readers) : 0)} for each reader`
        : 'Add how many people read it',
      parts: [
        { label: 'From ads', amount: fromAds, value: money(fromAds) },
        {
          label: 'From readers',
          amount: fromReaders,
          value: money(fromReaders),
          yours: true,
        },
      ],
      rows: [
        { label: 'Opens of one letter', value: writeNumber(opens) },
        { label: 'People who pay', value: writeNumber(paying) },
        {
          label: 'One ad is worth',
          value: money(cents((opens / 1000) * rate)),
        },
        { label: 'A year of this', value: money(cents(total * 12)) },
      ],
      note:
        fromReaders > fromAds
          ? 'Your readers are worth more to you than the ads. So write for them first, and take an ad only if you’d tell a friend about the thing.'
          : 'The numbers in the form are only a start. Put in your own from last month, and ask one brand what it would pay before you count on it.',
      copy: `${count(readers, 'reader')}, ${writeNumber(share('open') * 100)}% open it. About ${money(total)} a month.`,
      copyLabel: 'Copy the numbers',
      steps: [
        {
          title: 'Ads',
          how: `${writeNumber(opens)} opens, ${count(ads, 'ad')} in each of ${count(issues, 'letter')}, at ${money(rate)} for 1,000.`,
          value: money(fromAds),
        },
        {
          title: 'Readers who pay',
          how: `${count(paying, 'person').replace('persons', 'people')} at ${money(price)}, less the fees.`,
          value: money(fromReaders),
        },
        {
          title: 'A month',
          how: 'Both together, before tax and your own time.',
          value: money(total),
        },
      ],
      page: {
        group: 'shows',
        person: 'newsletter',
        layout: 'classic',
        sections: ['profile', 'form', 'links', 'note'],
        tagline: 'One letter, worth opening',
        made: {
          links: [
            'Read the last one',
            'The three people liked most',
            'Put an ad in it',
          ],
        },
      },
    };
  },
};
