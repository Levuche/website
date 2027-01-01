import type { ToolPage } from './types.ts';

export const linkWayPage: ToolPage = {
  slug: 'where-does-this-link-go',
  group: 'pages',
  name: 'Where does this link go?',
  line: 'Each stop, before you press it.',
  sample: 'For a short link or a strange one',
  art: {
    things: 'compass+envelope',
    scene: 'color',
    paint: {
      bg: '#C6DDE2',
      surface: '#FFFFFF',
      text: '#0C2B36',
      accent: '#0B6478',
    },
  },
  title: 'Where does this link go? See it before you press',
  description:
    'Paste a short or strange link and see each stop on its way, the page at the end and its real address, without opening it yourself. Free, and we keep nothing.',
  lead: 'Paste a link you’re not sure about. We follow it for you, and show each stop and where it ends, so you can decide without opening it.',
  how: {
    title: 'What happens when you press the button',
    text: 'We ask for the link once, from our own server, and write down where it sends us, until it stops. Then we read the title of the last page. The site sees us, not you. Nothing is saved.',
  },
  guide: {
    before: 'People ask the same about your links.',
    path: '/blog/guides/make-money-with-a-small-audience',
    title: 'How to earn from a small audience',
    after: 'starts with a page under your own name.',
  },
  tips: {
    title: 'How to read an address',
    items: [
      {
        title: 'Find the first single slash',
        text: 'The name of the site is what stands right before it. The last two or three words there are the ones that count.',
      },
      {
        title: 'Compare it letter by letter',
        text: '“paypa1” with a one, “rn” in place of “m”. On a phone they look the same, so make it bigger.',
      },
      {
        title: 'If in doubt, go around it',
        text: 'Open the app or type the address you know. A real parcel is there, too.',
      },
    ],
  },
  examples: {
    title: 'See links that say who they are',
    text: 'Two example pages built with Levuche. The name is in the address, and nothing stands in between.',
    pages: ['local/evergreen-flower-shop', 'local/brew-lab-cafe'],
    all: {
      href: '/examples/local',
      label: 'See all pages for local businesses',
    },
  },
  questions: {
    title: 'Questions about following a link',
    items: [
      {
        question: 'Can you tell me if it’s safe?',
        answer:
          'No. We show where it goes. A page can look fine and still want your password. If it asks for one, leave, and open the site yourself.',
      },
      {
        question: 'Does it count as a click?',
        answer:
          'For the one who made the link, usually yes: one visit from our server. They don’t learn anything about you.',
      },
      {
        question: 'Why did it stop halfway?',
        answer:
          'Some pages send people on with a script, and we only follow the ordinary way. Others turn away anyone who isn’t in a browser.',
      },
      {
        question: 'What are the parts that follow me?',
        answer:
          'Words after the question mark that tell the site where you came from. The page works without them, so the copy leaves them out.',
      },
    ],
  },
  related: [
    'campaign-link-builder',
    'link-preview-checker',
    'qr-code-tester',
    'link-qr-code-maker',
  ],
};
