import type { ToolPage } from './types.ts';

export const chatLinksPage: ToolPage = {
  slug: 'telegram-and-messenger-link-maker',
  group: 'pages',
  name: 'Telegram and Messenger link',
  line: 'Opens a chat with you, or your channel.',
  sample: 't.me or m.me',
  art: {
    things: 'plane+chat',
    scene: 'color',
    paint: {
      bg: '#BFE3F5',
      surface: '#FFFFFF',
      text: '#062B3D',
      accent: '#0B5E8A',
    },
  },
  title: 'Telegram link generator, and one for Messenger',
  description:
    'Type your username and get a t.me or m.me link that opens a chat with you, your channel or your page. On Telegram with the first words written. Free.',
  lead: 'Type your username on Telegram or your page’s name on Messenger. You get a link that opens the chat, for a button, a post or a printed code.',
  how: {
    title: 'How the link is made',
    text: 'Telegram and Messenger each have a short address of their own, t.me and m.me. Your username goes behind it. On Telegram the link can also carry the first words, so people only have to press send.',
  },
  guide: {
    before: 'Will they ask what it costs?',
    path: '/blog/guides/stop-answering-how-much-in-your-dms',
    title: 'Stop answering “how much?” in your DMs',
    after: 'is worth ten minutes first.',
  },
  tips: {
    title: 'Chats that don’t eat your day',
    items: [
      {
        title: 'Give hours',
        text: '“I answer in the evening” on the button. Then nobody waits, and you can put the phone away.',
      },
      {
        title: 'One app, not five',
        text: 'Choose where your people already are. Each other app is one more place where a message gets lost.',
      },
      {
        title: 'Move orders out of the chat',
        text: 'Talk there, but take the order on a page. In a chat the address ends up between two jokes.',
      },
    ],
  },
  examples: {
    title: 'See pages with one way to write',
    text: 'Two example pages built with Levuche. What there is, what it costs, and one button to ask.',
    pages: ['digital/tabstop-supply', 'digital/study-notes-hub'],
    all: {
      href: '/examples/digital',
      label: 'See all pages for digital products',
    },
  },
  questions: {
    title: 'Questions about chat links',
    items: [
      {
        question: 'I have no username on Telegram. Where do I get one?',
        answer:
          'In Telegram, open Settings and press Username. Pick one, and the link works at once. Who may see your phone number is up to your privacy settings there.',
      },
      {
        question: 'Does it work for a group?',
        answer:
          'Yes, if the group or channel is public and has a name of its own. A private one has a link with a plus sign, which you copy from inside the group.',
      },
      {
        question: 'Can people write to me without the app?',
        answer:
          'On Telegram they need the app or its website, and an account. For everyone else, put an email address beside the button.',
      },
      {
        question: 'And WhatsApp?',
        answer:
          'That works with your phone number, so it has a tool of its own: the WhatsApp link maker.',
      },
    ],
  },
  related: [
    'whatsapp-link-maker',
    'call-and-text-link-maker',
    'email-link-maker',
    'link-qr-code-maker',
  ],
};
