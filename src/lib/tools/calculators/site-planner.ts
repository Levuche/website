import type { SectionId } from '../../home/people.ts';
import type { GroupId } from '../../home/niches/index.ts';
import type { Calculator } from '../calculator.ts';

type Part = readonly [title: string, what: string];
type Plan = {
  label: string;
  first: string;
  parts: readonly Part[];
  group: GroupId;
  person: string;
  sections: readonly SectionId[];
};

const PLANS: Record<string, Plan> = {
  shop: {
    label: 'I sell things',
    first: 'What it is, a picture and the price',
    parts: [
      [
        'Who you are',
        'Your name, a line on what you sell and where you send it.',
      ],
      [
        'The one thing to buy',
        'Your best seller, large, with its price and a button.',
      ],
      ['The others', 'Three to eight more, each with a price.'],
      ['How it gets there', 'Days, countries and what sending costs.'],
      ['What people say', 'Two real sentences with a first name.'],
      ['Questions', 'Sending back, sizes, gifts.'],
      ['A box for their email', 'For the people who aren’t ready yet.'],
    ],
    group: 'crafts',
    person: 'crochet',
    sections: ['profile', 'links', 'gallery', 'faq', 'form'],
  },
  book: {
    label: 'People book time with me',
    first: 'What you do, what it costs and a time to pick',
    parts: [
      ['Who you are', 'Your name, what you do and your town.'],
      [
        'The usual booking',
        'How long, what’s in it, the price and a button to pick a time.',
      ],
      ['Your price list', 'The five things people ask for.'],
      ['Your work', 'Four to six pictures, the newest first.'],
      ['Where and when', 'The address, the hours, where to park.'],
      ['Questions', 'Being late, canceling, what to bring.'],
    ],
    group: 'beauty',
    person: 'hair-stylist',
    sections: ['profile', 'links', 'gallery', 'faq', 'form'],
  },
  local: {
    label: 'I have a place people visit',
    first: 'Where it is and if it’s open now',
    parts: [
      ['Name and one line', 'What you are, in words a stranger gets.'],
      ['Hours and address', 'At the top, because that’s why most people come.'],
      ['What there is', 'The menu or the shelf, with prices.'],
      ['Pictures', 'The door, so they find it, and the best table.'],
      ['Call or write', 'One button for a table or a question.'],
      ['Reviews', 'A link to where people leave one.'],
    ],
    group: 'local',
    person: 'cafe',
    sections: ['profile', 'links', 'gallery', 'faq', 'form'],
  },
  teach: {
    label: 'I teach or coach',
    first: 'What people can do afterwards',
    parts: [
      ['Who you help', 'One line: for whom, and with what.'],
      ['What changes', 'What they can do after a month.'],
      ['How it works', 'Three steps from the first call to the last lesson.'],
      ['The first lesson', 'Its price, its length and a button.'],
      ['Who you are', 'Short, with why you do this.'],
      ['What students say', 'With what they were stuck on before.'],
      ['Questions', 'Online or not, books, missed lessons.'],
    ],
    group: 'learning',
    person: 'math-tutor',
    sections: ['profile', 'links', 'faq', 'gallery', 'form'],
  },
  follow: {
    label: 'People follow me',
    first: 'The thing you just talked about',
    parts: [
      [
        'Name and one line',
        'The same photo as in the app, so they know they’re right.',
      ],
      ['Today’s link', 'What the last video was about, on top.'],
      ['Your own thing', 'A guide, a print, a call. With its price.'],
      ['Three more links', 'Not nine. The rest can go on a second page.'],
      ['A box for their email', 'Because the app can change tomorrow.'],
      ['For brands', 'Your numbers, or a link to them.'],
    ],
    group: 'online',
    person: 'social-media',
    sections: ['profile', 'links', 'gallery', 'form'],
  },
  work: {
    label: 'I want to be hired',
    first: 'What you do and that you’re free',
    parts: [
      ['Name, job, town', 'And from when you’re free.'],
      ['Three works', 'The kind you want more of, with your part in each.'],
      ['What you’re hired for', 'Three things, each in a sentence.'],
      ['How you work', 'What happens in week one.'],
      ['A price to start from', '“From” is enough. It saves everyone a call.'],
      ['Write to me', 'One button, and how fast you answer.'],
    ],
    group: 'online',
    person: 'web-designer',
    sections: ['profile', 'gallery', 'links', 'note', 'form'],
  },
};

/** What goes on a one-page site, from top to bottom, and what to write. */
export const sitePlanner: Calculator = {
  form: 'Your page',
  preview: 'Your page in that order',
  name: 'Your name or your business’s',
  currencies: false,
  sample: 'Part by part, in order',
  panel: { ground: '#FFCFA8', ink: '#3A1A0B' },
  fields: [
    {
      id: 'kind',
      label: 'What it’s for',
      kind: 'choice',
      wide: true,
      start: 'shop',
      options: Object.entries(PLANS).map(
        ([id, { label }]) => [id, label] as const
      ),
    },
    {
      id: 'do',
      label: 'The one thing visitors should do',
      kind: 'words',
      longest: 40,
      wide: true,
      hint: '“Order a blanket”, “book a cut”.',
      start: 'order a blanket',
    },
  ],
  work({ text, name }) {
    const plan = PLANS[text('kind')] ?? PLANS.shop;
    const act = text('do').replace(/[.!\s]+$/, '');
    const parts = plan.parts.map(([title, what], at) => ({
      label: `${at + 1}. ${title}`,
      note: what,
      value: '',
    }));
    const written = plan.parts.map(
      ([title, what], at) => `${at + 1}. ${title}: ${what}`
    );
    return {
      label: 'On top, before anyone scrolls',
      words: true,
      big: plan.first,
      under: act
        ? `And a button: “${act.charAt(0).toUpperCase() + act.slice(1)}”`
        : 'And one button',
      lists: [{ title: 'From top to bottom', items: parts }],
      note: `${plan.parts.length} parts are a lot for the first day. Write the first three, put the page up, and add one each week. A short page that exists beats a long one in your head.`,
      copy: [
        name || 'My page',
        ...(act ? [`The button: ${act}`] : []),
        '',
        ...written,
      ].join('\n'),
      copyLabel: 'Copy the plan',
      advice: true,
      steps: [
        {
          title: 'Decide what they should do',
          how: 'One thing. Every part of the page either helps with that or can go.',
        },
        {
          title: 'Show the button twice',
          how: 'Once near the top for those who know, once at the end for those who needed to read.',
        },
        {
          title: 'Read it on a phone, standing up',
          how: 'That’s how most people will. If you get bored, so do they, and you know which part it was.',
        },
        {
          title: 'Ask someone who doesn’t know you',
          how: '“What do I sell, and what does it cost?” If they need more than ten seconds, move that up.',
        },
      ],
      page: {
        group: plan.group,
        person: plan.person,
        layout: 'classic',
        sections: plan.sections,
        tagline: act
          ? act.charAt(0).toUpperCase() + act.slice(1)
          : 'All of it on one page',
        made: {
          ...(act
            ? { button: act.charAt(0).toUpperCase() + act.slice(1) }
            : {}),
          links: [
            act ? act.charAt(0).toUpperCase() + act.slice(1) : 'Prices',
            'How it works',
            'Ask me',
          ],
        },
      },
    };
  },
};
