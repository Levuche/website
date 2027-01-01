import type { ToolPage } from './types.ts';

export const contactQrPage: ToolPage = {
  slug: 'contact-qr-code-maker',
  group: 'pages',
  name: 'Call, text or email QR code',
  line: 'One scan, and your phone rings.',
  sample: 'For a van, a door or a flyer',
  art: {
    things: 'phone+envelope',
    scene: 'color',
    paint: {
      bg: '#D6D1F0',
      surface: '#FFFFFF',
      text: '#2E294E',
      accent: '#4B3FA8',
    },
  },
  title: 'QR code for a phone number, a text or an email',
  description:
    'Type your number or email and get a QR code that starts a call, a text or an email to you, with the first words written. Print it with your name. Free.',
  lead: 'Type your number or your email. You get a code that starts a call, opens a text or starts an email, with the first words already there.',
  how: {
    title: 'What’s in the code',
    text: 'Your number or address itself, in the form that phone cameras know. The phone shows it first, and nothing is called or sent until the person presses the button.',
  },
  guide: {
    before: 'Most calls ask the same thing.',
    path: '/blog/guides/stop-answering-how-much-in-your-dms',
    title: 'Stop answering “how much?” in your DMs',
    after: 'saves you a few of them.',
  },
  tips: {
    title: 'Signs that get calls',
    items: [
      {
        title: 'One thing, big',
        text: '“Leaking tap? Scan to call.” The code, the number, nothing else.',
      },
      {
        title: 'The number in digits, too',
        text: 'For the ones who don’t scan, and for the driver behind your van.',
      },
      {
        title: 'Where people have the problem',
        text: 'On the boiler you’ve repaired, inside the door of the bike shop, on the lid of the jar.',
      },
    ],
  },
  examples: {
    title: 'See pages with a call button',
    text: 'Two example pages built with Levuche. What you do, what it costs, and one button to call.',
    pages: ['local/fix-it-fred', 'local/fern-street-repairs'],
    all: {
      href: '/examples/local',
      label: 'See all pages for local businesses',
    },
  },
  questions: {
    title: 'Questions about contact codes',
    items: [
      {
        question: 'Can it save me in someone’s contacts?',
        answer:
          'That’s our digital business card maker. This one starts a call or a message right away.',
      },
      {
        question: 'Will I get strange calls?',
        answer:
          'A number in a public place gets some. Use one for work, or let people text you and answer when you can.',
      },
      {
        question: 'Why does the number need a plus and a code?',
        answer:
          'So that it works from any country. “+44” is the United Kingdom, “+91” is India, “+1” is the United States and Canada.',
      },
      {
        question: 'Do you keep my number?',
        answer:
          'No. The code is made in your browser. We never see what’s in it.',
      },
    ],
  },
  related: [
    'digital-business-card-maker',
    'call-and-text-link-maker',
    'link-qr-code-maker',
    'qr-code-tester',
  ],
};
