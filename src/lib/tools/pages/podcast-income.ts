import type { ToolPage } from './types.ts';

export const podcastIncomePage: ToolPage = {
  slug: 'podcast-income-calculator',
  group: 'fees',
  name: 'Podcast income calculator',
  line: 'Ads, listeners who help, and the costs.',
  sample: '800 plays an episode',
  art: {
    things: 'headphones',
    scene: 'rays',
    paint: {
      bg: '#FFD9A0',
      surface: '#FFF7EA',
      text: '#2C1608',
      accent: '#B23A0E',
    },
  },
  title: 'Podcast income calculator for small shows',
  description:
    'Type the plays of an episode, your ads and the listeners who pay. See what a month brings in, what one ad is worth, and if the show pays for itself.',
  lead: 'Type how many people hear an episode and how many ads you sell. You see what a month brings in, what one ad is worth, and if the show pays for its own costs.',
  how: {
    title: 'How it’s worked out',
    text: 'An ad is paid by the thousand plays. You won’t sell every one, so only the share you do sell counts. Then come listeners who pay a little each month, and the costs go off at the end.',
  },
  guide: {
    before: 'You don’t need a big show to earn from it.',
    path: '/blog/guides/make-money-with-a-small-audience',
    title: 'How to earn from a small audience',
    after: 'shows how people do.',
  },
  tips: {
    title: 'For a show that’s still small',
    items: [
      {
        title: 'Ask the shop you talk about',
        text: 'The bookshop two streets from your listeners pays for one episode sooner than a big brand does, and it answers its own email.',
      },
      {
        title: 'Count plays after 30 days',
        text: 'On the first day everybody looks small. Brands ask for the number after a month, so write that one down for each episode.',
      },
      {
        title: 'Say thank you by name',
        text: 'Read out who helped this month. It costs a minute, and it’s why the next three people do it.',
      },
    ],
  },
  examples: {
    title: 'See a show’s page',
    text: 'Two example pages built with Levuche. The newest episode, where to listen and how to help.',
    pages: ['writers/the-money-diaries-pod', 'writers/the-cricket-pod'],
    all: {
      href: '/examples/writers',
      label: 'See all podcast and writing pages',
    },
  },
  questions: {
    title: 'Questions about podcast income',
    items: [
      {
        question: 'How many plays do I need for ads?',
        answer:
          'Many ad networks ask for thousands an episode. A business you know may say yes at three hundred, if its customers are the ones listening.',
      },
      {
        question: 'Is a play the same as a listener?',
        answer:
          'No. One person can play an episode on two devices, and an app can load it and never start. It’s still the number everyone uses, so use it the same way each time.',
      },
      {
        question: 'What if I don’t want ads?',
        answer:
          'Put 0 there. A show can be paid by listeners, by live evenings, or by the work it brings you. For many small shows the last one is worth the most.',
      },
      {
        question: 'Should I count my own hours?',
        answer:
          'Yes, once. Add them to the costs and look. It’s fine if the answer is “it’s a hobby”, as long as you know.',
      },
    ],
  },
  related: [
    'podcast-name-ideas',
    'newsletter-income-calculator',
    'media-kit-maker',
    'words-to-minutes-calculator',
  ],
};
