import type { ToolPage } from './types.ts';

export const artistBioPage: ToolPage = {
  slug: 'artist-bio-writer',
  group: 'words',
  name: 'Artist and musician bio writer',
  line: 'For a poster, a program and the press.',
  sample: 'In four lengths',
  art: {
    things: 'mic stand',
    scene: 'rays',
    paint: {
      bg: '#3C0D2B',
      surface: '#551A40',
      text: '#FFE9F3',
      accent: '#FF8FB8',
    },
  },
  title: 'Artist and musician bio writer, in 4 lengths',
  description:
    'Say what you are, what your work is like and what’s next. Get a bio in four lengths, for a poster, a program, a gallery wall and the press. Free to copy.',
  lead: 'Answer six short questions about you and your work. You get a bio in four lengths, in the third person, ready for a poster, a program, a festival and the press.',
  how: {
    title: 'How it’s put together',
    text: 'Your name and what you are, then what the work is like, then where it comes from, what you’ve done and what’s next. The short ones stop early. It never says “he” or “she”, so it fits everyone.',
  },
  guide: {
    before: 'After the bio comes the page behind it.',
    path: '/blog/guides/sales-page-checklist',
    title: 'Go through the sales page checklist',
    after: 'to see what people look for there.',
  },
  tips: {
    title: 'What organizers wish you knew',
    items: [
      {
        title: 'Send three lengths, not one',
        text: 'The poster has room for six words and the website for sixty. If you don’t send a short one, someone else cuts yours.',
      },
      {
        title: 'Use words for ears and eyes',
        text: '“A guitar, a loop pedal and a lot of rain” is something I can hear. “Genre-defying soundscapes” is not.',
      },
      {
        title: 'Put a picture beside it',
        text: 'One wide and one tall, with your name in the file’s name. They need it today, and they need it large.',
      },
    ],
  },
  examples: {
    title: 'See an artist’s page',
    text: 'Two example pages built with Levuche. A few words, something to hear or see, and the next dates.',
    pages: ['music/luna-vega', 'music/kofi-strings'],
    all: { href: '/examples/music', label: 'See all music pages' },
  },
  questions: {
    title: 'Questions about an artist bio',
    items: [
      {
        question: 'Why not “I”?',
        answer:
          'Because someone else will read it out or print it. On your own page “I” is warmer, and the about me writer makes that one.',
      },
      {
        question: 'I’ve done nothing yet. What do I write?',
        answer:
          'Leave the box empty and say what’s next. “Plays a first concert in May” is a good line, and it’s only true once.',
      },
      {
        question: 'How often do I change it?',
        answer:
          'When something in it is over. An album that “comes out in spring” looks forgotten by summer.',
      },
      {
        question: 'Should I name who I sound like?',
        answer:
          'One name can help a listener who doesn’t know you. Say it in a message to the organizer rather than on the poster, where it’s somebody else’s name in big letters.',
      },
    ],
  },
  related: [
    'about-me-writer',
    'media-kit-maker',
    'gig-price-calculator',
    'link-in-bio-page-maker',
  ],
};
