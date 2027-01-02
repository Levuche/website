import type { ToolPage } from './types.ts';

export const bioSymbolsPage: ToolPage = {
  slug: 'symbols-for-bios',
  group: 'words',
  name: 'Symbols for your bio',
  line: 'Stars, arrows and dividers to copy.',
  sample: 'Put in place in your own lines',
  art: {
    things: 'sparkle',
    scene: 'pattern',
    paint: {
      bg: '#EDE3F2',
      surface: '#FFFCFF',
      text: '#33243D',
      accent: '#74508A',
    },
  },
  title: 'Aesthetic symbols for your bio, to copy and paste',
  description:
    'Thirty stars, arrows, dots, flowers and dividers, each with a button to copy it. Type your bio and see them in place. They work in any app. Free.',
  lead: 'Pick a kind of symbol and type your lines. You get your bio with them in place, thirty symbols to copy one by one, and four dividers.',
  how: {
    title: 'Why they work everywhere',
    text: 'These aren’t pictures. They’re letters every phone already has, like a comma or a percent sign. So they paste into a bio, a name or a message and stay as they are.',
  },
  guide: {
    before:
      'An arrow points to your link, so make sure something good is behind it.',
    path: '/blog/guides/make-money-with-a-small-audience',
    title: 'How to earn from a small audience',
    after: 'has ideas for that page.',
  },
  tips: {
    title: 'So that it still reads well',
    items: [
      {
        title: 'In front of a line, not inside it',
        text: 'A star at the start is a bullet point. A star between every word makes people work to read it.',
      },
      {
        title: 'Dots save a line',
        text: '“Leeds · Mon to Sat · orders open” is three facts in one line, and easier to read than three short ones.',
      },
      {
        title: 'Keep them out of your name',
        text: 'A search for your name looks for letters. With a star in it, some apps don’t find you.',
      },
    ],
  },
  examples: {
    title: 'The same look on a page',
    text: 'Two example pages built with Levuche. On a page you have colors, pictures and room, so one small sign is enough.',
    pages: ['music/drift-theory', 'beauty/gloss-and-gather'],
    all: {
      href: '/examples/beauty',
      label: 'See all beauty and fashion pages',
    },
  },
  questions: {
    title: 'Questions about symbols',
    items: [
      {
        question: 'Will everyone see the same thing?',
        answer:
          'Nearly. The shape is the same, and each phone draws it a little differently. On a very old phone, some show as an empty box.',
      },
      {
        question: 'Why did mine turn into a colored emoji?',
        answer:
          'A few signs, like the phone and the scissors, exist as both. We ask for the plain one, and some apps don’t listen. Pick the sign next to it.',
      },
      {
        question: 'Do they use up characters?',
        answer:
          'Yes, one each in most apps, and the space after it one more. The character counter shows how much room you have left.',
      },
      {
        question: 'May I use them in a logo?',
        answer:
          'They’re ordinary characters, so anyone may type them. The drawing of one belongs to its font, so for a logo have your own drawn.',
      },
    ],
  },
  related: [
    'bio-fonts',
    'instagram-bio-generator',
    'character-counter',
    'username-ideas',
  ],
};
