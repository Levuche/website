import type { ToolPage } from './types.ts';

export const safeZonesPage: ToolPage = {
  slug: 'safe-zone-checker',
  group: 'pages',
  name: 'Safe zone checker',
  line: 'What an app covers on your video.',
  sample: 'TikTok, Reels, Shorts and stories',
  art: {
    things: 'phone+target',
    scene: 'color',
    paint: {
      bg: '#DCCBFF',
      surface: '#FFFFFF',
      text: '#1F0A4A',
      accent: '#5A17C4',
    },
  },
  title: 'Safe zone checker for TikTok, Reels, Shorts and stories',
  description:
    'Pick a frame of your video and see what TikTok, Reels, Shorts or a story covers with buttons and captions. Save a frame to lay over it while you edit. Free.',
  lead: 'Pick a frame of your video and an app. You see in red what its buttons and captions cover, and get a frame to lay over your video.',
  how: {
    title: 'Where the numbers come from',
    text: 'From what each company tells advertisers, for a screen of 1,080 × 1,920: TikTok’s template, Meta’s percentages and Google’s drawing. They’re the strict ones. We checked them in December 2026.',
  },
  guide: {
    before: 'They’ve watched to the end. Then',
    path: '/blog/guides/make-money-with-a-small-audience',
    title: 'How to earn from a small audience',
    after: 'matters more than the next video.',
  },
  tips: {
    title: 'Words that can be read',
    items: [
      {
        title: 'A bit above the middle',
        text: 'That’s free in every app, and it’s where people look first.',
      },
      {
        title: 'Big, and few',
        text: 'Six words at most at a time. Many watch without sound on a bus.',
      },
      {
        title: 'Say the link, don’t only show it',
        text: '“Link in my bio” said out loud works, too, where the words would be covered.',
      },
    ],
  },
  examples: {
    title: 'See pages a video can lead to',
    text: 'Two example pages built with Levuche. What was in the video, and how to get it.',
    pages: ['digital/reel-recipes', 'travel/street-eats-atlas'],
    all: {
      href: '/examples/digital',
      label: 'See all pages for digital products',
    },
  },
  questions: {
    title: 'Questions about safe zones',
    items: [
      {
        question: 'Why is so much of it red?',
        answer:
          'These are the limits for ads, which have a long caption and a button. An ordinary video covers less, but you’re safe with these.',
      },
      {
        question: 'Does a longer caption cover more?',
        answer:
          'Yes. It grows upwards. On TikTok the numbers here are for a short one, so leave more room below if yours is long.',
      },
      {
        question: 'What’s the second picture for?',
        answer:
          'It’s the red part alone, and you can see through the rest. Add it as the top layer in your editor, and take it off at the end.',
      },
      {
        question: 'Is my video sent to you?',
        answer:
          'No. You pick a picture, not the video, and it stays in your browser.',
      },
    ],
  },
  related: [
    'video-hook-ideas',
    'caption-ideas',
    'carousel-splitter',
    'words-to-minutes-calculator',
  ],
};
