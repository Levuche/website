import type { ToolPage } from './types.ts';

export const affiliateIncomePage: ToolPage = {
  slug: 'affiliate-income-calculator',
  group: 'fees',
  name: 'Affiliate income calculator',
  line: 'What links to other people’s things earn.',
  sample: '3,000 people, an 8% share',
  art: {
    things: 'cursor+cart',
    scene: 'still',
    paint: {
      bg: '#F2F2F2',
      surface: '#FFFFFF',
      text: '#121212',
      accent: '#D6001C',
    },
  },
  title: 'Affiliate income calculator for creators',
  description:
    'Type how many people see your links, press them and buy. See what a month earns you, what 100 presses are worth and what your own product would do. Free.',
  lead: 'Type how many people see your links, how many press one and how many buy. You see what a month earns you, and how few sales of something of your own would earn the same.',
  how: {
    title: 'How it’s worked out',
    text: 'Each step loses people: some press, a few of those buy, and some of that goes back. You get a share of what stays sold. That’s why the last number is so much smaller than the first.',
  },
  guide: {
    before: 'A small thing of your own can earn more than a hundred links.',
    path: '/blog/guides/digital-product-ideas',
    title: 'Ideas for a digital product',
    after: 'is a good place to look for one.',
  },
  tips: {
    title: 'Links people press',
    items: [
      {
        title: 'Only what you’ve used',
        text: 'Show the scratch on it. “I’ve dropped this twice” sells better than the photo from the shop.',
      },
      {
        title: 'One page, not twenty posts',
        text: 'People ask “where’s your lamp from?” a month after the video. Put everything on one page and answer with one link.',
      },
      {
        title: 'Say what’s bad about it',
        text: 'A pan that’s heavy is still a good pan. When you say so, people believe the rest.',
      },
    ],
  },
  examples: {
    title: 'See a page of recommended things',
    text: 'Two example pages built with Levuche. The things people ask about, each with a line on why.',
    pages: ['beauty/the-capsule-edit', 'travel/nomad-desk'],
    all: {
      href: '/examples/travel',
      label: 'See all travel and lifestyle pages',
    },
  },
  questions: {
    title: 'Questions about affiliate links',
    items: [
      {
        question: 'What share do shops pay?',
        answer:
          'From about 1% for electronics to 30% or more for software and courses. The shop’s own page for partners says it. Type that number, not one from a video.',
      },
      {
        question: 'Do I have to say it’s an affiliate link?',
        answer:
          'In many countries, yes, and close to the link. “I earn a little if you buy this” is enough and easy to say.',
      },
      {
        question: 'Why do so few people buy?',
        answer:
          'They’re looking, or they buy later on another device and the shop doesn’t count it. A few in a hundred is normal.',
      },
      {
        question: 'Is it better to sell my own thing?',
        answer:
          'You keep more of each sale and you do more work. Many people do both: links for what others make well, and one thing that only they can make.',
      },
    ],
  },
  related: [
    'digital-product-price-finder',
    'followers-needed-calculator',
    'youtube-money-calculator',
    'campaign-link-builder',
  ],
};
