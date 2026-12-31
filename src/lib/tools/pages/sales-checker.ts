import type { ToolPage } from './types.ts';

export const salesCheckerPage: ToolPage = {
  slug: 'sales-page-checker',
  group: 'pages',
  name: 'Sales page checker',
  line: 'Ten things a page needs before it sells.',
  sample: 'A sample page',
  art: {
    things: 'browser+magnifier',
    scene: 'color',
    paint: {
      bg: '#FFD9C2',
      surface: '#FFFFFF',
      text: '#2B1B33',
      accent: '#A83A1C',
    },
  },
  title: 'Sales page checker: ten things that help it sell',
  description:
    'Type your sales page’s address and see which of ten things it has: a clear promise, a price, proof, answers and more. With what to fix first. Free, no account.',
  lead: 'Type the address of your sales page, or tick what it has. You see what’s missing, the three things to fix first, and a page that has them all.',
  how: {
    title: 'How it checks',
    text: 'It reads the page once and looks for words: a price, a list, a question, someone who says it’s good. It can find them, and it can’t tell if they’re true or well said. So each tick is yours to change.',
  },
  guide: {
    before: 'The whole list, with examples:',
    path: '/blog/guides/sales-page-checklist',
    title: 'What a sales page needs',
    after: 'goes through it one by one.',
  },
  tips: {
    title: 'What to fix this week',
    items: [
      {
        title: 'The price',
        text: 'If it’s missing, that’s first. Everything else is read by the people who stayed.',
      },
      {
        title: 'One sentence from a customer',
        text: 'Ask today. “What would you tell a friend about it?” gets better answers than “Can you write a review?”',
      },
      {
        title: 'The button',
        text: 'Read only the words on it. If they don’t say what happens next, change them.',
      },
    ],
  },
  examples: {
    title: 'See pages that have all ten',
    text: 'Two example pages built with Levuche. One thing to buy, explained on one screen after another.',
    pages: ['coaching/write-your-book', 'digital/spreadsheet-sensei'],
    all: {
      href: '/examples/digital',
      label: 'See all pages for digital products',
    },
  },
  questions: {
    title: 'Questions about the checker',
    items: [
      {
        question: 'Do you keep my page or its address?',
        answer:
          'No. The page is read once, when you press the button, and forgotten. We don’t write down which address it was.',
      },
      {
        question: 'It says something is missing, but it’s there. Why?',
        answer:
          'It looks for usual words, mostly English ones. A price in a picture, for example, can’t be read. Tick it yourself.',
      },
      {
        question: 'It couldn’t read my page. What now?',
        answer:
          'Some sites don’t let anyone read them, and some draw themselves only in a browser. Go through the ten ticks by hand. It takes two minutes.',
      },
      {
        question: 'Is ten out of ten enough to sell?',
        answer:
          'It’s enough to not lose people for a silly reason. The rest is whether they need the thing.',
      },
    ],
  },
  related: [
    'link-in-bio-checker',
    'link-preview-checker',
    'testimonial-maker',
    'faq-writer',
  ],
};
