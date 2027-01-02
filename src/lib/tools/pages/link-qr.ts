import type { ToolPage } from './types.ts';

export const linkQrPage: ToolPage = {
  slug: 'link-qr-code-maker',
  group: 'pages',
  name: 'QR code maker for your link',
  line: 'A code to print, and how big to make it.',
  sample: 'For a table, a stall or a window',
  art: {
    things: 'phone',
    scene: 'still',
    paint: {
      bg: '#CFE8F3',
      surface: '#F4FBFE',
      text: '#0B2A38',
      accent: '#0F6C8C',
    },
  },
  title: 'QR code generator for a link, free and no expiry',
  description:
    'Turn your page, shop or profile link into a QR code you can print. It says how wide the code has to be, and it never expires. Free, no account.',
  lead: 'Paste your link and say how far away people will stand. You get a code to save or print, and the size that still scans from there.',
  how: {
    title: 'What is inside the code',
    text: 'The address itself, and nothing else. No company sits between the code and your page, so nobody can switch it off, count your visitors or ask you to pay to keep it.',
  },
  guide: {
    before: 'People scan it, and then they decide.',
    path: '/blog/guides/sales-page-checklist',
    title: 'Go through the sales page checklist',
    after: 'before you print a hundred.',
  },
  tips: {
    title: 'Where a code earns its place',
    items: [
      {
        title: 'Beside the thing it’s about',
        text: 'On the shelf next to the candles, not on the back of the tent. People scan when they have a question, and that’s where they have it.',
      },
      {
        title: 'At the height of a hand',
        text: 'A code at knee height or above a head doesn’t get scanned. On a table, let it stand up, because one lying flat catches the light.',
      },
      {
        title: 'Dark on light, not the other way',
        text: 'Many phones miss a white code on a dark ground. If your sign is dark, put the code on a white square.',
      },
    ],
  },
  examples: {
    title: 'Pages worth putting behind a code',
    text: 'Two example pages built with Levuche. Whoever scans sees what there is, what it costs and one button.',
    pages: ['local/petal-and-stem', 'local/studio-clayhouse'],
    all: { href: '/examples/local', label: 'See all small business pages' },
  },
  questions: {
    title: 'Questions about the code',
    items: [
      {
        question: 'Does the code run out?',
        answer:
          'No. It holds your address, so it works as long as that address does. There’s no plan to renew.',
      },
      {
        question: 'Can I change where it goes after printing?',
        answer:
          'Not the code itself. Point it at a page you can edit, and change what’s on the page. That way the printed code stays right.',
      },
      {
        question: 'Can I see how many people scanned it?',
        answer:
          'Not from the code. If your page counts visits, add a word to the address with the campaign link builder, and those visits get a line of their own.',
      },
      {
        question: 'What picture do I get?',
        answer:
          'A PNG of 1024 by 1024 pixels with a white border. It’s sharp up to about the size of a dinner plate.',
      },
    ],
  },
  related: [
    'campaign-link-builder',
    'digital-business-card-maker',
    'qr-code-menu-maker',
    'google-review-link-generator',
  ],
};
