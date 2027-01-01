import type { ToolPage } from './types.ts';

export const tiktokMoneyPage: ToolPage = {
  slug: 'tiktok-money-calculator',
  group: 'fees',
  name: 'TikTok money calculator',
  line: 'What views may pay, and what a product would.',
  sample: '400,000 views',
  art: {
    things: 'phone+piggy bank',
    scene: 'color',
    paint: {
      bg: '#FFC4D9',
      surface: '#FFFFFF',
      text: '#2B0415',
      accent: '#A3124F',
    },
  },
  title: 'TikTok money calculator',
  description:
    'Type your TikTok views and see what a month may pay from the Creator Rewards Program, how many views count, and how many sales would bring the same. Free.',
  lead: 'Type your views in a month. You see about what TikTok may pay for them, and how many sales of your own thing would bring as much.',
  how: {
    title: 'Why it’s a range',
    text: 'TikTok says which videos it pays for, and not how much. So this uses what people report in 2026: 40 cents to a dollar for 1,000 views that count. About half of all views do. If you know your own number, type it in.',
  },
  guide: {
    before: 'Views stop, products don’t.',
    path: '/blog/guides/make-money-with-a-small-audience',
    title: 'How to earn from a small audience',
    after: 'shows how people make the change.',
  },
  tips: {
    title: 'More from the same views',
    items: [
      {
        title: 'Make them over a minute',
        text: 'Shorter videos aren’t in the program, however many people watch.',
      },
      {
        title: 'Say the thing you sell, once',
        text: 'In the middle, when they’re interested. Not at the end, when they’ve gone.',
      },
      {
        title: 'Look at your own rate each month',
        text: 'It’s in TikTok Studio. Topics such as money and tools pay more than dances.',
      },
    ],
  },
  examples: {
    title: 'See what a video can sell',
    text: 'Two example pages built with Levuche. One product, and one press from the bio.',
    pages: ['digital/reel-recipes', 'beauty/glow-by-zara'],
    all: {
      href: '/examples/beauty',
      label: 'See all beauty and fashion pages',
    },
  },
  questions: {
    title: 'Questions about TikTok’s pay',
    items: [
      {
        question: 'Who can join the program?',
        answer:
          'People over 18 with 10,000 followers and 100,000 views in the last 30 days, in the countries TikTok lists. India isn’t on that list, since TikTok isn’t available there.',
      },
      {
        question: 'Which views count?',
        answer:
          'Those on original videos over a minute, from people who watch for a while and are new to that video. The app shows how many.',
      },
      {
        question: 'What about gifts and brand deals?',
        answer:
          'They aren’t in here. For a brand, use our sponsored post rate calculator.',
      },
      {
        question: 'Is this what TikTok will pay me?',
        answer:
          'No, it’s a guess from what others report. Use it to compare, not to plan the rent.',
      },
    ],
  },
  related: [
    'youtube-money-calculator',
    'sponsored-post-rate-calculator',
    'followers-needed-calculator',
    'tiktok-bio-ideas',
  ],
};
