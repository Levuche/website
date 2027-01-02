import type { ToolPage } from './types.ts';

export const bioFontsPage: ToolPage = {
  slug: 'bio-fonts',
  group: 'words',
  name: 'Fonts for your bio',
  line: 'Your words in 12 styles, one press to copy.',
  sample: 'Bold, script and ten more',
  art: {
    things: 'letter',
    scene: 'still',
    paint: {
      bg: '#FF9B83',
      surface: '#FFE8E1',
      text: '#1B0500',
      accent: '#8F1F0A',
    },
  },
  title: 'Instagram fonts for your bio, to copy and paste',
  description:
    'Type your Instagram bio and copy it in bold, italic, handwriting, small capitals and eight more styles that stay when you paste them. Free, no account.',
  lead: 'Type a few words and copy them in the style you like. It stays bold where you paste it, because these are letters of their own.',
  how: {
    title: 'How to use them well',
    text: 'An app doesn’t let you choose a font. These are other letters that happen to look bold or handwritten, so they work anywhere you can type. They also have a cost, which is why a little goes a long way.',
  },
  guide: {
    before: 'A bio gets someone to press your link. The page does the rest.',
    path: '/blog/guides/sales-page-checklist',
    title: 'Go through the sales page checklist',
    after: 'before you send people there.',
  },
  tips: {
    title: 'What a bio needs before a font',
    items: [
      {
        title: 'Say what you do in the first line',
        text: '“Cakes for small weddings in Leeds” beats any style. People decide in the time it takes to read one line.',
      },
      {
        title: 'Leave out what they can see',
        text: 'Your name and your photo are right there. Use the space for where you are, what you sell or when you post.',
      },
      {
        title: 'End with one thing to do',
        text: '“Book below” or “New list every Friday” tells people why to press the link. That is the line to put in bold.',
      },
    ],
  },
  examples: {
    title: 'On your own page, use a real font',
    text: 'Two example pages built with Levuche. The fonts there are real ones, so a search and a screen reader can read every word.',
    pages: ['art/bold-type-studio', 'digital/font-foundry-fin'],
    all: { href: '/examples', label: 'See all example pages' },
  },
  questions: {
    title: 'Questions about fonts in a bio',
    items: [
      {
        question: 'Why do some letters stay plain?',
        answer:
          'The styles were made for English letters and numbers. A letter with a mark, such as é or ñ, and other alphabets have no bold or script version.',
      },
      {
        question: 'I see empty boxes. What went wrong?',
        answer:
          'That phone or app doesn’t have the style. Try bold or italic, which nearly every phone has.',
      },
      {
        question: 'Are they bad for people who can’t see?',
        answer:
          'They can be. A phone that reads out loud may say each letter as “mathematical bold capital M”, or skip it. Keep what matters in plain letters.',
      },
      {
        question: 'Do you keep what I type?',
        answer:
          'No. The styles are made on your own phone or computer. Your words are saved only if you keep the page.',
      },
    ],
  },
  related: [
    'link-in-bio-page-maker',
    'link-in-bio-checker',
    'podcast-name-ideas',
    'whatsapp-link-maker',
  ],
};
