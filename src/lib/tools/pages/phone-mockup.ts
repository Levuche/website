import type { ToolPage } from './types.ts';

export const phoneMockupPage: ToolPage = {
  slug: 'phone-mockup-maker',
  group: 'pages',
  name: 'Phone mockup maker',
  line: 'Your screenshot, on a phone.',
  sample: 'For a post, a story or a website',
  art: {
    things: 'phone+frame',
    scene: 'color',
    paint: {
      bg: '#FFD9C6',
      surface: '#FFFFFF',
      text: '#2A0F08',
      accent: '#B53A0C',
    },
  },
  title: 'Phone mockup maker for a screenshot',
  description:
    'Pick a screenshot and get it on a phone, on a colored ground or none, sized for a post, a story or a website. Your picture is never sent. Free, no watermark.',
  lead: 'Pick a screenshot of your page, your app or a kind message. You get it on a phone, in the size of a post, a story or a website.',
  how: {
    title: 'How it’s made',
    text: 'The phone is drawn in your browser around your picture. If the screenshot is longer than a screen, the top of it shows, as a visitor would see it. Nothing is sent, and there’s no mark of ours on it.',
  },
  guide: {
    before: 'Now they’ve seen your page. Is it ready?',
    path: '/blog/guides/sales-page-checklist',
    title: 'What a sales page needs',
    after: 'goes through it with you.',
  },
  tips: {
    title: 'Pictures that sell a page',
    items: [
      {
        title: 'One screen, one idea',
        text: 'Show the first screen, or the price list, or the kind words. Not three phones with all of them.',
      },
      {
        title: 'Cover names',
        text: 'If it’s a message from a customer, ask them first, and hide the name and the photo.',
      },
      {
        title: 'Same ground each time',
        text: 'Use one color for all of them. In a row on your profile they look like a set.',
      },
    ],
  },
  examples: {
    title: 'Pages worth a screenshot',
    text: 'Two example pages built with Levuche. Open one on your phone and see how it fits the screen.',
    pages: ['digital/notion-nest', 'beauty/gloss-and-gather'],
    all: {
      href: '/examples/digital',
      label: 'See all pages for digital products',
    },
  },
  questions: {
    title: 'Questions about phone pictures',
    items: [
      {
        question: 'Can I put it over my own photo?',
        answer:
          'Yes. Choose “None” as the background. The file is then clear around the phone, and you can lay it over anything.',
      },
      {
        question: 'Which phone is it?',
        answer:
          'None in particular. It’s a plain phone with round corners, so it doesn’t look old next year.',
      },
      {
        question: 'Does it work with a computer’s screenshot?',
        answer:
          'It’s too wide, so the sides are cut off. Open the page on your phone and take the picture there.',
      },
      {
        question: 'May I use it in ads?',
        answer:
          'Yes. The picture is yours. What’s on the screenshot has to be yours as well, or you need a yes for it.',
      },
    ],
  },
  related: [
    'link-preview-checker',
    'instagram-grid-planner',
    'testimonial-maker',
    'safe-zone-checker',
  ],
};
