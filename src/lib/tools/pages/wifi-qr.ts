import type { ToolPage } from './types.ts';

export const wifiQrPage: ToolPage = {
  slug: 'wifi-qr-code-maker',
  group: 'pages',
  name: 'Wi-Fi QR code maker',
  line: 'Guests scan it and they’re online.',
  sample: 'For a cafe, a studio or a guest room',
  art: {
    things: 'cup',
    scene: 'still',
    paint: {
      bg: '#BFEAF2',
      surface: '#F3FCFE',
      text: '#07262E',
      accent: '#0B6478',
    },
  },
  title: 'Wi-Fi QR code generator for guests, to print',
  description:
    'Make a QR code that joins your Wi-Fi with one scan. Print it with the network’s name for a table, a wall or a guest room. We never see your password.',
  lead: 'Type your network’s name and its password. You get a code to print, and nobody has to ask for the password, or type it, again.',
  how: {
    title: 'What the code says',
    text: 'The network’s name, how it’s locked and the password, in the format that phones agreed on. The camera of an iPhone or an Android phone reads it and asks if you want to join. It’s made on your own phone or computer, so we never see any of it.',
  },
  guide: {
    before: 'While they wait for their coffee, they have a phone in hand.',
    path: '/blog/guides/make-money-with-a-small-audience',
    title: 'How to earn from a small audience with one page',
    after: 'says what to show them.',
  },
  tips: {
    title: 'From places with a lot of guests',
    items: [
      {
        title: 'Leave the password under it',
        text: 'Laptops have no camera on the back. With the password in print, the person who came to work doesn’t need you either.',
      },
      {
        title: 'Say what it is',
        text: 'A bare code on a table could be the menu, the bill or an ad. “Wi-Fi” in large letters above it ends the guessing.',
      },
      {
        title: 'Think about who can see it',
        text: 'A code in the window is for the whole street. Inside, it’s for the people you serve.',
      },
    ],
  },
  examples: {
    title: 'And a page for the same table',
    text: 'Two example pages built with Levuche. Once they’re online, they can see the menu, the hours and what’s on.',
    pages: ['local/hollyberry-cafe', 'local/juniper-books'],
    all: { href: '/examples/local', label: 'See all small business pages' },
  },
  questions: {
    title: 'Questions about the code',
    items: [
      {
        question: 'Is it safe to print my password?',
        answer:
          'Anyone who can read the paper can join. So use it for a guest network, not the one your till and your files are on. Most routers can make one in their settings.',
      },
      {
        question: 'Do you see or keep my password?',
        answer:
          'No. The code is made on your own phone or computer. Nothing you type here is sent to us, and it isn’t on the page you can keep.',
      },
      {
        question: 'It scans, but the phone doesn’t join. Why?',
        answer:
          'Nearly always one letter. Capitals count, and so does a space at the end of a name. Copy both from your router’s own page.',
      },
      {
        question: 'Which phones can read it?',
        answer:
          'iPhones and Android phones from the last several years, with the normal camera. On an older one, the Wi-Fi settings often have a scan button.',
      },
    ],
  },
  related: [
    'link-qr-code-maker',
    'qr-code-menu-maker',
    'google-review-link-generator',
    'upi-qr-code-maker',
  ],
};
