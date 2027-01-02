import type { ToolPage } from './types.ts';

export const faqWriterPage: ToolPage = {
  slug: 'faq-writer',
  group: 'words',
  name: 'FAQ writer',
  line: 'The five things buyers ask, answered.',
  sample: 'With your own days and rules',
  art: {
    things: 'chat',
    scene: 'still',
    paint: {
      bg: '#CFF5E7',
      surface: '#FFFFFF',
      text: '#0B3B2E',
      accent: '#0B7A5A',
    },
  },
  title: 'FAQ generator for small businesses',
  description:
    'Pick how you sell and type your days, your place and how people pay. Get the five questions buyers ask, answered with your own rules. Free to copy.',
  lead: 'Pick how you sell, then type how long it takes, where and how people pay. You get the five questions buyers ask before they order, each with an answer that has your rules in it.',
  how: {
    title: 'Where the questions come from',
    text: 'From what people need to know before they pay: when, where, what if, and how. Each way of selling has its own five. Your numbers go into the answers, so a rule you change is changed everywhere.',
  },
  guide: {
    before: 'Each answer here is a message you don’t have to write again.',
    path: '/blog/guides/stop-answering-how-much-in-your-dms',
    title: 'Stop answering “how much?” in your DMs',
    after: 'has more on that.',
  },
  tips: {
    title: 'Answers people believe',
    items: [
      {
        title: 'Say no when it’s no',
        text: '“No, I don’t deliver” is a good answer. People plan around it. “It depends” makes them ask someone else.',
      },
      {
        title: 'Leave out what nobody asked',
        text: '“What makes us special?” isn’t a question anyone has. If you wrote it so that you could answer it, take it out.',
      },
      {
        title: 'Add the new one the same day',
        text: 'When someone asks something that isn’t there, answer them and paste the answer on the page. In a month it’s complete.',
      },
    ],
  },
  examples: {
    title: 'See answers on a page',
    text: 'Two example pages built with Levuche. The questions sit under what there is to buy or book.',
    pages: ['local/fix-it-fred', 'food/sugar-and-saffron'],
    all: { href: '/examples/food', label: 'See all food pages' },
  },
  questions: {
    title: 'Questions about questions',
    items: [
      {
        question: 'Where on the page do they go?',
        answer:
          'Under the thing they’re about, before the last button. At the very bottom only the people who’d buy anyway find them.',
      },
      {
        question: 'How many do I need?',
        answer:
          'Four to six. If you have twenty, some of them are really one, and some belong in the description.',
      },
      {
        question: 'Do they help in Google?',
        answer:
          'They can, when the question is written the way people type it. Write it for the person first, and don’t repeat a word to please a search.',
      },
      {
        question: 'Can I change the answers?',
        answer:
          'Yes, and you should. Copy them, change what isn’t true of you, and read each one as if you were the buyer.',
      },
    ],
  },
  related: [
    'refund-policy-maker',
    'price-list-maker',
    'whatsapp-link-maker',
    'about-me-writer',
  ],
};
