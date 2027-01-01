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
  title: 'PayPal fee calculator: what to ask to keep it all',
  description:
    'Type a payment and see what PayPal takes and what’s left, of one sale and of a month. And what to ask so the full amount reaches you. Free, no account.',
  lead: 'Type what the buyer pays and how many buy in a month. You see PayPal’s fee, what’s left for you, and what to ask so the full amount arrives.',
  how: {
    title: 'Why the way matters',
    text: 'PayPal has a rate for each way to pay. Its own button costs the most, and a QR code in person much less. A buyer from another country adds some more.',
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
        question: 'Why does a friend in another country pay other fees?',
        answer:
          'PayPal has a page with fees for each country, and they differ. The one that counts is the page for the country of your account.',
      },
      {
        question: 'Is this made by PayPal?',
        answer:
          'No. PayPal is a trademark of PayPal, Inc. PayPal hasn’t made or checked this page. Look at its own page with fees before a big decision.',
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
