import type { ToolPage } from './types.ts';

export const productDescriptionPage: ToolPage = {
  slug: 'product-description-writer',
  group: 'words',
  name: 'Product description writer',
  line: 'Five facts in, three lengths out.',
  sample: 'For a card, a picture or a list',
  art: {
    things: 'candle',
    scene: 'rays',
    paint: {
      bg: '#33272A',
      surface: '#46373B',
      text: '#FFF3EA',
      accent: '#FFB88A',
    },
  },
  title: 'Product description generator for small shops',
  description:
    'Say what it is, what people notice, what it’s made of, its size and who it’s for. Get a short, a middle and a long description to copy. Nothing made up.',
  lead: 'Fill in five plain facts about one thing you sell. You get a description in three lengths, with only what you typed in it, so you can stand behind each word.',
  how: {
    title: 'Where the words come from',
    text: 'From you. The tool puts what people notice first, then what they’d ask, and leaves out what every page says. It adds no praise, because a buyer reads past it.',
  },
  guide: {
    before: 'The words are one part of the page.',
    path: '/blog/guides/sales-page-checklist',
    title: 'Go through the sales page checklist',
    after: 'for the other parts.',
  },
  tips: {
    title: 'Better facts, better words',
    items: [
      {
        title: 'Hold it while you type',
        text: 'Close your eyes and say what you feel. “Heavier than it looks” is something nobody finds in a list of materials.',
      },
      {
        title: 'Use the words of people who bought it',
        text: 'If two of them wrote “it smells like my grandmother’s kitchen”, that’s your first line. You couldn’t write a better one.',
      },
      {
        title: 'Say what it isn’t',
        text: '“Not a strong smell” brings the right people and sends the others away before they’re disappointed.',
      },
    ],
  },
  examples: {
    title: 'See words beside things',
    text: 'Two example pages built with Levuche. A picture, a line or two, the price and a button.',
    pages: ['beauty/petal-perfumery', 'art/fireside-knits'],
    all: {
      href: '/examples/beauty',
      label: 'See all beauty and fashion pages',
    },
  },
  questions: {
    title: 'Questions about descriptions',
    items: [
      {
        question: 'How long should it be?',
        answer:
          'Two sentences beside a cheap thing people know. A short list for one they have to measure, wear or eat. Longer only if it costs more than they planned to spend.',
      },
      {
        question: 'Does an AI write it?',
        answer:
          'No. It joins the facts you typed, on this page, and sends them nowhere. That’s why it can’t claim something that isn’t true.',
      },
      {
        question: 'Will it help people find me in Google?',
        answer:
          'It helps if you name the thing as people search for it: “soy candle” rather than “Midnight No. 4”. Put your own name for it after that.',
      },
      {
        question: 'I have forty products. Do I need forty of these?',
        answer:
          'Start with the five that sell. For the others, change the size and what people notice, and leave the rest.',
      },
    ],
  },
  related: [
    'handmade-price-calculator',
    'price-list-maker',
    'slogan-ideas',
    'testimonial-maker',
  ],
};
