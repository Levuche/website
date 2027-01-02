import type { ToolPage } from './types.ts';

export const mapsLinkPage: ToolPage = {
  slug: 'map-and-directions-link-maker',
  group: 'pages',
  name: 'Map and directions link',
  line: 'Shows your place, and the way there.',
  sample: 'From your address',
  art: {
    things: 'map+flag',
    scene: 'color',
    paint: {
      bg: '#CFE8D2',
      surface: '#FFFFFF',
      text: '#12301A',
      accent: '#B3401E',
    },
  },
  title: 'Google Maps link generator for your place',
  description:
    'Type your address and get a link that shows your place on Google Maps, one that leads people there, and a message to send with the last ten meters in words.',
  lead: 'Type your address. You get a link that shows your place, one that starts the directions, and a message with the last few steps in your own words.',
  how: {
    title: 'What’s in the two links',
    text: 'Your address, written so that Google Maps can read it. The first link searches for it and shows the pin. The second one asks for the way from wherever the person stands. Nothing is looked up here, so try the link before you send it.',
  },
  guide: {
    before: '“Where are you?” is asked as often as the price.',
    path: '/blog/guides/stop-answering-how-much-in-your-dms',
    title: 'Stop answering “how much?” in your DMs',
    after: 'helps with the other one.',
  },
  tips: {
    title: 'So that people arrive',
    items: [
      {
        title: 'Try it from somewhere else',
        text: 'Ask a friend to follow it. You know the way, so you don’t see what’s wrong.',
      },
      {
        title: 'Write down what the map can’t know',
        text: 'The second door, the floor, the bell with another name on it.',
      },
      {
        title: 'Send it the day before',
        text: 'With the time. People look for the address when they’re already putting on their shoes.',
      },
    ],
  },
  examples: {
    title: 'See pages that say where',
    text: 'Two example pages built with Levuche. The hours, the address and the way, on one screen.',
    pages: ['local/pedal-repair-co', 'local/little-ink-bookshop'],
    all: {
      href: '/examples/local',
      label: 'See all pages for local businesses',
    },
  },
  questions: {
    title: 'Questions about map links',
    items: [
      {
        question: 'The pin is in the wrong place. Why?',
        answer:
          'Google has guessed. Add the postcode and the town. If your business has an entry on the map, type its name exactly as it stands there.',
      },
      {
        question: 'Does it open in the app?',
        answer:
          'On a phone with Google Maps, usually yes. Otherwise it opens in the browser, and that works, too.',
      },
      {
        question: 'Do I have to pay for this?',
        answer:
          'No. These are ordinary links that Google offers to everyone. There’s no key and no limit to think about.',
      },
      {
        question: 'I work from home. Should I share the address?',
        answer:
          'Not on a public page. Write the part of town there, and send the link once someone has booked.',
      },
    ],
  },
  related: [
    'google-review-link-generator',
    'add-to-calendar-link-maker',
    'link-qr-code-maker',
    'whatsapp-link-maker',
  ],
};
