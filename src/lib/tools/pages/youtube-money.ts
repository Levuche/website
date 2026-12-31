import type { ToolPage } from './types.ts';

export const youtubeMoneyPage: ToolPage = {
  slug: 'youtube-money-calculator',
  group: 'fees',
  name: 'YouTube money calculator',
  line: 'What your views pay, and the sales that match it.',
  sample: '50,000 views and some Shorts',
  art: {
    things: 'play button',
    scene: 'still',
    paint: {
      bg: '#FFE1DC',
      surface: '#FFF6F4',
      text: '#2B0A06',
      accent: '#B3261E',
    },
  },
  title: 'YouTube money calculator, Shorts included',
  description:
    'Work out what your YouTube views pay in a month and a year, long videos and Shorts apart, and how many sales of your own make the same. Free.',
  lead: 'Type your views and what you keep per 1,000. You see what the ads pay, and how many sales of your own make the same.',
  how: {
    title: 'How it’s worked out',
    text: 'Views, times what you keep for each 1,000. YouTube Studio calls that number RPM, and it’s what is left after YouTube takes its share. Shorts have their own number, because they pay far less.',
  },
  guide: {
    before: 'You don’t need more views to sell something.',
    path: '/blog/guides/make-money-with-a-small-audience',
    title: 'How to earn from a small audience with one page',
    after: 'starts with what to sell first.',
  },
  tips: {
    title: 'What the number depends on',
    items: [
      {
        title: 'Use your own RPM',
        text: 'Open YouTube Studio, then Analytics, then Revenue. Channels that share theirs say $1 to $12 for long videos and a few cents for Shorts. Money and business sit at the top, vlogs at the bottom.',
      },
      {
        title: 'Look at where people watch from',
        text: 'A view from one country can pay many times one from another. The same video with the same views can earn very different amounts.',
      },
      {
        title: 'Put your link in the first line',
        text: 'Under a video, people see only the start of the description. Say what they get there, and say it once in the video too.',
      },
    ],
  },
  examples: {
    title: 'See what a channel can sell',
    text: 'Two example pages built with Levuche. Each has small things made once, with the price in plain sight.',
    pages: ['digital/reel-recipes', 'digital/sound-kit-supply'],
    all: { href: '/examples/digital', label: 'See all digital product pages' },
  },
  questions: {
    title: 'Questions about YouTube money',
    items: [
      {
        question: 'What is RPM?',
        answer:
          'What you earn for every 1,000 views, after YouTube’s share. CPM is another number: it’s what advertisers pay for 1,000 ads, before that share.',
      },
      {
        question: 'Does every channel earn from ads?',
        answer:
          'No. A channel has to be in the YouTube Partner Program first, which asks for a number of subscribers and hours watched. Look up today’s numbers in YouTube Studio, under Earn. Selling something of your own has no such line to cross.',
      },
      {
        question: 'Why do Shorts pay so little?',
        answer:
          'Ads run between Shorts, not on them, and that money is shared by everyone who was watched. They’re good at finding new people, so give those people a link to press.',
      },
      {
        question: 'Is this what I’ll be paid?',
        answer:
          'It’s a sum, not a promise. YouTube Studio has the real amount, and tax isn’t taken off here.',
      },
      {
        question: 'Is this made by YouTube?',
        answer:
          'No. Levuche made it, and YouTube has no part in it. YouTube is a trademark of Google.',
      },
    ],
  },
  related: [
    'digital-product-price-finder',
    'media-kit-maker',
    'ugc-rate-calculator',
    'link-in-bio-page-maker',
  ],
};
