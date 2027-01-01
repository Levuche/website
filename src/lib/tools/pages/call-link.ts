import type { ToolPage } from './types.ts';

export const callLinkPage: ToolPage = {
  slug: 'call-and-text-link-maker',
  group: 'pages',
  name: 'Call and text link maker',
  line: 'One press, and the phone rings.',
  sample: 'With a code for your van',
  art: {
    things: 'phone',
    scene: 'pattern',
    paint: {
      bg: '#FFB703',
      surface: '#FFF4D1',
      text: '#14213D',
      accent: '#9A4B00',
    },
  },
  title: 'Click to call and text link maker, with QR code',
  description:
    'Type your number and get two links: one calls you, the other opens a text with your words in it. With a QR code to print on a van or a card. Free.',
  lead: 'Type your number. You get a link that calls you, one that opens a text with the first words written, and a code to print on a van, a door or a card.',
  how: {
    title: 'How the links work',
    text: '“tel:” and “sms:” do for a phone what “https:” does for a page. The number goes in with its country, so the same link works for someone who’s only visiting.',
  },
  guide: {
    before: 'If they call to ask the price, put it on the page.',
    path: '/blog/guides/stop-answering-how-much-in-your-dms',
    title: 'Stop answering “how much?” in your DMs',
    after: 'shows how.',
  },
  tips: {
    title: 'For people who work with their hands',
    items: [
      {
        title: 'Say when you can’t pick up',
        text: '“On a ladder until five, text me” is honest, and people like it. They don’t like a phone that rings out.',
      },
      {
        title: 'Ask for a photo',
        text: '“Hi! Here is what’s broken:” with a picture tells you more than ten minutes on the phone, and you know what to bring.',
      },
      {
        title: 'Big on the van',
        text: 'People see it at a red light. A code as wide as your hand, and the number in digits for those who don’t scan.',
      },
    ],
  },
  examples: {
    title: 'See call buttons on a page',
    text: 'Two example pages built with Levuche. What gets fixed, what it costs and how to reach someone.',
    pages: ['local/fern-street-repairs', 'local/pedal-repair-co'],
    all: { href: '/examples/local', label: 'See all small business pages' },
  },
  questions: {
    title: 'Questions about call links',
    items: [
      {
        question: 'What happens on a computer?',
        answer:
          'It asks which app should make the call, or does nothing. Write your number beside the button, so nobody is stuck.',
      },
      {
        question: 'Is a text the same as WhatsApp?',
        answer:
          'No. This opens the phone’s own messages, and the sender may pay for it. For WhatsApp there’s the WhatsApp link maker.',
      },
      {
        question: 'Do my words show up in every phone?',
        answer:
          'On nearly all of them. A few old ones open an empty text, so don’t put anything in there that you need.',
      },
      {
        question: 'Can I put a landline in?',
        answer:
          'For calls, yes. The text link won’t reach it, so use only the first one.',
      },
    ],
  },
  related: [
    'whatsapp-link-maker',
    'digital-business-card-maker',
    'email-link-maker',
    'google-review-link-generator',
  ],
};
