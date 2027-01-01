import type { ToolPage } from './types.ts';

export const indiaFeesPage: ToolPage = {
  slug: 'topmate-and-instamojo-fee-calculator',
  group: 'fees',
  name: 'Topmate and Instamojo fee calculator',
  line: 'What’s left of a call or a sale in India.',
  sample: 'A ₹1,000 payment',
  art: {
    things: 'calendar+receipt',
    scene: 'still',
    paint: {
      bg: '#D9EFDF',
      surface: '#F8FFF9',
      text: '#10321F',
      accent: '#14693B',
    },
  },
  title: 'Topmate and Instamojo fee calculator',
  description:
    'Type your price and see what Topmate or Instamojo takes from a call, a payment link or a download, and what’s left of one sale and of a month. Free.',
  lead: 'Type your price and how many you sell in a month. You see what Topmate or Instamojo takes, and what reaches you.',
  how: {
    title: 'How the two differ',
    text: 'Topmate takes a share of each call, and taking the payment comes on top. Instamojo takes a smaller share and a few rupees, with GST on the fee. Downloads cost more there than things you post.',
  },
  guide: {
    before: 'Is the price right to begin with?',
    path: '/tools/coaching-price-calculator',
    title: 'Work out what to charge for a call',
    after: 'from your hours and your costs.',
  },
  tips: {
    title: 'Before you share the link',
    items: [
      {
        title: 'Bring people yourself',
        text: 'When someone finds you in Topmate’s own list, it takes about twice the share for a while. Your own link in your bio costs you less.',
      },
      {
        title: 'Look at what the buyer pays',
        text: 'Topmate adds a small fee of its own on top of your price. Your ₹999 call is a bit more at the last step, so don’t promise an exact total in a message.',
      },
      {
        title: 'Add up a month before you pay for a plan',
        text: 'A plan with a smaller share has a price each year. With only a few sales, the free one can leave you more.',
      },
    ],
  },
  examples: {
    title: 'See pages that sell a call',
    text: 'Two example pages built with Levuche. What the call is for, the price, and a time to pick.',
    pages: ['coaching/career-compass', 'coaching/speak-up-studio'],
    all: { href: '/examples/coaching', label: 'See all coaching pages' },
  },
  questions: {
    title: 'Questions sellers in India ask',
    items: [
      {
        question: 'Is there GST on the fee?',
        answer:
          'Instamojo adds GST to its fee, and it’s in the sum here. Topmate shows its examples before tax, so your own account is the place to check.',
      },
      {
        question: 'Can I take UPI without any of these fees?',
        answer:
          'For a payment from one person to another, usually yes. The [UPI QR code maker](/tools/upi-qr-code-maker) makes a code with the amount in it. You send the file or the call link yourself, though.',
      },
      {
        question: 'What about buyers outside India?',
        answer:
          'Taking their payment usually costs more. At Topmate it depends on how they pay, and this sum uses the lowest.',
      },
      {
        question: 'Is this made by Topmate or Instamojo?',
        answer:
          'No. Both names belong to their owners, who haven’t made or checked this page. Look at their own pages with fees before a big decision.',
      },
    ],
  },
  related: [
    'upi-qr-code-maker',
    'coaching-price-calculator',
    'selling-fees-compared',
    'digital-product-price-finder',
  ],
};
