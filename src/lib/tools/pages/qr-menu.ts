import type { ToolPage } from './types.ts';

export const qrMenuPage: ToolPage = {
  slug: 'qr-code-menu-maker',
  group: 'pages',
  name: 'QR code menu maker',
  line: 'A menu for paper, for a chat and for a code.',
  sample: 'A cafe’s menu',
  art: {
    things: 'cloche',
    scene: 'still',
    paint: {
      bg: '#F2E2CE',
      surface: '#FFFBF5',
      text: '#2E1B10',
      accent: '#8C3B12',
    },
  },
  title: 'Free QR code menu maker for cafes and kitchens',
  description:
    'Type your dishes and prices to get a menu you can print, send or open from a QR code on the table. No PDF and no app for your guests. Free, no account.',
  lead: 'Type what you serve and what it costs. You get a menu to print and to send, and a page that a code on the table can open.',
  how: {
    title: 'Why not a PDF',
    text: 'A PDF is made for paper, so on a phone people zoom and drag to read one price. A page fits the screen, and when the soup changes you change one line, not a file and a code.',
  },
  guide: {
    before:
      'A menu tells people what. Your page also tells them where and when.',
    path: '/blog/guides/sales-page-checklist',
    title: 'Go through the sales page checklist',
    after: 'to see what’s still missing.',
  },
  tips: {
    title: 'What a full room teaches you',
    items: [
      {
        title: 'One code a table, not one at the door',
        text: 'People look at the menu when they sit. A single code by the entrance makes a queue of phones.',
      },
      {
        title: 'Say what the code is for',
        text: '“Scan for the menu” beside it. Otherwise guests think it’s for paying, or for the Wi-Fi.',
      },
      {
        title: 'Cross out, don’t explain',
        text: 'When something is gone, take it off the page. Nobody likes to choose for five minutes and then hear no.',
      },
    ],
  },
  examples: {
    title: 'See it on a page',
    text: 'Two example pages built with Levuche. What there is today, what it costs, and where to find the door.',
    pages: ['local/hollyberry-cafe', 'food/basil-and-brass'],
    all: { href: '/examples/food', label: 'See all food pages' },
  },
  questions: {
    title: 'Questions about the menu',
    items: [
      {
        question: 'How do I get the code for my own menu?',
        answer:
          'Keep the page and publish it. It then has an address of its own. Type that address here, or use the QR code section in the editor.',
      },
      {
        question: 'Can I change a price later?',
        answer:
          'On the page, any time, and the code stays the same. On paper you print again, which is a good reason to print only a few.',
      },
      {
        question: 'Can guests order from it?',
        answer:
          'They can read it and call or write to you. Taking orders and payment at the table is another kind of tool.',
      },
      {
        question: 'How many dishes fit?',
        answer:
          'Twelve here, which fits on one page. On your own page you can add more.',
      },
    ],
  },
  related: [
    'price-list-maker',
    'link-qr-code-maker',
    'google-review-link-generator',
    'business-name-ideas',
  ],
};
