import type { ToolPage } from './types.ts';

export const portfolioPagePage: ToolPage = {
  slug: 'portfolio-page-maker',
  group: 'pages',
  name: 'Portfolio page maker',
  line: 'Your best work, and how to hire you.',
  sample: 'Three works and a line about you',
  art: {
    things: 'frame+paintbrushes',
    scene: 'still',
    paint: {
      bg: '#EDEBE4',
      surface: '#FAF9F5',
      text: '#191919',
      accent: '#3D5A2A',
    },
  },
  title: 'One-page portfolio maker for creative work',
  description:
    'Say what you are, what work you’d like and add three to eight works. Get a one-page portfolio with words for each picture and a line to start with. Free to build.',
  lead: 'Say what you are and what you’d like more of, then add your best work. You get a portfolio on one page, with a line for the top and words for under each picture.',
  how: {
    title: 'What’s on the page',
    text: 'Your name and what you do, your pictures, what each one was and for whom, and a way to write to you. The pictures here are drawings that hold the place until you put your own in.',
  },
  guide: {
    before: 'Someone looks for ten seconds, then decides.',
    path: '/blog/guides/sales-page-checklist',
    title: 'Go through the sales page checklist',
    after: 'to see what they look for.',
  },
  tips: {
    title: 'What people who hire say',
    items: [
      {
        title: 'Send the link, not a file',
        text: 'A file gets lost in a folder with forty others. A link opens on a phone in a meeting, when someone says “I know someone for this”.',
      },
      {
        title: 'Your own projects count',
        text: 'If nobody has paid you for a book cover yet, make three for books you love and say so. That’s what they want to see.',
      },
      {
        title: 'Put a date on it',
        text: '“Free from March” tells people that you’re working, and that they should write now.',
      },
    ],
  },
  examples: {
    title: 'See portfolios on one page',
    text: 'Two example pages built with Levuche. Large pictures, few words and one way to get in touch.',
    pages: ['art/ochre-and-ink', 'art/wild-frame'],
    all: { href: '/examples/art', label: 'See all photography and art pages' },
  },
  questions: {
    title: 'Questions about a portfolio',
    items: [
      {
        question: 'How many works do I show?',
        answer:
          'Three to six. If you do two kinds of work, make two short groups and not one long wall.',
      },
      {
        question: 'Do I need a whole website?',
        answer:
          'For most people one page does it. It’s quicker to look at, it works on a phone, and you’ll keep it up to date because there isn’t much of it.',
      },
      {
        question: 'Can I show work I did for a company?',
        answer:
          'Ask first, and look at what you signed. Often you may show it once it’s public. If not, describe it in a sentence without the picture.',
      },
      {
        question: 'Should my prices be there?',
        answer:
          'A “from” price helps. It keeps away those who hoped for a tenth of it, and the others don’t have to ask.',
      },
    ],
  },
  related: [
    'about-me-writer',
    'freelance-rate-calculator',
    'art-commission-price-calculator',
    'photo-session-price-calculator',
  ],
};
