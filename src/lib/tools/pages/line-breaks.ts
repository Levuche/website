import type { ToolPage } from './types.ts';

export const lineBreaksPage: ToolPage = {
  slug: 'instagram-line-break-maker',
  group: 'words',
  name: 'Instagram line breaks',
  line: 'Empty lines that stay where you put them.',
  sample: 'For a bio or a caption',
  art: {
    things: 'page+phone',
    scene: 'still',
    paint: {
      bg: '#F6E4EA',
      surface: '#FFFFFF',
      text: '#2E1A24',
      accent: '#B4235A',
    },
  },
  title: 'Instagram line breaks for your bio and captions',
  description:
    'Write your Instagram bio or caption with empty lines, copy it, and paste it into the app. The lines stay where you put them. Free, with a character count.',
  lead: 'Write your bio or caption the way it should look, with empty lines. Copy it here and paste it into Instagram, and the lines stay.',
  how: {
    title: 'Why the lines go missing',
    text: 'An app may take an empty line for a mistake and remove it. So each empty line here gets one sign that has a width but no ink. You don’t see it, and the app keeps it. It counts as one character.',
  },
  guide: {
    before: 'A clear bio brings people to your link.',
    path: '/blog/guides/make-money-with-a-small-audience',
    title: 'How to earn from a small audience',
    after: 'is about what comes after.',
  },
  tips: {
    title: 'Text people read on a phone',
    items: [
      {
        title: 'Short lines',
        text: 'A line that fits on the screen is read in one look. In a bio that’s about thirty characters.',
      },
      {
        title: 'The most important line first',
        text: 'A caption is cut after the first line or two. Say there what it’s about.',
      },
      {
        title: 'One empty line, not three',
        text: 'One gives the eye a rest. Three look as if something is missing.',
      },
    ],
  },
  examples: {
    title: 'Where more words belong',
    text: 'A bio has room for four lines. Two example pages built with Levuche have room for the rest.',
    pages: ['beauty/nail-theory', 'art/golden-hour-studio'],
    all: {
      href: '/examples/beauty',
      label: 'See all beauty and fashion pages',
    },
  },
  questions: {
    title: 'Questions about line breaks',
    items: [
      {
        question: 'Does it work for comments and other apps?',
        answer:
          'Often, yes. Paste it, save, and look at it once from another account. If an app shows a box in place of the empty line, leave that line out.',
      },
      {
        question: 'Can Instagram punish me for it?',
        answer:
          'It’s an ordinary sign from the alphabet for blind readers, used here for its empty shape. We know of no rule against it. A screen reader may say “blank”, so don’t use twenty of them.',
      },
      {
        question: 'Why is my caption one block again?',
        answer:
          'It was probably typed again or changed inside the app. Change it here, and paste the whole text anew.',
      },
      {
        question: 'Do you keep what I write?',
        answer: 'No. It’s worked out in your browser and stays there.',
      },
    ],
  },
  related: [
    'instagram-bio-generator',
    'bio-fonts',
    'character-counter',
    'symbols-for-bios',
  ],
};
