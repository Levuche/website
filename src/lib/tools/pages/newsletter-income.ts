import type { ToolPage } from './types.ts';

export const newsletterIncomePage: ToolPage = {
  slug: 'newsletter-income-calculator',
  group: 'fees',
  name: 'Newsletter income calculator',
  line: 'What a list earns, from ads and readers.',
  sample: '2,000 readers, four letters a month',
  art: {
    things: 'letter+envelope',
    scene: 'still',
    paint: {
      bg: '#FBF4E6',
      surface: '#FFFFFF',
      text: '#26201A',
      accent: '#AD3B21',
    },
  },
  title: 'Newsletter income calculator',
  description:
    'Type your readers, how many open it, your ads and the readers who pay. See what a month brings in, what one ad is worth and what each reader earns you.',
  lead: 'Type how many people read you and how many open what you send. You see what a month brings in from ads and from readers who pay, and what one ad in it is worth.',
  how: {
    title: 'How it’s worked out',
    text: 'Brands pay by the thousand opens, so the ads follow how many people open a letter, not how long the list is. Readers who pay are counted apart, with the fees taken off.',
  },
  guide: {
    before: 'A short list can pay, too.',
    path: '/blog/guides/make-money-with-a-small-audience',
    title: 'How to earn from a small audience',
    after: 'has ways that need no ads.',
  },
  tips: {
    title: 'More from the same list',
    items: [
      {
        title: 'Take out who never opens',
        text: 'It hurts to delete 400 names. After that more of your letters reach the inbox, and a brand sees a better number.',
      },
      {
        title: 'Sell a month, not one ad',
        text: 'Four small mentions work better than one big one, and you write one message to the brand and not four.',
      },
      {
        title: 'Put a sign-up where people already are',
        text: 'A page with one box and one reason beats a link to the archive. Say what they get and how often.',
      },
    ],
  },
  examples: {
    title: 'See a sign-up page',
    text: 'Two example pages built with Levuche. One reason to join, one box and the last letters to look at.',
    pages: ['writers/lantern-letters', 'writers/dear-future-me'],
    all: {
      href: '/examples/writers',
      label: 'See all podcast and writing pages',
    },
  },
  questions: {
    title: 'Questions about newsletter income',
    items: [
      {
        question: 'What do brands pay for 1,000 opens?',
        answer:
          'It changes a lot with the subject. A list of dentists is worth far more than a list of people who like jokes. Ask someone with a list like yours, or name a price and see who says yes.',
      },
      {
        question: 'Can I trust the open rate?',
        answer:
          'Not to the last digit. Some mail apps open every letter by themselves, so the real number is lower. Clicks are harder to fake, so look at those too.',
      },
      {
        question: 'How many readers pay, usually?',
        answer:
          'A few in a hundred of those who read for free, if you’re good. Start with 1 or 2 here. If it’s more, you’ll be glad you planned small.',
      },
      {
        question: 'When should I start with ads?',
        answer:
          'When you’d know what to put in one. Before that, sell something small of your own. You learn who’s reading, and you keep all of it.',
      },
    ],
  },
  related: [
    'podcast-income-calculator',
    'sponsored-post-rate-calculator',
    'membership-price-calculator',
    'free-download-ideas',
  ],
};
