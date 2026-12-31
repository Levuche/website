import type { ToolPage } from './types.ts';

export const paypalFeesPage: ToolPage = {
  slug: 'paypal-fee-calculator',
  group: 'fees',
  name: 'PayPal fee calculator',
  line: 'What’s left of a PayPal payment.',
  sample: 'A $100 payment',
  art: {
    things: 'letter+piggy bank',
    scene: 'color',
    paint: {
      bg: '#D3DDF6',
      surface: '#FFFFFF',
      text: '#12224A',
      accent: '#0B57A8',
    },
  },
  title: 'PayPal fee calculator, US and UK',
  description:
    'Type a payment and see what PayPal takes for the button, goods and services, a card or a QR code, in the US and the UK. And what to ask to keep it all. Free.',
  lead: 'Type what the buyer pays and how. You see PayPal’s fee, what’s left for you, and what to ask so the full amount arrives.',
  how: {
    title: 'Why the way matters',
    text: 'PayPal has a rate for each way to pay. In the United States its own button costs 3.49% and 49 cents, and a QR code in person 2.29% and 9 cents. A buyer from another country adds some more.',
  },
  guide: {
    before: 'Being asked for your PayPal in a message?',
    path: '/blog/guides/stop-answering-how-much-in-your-dms',
    title: 'Stop answering “how much?” in your DMs',
    after: 'makes that easier.',
  },
  tips: {
    title: 'Before you send the request',
    items: [
      {
        title: 'Name what it’s for',
        text: '“Two mugs, blue” in the note. If there’s a question later, both of you know.',
      },
      {
        title: 'Don’t ask for “friends and family”',
        text: 'It has no fee, and it’s against PayPal’s rules for a sale. The buyer has no protection, and careful ones walk away.',
      },
      {
        title: 'For small sums, use a code',
        text: 'At a market stall the QR code takes much less of a $6 sale than the button does.',
      },
    ],
  },
  examples: {
    title: 'See pages that take the order for you',
    text: 'Two example pages built with Levuche. The price, the button, and no messages about how to pay.',
    pages: ['art/kavi-tattoo-art', 'art/thread-and-hoop'],
    all: { href: '/examples/art', label: 'See all photography and art pages' },
  },
  questions: {
    title: 'Questions about PayPal’s fees',
    items: [
      {
        question: 'Who pays the fee?',
        answer:
          'The seller. The buyer pays the price they see. If you want to keep all of it, ask a bit more: the answer shows how much.',
      },
      {
        question: 'Do I get it back after a refund?',
        answer: 'No. PayPal keeps the fee from the first payment.',
      },
      {
        question: 'Which countries does it know?',
        answer:
          'The United States and the United Kingdom for now. Each country has its own page with fees at PayPal, and they differ.',
      },
      {
        question: 'Where are the numbers from?',
        answer:
          'From PayPal’s own fee pages, last changed on October 1, 2026. PayPal says there when they change again.',
      },
    ],
  },
  related: [
    'stripe-fee-calculator',
    'selling-fees-compared',
    'etsy-fee-calculator',
    'booking-deposit-calculator',
  ],
};
