import type { ToolPage } from './types.ts';

export const linkPreviewPage: ToolPage = {
  slug: 'link-preview-checker',
  group: 'pages',
  name: 'Link preview checker',
  line: 'What people see when you send your link.',
  sample: 'Title, words and picture',
  art: {
    things: 'speech burst',
    scene: 'still',
    paint: {
      bg: '#DCE4FA',
      surface: '#F6F8FF',
      text: '#141C3A',
      accent: '#2E4BB8',
    },
  },
  title: 'Link preview checker: see it before you send',
  description:
    'Type a page’s address and see its title, words and picture as they show in a chat, what to fix, and the tags to paste. Free, no account.',
  lead: 'Type the address of a page and see what people get in a chat when you send it. Then change the words until you’d press it yourself.',
  how: {
    title: 'What a preview is made of',
    text: 'An app reads three lines at the top of your page: a title, a description and the address of a picture. When one is missing, it guesses or leaves a gap. The button copies all three, ready for whoever looks after your page.',
  },
  guide: {
    before: 'A good preview gets the press. Then the page has to do its part.',
    path: '/blog/guides/sales-page-checklist',
    title: 'Go through the sales page checklist',
    after: 'before you send the link to everyone.',
  },
  tips: {
    title: 'What gets a link pressed',
    items: [
      {
        title: 'Name the thing, not the site',
        text: '“Lemon drip cake for 12” says more than “Home | Asha Bakes”. People press for the cake.',
      },
      {
        title: 'Give each page its own picture',
        text: 'When every link you send shows the same logo, people think they’ve seen it already.',
      },
      {
        title: 'Look at it small',
        text: 'Hold your phone at arm’s length. If you can’t tell what’s in the picture, it’s too busy.',
      },
    ],
  },
  examples: {
    title: 'See pages with their own preview',
    text: 'Two example pages built with Levuche. Every page gets a title, a description and a picture from what is on it.',
    pages: ['digital/icon-party', 'art/bold-type-studio'],
    all: { href: '/examples', label: 'See all example pages' },
  },
  questions: {
    title: 'Questions about link previews',
    items: [
      {
        question: 'Why does the app still show the old picture?',
        answer:
          'It keeps what it read the first time, often for days. Add ?new to the end of the address and send that: to the app it’s another page, and it reads it again.',
      },
      {
        question: 'Why can’t you read my page?',
        answer:
          'Some sites turn away anything that isn’t a person’s browser, and we don’t try another way in. Type the title and the words by hand, and the preview works the same.',
      },
      {
        question: 'Where do the tags go?',
        answer:
          'In the head of the page, with the other meta tags. Many site makers have a box for them called SEO or social sharing, with a title, a description and a picture.',
      },
      {
        question: 'Do you keep my page or its address?',
        answer:
          'No. We read that one page once, when you press the button, and keep nothing. Your browser gets the picture straight from that site.',
      },
    ],
  },
  related: [
    'link-in-bio-checker',
    'link-in-bio-page-maker',
    'google-review-link-generator',
    'instagram-bio-generator',
  ],
};
