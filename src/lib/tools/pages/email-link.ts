import type { ToolPage } from './types.ts';

export const emailLinkPage: ToolPage = {
  slug: 'email-link-maker',
  group: 'pages',
  name: 'Email link maker',
  line: 'One press opens an email to you.',
  sample: 'With your questions already in it',
  art: {
    things: 'envelope+pencil',
    scene: 'still',
    paint: {
      bg: '#E7D7C3',
      surface: '#FBF6EF',
      text: '#33241A',
      accent: '#7A3E1D',
    },
  },
  title: 'Email link maker (mailto) with subject and text',
  description:
    'Make a mailto link that opens an email to you, with the subject and your questions already written. Get the link, the HTML and a QR code. Free, no account.',
  lead: 'Type your address, a subject and the questions you always ask. You get a link that opens an email to you with all of it written, plus the code for a website and one to scan.',
  how: {
    title: 'How a mailto link works',
    text: 'It’s an address that starts with “mailto:” in place of “https://”. A phone or a computer sees that and opens its mail app. The subject and the text travel inside the link.',
  },
  guide: {
    before: 'Many of those emails ask the same thing.',
    path: '/blog/guides/stop-answering-how-much-in-your-dms',
    title: 'Stop answering “how much?” in your DMs',
    after: 'shows how to answer it once.',
  },
  tips: {
    title: 'Emails that are easy to answer',
    items: [
      {
        title: 'Three questions at most',
        text: 'Date, place, how many. A list of twelve looks like a form at a bank, and people close it.',
      },
      {
        title: 'Leave the first line friendly',
        text: '“Hi! I saw your page” in the text makes it easy to start. They change it if they like.',
      },
      {
        title: 'One link for each thing you sell',
        text: 'Same address, another subject. You see at a glance if it’s about cakes or about classes.',
      },
    ],
  },
  examples: {
    title: 'See a contact link on a page',
    text: 'Two example pages built with Levuche. A name, what they do and an easy way to write.',
    pages: ['coaching/write-your-book', 'art/mira-sketches'],
    all: {
      href: '/examples/coaching',
      label: 'See all coaching and teaching pages',
    },
  },
  questions: {
    title: 'Questions about email links',
    items: [
      {
        question: 'Why does nothing happen when I press it?',
        answer:
          'There’s no mail app set up on that device, which is common on work computers. That’s why the address should also stand there as words.',
      },
      {
        question: 'Can I add a second address, or a copy?',
        answer:
          'Not here. Mail programs treat those in different ways, and a link that works everywhere has one address, a subject and a text.',
      },
      {
        question: 'Will I get junk mail?',
        answer:
          'Some, if the address is on a public page. Use one made for this, like hello@ your own address, and you can change it without telling your friends.',
      },
      {
        question: 'Is my address sent anywhere?',
        answer:
          'No. The link is made on this page. Nothing you type leaves your browser.',
      },
    ],
  },
  related: [
    'call-and-text-link-maker',
    'whatsapp-link-maker',
    'email-signature-maker',
    'link-qr-code-maker',
  ],
};
