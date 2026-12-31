import { starts, type Calculator, type Line } from '../calculator.ts';
import { cents, upTo, writeNumber } from '../money.ts';

const STEP = 5;
/** Added when a brand may show the post as its own ad for a month. */
const ADS = 0.3;
/** Added when they ask for no work with anyone like them for a month. */
const ONLY = 0.25;
const STORY = 0.4;
const SET = 0.9;

/** What to ask a brand for one post: the work, and who will see it. */
export const sponsoredPost: Calculator = {
  form: 'What the brand asks for',
  preview: 'Your page with these rates',
  name: 'Your name',
  currencies: true,
  panel: { ground: '#FFC9D6', ink: '#3A0A1C' },
  fields: [
    {
      id: 'views',
      label: 'Views on a usual post',
      kind: 'number',
      hint: 'The middle one of your last ten.',
      start: '6000',
    },
    {
      id: 'reach',
      label: 'For each 1,000 views',
      kind: 'money',
      hint: 'More if your subject is narrow.',
      start: starts('25', '300', { gbp: '20' }),
    },
    {
      id: 'hours',
      label: 'Making the post',
      kind: 'number',
      unit: 'hours',
      hint: 'Emails and changes too.',
      start: '5',
    },
    {
      id: 'pay',
      label: 'Your pay an hour',
      kind: 'money',
      start: starts('30', '500', { gbp: '24' }),
    },
    {
      id: 'ads',
      label: 'They’ll also run it as an ad for a month',
      kind: 'tick',
      start: 'no',
      wide: true,
    },
    {
      id: 'only',
      label: 'I can’t work with others like them for a month',
      kind: 'tick',
      start: 'no',
      wide: true,
    },
  ],
  work({ number, on, money }) {
    const [views, reach, hours, pay] = ['views', 'reach', 'hours', 'pay'].map(
      number
    );
    const work = cents(hours * pay);
    const seen = cents((Math.floor(views) / 1000) * reach);
    const base = work + seen;
    const ads = on('ads') ? cents(base * ADS) : 0;
    const only = on('only') ? cents(base * ONLY) : 0;
    const price = upTo(base + ads + only, STEP);
    const story = upTo(price * STORY, STEP);
    const three = upTo(price * 3 * SET, STEP);
    const line = (label: string, amount: number): Line => ({
      label,
      amount,
      value: money(amount),
    });
    return {
      label: 'Ask for',
      big: money(price),
      under: views
        ? `For one post that about ${writeNumber(Math.floor(views))} people see`
        : 'Add how many views a post gets',
      parts: [
        { ...line('Making it', work), yours: true },
        line('Who sees it', seen),
        line('As their ad', ads),
        line('No others like them', only),
      ].filter(({ amount }, at) => at === 0 || amount > 0),
      rows: [
        { label: 'A story on its own', value: money(story) },
        { label: 'Three posts together', value: money(three) },
      ],
      note:
        views && seen < work
          ? 'Most of this is your work, not your reach. That’s fair: a brand gets a finished post it could never make itself. Say so when they ask.'
          : 'This is where to start, not a rule. If the first answer is a quick yes, ask the next brand for more.',
      copy: [
        `One post: ${money(price)}`,
        ...(ads ? ['With one month as your ad'] : []),
        ...(only ? ['With no one like you for a month'] : []),
        `A story: ${money(story)}`,
        `Three posts: ${money(three)}`,
      ].join('\n'),
      copyLabel: 'Copy it for the brand',
      steps: [
        {
          title: 'Making it',
          how: `${writeNumber(hours)} hours at ${money(pay)}: ideas, filming, editing and their changes.`,
          value: money(work),
        },
        {
          title: 'Who sees it',
          how: `${writeNumber(Math.floor(views))} views, at ${money(reach)} for each 1,000.`,
          value: money(seen),
        },
        {
          title: 'What else they want',
          how: 'A month as their own ad adds 30%. A month with nobody like them adds 25%.',
          value: money(ads + only),
        },
        {
          title: 'What to ask for',
          how: `Everything above, up to the next ${STEP}.`,
          value: money(price),
        },
      ],
      page: {
        group: 'beauty',
        person: 'stylist',
        layout: 'classic',
        sections: ['profile', 'list', 'gallery', 'form'],
        tagline: 'Things I wear, and brands I like',
        made: {
          goods: {
            title: 'For brands',
            button: 'Ask me',
            items: [
              {
                title: 'One post',
                text: 'With one round of changes',
                price: money(price),
              },
              { title: 'A story', text: 'Up for a day', price: money(story) },
              {
                title: 'Three posts',
                text: 'Over a month or two',
                price: money(three),
              },
            ],
          },
        },
      },
    };
  },
};
