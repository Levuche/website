import type { ToolPage } from './types.ts';

export const highlightCoversPage: ToolPage = {
  slug: 'highlight-cover-maker',
  group: 'pages',
  name: 'Highlight cover maker',
  line: 'Covers for your highlights, all alike.',
  sample: 'In your two colors',
  art: {
    things: 'heart+shapes',
    scene: 'color',
    paint: {
      bg: '#F0D9CC',
      surface: '#FFFFFF',
      text: '#2E1C1A',
      accent: '#A5432A',
    },
  },
  title: 'Instagram highlight cover maker',
  description:
    'Type the names of your highlights, pick a sign and two colors, and save a cover for each. Made for Instagram stories, 1,080 by 1,920. Free, no account needed.',
  lead: 'Type the names of your highlights and a sign or emoji for each. Pick two colors, and save covers that belong together.',
  how: {
    title: 'Why the sign is so small',
    text: 'A cover has the size of a story, but a profile shows only a circle from its middle. So the ring and the sign stay well inside that circle, and nothing is cut off.',
  },
  guide: {
    before: 'Highlights answer questions before they’re asked.',
    path: '/blog/guides/stop-answering-how-much-in-your-dms',
    title: 'Stop answering “how much?” in your DMs',
    after: 'goes one step further.',
  },
  tips: {
    title: 'Highlights people open',
    items: [
      {
        title: 'Name them after questions',
        text: '“Prices”, “How to order”, “Dates”. Not “Fun” or “Misc”.',
      },
      {
        title: 'The most asked one first',
        text: 'The order follows the newest story in each. Add one to “Prices”, and it moves to the front.',
      },
      {
        title: 'Clean them out',
        text: 'Three stories that are still true are better than thirty from two years ago.',
      },
    ],
  },
  examples: {
    title: 'See the same order on a page',
    text: 'Two example pages built with Levuche. Prices, dates and work, each one press away.',
    pages: ['beauty/brow-bar-bella', 'beauty/nail-theory'],
    all: {
      href: '/examples/beauty',
      label: 'See all beauty and fashion pages',
    },
  },
  questions: {
    title: 'Questions about highlight covers',
    items: [
      {
        question: 'How do I put a cover on a highlight?',
        answer:
          'Save it to your phone. On your profile hold the highlight, press “Edit highlight”, then “Edit cover”, and pick the picture.',
      },
      {
        question: 'Do I have to post the cover as a story?',
        answer: 'No. You can pick it straight from your phone’s photos.',
      },
      {
        question: 'Why does the emoji look different on my computer?',
        answer:
          'Each company draws its own. The cover shows the ones of the device you make it on.',
      },
      {
        question: 'Can I use my own colors?',
        answer:
          'These six pairs are ready and easy to see. To find your own, try our tool for colors from a photo.',
      },
    ],
  },
  related: [
    'color-palette-from-photo',
    'instagram-grid-planner',
    'instagram-bio-generator',
    'symbols-for-bios',
  ],
};
