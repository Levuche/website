import type { ToolPage } from './types.ts';

export const membershipPricePage: ToolPage = {
  slug: 'membership-price-calculator',
  group: 'prices',
  name: 'Membership price calculator',
  line: 'A month of your club, and a year.',
  sample: 'A club of 60 people',
  art: {
    things: 'key',
    scene: 'color',
    paint: {
      bg: '#DCD6F7',
      surface: '#F8F6FF',
      text: '#221A45',
      accent: '#5B3CC4',
    },
  },
  title: 'Membership price calculator for clubs',
  description:
    'Type your hours, your tools and the members you expect. Get a price for a month and for a year, and how many have to join to make up for those who leave.',
  lead: 'Type what a month of your club takes and how many members you expect. You get a price for a month and a year, and you see how many new people it takes to stand still.',
  how: {
    title: 'How it’s worked out',
    text: 'A month has a cost, in hours and tools, and the members share it. Profit and fees go on top. People leave every month, so it also shows how many have to join to keep the number where it is.',
  },
  guide: {
    before: 'A club can start with twelve people.',
    path: '/blog/guides/make-money-with-a-small-audience',
    title: 'How to earn from a small audience',
    after: 'shows how others began.',
  },
  tips: {
    title: 'What keeps people in',
    items: [
      {
        title: 'A day, not a promise',
        text: '“The first Tuesday, seven o’clock” is something people plan around. “Regular live sessions” is something they forget to come to.',
      },
      {
        title: 'Greet them by name',
        text: 'Write two lines to each new member yourself. In a club of sixty it takes ten minutes a month, and nobody else does it.',
      },
      {
        title: 'Ask in month two',
        text: 'People often decide early whether they’ll stay. “What did you hope to find here?” in the second month tells you what to change.',
      },
    ],
  },
  examples: {
    title: 'See a club’s page',
    text: 'Two example pages built with Levuche. What a month holds, what it costs and one button to join.',
    pages: ['writers/book-club-bina', 'fitness/the-6-am-crew'],
    all: {
      href: '/examples/fitness',
      label: 'See all fitness and wellness pages',
    },
  },
  questions: {
    title: 'Questions about membership prices',
    items: [
      {
        question: 'Should there be three levels?',
        answer:
          'Not at first. One price is easy to say and easy to run. Add a second one when people ask you for something the first doesn’t have.',
      },
      {
        question: 'How big a discount for a year?',
        answer:
          'Two months free is common, so a year costs ten months. You get the money at once and people stay longer, which is worth that much.',
      },
      {
        question: 'Is 5% leaving each month a lot?',
        answer:
          'It’s one in twenty, and it adds up: over a year nearly half are gone. If you’re under it, good. If you’re far over, look at the first month they have with you.',
      },
      {
        question: 'I expect ten members. The price comes out high. What now?',
        answer:
          'Do less in a month. One call and one letter for ten people can work. The same hours as for sixty can’t.',
      },
    ],
  },
  related: [
    'newsletter-income-calculator',
    'course-price-calculator',
    'coaching-price-calculator',
    'monthly-or-pay-once',
  ],
};
