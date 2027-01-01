import type { ToolPage } from './types.ts';

export const linkImportPage: ToolPage = {
  slug: 'link-in-bio-importer',
  group: 'pages',
  name: 'Link in bio importer',
  line: 'Your links from an old page, on a new one.',
  sample: 'For a page you already have',
  art: {
    things: 'parcel+cursor',
    scene: 'color',
    paint: {
      bg: '#FFD3DF',
      surface: '#FFFFFF',
      text: '#3A0D1E',
      accent: '#B3174A',
    },
  },
  title: 'Link in bio importer: move your links to a new page',
  description:
    'Type the address of the link page you have now. Get all your links with their names to copy, and see them on a new page you can keep. No account, nothing saved.',
  lead: 'Type the address of the page your bio links to now. Your links come over with their names, onto a page you can change and keep.',
  how: {
    title: 'What comes along',
    text: 'The name and address of each link, and the line about you. Not the numbers, the email list or the look: those belong to the old place. Links back to the company that makes the old page are left out.',
  },
  guide: {
    before: 'Moving is a good day to add something to sell.',
    path: '/blog/guides/digital-product-ideas',
    title: 'Ideas for things to sell as a file',
    after: 'has a few.',
  },
  tips: {
    title: 'Before you switch',
    items: [
      {
        title: 'Count what you pay',
        text: 'A page for $9 a month is $108 a year. Our tool for monthly prices shows it over three.',
      },
      {
        title: 'Save your email list first',
        text: 'If you collected addresses there, download them before you close the account.',
      },
      {
        title: 'Tell people once',
        text: '“New page, same me” in a story is enough. The link in your bio does the rest.',
      },
    ],
  },
  examples: {
    title: 'See what a list of links can be',
    text: 'Two example pages built with Levuche. Still links, and also a price, a picture and a way to ask.',
    pages: ['beauty/petal-perfumery', 'travel/solo-and-safe'],
    all: { href: '/examples', label: 'See all example pages' },
  },
  questions: {
    title: 'Questions about moving your links',
    items: [
      {
        question: 'Do you keep what you read?',
        answer:
          'No. The page is read once, when you press the button, and forgotten. Your links stay in your browser until you press “Keep this page”.',
      },
      {
        question: 'It didn’t find all of them. Why?',
        answer:
          'Some pages draw their links only in a browser, or hide them behind a button. Add the missing ones by hand.',
      },
      {
        question: 'Can I use it on someone else’s page?',
        answer:
          'It’s made for your own. Links are public, but someone else’s words and pictures are theirs.',
      },
      {
        question: 'Will my old link stop working?',
        answer:
          'Not because of this. It works until you close that account. Point it at your new page for a while.',
      },
    ],
  },
  related: [
    'link-in-bio-page-maker',
    'monthly-or-pay-once',
    'link-in-bio-checker',
    'link-preview-checker',
  ],
};
