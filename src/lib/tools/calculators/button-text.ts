import { starts, type Calculator } from '../calculator.ts';
import { bare } from '../words.ts';

type Goal = {
  label: string;
  lines: (thing: string, price: string) => (string | false)[];
  under: string;
};

const GOALS: Record<string, Goal> = {
  buy: {
    label: 'Buy it',
    lines: (t, p) => [
      t && `Get the ${t}`,
      p && `Get it for ${p}`,
      'Send me one',
      t && `I want the ${t}`,
      'Order yours today',
      'Add it to my shelf',
      'Get it before Friday',
      'See what’s inside',
    ],
    under: 'Under it: “You get it right after you pay.”',
  },
  book: {
    label: 'Book a time',
    lines: (t, p) => [
      'Pick a time',
      t && `Book my ${t}`,
      p && `Book it for ${p}`,
      'See what’s free this week',
      'Save my seat',
      'Find a day that suits me',
      'Talk to me first',
      'Hold my date',
    ],
    under: 'Under it: “Free to cancel until the day before.”',
  },
  join: {
    label: 'Leave their email',
    lines: (t) => [
      'Send it to me',
      t && `Send me the ${t}`,
      'Yes, write to me',
      'Get the next one',
      'Read along for free',
      'Put me on the list',
      'Start with the first one',
      'Tell me when it’s out',
    ],
    under: 'Under it: “One letter a week. Leave any time.”',
  },
  write: {
    label: 'Write or call',
    lines: (t) => [
      'Ask me anything',
      t && `Ask about the ${t}`,
      'Tell me what you need',
      'Get a price today',
      'Write to me',
      'Call me, I pick up',
      'Send me a photo of it',
      'Is your date free? Ask',
    ],
    under: 'Under it: “I answer the same day.”',
  },
  look: {
    label: 'Look further',
    lines: (t) => [
      'See the prices',
      t && `Look at the ${t}`,
      'Show me more like this',
      'Read the whole story',
      'See it on someone',
      'Watch how it’s made',
      'What people say about it',
      'Try it first',
    ],
    under: 'Under it: how long it takes, such as “Two minutes to read.”',
  },
};

/** Words for a button, by what should happen when someone presses it. */
export const buttonText: Calculator = {
  form: 'Your button',
  preview: 'The first one on your page',
  name: 'Your name or your shop’s',
  currencies: true,
  sample: '8 to pick from',
  panel: { ground: '#FF8FB1', ink: '#3D0016' },
  fields: [
    {
      id: 'goal',
      label: 'When they press it, they …',
      kind: 'choice',
      wide: true,
      start: 'buy',
      options: Object.entries(GOALS).map(
        ([id, { label }]) => [id, label] as const
      ),
    },
    {
      id: 'thing',
      label: 'What it’s about, in a word or two',
      kind: 'words',
      longest: 30,
      wide: true,
      hint: 'So that it reads on from “Get the …”.',
      start: 'candy box',
    },
    {
      id: 'price',
      label: 'The price, if there is one',
      kind: 'money',
      start: starts('18', '450'),
      wide: true,
    },
  ],
  work({ text, number, money }) {
    const goal = GOALS[text('goal')] ?? GOALS.buy;
    const thing = bare(text('thing')).replace(/^(the|an?|my|your)\s+/i, '');
    const price = number('price') ? money(number('price')) : '';
    const lines = goal
      .lines(thing, price)
      .filter((one): one is string => Boolean(one));
    const line = (label: string) => ({
      label,
      note: label.length > 24 ? 'Long for a phone' : undefined,
      value: '',
      copy: label,
    });
    return {
      label: 'On the button',
      words: true,
      big: lines[0],
      under: goal.under,
      lists: [{ title: 'All of them', items: lines.map(line) }],
      note: 'Read it with “I want to” in front. “I want to see what’s free this week” works. “I want to submit” doesn’t, and nobody has ever wanted to.',
      copy: lines.join('\n'),
      copyLabel: 'Copy all of them',
      advice: true,
      steps: [
        {
          title: 'Say what happens next',
          how: '“Pick a time” opens a calendar and everyone knows it. “Continue” could open anything.',
        },
        {
          title: 'Two to four words',
          how: 'More than that breaks into two lines on a phone, and a button with two lines looks like a box of text.',
        },
        {
          title: 'One main button on a page',
          how: 'You can show it twice, at the top and the bottom. Two different ones side by side make people think about buttons.',
        },
        {
          title: 'Put the worry right under it',
          how: 'What stops them is small: the price, the time it takes, or if they can get out of it. One line answers that.',
        },
      ],
      page: {
        group: 'food',
        person: 'candy',
        layout: 'classic',
        sections: ['profile', 'product', 'gallery', 'form'],
        tagline: 'Small batches, every Friday',
        title: thing ? `The ${thing}` : 'This week’s box',
        body: 'Made this morning. Gone by the weekend.',
        made: { price: price || money(18), button: lines[0] },
      },
    };
  },
};
