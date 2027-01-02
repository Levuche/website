import { priceGuide, type ToolPage } from './types.ts';

export const whatsappLinkPage: ToolPage = {
  slug: 'whatsapp-link-maker',
  group: 'pages',
  name: 'WhatsApp link maker',
  line: 'A link that opens a chat with you.',
  sample: 'With your first message written',
  art: {
    things: 'phone+chat',
    scene: 'still',
    paint: {
      bg: '#BFE8CF',
      surface: '#F1FBF4',
      text: '#0D2E1C',
      accent: '#1B6E43',
    },
  },
  title: 'WhatsApp link generator, with a ready message',
  description:
    'Turn your number into a link that opens a WhatsApp chat, with the first message already written and a QR code to print. Free, no account.',
  lead: 'Turn your number into a link that opens a chat with you, with the first message already written.',
  how: {
    title: 'How the link is made',
    text: 'It’s your whole number, then the message, in one web address. Nothing sits in between: the link goes straight to WhatsApp.',
  },
  guide: priceGuide('Half of those first messages ask the same thing.'),
  tips: {
    title: 'Before you share your number',
    items: [
      {
        title: 'Everyone with the link has your number',
        text: 'It’s part of the address, so anyone can read it. If that’s your private number, think about a second one for customers.',
      },
      {
        title: 'Write a question they’d ask',
        text: '“Hi, is Saturday free?” tells you what they want before you answer. “Hi” only starts a chat about what they want.',
      },
      {
        title: 'Print the code big enough',
        text: 'About 3 cm across works on a card. For a shop window, make it as wide as your hand, and try it from across the street.',
      },
    ],
  },
  examples: {
    title: 'See a page people message from',
    text: 'Two example pages built with Levuche. The prices come first, so the messages that arrive are about dates and orders.',
    pages: ['local/mehendi-corner-salon', 'local/petal-and-stem'],
    all: { href: '/examples/local', label: 'See all small business pages' },
  },
  questions: {
    title: 'Questions about the link',
    items: [
      {
        question: 'Does it work with WhatsApp Business?',
        answer:
          'Yes. Use the number your business account is on. The link opens a chat with whichever app has that number.',
      },
      {
        question: 'Do people need my number saved?',
        answer:
          'No. The link opens the chat without it. They press send, and you see their message like any other.',
      },
      {
        question: 'What about the zero at the start?',
        answer:
          'Leave it in or take it out, both work here. The link drops it for every country but Italy, where the zero is part of the number.',
      },
      {
        question: 'Will the link or the code stop working one day?',
        answer:
          'It has no end date and it doesn’t go through Levuche. It works for as long as that number is on WhatsApp.',
      },
      {
        question: 'Does Levuche see my number?',
        answer:
          'No. The link is made in your browser. Your number is saved only if you keep the page.',
      },
    ],
  },
  related: [
    'price-list-maker',
    'link-in-bio-page-maker',
    'cake-price-calculator',
    'link-in-bio-checker',
  ],
};
