import type { ToolPage } from './types.ts';

export const photoColorsPage: ToolPage = {
  slug: 'color-palette-from-photo',
  group: 'words',
  name: 'Colors from a photo',
  line: 'Five colors that go together, from your own work.',
  sample: 'And which two to use for words',
  art: {
    things: 'swatches+camera',
    scene: 'still',
    paint: {
      bg: '#F3E0D2',
      surface: '#FFFFFF',
      text: '#32170C',
      accent: '#A5401A',
    },
  },
  title: 'Color palette from an image or a photo',
  description:
    'Pick a photo and get its five main colors with their codes, which of them are easy to read together, and a page in those colors. Your photo is never sent. Free.',
  lead: 'Pick a photo of your work. You get its five main colors to copy, the pairs that are easy to read, and a page already wearing them.',
  how: {
    title: 'How the colors are found',
    text: 'The photo is made small in your browser, and each dot is put with others like it. The biggest groups that look different from each other are the five. Nothing is sent to us or to anyone else.',
  },
  guide: {
    before: 'The colors are done.',
    path: '/blog/guides/sales-page-checklist',
    title: 'What a sales page needs',
    after: 'is about the words on it.',
  },
  tips: {
    title: 'Using five colors well',
    items: [
      {
        title: 'A pale one for the ground',
        text: 'People read on it. The tool makes your palest color a little lighter, so words stay easy to read.',
      },
      {
        title: 'The strongest one for buttons',
        text: 'Once or twice on a page, not more. Then everyone sees where to press.',
      },
      {
        title: 'Daylight, please',
        text: 'A photo by a yellow lamp gives you yellow colors. Take it near a window.',
      },
    ],
  },
  examples: {
    title: 'See pages with colors of their own',
    text: 'Two example pages built with Levuche. Each has a few colors and keeps to them.',
    pages: ['art/ochre-and-ink', 'local/petal-and-stem'],
    all: { href: '/examples/art', label: 'See all photography and art pages' },
  },
  questions: {
    title: 'Questions about colors from a photo',
    items: [
      {
        question: 'Do you keep my photo?',
        answer:
          'No. It’s opened in your browser and never leaves it. Close the page, and it’s gone from here.',
      },
      {
        question: 'Which kinds of photo work?',
        answer:
          'JPG, PNG and WebP everywhere. The HEIC photos of an iPhone open in Safari. In other browsers, save them as JPG first.',
      },
      {
        question: 'Why isn’t my logo’s color in it?',
        answer:
          'It probably covers a very small part. Cut the photo closer to it and pick it again.',
      },
      {
        question: 'What do the codes mean?',
        answer:
          '“#E8872B” is how web pages and design apps name a color. Paste it wherever you’re asked for a color.',
      },
    ],
  },
  related: [
    'highlight-cover-maker',
    'instagram-grid-planner',
    'bio-fonts',
    'link-in-bio-page-maker',
  ],
};
