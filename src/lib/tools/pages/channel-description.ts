import type { ToolPage } from './types.ts';

export const channelDescriptionPage: ToolPage = {
  slug: 'youtube-channel-description-writer',
  group: 'words',
  name: 'YouTube channel description',
  line: 'What you make, for whom and when.',
  sample: 'A short one and a long one',
  art: {
    things: 'notebook+play button',
    scene: 'still',
    paint: {
      bg: '#FFF0B8',
      surface: '#FFFFFF',
      text: '#0B2A5B',
      accent: '#B3261E',
    },
  },
  title: 'YouTube channel description generator',
  description:
    'Say what your videos are about, who they’re for and when a new one comes. Get a short and a long channel description, and a text to start each video with.',
  lead: 'Say what you make videos about, who for and when. You get the text for your channel’s page, short and long, and a start for the text under each video.',
  how: {
    title: 'What it puts first',
    text: 'What the videos are about, in the first words, because the rest hides behind “more”. Then who you are, the day a new one comes, and the video to begin with. One link at the end.',
  },
  guide: {
    before: 'The one link in it should lead somewhere good.',
    path: '/blog/guides/sales-page-checklist',
    title: 'What a sales page needs',
    after: 'helps with that page.',
  },
  tips: {
    title: 'A description that gets read',
    items: [
      {
        title: 'Write it for the one who’s new',
        text: 'People who know you never open it. Someone who has seen one video does, and wonders if there’s more.',
      },
      {
        title: 'Name the first video',
        text: 'A channel with ninety videos is hard to enter. Tell people which door is open.',
      },
      {
        title: 'Look at it twice a year',
        text: 'The day may have changed, and the video you’d show first certainly has.',
      },
    ],
  },
  examples: {
    title: 'See a page to link to',
    text: 'Two example pages built with Levuche, for people who film. The newest one, and everything they use.',
    pages: ['food/lazy-gourmet-lou', 'travel/street-eats-atlas'],
    all: { href: '/examples/food', label: 'See all food and drink pages' },
  },
  questions: {
    title: 'Questions about channel descriptions',
    items: [
      {
        question: 'How long may it be?',
        answer:
          'YouTube takes 1,000 characters on the channel’s page and 5,000 under a video. You need far fewer.',
      },
      {
        question: 'Do keywords help?',
        answer:
          'Write the words people would type, once, in a real sentence. A list of forty of them helps nobody and looks like spam.',
      },
      {
        question: 'Should I put my email there?',
        answer:
          'YouTube has a separate place for a business address. Use that one, since in the text it’s collected by spammers.',
      },
      {
        question: 'Is it written by AI?',
        answer:
          'No. Your own words go into sentences that are already there. So the same answers always give the same text.',
      },
    ],
  },
  related: [
    'youtube-channel-name-ideas',
    'youtube-title-ideas',
    'youtube-subscribe-link-maker',
    'about-me-writer',
  ],
};
