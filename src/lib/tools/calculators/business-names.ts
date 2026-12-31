import { addressFor } from '../../home/demo.ts';
import type { GroupId } from '../../home/niches/index.ts';
import type { Calculator } from '../calculator.ts';
import { asTitle } from './podcast-names.ts';

type Names = {
  label: string;
  /** With their own word in it. */
  yours: readonly ((word: string) => string)[];
  /** With none. */
  others: readonly string[];
  person: string;
};

/** Words of each trade: what is on the table, and what people say there. */
const TRADES: Record<string, Names> = {
  bakery: {
    label: 'Bakery or cakes',
    yours: [
      (w) => `${w} Bakes`,
      (w) => `${w} & Crumb`,
      (w) => `The ${w} Loaf`,
      (w) => `${w}’s Kitchen Table`,
      (w) => `${w} Rises`,
    ],
    others: [
      'Second Slice',
      'Flour on My Sleeve',
      'Butter Before Six',
      'The Last Bun',
      'Warm Tin',
    ],
    person: 'bakery',
  },
  food: {
    label: 'Cafe or home kitchen',
    yours: [
      (w) => `${w}’s Table`,
      (w) => `${w} & Spoon`,
      (w) => `Lunch at ${w}`,
      (w) => `The ${w} Pot`,
      (w) => `${w} Street Kitchen`,
    ],
    others: [
      'Two More Chairs',
      'Salt and Window',
      'The Long Lunch',
      'Ladle & Light',
      'Back in Ten',
    ],
    person: 'cafe',
  },
  hair: {
    label: 'Hair, nails or beauty',
    yours: [
      (w) => `${w} Hair Room`,
      (w) => `Studio ${w}`,
      (w) => `${w} & Mirror`,
      (w) => `The ${w} Chair`,
      (w) => `Seen by ${w}`,
    ],
    others: [
      'Good Side',
      'The Quiet Salon',
      'Half an Inch',
      'Gloss Hour',
      'Fringe Benefits',
    ],
    person: 'hair-stylist',
  },
  craft: {
    label: 'Handmade things',
    yours: [
      (w) => `${w} Makes`,
      (w) => `${w} & Thread`,
      (w) => `Made by ${w}`,
      (w) => `The ${w} Workshop`,
      (w) => `${w} by Hand`,
    ],
    others: [
      'Slow Hands',
      'Small Batch Shelf',
      'Kitchen Table Goods',
      'One of Nine',
      'Left Over Wool',
    ],
    person: 'handmade-seller',
  },
  photo: {
    label: 'Photos or video',
    yours: [
      (w) => `${w} Photo Co.`,
      (w) => `Frames by ${w}`,
      (w) => `${w} & Light`,
      (w) => `The ${w} Archive`,
      (w) => `${w} Looks Closer`,
    ],
    others: [
      'Good Window',
      'Late Afternoon Studio',
      'Hold Still',
      'The Other Shoulder',
      'Two Suns',
    ],
    person: 'photographer',
  },
  teach: {
    label: 'Lessons or coaching',
    yours: [
      (w) => `Learn With ${w}`,
      (w) => `${w}’s Classroom`,
      (w) => `The ${w} Method`,
      (w) => `Ask ${w}`,
      (w) => `${w} Explains`,
    ],
    others: [
      'Half an Hour Better',
      'The Second Try',
      'Start Where You Are',
      'Plain Lessons',
      'One Good Question',
    ],
    person: 'speaking-coach',
  },
  home: {
    label: 'Cleaning, repairs or garden',
    yours: [
      (w) => `${w} Fixes It`,
      (w) => `${w} & Ladder`,
      (w) => `${w} Home Care`,
      (w) => `Call ${w}`,
      (w) => `${w} on the Hill`,
    ],
    others: [
      'Done by Four',
      'The Tidy Van',
      'Boots Off',
      'Squeaky Hinge',
      'Rake & Bucket',
    ],
    person: 'house-cleaner',
  },
  pets: {
    label: 'Pets',
    yours: [
      (w) => `${w} & Paws`,
      (w) => `${w}’s Good Dogs`,
      (w) => `Walks With ${w}`,
      (w) => `The ${w} Kennel`,
      (w) => `${w} Speaks Dog`,
    ],
    others: [
      'Muddy but Happy',
      'Long Lead',
      'Who’s a Good Boy',
      'Sit, Stay, Smile',
      'Four Clean Feet',
    ],
    person: 'pet-groomer',
  },
};
const GROUP: Record<string, GroupId> = {
  bakery: 'local',
  food: 'local',
  hair: 'beauty',
  craft: 'money',
  photo: 'art',
  teach: 'learning',
  home: 'local',
  pets: 'family',
};

/** Ten names for a small business, each with the free address it would get. */
export const businessNames: Calculator = {
  form: 'Your business',
  preview: 'The first page under that name',
  name: 'The name you pick',
  currencies: false,
  sample: '10 names',
  panel: { ground: '#FFDDC1', ink: '#40180B' },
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
      id: 'word',
      label: 'A word of your own',
      kind: 'words',
      longest: 24,
      wide: true,
      hint: 'Your name, your street, your dog. Leave it empty for names without one.',
      start: 'Maple',
    },
  ],
  work({ text }) {
    const id = Object.hasOwn(TRADES, text('trade')) ? text('trade') : 'bakery';
    const { yours, others, person } = TRADES[id];
    const word = asTitle(text('word'));
    const names = [...(word ? yours.map((make) => make(word)) : []), ...others];
    return {
      label: 'Say this one out loud',
      words: true,
      big: names[0],
      under: `And ${names.length - 1} more below`,
      lists: [
        {
          title: 'Names',
          items: names.map((one) => ({
            label: one,
            note: addressFor(one),
            value: '',
            copy: one,
          })),
        },
      ],
      note: 'These are ideas, and someone may use one already. The address under each shows how it would read, not that it’s free. Look the name up before you print it.',
      copy: names.join('\n'),
      copyLabel: 'Copy all of them',
      advice: true,
      steps: [
        {
          title: 'Say it on the phone',
          how: '“Hello, this is Maple Bakes.” If you have to spell it, people will write it down wrong.',
        },
        {
          title: 'Look it up where you live',
          how: 'Search the web and your country’s list of companies. A bakery in the next town with your name gets your calls.',
        },
        {
          title: 'Check the address and the handles',
          how: 'The name doesn’t have to be free everywhere, but it should be the same everywhere you use it.',
        },
        {
          title: 'Leave room to grow',
          how: '“Maple Cupcakes” is hard to keep once you sell bread. Name the feeling or the person, not the one thing.',
        },
      ],
      page: {
        group: GROUP[id],
        person,
        layout: 'classic',
        sections: ['profile', 'links', 'gallery', 'form'],
        tagline: 'Opening soon',
        made: { links: ['What I make', 'Prices and dates', 'Ask me'] },
      },
    };
  },
};
