import type { ToolPage } from './types.ts';

export const instagramBioPage: ToolPage = {
  slug: 'instagram-bio-generator',
  group: 'words',
  name: 'Instagram bio writer',
  line: 'Four facts about you, said six ways.',
  sample: 'Each under 150 letters',
  art: {
    things: 'polaroid',
    scene: 'still',
    paint: {
      bg: '#F9DC8F',
      surface: '#FFF9E8',
      text: '#33101F',
      accent: '#A3245B',
    },
  },
  title: 'Instagram bio generator: six bios to copy',
  description:
    'Say what you do, where, and one true detail. You get six Instagram bios under 150 letters, each ready to copy and paste. Free, no account.',
  lead: 'Say what you do, where, and one true detail. You get six bios in your own words, each short enough to paste.',
  how: {
    title: 'How the bios are put together',
    text: 'Nothing is made up: they’re your own facts in six different orders. A good bio says what you do, gives a reason to believe it, and tells people why to press your link.',
  },
  guide: {
    before: 'Your bio gets the press. What people find next decides the rest.',
    path: '/blog/guides/sales-page-checklist',
    title: 'Go through the sales page checklist',
    after: 'before you put the link in.',
  },
  tips: {
    title: 'What to leave out',
    items: [
      {
        title: 'Words anyone could use',
        text: '“Creative”, “passionate” and “lover of life” fit every page. If a stranger could paste your line into their bio, write another.',
      },
      {
        title: 'Your whole life',
        text: 'Mum, runner, coffee, travel: pick the one that has to do with what you post. The rest comes out in your posts.',
      },
      {
        title: 'A row of tags',
        text: 'Nobody finds you through them, and a press on one takes people away from your page.',
      },
    ],
  },
  examples: {
    title: 'See where a bio leads',
    text: 'Two example pages built with Levuche. The first line does the same work as a bio, and the prices are right under it.',
    pages: ['food/sugar-and-saffron', 'food/little-lantern-bakery'],
    all: { href: '/examples/food', label: 'See all food pages' },
  },
  questions: {
    title: 'Questions about Instagram bios',
    items: [
      {
        question: 'How long can a bio be?',
        answer:
          '150 letters, spaces included. Each one here says how many it has, so you know before you paste it.',
      },
      {
        question: 'How do I get the lines under each other?',
        answer:
          'Copy the bio here and paste it into Edit profile. The lines come along. If they don’t, write it in your notes app first and paste it from there.',
      },
      {
        question: 'Can I use bold letters?',
        answer:
          'Yes, for a word or two. Fonts for your bio, another free tool here, has 12 styles. Keep what you do in plain letters, so a search can read it.',
      },
      {
        question: 'Do you keep what I type?',
        answer:
          'No. The bios are put together on your own phone or computer. Your words are saved only if you keep the page.',
      },
      {
        question: 'Is this made by Instagram?',
        answer:
          'No. Levuche made it, and Instagram has no part in it. Instagram is a trademark of Meta.',
      },
    ],
  },
  related: [
    'bio-fonts',
    'link-in-bio-page-maker',
    'link-in-bio-checker',
    'price-list-maker',
  ],
};
