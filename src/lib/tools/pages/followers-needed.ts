import type { ToolPage } from './types.ts';

export const followersNeededPage: ToolPage = {
  slug: 'followers-needed-calculator',
  group: 'fees',
  name: 'Followers needed calculator',
  line: 'How many it takes to earn what you want.',
  sample: 'For $1,000 a month',
  art: {
    things: 'phone+heart',
    scene: 'rays',
    paint: {
      bg: '#FFE066',
      surface: '#FFFDF0',
      text: '#24204A',
      accent: '#4B2FC9',
    },
  },
  title: 'How many followers do you need to earn money?',
  description:
    'Type what you’d like a month and what you sell. See how many followers that takes, and how the number falls with a higher price or a better page. Free.',
  lead: 'Type what you’d like to earn a month and what you sell. You see how many followers that takes, and how much a better price or a better page changes it.',
  how: {
    title: 'How it’s worked out',
    text: 'It goes backwards. From the money to the sales, from the sales to the people on your page, from those to the people who saw a post. The number at the end is a guess, so it’s a round one.',
  },
  guide: {
    before: 'You may need fewer than you think.',
    path: '/blog/guides/make-money-with-a-small-audience',
    title: 'How to earn from a small audience',
    after: 'is about exactly that.',
  },
  tips: {
    title: 'Easier than twice the followers',
    items: [
      {
        title: 'Make the link easy',
        text: 'If the post says “link in bio” and the bio has nine links, half of them give up. Put the thing you just talked about on top.',
      },
      {
        title: 'Raise the price once',
        text: 'Going from $25 to $35 can do what three thousand new followers would, and it takes one minute to try.',
      },
      {
        title: 'Talk about it more than once',
        text: 'You’re tired of it after two posts. Most followers haven’t seen it yet, because only a few see each one.',
      },
    ],
  },
  examples: {
    title: 'See a page with one thing on it',
    text: 'Two example pages built with Levuche. Small makers, one good thing to buy and no detours.',
    pages: ['digital/habit-hacker', 'coaching/focus-coach-fern'],
    all: { href: '/examples/digital', label: 'See all digital product pages' },
  },
  questions: {
    title: 'Questions about followers and money',
    items: [
      {
        question: 'Is there a number where it starts?',
        answer:
          'No. Someone with 800 followers who all bake can sell a cake course. Someone with 80,000 who came for one funny video may sell nothing.',
      },
      {
        question: 'How many followers see a post?',
        answer:
          'Often about one in ten, and sometimes far fewer. Your app shows it under each post, as reach. Take the middle one of your last nine.',
      },
      {
        question: 'Why do so few buy?',
        answer:
          'They’re on a phone, on a bus, with one thumb. Five in a hundred of the people who open a clear page is good. If it’s one, look at the page before you look for followers.',
      },
      {
        question: 'Does this work for ads and brand deals?',
        answer:
          'No, this is for selling something yourself. For a post that a brand pays for, use the sponsored post calculator.',
      },
    ],
  },
  related: [
    'digital-product-price-finder',
    'sponsored-post-rate-calculator',
    'engagement-rate-calculator',
    'launch-income-planner',
  ],
};
