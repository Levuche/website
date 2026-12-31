import type { ToolPage } from './types.ts';

export const googleReviewPage: ToolPage = {
  slug: 'google-review-link-generator',
  group: 'pages',
  name: 'Google review link and QR code',
  line: 'A code to print and a message to send.',
  sample: 'From your own Business Profile',
  art: {
    things: 'shop front',
    scene: 'still',
    paint: {
      bg: '#DDE9D2',
      surface: '#F7FBF3',
      text: '#1D2B14',
      accent: '#2F6B2A',
    },
  },
  title: 'Google review link generator with QR code',
  description:
    'Turn your Google review link into a QR code to print and a message to send. It checks that the link opens the review box. Free, no account.',
  lead: 'Paste your review link from Google. You get a code to print, a message to send, and a check that it opens the box people write in.',
  how: {
    title: 'What it does with your link',
    text: 'It looks at the address to see whether it opens the review box or only your place on the map, and draws a code of it. Nothing sits in between: the code leads straight to Google.',
  },
  guide: {
    before: 'People who read your reviews look for your prices next.',
    path: '/blog/guides/sales-page-checklist',
    title: 'Go through the sales page checklist',
    after: 'to see what your page still needs.',
  },
  tips: {
    title: 'Where a code gets used',
    items: [
      {
        title: 'On the counter, not the door',
        text: 'People have a minute while they pay or wait for their coat. At the door they’re already leaving.',
      },
      {
        title: 'On paper that goes home',
        text: 'A bag, a receipt or a care card is seen again that evening. Put one line above the code that says what it’s for.',
      },
      {
        title: 'Ask for what they had',
        text: '“Tell others which cake you had” gives people something to write. “Leave us a review” gives them a blank box.',
      },
    ],
  },
  examples: {
    title: 'See a page for a small business',
    text: 'Two example pages built with Levuche. What they have, where they are, and one button to press.',
    pages: ['local/kettle-and-kerb', 'local/juniper-books'],
    all: { href: '/examples/local', label: 'See all small business pages' },
  },
  questions: {
    title: 'Questions about the review link',
    items: [
      {
        question: 'Where do I find my link?',
        answer:
          'On a computer, open your Business Profile on Google. Press Read reviews, then Get more reviews, then Copy. You need to be an owner or a manager of the profile.',
      },
      {
        question: 'I only have a place ID. Does that work?',
        answer:
          'Yes. Paste it in the same box and the link is made from it. Press Try it before you print, because a place ID can change when a business moves.',
      },
      {
        question: 'Can I offer something for a review?',
        answer:
          'No. Google doesn’t allow a discount, a gift or anything free in return, and it can take such reviews down. Asking is fine, as long as you ask everyone.',
      },
      {
        question: 'Do you keep my link?',
        answer:
          'No. The code is drawn in your browser. If you keep the page, add the link to its button in the editor.',
      },
      {
        question: 'Is this made by Google?',
        answer:
          'No. Levuche made it, and Google has no part in it. Google is a trademark of Google LLC.',
      },
    ],
  },
  related: [
    'whatsapp-link-maker',
    'price-list-maker',
    'link-in-bio-page-maker',
    'link-in-bio-checker',
  ],
};
