import { priceGuide, type ToolPage } from './types.ts';

export const ugcRatePage: ToolPage = {
  slug: 'ugc-rate-calculator',
  group: 'prices',
  name: 'UGC rate calculator',
  line: 'What to ask for videos a brand posts as its own.',
  sample: 'Three videos and 30 days of ads',
  art: {
    things: 'phone',
    scene: 'still',
    paint: {
      bg: '#D9EAF9',
      surface: '#F6FAFE',
      text: '#10283A',
      accent: '#1B5FA8',
    },
  },
  title: 'UGC rate calculator: what to charge a brand',
  description:
    'Work out your rate for UGC videos: your hours, how long the brand can run them as ads, uncut clips and rush. Copy it into your reply. Free.',
  lead: 'A brand asks for videos that look like yours, for its own page. Work out what that takes and what it’s worth to them, before you answer.',
  how: {
    title: 'How the rate is worked out',
    text: 'You’re paid for making the videos, not for your followers. The time a brand may run them as ads is a separate thing, and it has a price of its own.',
  },
  guide: priceGuide('Brands ask the price first, like everyone else.'),
  tips: {
    title: 'Before you say yes to a brand',
    items: [
      {
        title: 'Ask where the video will run',
        text: 'Their page, their shop or an ad is the first thing to know, since it changes the price most. “Everywhere, forever” is an answer too, and it costs more.',
      },
      {
        title: 'Count the changes',
        text: 'Say that one round of changes is included. A new idea after you’ve filmed is a new video.',
      },
      {
        title: 'A free product isn’t pay',
        text: 'You need it to make the video, as a painter needs paint. Take it, and send your rate as well.',
      },
    ],
  },
  examples: {
    title: 'See it on a creator’s page',
    text: 'Two example pages built with Levuche. A few pieces of work, what a brand can ask for, and one button.',
    pages: ['beauty/skin-notes', 'beauty/glow-by-zara'],
    all: { href: '/examples/beauty', label: 'See all beauty pages' },
  },
  questions: {
    title: 'Questions about UGC rates',
    items: [
      {
        question: 'What does UGC mean?',
        answer:
          'It stands for user generated content: a video that looks like any customer made it. The brand pays you to make one and posts it itself, so you don’t have to post anything.',
      },
      {
        question: 'I have no followers. Can I charge this?',
        answer:
          'Yes. The brand buys the video, not your reach. Make two or three for things you own, and show those.',
      },
      {
        question: 'What if they say they only have half of it?',
        answer:
          'Take something away, not your pay. Fewer videos, no ads or no uncut clips all bring it down, and you can show them by how much.',
      },
      {
        question: 'Are the percentages a rule?',
        answer:
          'No. They’re a place to start that you can explain in one line. If brands say yes at once, ask for more next time.',
      },
    ],
  },
  related: [
    'media-kit-maker',
    'price-list-maker',
    'link-in-bio-page-maker',
    'coaching-price-calculator',
  ],
};
