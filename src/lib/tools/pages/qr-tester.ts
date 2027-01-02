import type { ToolPage } from './types.ts';

export const qrTesterPage: ToolPage = {
  slug: 'qr-code-tester',
  group: 'pages',
  name: 'QR code tester',
  line: 'Reads your code before you print it.',
  sample: 'From the file or a photo',
  art: {
    things: 'magnifier+receipt',
    scene: 'color',
    paint: {
      bg: '#C3DEE3',
      surface: '#FFFFFF',
      text: '#0C2B36',
      accent: '#0B6478',
    },
  },
  title: 'QR code reader: test a code from a picture',
  description:
    'Pick a picture of a QR code and see what’s in it, if its colors are strong enough and how big to print it. It’s read in your browser and never sent. Free.',
  lead: 'Pick a picture of your QR code. You see what it opens, what could go wrong on paper, and how big it has to be.',
  how: {
    title: 'What it checks',
    text: 'If it can be read at all, and what’s in it. How dark the squares are against the ground, and if they’re the wrong way round. How many squares there are, because more of them need more room.',
  },
  guide: {
    before: 'A code is only as good as the page behind it.',
    path: '/blog/guides/sales-page-checklist',
    title: 'What a sales page needs',
    after: 'helps with that.',
  },
  tips: {
    title: 'Before the print shop',
    items: [
      {
        title: 'Test the print',
        text: 'A screen is kind. Paper, a fold and a lamp above it are not. Scan one real print.',
      },
      {
        title: 'Two phones',
        text: 'One iPhone and one Android, and one of them old. That covers nearly everyone.',
      },
      {
        title: 'Words beside it',
        text: '“Scan for the menu”. A code alone looks like something for the delivery company.',
      },
    ],
  },
  examples: {
    title: 'See pages to put behind a code',
    text: 'Two example pages built with Levuche. They open fast on a phone in a queue.',
    pages: ['local/harbour-fish-bar', 'local/juniper-books'],
    all: {
      href: '/examples/local',
      label: 'See all pages for local businesses',
    },
  },
  questions: {
    title: 'Questions about testing a QR code',
    items: [
      {
        question: 'Is it safe to test a code I found?',
        answer:
          'Yes. We only read what’s in it and don’t open it. If the address looks odd, or isn’t the business it hangs at, don’t go there.',
      },
      {
        question: 'It can’t read my code. Is it broken?',
        answer:
          'Maybe the picture is. Take it straight from the front, with the whole code and some white around it. If your phone can’t read it either, make a new one.',
      },
      {
        question: 'Can codes run out?',
        answer:
          'A code with the address in it never does. One that goes through a service stops when the service does. The tool says so for the services it knows.',
      },
      {
        question: 'How big should it be?',
        answer:
          'At least 2 cm, and a tenth of how far away people stand. Our QR code maker works that out for you.',
      },
    ],
  },
  related: [
    'link-qr-code-maker',
    'contact-qr-code-maker',
    'wifi-qr-code-maker',
    'qr-code-menu-maker',
  ],
};
