import type { ToolPage } from './types.ts';

export const businessCardPage: ToolPage = {
  slug: 'digital-business-card-maker',
  group: 'pages',
  name: 'Digital business card maker',
  line: 'One scan, and you’re in their contacts.',
  sample: 'Name, number and page',
  art: {
    things: 'tie',
    scene: 'still',
    paint: {
      bg: '#E7E9FF',
      surface: '#FFFFFF',
      text: '#15163A',
      accent: '#3B3FD8',
    },
  },
  title: 'Digital business card with QR code, free',
  description:
    'Type your name, number and page to get a QR code that saves you as a contact. Print it or keep it on your phone. Nothing is stored. Free, no account.',
  lead: 'Type what a paper card would say. Whoever scans the code can save you as a contact, even with no internet, and nothing has to be installed.',
  how: {
    title: 'What happens when someone scans it',
    text: 'Your details are written into the code itself, in the format every phone uses for contacts. Their camera reads it and offers to save you. No site opens and nothing is looked up.',
  },
  guide: {
    before: 'A contact is a start. They still have to see what you do.',
    path: '/blog/guides/sales-page-checklist',
    title: 'Go through the sales page checklist',
    after: 'for the page you send them to.',
  },
  tips: {
    title: 'How people really use it',
    items: [
      {
        title: 'Show it, don’t send it',
        text: 'Hold your phone out with the code on it while you’re still talking. A card in a pocket is forgotten by the evening.',
      },
      {
        title: 'Write down where you met',
        text: 'Ask them to add “met at the fair” when they save you. A month later, the name alone says nothing.',
      },
      {
        title: 'Put it where a card would lie',
        text: 'On the counter, on the back of your phone case, or as the last slide of a talk, for longer than you think.',
      },
    ],
  },
  examples: {
    title: 'See a card that is a whole page',
    text: 'Two example pages built with Levuche. A name, what they do and one way to get in touch, with room for the work.',
    pages: ['coaching/career-compass', 'art/north-light-photo'],
    all: { href: '/examples', label: 'See all example pages' },
  },
  questions: {
    title: 'Questions about the card',
    items: [
      {
        question: 'Does the other person need an app?',
        answer:
          'No. The camera of a phone from the last few years reads the code and offers to add you. On an older one, any app that scans QR codes does it.',
      },
      {
        question: 'My number changed. What now?',
        answer:
          'Make a new code, because the old number is inside the old one. If you print it, put your page on it too, since that you can change.',
      },
      {
        question: 'Do you keep my details?',
        answer:
          'No. The code is made in your browser and nothing you type is sent to us. If you keep the page, your name and what you do go with it, and you add the rest in the editor.',
      },
      {
        question: 'What is the contact file for?',
        answer:
          'For people who aren’t in the room. Attach it to an email or send it in a chat, and one press adds you.',
      },
    ],
  },
  related: [
    'email-signature-maker',
    'link-qr-code-maker',
    'link-in-bio-page-maker',
    'whatsapp-link-maker',
  ],
};
