import type { ToolPage } from './types.ts';

export const gigPricePage: ToolPage = {
  slug: 'gig-price-calculator',
  group: 'prices',
  name: 'Gig price calculator',
  line: 'What to ask for an evening of music.',
  sample: 'Three of you, two hours of playing',
  art: {
    things: 'guitar+mic stand',
    scene: 'still',
    paint: {
      bg: '#F4EFE1',
      surface: '#FFFFFF',
      text: '#141414',
      accent: '#D7263D',
    },
  },
  title: 'Gig price calculator for bands and DJs',
  description:
    'Count the playing, the driving, everybody’s pay, the van and the gear. Get a price for one gig, a deposit and what one more hour costs. Free.',
  lead: 'Type how long you play, how long it takes to get there and set up, and how many of you there are. You get a price for the evening, a deposit, and what one more hour costs.',
  how: {
    title: 'How it’s worked out',
    text: 'Everybody is paid for the whole day of it, not for the two hours on stage. Then comes what the trip costs, and a share for strings, cables and the speaker that will need a repair.',
  },
  guide: {
    before: 'You don’t need a big crowd to be booked.',
    path: '/blog/guides/make-money-with-a-small-audience',
    title: 'How to earn from a small audience',
    after: 'shows how others do it.',
  },
  tips: {
    title: 'Before you say a number',
    items: [
      {
        title: 'Ask three things',
        text: 'Which day, how many guests, and who brings the sound. The answers can double the work, so ask before you name a price.',
      },
      {
        title: 'A date is worth a deposit',
        text: 'A Saturday in June that falls through in May is a Saturday nobody else will book. Take the deposit when they say yes.',
      },
      {
        title: 'Write down when it ends',
        text: 'Parties run late. Agree on the price of one more hour before the evening, not at midnight with the lights on.',
      },
    ],
  },
  examples: {
    title: 'See a band’s page',
    text: 'Two example pages built with Levuche. Something to listen to, the next dates and a way to book.',
    pages: ['music/brass-republic', 'music/dj-monsoon'],
    all: { href: '/examples/music', label: 'See all music pages' },
  },
  questions: {
    title: 'Questions about gig prices',
    items: [
      {
        question: 'They say the exposure is worth it. Is it?',
        answer:
          'Sometimes, for a room full of people who book bands. Ask who will be there. If the bar is paid and the lights are paid, the music can be paid too.',
      },
      {
        question: 'Do I charge more for a wedding?',
        answer:
          'Many do, and it’s fair: a long day, songs to learn, and it can’t go wrong. Put the extra hours in the box rather than a secret extra on the bill.',
      },
      {
        question: 'We split everything. Why count pay for each?',
        answer:
          'Because then you see when a gig pays less than a day at work. You can still split the total any way you like.',
      },
      {
        question: 'What about playing for tickets or the door?',
        answer:
          'Use the price here as the line. Divide it by the ticket price, and you know how many people have to come before it’s worth the drive.',
      },
    ],
  },
  related: [
    'media-kit-maker',
    'link-in-bio-page-maker',
    'break-even-calculator',
    'freelance-rate-calculator',
  ],
};
