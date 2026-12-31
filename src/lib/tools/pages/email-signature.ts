import type { ToolPage } from './types.ts';

export const emailSignaturePage: ToolPage = {
  slug: 'email-signature-maker',
  group: 'words',
  name: 'Email signature maker',
  line: 'Your name, your number and one link.',
  sample: 'Copy it into your email',
  art: {
    things: 'envelope',
    scene: 'still',
    paint: {
      bg: '#DCEBFA',
      surface: '#FFFFFF',
      text: '#12263A',
      accent: '#1B5FA8',
    },
  },
  title: 'Email signature maker, free to copy and paste',
  description:
    'Make an email signature with your name, number and one link that gets pressed. Copy it with its colors and paste it into your email. Free, no account.',
  lead: 'Type who you are and pick one thing you want people to press. Copy the signature with its colors, and paste it into the settings of your email.',
  how: {
    title: 'What is in it, and what isn’t',
    text: 'Real text and real links, in a small table that email programs leave alone. No picture to be blocked, no hidden counter, and no line that says who made it.',
  },
  guide: {
    before: 'You send more emails than posts, and people read them.',
    path: '/blog/guides/make-money-with-a-small-audience',
    title: 'How to earn from a small audience with one page',
    after: 'starts with the link you share.',
  },
  tips: {
    title: 'Small things people notice',
    items: [
      {
        title: 'One link, not six',
        text: 'A row of icons gets no presses. One line that says what’s behind it, “Dates for next summer”, does.',
      },
      {
        title: 'Leave out your email address',
        text: 'They’re reading an email from you, so they have it. Use the space for a number, or for nothing.',
      },
      {
        title: 'Short on answers',
        text: 'A long signature under every reply makes a chat hard to read. Most programs let you set a shorter one for replies.',
      },
    ],
  },
  examples: {
    title: 'See where the link can lead',
    text: 'Two example pages built with Levuche. Someone who presses the link sees the work and the prices straight away.',
    pages: ['art/golden-hour-studio', 'coaching/quiet-compass'],
    all: { href: '/examples', label: 'See all example pages' },
  },
  questions: {
    title: 'Questions about signatures',
    items: [
      {
        question: 'The colors are gone after I paste. Why?',
        answer:
          'Something took only the plain text. Paste again with the normal paste, not “paste without formatting”, and do it on a computer.',
      },
      {
        question: 'Can I add my logo?',
        answer:
          'In your email’s own settings, yes. We leave it out because many programs hide pictures at first, and some send yours as an attachment every time.',
      },
      {
        question: 'Does it work on my phone?',
        answer:
          'The mail app on a phone often takes plain lines only. Set it up on a computer: many email services then use it on the phone, too.',
      },
      {
        question: 'Do you keep what I type?',
        answer:
          'No. It stays in your browser, and nothing in the signature reports back to anyone.',
      },
    ],
  },
  related: [
    'digital-business-card-maker',
    'link-in-bio-page-maker',
    'campaign-link-builder',
    'bio-fonts',
  ],
};
