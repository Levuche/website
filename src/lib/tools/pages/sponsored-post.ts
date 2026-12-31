import type { ToolPage } from './types.ts';

export const sponsoredPostPage: ToolPage = {
  slug: 'sponsored-post-rate-calculator',
  group: 'prices',
  name: 'Sponsored post rate calculator',
  line: 'What to ask a brand for one post on your page.',
  sample: '6,000 views and five hours of work',
  art: {
    things: 'camera',
    scene: 'still',
    paint: {
      bg: '#FFC9D6',
      surface: '#FFF3F6',
      text: '#3A0A1C',
      accent: '#A8124B',
    },
  },
  title: 'Sponsored post rate calculator for creators',
  description:
    'A brand asks what you charge for a post. Work it out from your views and your hours, with ads and “nobody else” on top, and copy it into your reply.',
  lead: 'A brand writes and asks what you charge. Work it out from the hours the post takes and the people who see it, and copy it into your answer.',
  how: {
    title: 'How the rate is worked out',
    text: 'Two things are paid for: your work, which is the same with a hundred followers or a million, and the people who see it. It goes by views, not followers, because that’s what the brand gets.',
  },
  guide: {
    before: 'You don’t need a big page for this.',
    path: '/blog/guides/make-money-with-a-small-audience',
    title: 'How to earn from a small audience with one page',
    after: 'has other ways, too.',
  },
  tips: {
    title: 'In the first email from a brand',
    items: [
      {
        title: 'Ask for their budget before you say yours',
        text: '“What have you set aside for this?” costs nothing. Some will tell you, and it can be more than you’d have asked.',
      },
      {
        title: 'Say no to pay by the sale only',
        text: 'If they’re sure it will sell, they can pay for the post and give you a share on top. If they aren’t, why would you be?',
      },
      {
        title: 'Mark it as an ad',
        text: 'Most countries want it said clearly, and so do the apps. A brand that asks you to leave it out is asking you to take the blame.',
      },
    ],
  },
  examples: {
    title: 'See rates on a creator’s page',
    text: 'Two example pages built with Levuche. The numbers, the prices and one way to write to you.',
    pages: ['travel/nomad-desk', 'beauty/skin-notes'],
    all: { href: '/examples/travel', label: 'See all travel pages' },
  },
  questions: {
    title: 'Questions about working with brands',
    items: [
      {
        question: 'What do I put for 1,000 views?',
        answer:
          'Start with the number here and change it after your first few answers. A narrow subject, such as wheelchairs or wine, is worth more to a brand than a broad one.',
      },
      {
        question: 'Why not count followers?',
        answer:
          'Many of them never see the post. If a brand asks for a price by followers, send them your views as well, and let them compare.',
      },
      {
        question: 'What does “for a month as an ad” mean?',
        answer:
          'They pay an app to show your post to people who don’t follow you, with your face in it. That sells for them every day, so it costs more.',
      },
      {
        question: 'They offer a free product. Is that enough?',
        answer:
          'If you’d have bought it anyway, maybe. Otherwise it’s something you need to make the post. Thank them, and send your rate.',
      },
    ],
  },
  related: [
    'ugc-rate-calculator',
    'media-kit-maker',
    'engagement-rate-calculator',
    'youtube-money-calculator',
  ],
};
