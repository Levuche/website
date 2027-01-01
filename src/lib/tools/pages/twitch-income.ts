import type { ToolPage } from './types.ts';

export const twitchIncomePage: ToolPage = {
  slug: 'twitch-income-calculator',
  group: 'fees',
  name: 'Twitch income calculator',
  line: 'Subs, Bits, ads and tips in one sum.',
  sample: '40 subs, some Bits and tips',
  art: {
    things: 'controller+piggy bank',
    scene: 'color',
    paint: {
      bg: '#DCC9FF',
      surface: '#FFFFFF',
      text: '#1F0A4A',
      accent: '#6A00F4',
    },
  },
  title: 'Twitch income calculator for streamers',
  description:
    'Type your subs, Prime subs, Bits, ads and tips and see what a month on Twitch brings, what it is for each hour live, and what one more sub adds. Free.',
  lead: 'Type your subs, Bits, ads and tips. You see what the month brings, what that is for each hour live, and what a bigger share would change.',
  how: {
    title: 'What counts for how much',
    text: 'A first-tier sub is $5.99 on the web in the United States, and half of that is yours at the start. With 100 Plus Points it’s 60%, with 300 it’s 70%. A Prime sub pays $2.25, and a Bit one cent.',
  },
  guide: {
    before: 'The stream ends at eleven.',
    path: '/blog/guides/digital-product-ideas',
    title: 'Ideas for things to sell as a file',
    after: 'has things that sell while you sleep.',
  },
  tips: {
    title: 'For more than subs',
    items: [
      {
        title: 'Have a page for the other 160 hours',
        text: 'People find you when you aren’t live. Give them the times, the best clip and a way to hear from you.',
      },
      {
        title: 'Sell what you’ve already made',
        text: 'Overlays, settings, a guide to that one level. You’ve done the work, and it’s asked for in chat each week.',
      },
      {
        title: 'Count the hours',
        text: 'The number for each hour live is the honest one. If it’s small, stream less and make one good thing.',
      },
    ],
  },
  examples: {
    title: 'See pages for people with an audience',
    text: 'Two example pages built with Levuche. When they’re on, what they use, and how to support them.',
    pages: ['music/dj-monsoon', 'digital/sound-kit-supply'],
    all: { href: '/examples/music', label: 'See all music pages' },
  },
  questions: {
    title: 'Questions about Twitch money',
    items: [
      {
        question: 'What are Plus Points?',
        answer:
          'Twitch gives one for each paid sub of the first tier, two for the second and six for the third. Gifts and Prime subs give none. Hold 100 for three months, and your share goes up.',
      },
      {
        question: 'When is it paid out?',
        answer: 'Around the middle of the next month, once you have $50.',
      },
      {
        question: 'Why is my real number lower?',
        answer:
          'Subs from the app and from countries with lower prices bring less, and taxes and card fees go off before your share is taken.',
      },
      {
        question: 'Do I need to be a partner?',
        answer:
          'No. Affiliates earn from subs, Bits and ads, too, and since 2024 they can get the bigger share.',
      },
    ],
  },
  related: [
    'youtube-money-calculator',
    'membership-price-calculator',
    'followers-needed-calculator',
    'digital-product-price-finder',
  ],
};
