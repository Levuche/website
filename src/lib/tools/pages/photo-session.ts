import { priceGuide, type ToolPage } from './types.ts';

export const photoSessionPage: ToolPage = {
  slug: 'photo-session-price-calculator',
  group: 'prices',
  name: 'Photo session price calculator',
  line: 'One price that pays for the editing, too.',
  sample: 'An hour of photos, 20 to keep',
  art: {
    things: 'camera',
    scene: 'still',
    paint: {
      bg: '#F5D6A0',
      surface: '#FFFBF2',
      text: '#2F1C0A',
      accent: '#8A4308',
    },
  },
  title: 'Photography pricing calculator for sessions',
  description:
    'Work out what to charge for a photo session: the photos, the editing, the travel and your gear. You get three prices to show clients. Free.',
  lead: 'Count every hour a session takes, not only the one with the camera. You get a price, and a shorter and a longer session beside it.',
  how: {
    title: 'How the price is worked out',
    text: 'All your hours count, so an afternoon of editing is in the price. Then comes what this session costs you, and a part for the gear you use at every one.',
  },
  guide: priceGuide('Most people ask the price before they ask for a date.'),
  tips: {
    title: 'What photographers learn the hard way',
    items: [
      {
        title: 'Say how many photos they get',
        text: 'Put the number beside the price. Without it, people expect all of them, and you edit for two more evenings.',
      },
      {
        title: 'Never send the unedited ones',
        text: 'Someone will post one with your name on it. Say in your first message that you choose and edit, and that the others are deleted.',
      },
      {
        title: 'Have a plan for rain',
        text: 'Agree on a second date when they book. Then a wet Saturday is a message, not a refund.',
      },
    ],
  },
  examples: {
    title: 'See it on a photographer’s page',
    text: 'Two example pages built with Levuche. The pictures come first, with the sessions and their prices under them.',
    pages: ['art/golden-hour-studio', 'art/north-light-photo'],
    all: { href: '/examples/art', label: 'See all art pages' },
  },
  questions: {
    title: 'Questions photographers ask',
    items: [
      {
        question: 'How long does editing take?',
        answer:
          'Time yourself on the next two sessions, from the first look to the last file sent. Many people find it takes two or three times as long as the session.',
      },
      {
        question: 'Why does a short session cost more than half?',
        answer:
          'You still answer the messages, pack the bag and travel there. Only the photos and the editing get shorter.',
      },
      {
        question: 'Can I use this for weddings?',
        answer:
          'Yes. Type the whole day, all the editing and what a second photographer costs you. Add your planning calls to the messages and travel.',
      },
      {
        question: 'Does Levuche keep what I type?',
        answer:
          'No. The sum is done on your own phone or computer. Your numbers are saved only if you keep the page.',
      },
    ],
  },
  related: [
    'price-list-maker',
    'art-commission-price-calculator',
    'coaching-price-calculator',
    'whatsapp-link-maker',
  ],
};
