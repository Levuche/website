import type { ToolPage } from './types.ts';

export const brandPitchPage: ToolPage = {
  slug: 'brand-pitch-email',
  group: 'words',
  name: 'Brand pitch email writer',
  line: 'A short email to a brand you like.',
  sample: 'And one reminder, a week later',
  art: {
    things: 'envelope',
    scene: 'close',
    paint: {
      bg: '#E4DCCB',
      surface: '#FBF8F1',
      text: '#262018',
      accent: '#7D3C1E',
    },
  },
  title: 'Brand collaboration email writer for creators',
  description:
    'Name the brand, what you make, one thing that worked and one idea. Get a short collaboration email, a subject for it and a kind reminder. Free to copy.',
  lead: 'Name the brand, what you make and one idea for them. You get a short email with a subject, and a kind reminder to send a week later if nobody answers.',
  how: {
    title: 'Why it’s so short',
    text: 'The person who reads it has forty others. So it says who you are, one idea, one proof and one question, and then it stops. The numbers and the prices wait on your page.',
  },
  guide: {
    before: 'You don’t need to be big to write one.',
    path: '/blog/guides/make-money-with-a-small-audience',
    title: 'How to earn from a small audience',
    after: 'explains why.',
  },
  tips: {
    title: 'What brands answer',
    items: [
      {
        title: 'Find the person',
        text: 'Look who posts for the brand or who signs its newsletter. “Hi Priya” gets read, “To whom it may concern” gets filed.',
      },
      {
        title: 'Write in their quiet month',
        text: 'A gift shop plans December in August. If you write in December, everything is decided and everyone is packing boxes.',
      },
      {
        title: 'Send three, not thirty',
        text: 'Three you’d really like to work with, each with its own idea. Thirty the same are noticed, since these people know each other.',
      },
    ],
  },
  examples: {
    title: 'See the page behind the email',
    text: 'Two example pages built with Levuche. The work, the numbers and how to get in touch.',
    pages: ['beauty/holly-and-hue', 'travel/weekend-wild'],
    all: {
      href: '/examples/travel',
      label: 'See all travel and lifestyle pages',
    },
  },
  questions: {
    title: 'Questions about writing to brands',
    items: [
      {
        question: 'I only have 1,200 followers. Will they laugh?',
        answer:
          'Small brands won’t. If your 1,200 are the people who buy tea towels, that’s worth more to a tea towel maker than a big crowd that doesn’t cook.',
      },
      {
        question: 'Do I put my price in the email?',
        answer:
          'Not in the first one. When they ask, send your media kit or your page, with a number on it. Then you’re not guessing under pressure.',
      },
      {
        question: 'Email or a message in the app?',
        answer:
          'Email, if you can find an address. Messages from strangers land in a second inbox that nobody opens. A message can say “I’ve just sent you an email”.',
      },
      {
        question: 'What if they offer products and no money?',
        answer:
          'That can be fine once, for something you’d have bought. Say what you’d do for the product, make it less than what you’d do for money, and write both down.',
      },
    ],
  },
  related: [
    'media-kit-maker',
    'sponsored-post-rate-calculator',
    'ugc-rate-calculator',
    'ad-and-affiliate-label-maker',
  ],
};
