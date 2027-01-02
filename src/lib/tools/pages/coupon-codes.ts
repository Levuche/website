import type { ToolPage } from './types.ts';

export const couponCodesPage: ToolPage = {
  slug: 'coupon-code-maker',
  group: 'words',
  name: 'Coupon code maker',
  line: 'Codes to say out loud, and ten to use once.',
  sample: 'Your word and your percent',
  art: {
    things: 'ticket',
    scene: 'pattern',
    paint: {
      bg: '#F6D9D5',
      surface: '#FFF4F1',
      text: '#3B1420',
      accent: '#A3243B',
    },
  },
  title: 'Coupon code generator for small shops',
  description:
    'Type your shop’s word and how much off. Get eight coupon codes that are easy to say, ten that work once each, and the sentence to put beside them. Free.',
  lead: 'Type a word people know you by and how much you take off. You get eight codes that are easy to say and print, ten for a single use, and a sentence to put beside them.',
  how: {
    title: 'Why these are easy to copy',
    text: 'The codes to say are whole words with your percent at the end. The others leave out every letter that looks like a number, such as O and I, so nobody writes to say that it doesn’t work.',
  },
  guide: {
    before: 'A code brings people back. The page does the rest.',
    path: '/blog/guides/sales-page-checklist',
    title: 'Go through the sales page checklist',
    after: 'before you send it out.',
  },
  tips: {
    title: 'Codes that earn their keep',
    items: [
      {
        title: 'Put it in the box',
        text: 'A small card with THANKS15 inside the parcel. They already like you, and next month someone they know has a birthday.',
      },
      {
        title: 'Not on the first page',
        text: 'A box that shouts “15% off!” before anyone has seen anything says that your prices were too high.',
      },
      {
        title: 'Sorry is a good reason',
        text: 'If something went wrong, a code for one use and a kind sentence turn an angry buyer into one who tells the story.',
      },
    ],
  },
  examples: {
    title: 'See shops that sell on a page',
    text: 'Two example pages built with Levuche. Things with a price, and a place for a line about your offer.',
    pages: ['beauty/gold-thread-jewels', 'art/thread-and-hoop'],
    all: {
      href: '/examples/beauty',
      label: 'See all beauty and fashion pages',
    },
  },
  questions: {
    title: 'Questions about coupon codes',
    items: [
      {
        question: 'Do these codes work by themselves?',
        answer:
          'No. A code works once you’ve set it up in the place that takes the money. Type it there exactly as it is here, with the percent and the last day.',
      },
      {
        question: 'How much should I take off?',
        answer:
          'Enough to notice, and not so much that you lose on it. Between 10 and 20 percent is usual for a small shop. Check first what’s left for you.',
      },
      {
        question: 'Will I get the same ten codes again?',
        answer:
          'Yes, for the same word, so you can make the list again if you lose it. For new ones, change the word.',
      },
      {
        question: 'Can people guess them?',
        answer:
          'The words, yes, and that’s fine for an offer everyone may have. The ten with letters and numbers are for one person each. Don’t use them for anything worth stealing.',
      },
    ],
  },
  related: [
    'discount-calculator',
    'profit-margin-calculator',
    'price-list-maker',
    'quick-replies-for-sellers',
  ],
};
