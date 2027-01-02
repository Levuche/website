import type { ToolPage } from './types.ts';

export const freebieIdeasPage: ToolPage = {
  slug: 'free-download-ideas',
  group: 'words',
  name: 'Free download ideas',
  line: 'Something small to give for an email.',
  sample: 'With the words to put beside it',
  art: {
    things: 'gift',
    scene: 'rays',
    paint: {
      bg: '#C8E6C9',
      surface: '#F6FFF4',
      text: '#1F2A14',
      accent: '#B3370F',
    },
  },
  title: 'Lead magnet ideas: free downloads for your list',
  description:
    'Pick your trade and get five lead magnet ideas you can finish in an afternoon, with words for the page and for the message after. Free, no account.',
  lead: 'Pick your kind of work and say what you sell. You get five small things to give away for an email address, the words for the page, and a message for three days later.',
  how: {
    title: 'Where the ideas come from',
    text: 'From what people ask for in each trade: a size chart, a plan for a week, a card for the fridge. Each one fits on a page or two, because the short ones are the ones that get used.',
  },
  guide: {
    before: 'Later you can sell the bigger one.',
    path: '/blog/guides/digital-product-ideas',
    title: 'Ideas for a digital product',
    after: 'goes on from here.',
  },
  tips: {
    title: 'What makes someone type their email',
    items: [
      {
        title: 'It solves tonight',
        text: '“Five dinners for this week” gets the email. “My newsletter about food” gets a maybe later.',
      },
      {
        title: 'Show a corner of it',
        text: 'A picture of the page, a little tilted, with real words on it. People want to see that it exists.',
      },
      {
        title: 'Ask for the email only',
        text: 'Each extra box sends people away. You can ask for the name in the second letter, when they know you.',
      },
    ],
  },
  examples: {
    title: 'See one on a page',
    text: 'Two example pages built with Levuche. One free thing, one box, and what there is to buy below.',
    pages: ['food/batch-and-bowl', 'digital/study-notes-hub'],
    all: { href: '/examples/food', label: 'See all food pages' },
  },
  questions: {
    title: 'Questions about free downloads',
    items: [
      {
        question: 'Why give something away at all?',
        answer:
          'Because a follower belongs to the app and an email address stays with you. When you launch something, the people on your list are the ones who buy.',
      },
      {
        question: 'Does it have to look perfect?',
        answer:
          'No. It has to be easy to read and right. A plain page with good words is printed and used. A beautiful one with nothing in it is deleted.',
      },
      {
        question: 'May I write to them after that?',
        answer:
          'Only if you said so and they agreed. Many countries have rules on that. Every letter needs an easy way to stop.',
      },
      {
        question: 'Which of the five is best?',
        answer:
          'The one you’ve explained most often this month. If nobody ever asked for it, it’s a nice idea and not a free download.',
      },
    ],
  },
  related: [
    'digital-product-price-finder',
    'link-in-bio-page-maker',
    'newsletter-income-calculator',
    'launch-income-planner',
  ],
};
