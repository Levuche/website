import type { GroupId } from '../../home/niches/index.ts';
import type { Calculator } from '../calculator.ts';

type Trade = {
  label: string;
  /** For this trade only: none of them would do for another. */
  lines: readonly string[];
  group: GroupId;
  person: string;
};

const TRADES: Record<string, Trade> = {
  bakery: {
    label: 'Bakery or cakes',
    lines: [
      'Baked at five. Gone by noon.',
      'The slice you’ll think about on Monday.',
      'Real butter, no secrets.',
      'We get up early so you don’t have to.',
      'You bring the candles.',
    ],
    group: 'local',
    person: 'bakery',
  },
  food: {
    label: 'Cafe or home kitchen',
    lines: [
      'Cooked as if someone we love is coming.',
      'Sit down. We’ll do the rest.',
      'Hungry is a good start.',
      'A small menu, for good reasons.',
      'Lunch that’s worth the walk.',
    ],
    group: 'local',
    person: 'cafe',
  },
  hair: {
    label: 'Hair, nails or beauty',
    lines: [
      'Leave looking like you, after a good sleep.',
      'Good hair. No small talk needed.',
      'Sit down tired. Stand up ready.',
      'It still looks good on day three.',
      'We listen first, then we cut.',
    ],
    group: 'beauty',
    person: 'hair-stylist',
  },
  craft: {
    label: 'Handmade things',
    lines: [
      'Made slowly. Kept for years.',
      'No two the same, on purpose.',
      'Not from a factory. From my table.',
      'Small things, made properly.',
      'Every stitch has a person behind it.',
    ],
    group: 'money',
    person: 'handmade-seller',
  },
  photo: {
    label: 'Photos or video',
    lines: [
      'You, on a good day.',
      'The one you’ll still want at eighty.',
      'For the wall, not the drawer.',
      'I wait for the real smile.',
      'Stand there. Laugh. Done.',
    ],
    group: 'art',
    person: 'photographer',
  },
  teach: {
    label: 'Lessons or coaching',
    lines: [
      'Ask it again. That’s what I’m here for.',
      'Slow is fine. Stuck isn’t.',
      'From “I can’t” to “watch this”.',
      'One good hour a week.',
      'There are no silly questions. I’ve checked.',
    ],
    group: 'learning',
    person: 'speaking-coach',
  },
  home: {
    label: 'Cleaning, repairs or garden',
    lines: [
      'We turn up. On time. With a ladder.',
      'Your Saturday back.',
      'Small jobs welcome.',
      'We wipe our feet.',
      'You’ll forget it was ever broken.',
    ],
    group: 'local',
    person: 'house-cleaner',
  },
  pets: {
    label: 'Pets',
    lines: [
      'They wag. That’s the review.',
      'We learn their name first.',
      'Home tired and happy.',
      'Every dog is a good dog here.',
      'Long walks, clean paws.',
    ],
    group: 'family',
    person: 'pet-groomer',
  },
};

const START = { what: 'birthday cakes', who: 'busy parents' };

const big = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
const bare = (text: string) => text.replace(/[.!\s]+$/, '');

/** With their own words in them. Each has to read well for any thing sold. */
const YOURS: readonly ((what: string, who: string) => string)[] = [
  (what, who) => `${big(what)} for ${who}.`,
  (what) => `Come for the ${what}. Come back for more.`,
  (what) => `${big(what)}, without the fuss.`,
  (what, who) => `${big(who)} deserve better ${what}.`,
  (what) => `Yes, we really do love ${what} this much.`,
];

/** Ten lines for under a name: five for the trade, five with their words. */
export const slogans: Calculator = {
  form: 'Your business',
  preview: 'Your page with the first one',
  name: 'Your business’s name',
  currencies: false,
  sample: '10 slogans',
  panel: { ground: '#F9DC8F', ink: '#33101F' },
  fields: [
    {
      id: 'trade',
      label: 'What you do',
      kind: 'choice',
      wide: true,
      start: 'bakery',
      options: Object.entries(TRADES).map(
        ([id, { label }]) => [id, label] as const
      ),
    },
    {
      id: 'what',
      label: 'What you sell, as people say it',
      kind: 'words',
      longest: 40,
      wide: true,
      hint: 'More than one of it: “birthday cakes”, “dog walks”.',
      start: START.what,
    },
    {
      id: 'who',
      label: 'Who it’s for',
      kind: 'words',
      longest: 40,
      wide: true,
      start: START.who,
    },
  ],
  work({ text }) {
    const id = Object.hasOwn(TRADES, text('trade')) ? text('trade') : 'bakery';
    const { lines, group, person } = TRADES[id];
    const [what, who] = [bare(text('what')), bare(text('who'))];
    const yours = what
      ? YOURS.filter((make) => who || make.length < 2).map((make) =>
          make(what, who)
        )
      : [];
    const line = (one: string) => ({ label: one, value: '', copy: one });
    const all = [...lines, ...yours];
    return {
      label: 'Say this one out loud',
      words: true,
      big: all[0],
      under: `And ${all.length - 1} more below`,
      lists: [
        { title: 'For your trade', items: lines.map(line) },
        ...(yours.length
          ? [{ title: 'With your own words', items: yours.map(line) }]
          : []),
      ],
      note: 'These are ideas, and someone may say one already. Change a word so that it’s true of you, and look it up before you print it.',
      copy: all.join('\n'),
      copyLabel: 'Copy all of them',
      advice: true,
      steps: [
        {
          title: 'Check that it’s true',
          how: '“Baked at five” is good if you do. People find out in a week if you don’t.',
        },
        {
          title: 'Try it on a competitor',
          how: 'Put their name above it. If it fits them just as well, it says nothing about you.',
        },
        {
          title: 'Read it at arm’s length',
          how: 'Under a name on a van there is room for about six words. The rest won’t be read.',
        },
        {
          title: 'Use one, and leave it there',
          how: 'You’ll be bored of it long before your customers have seen it twice.',
        },
      ],
      page: {
        group,
        person,
        layout: 'classic',
        sections: ['profile', 'links', 'gallery', 'form'],
        tagline: all[0],
        made: { links: ['What there is today', 'Prices', 'Ask us'] },
      },
    };
  },
};
