import { priceGuide, type ToolPage } from './types.ts';

export const upiQrPage: ToolPage = {
  slug: 'upi-qr-code-maker',
  group: 'pages',
  name: 'UPI QR code maker',
  line: 'A code for your counter that any UPI app pays.',
  sample: 'For a shop, a stall or a class',
  art: {
    things: 'receipt',
    scene: 'still',
    paint: {
      bg: '#FFD84D',
      surface: '#FFFBE8',
      text: '#2A2200',
      accent: '#7A3E00',
    },
  },
  title: 'UPI QR code generator with name and amount',
  description:
    'Make a UPI QR code from your own UPI ID, with a fixed amount or without one. Print it for your counter or stall. No sign-up, and we never see your ID.',
  lead: 'Type your UPI ID and your name. You get a code that any UPI app can pay, with the amount filled in if you want. Print it or save it.',
  how: {
    title: 'What the code says',
    text: 'Your UPI ID, your name, the amount if you gave one, and that it is in rupees. That’s the format the UPI apps agreed on, so it doesn’t matter which app your customer has. The money goes from their bank to yours.',
  },
  guide: priceGuide(
    'A code on the counter answers how to pay. People still ask how much.'
  ),
  tips: {
    title: 'From people who sell all day',
    items: [
      {
        title: 'Leave the amount out on the counter',
        text: 'Then one code does for every sale. Fill it in for a fixed fee, such as a month of classes or an entry ticket.',
      },
      {
        title: 'Put your name above it in large letters',
        text: 'Customers check it against the name in their app. When the two match, they pay without asking.',
      },
      {
        title: 'Cover it',
        text: 'Rain and steam make ink run, and a smudged code doesn’t scan. A plastic sleeve costs less than one lost sale.',
      },
    ],
  },
  examples: {
    title: 'Put your prices on a page, too',
    text: 'Two example pages built with Levuche. What there is, what it costs and how to order.',
    pages: ['local/mehendi-corner-salon', 'food/chai-and-crumble'],
    all: { href: '/examples/local', label: 'See all small business pages' },
  },
  questions: {
    title: 'Questions about the code',
    items: [
      {
        question: 'Is it safe to put my UPI ID on a wall?',
        answer:
          'People can only send money to it. Nobody can take money out with a UPI ID or a code. Never enter your PIN to receive a payment, whoever asks.',
      },
      {
        question: 'Does it cost anything?',
        answer:
          'The code is free. For what your bank or app takes for a business, look at their own list, since it can change.',
      },
      {
        question: 'Why does the app say it can’t check the code?',
        answer:
          'Codes from a bank carry a signature, and one you make yourself can’t. The payment works the same. Your customer should look at the name before they pay.',
      },
      {
        question: 'Is this made by a bank or by UPI?',
        answer:
          'No. Levuche made it, and takes no part in the payment. The money goes straight from one bank to the other.',
      },
    ],
  },
  related: [
    'price-list-maker',
    'whatsapp-link-maker',
    'qr-code-menu-maker',
    'link-qr-code-maker',
  ],
};
