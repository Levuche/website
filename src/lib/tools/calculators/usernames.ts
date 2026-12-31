import { addressFor, handleFor } from '../../home/demo.ts';
import type { Calculator } from '../calculator.ts';

/** The shortest limit among the big apps, and the usual one. */
const SHORT = 15;
const LONG = 30;

const START = { name: 'Asha', does: 'cakes' };

/** Only what a username can hold: a to z and numbers, all together. */
export const plain = (text: string) => handleFor(text).replace(/-/g, '');

const WITH_BOTH: readonly ((name: string, does: string) => string)[] = [
  (n, d) => `${n}${d}`,
  (n, d) => `${d}by${n}`,
  (n, d) => `${n}.${d}`,
  (n, d) => `${n}_${d}`,
  (n, d) => `${n}and${d}`,
  (n, d) => `${d}with${n}`,
  (n, d) => `the${n}${d}`,
];
const WITH_NAME: readonly ((name: string) => string)[] = [
  (n) => `hello${n}`,
  (n) => `its${n}`,
  (n) => `${n}daily`,
  (n) => `just.${n}`,
  (n) => `${n}online`,
];

/** Usernames from a name and what someone does, by how long they are. */
export const usernames: Calculator = {
  form: 'About you',
  preview: 'One page under the same name',
  name: 'The name on your page',
  currencies: false,
  sample: '12 usernames',
  panel: { ground: '#D5F5B8', ink: '#16280A' },
  fields: [
    {
      id: 'who',
      label: 'Your name, or your brand’s',
      kind: 'words',
      longest: 24,
      wide: true,
      start: START.name,
    },
    {
      id: 'does',
      label: 'One word for what you do',
      kind: 'words',
      longest: 16,
      wide: true,
      hint: 'Cakes, yoga, lofi. Leave it empty for names without it.',
      start: START.does,
    },
    {
      id: 'place',
      label: 'Your town',
      kind: 'words',
      longest: 16,
      wide: true,
      hint: 'If people come to you. For two more.',
      start: '',
    },
  ],
  work({ text }) {
    const who = plain(text('who')) || plain(START.name);
    const [does, place] = [plain(text('does')), plain(text('place'))];
    const all = [
      ...(does ? WITH_BOTH.map((make) => make(who, does)) : []),
      ...WITH_NAME.map((make) => make(who)),
      ...(place ? [`${who}.${place}`, `${who}in${place}`] : []),
    ].filter((one, at, them) => one.length <= LONG && them.indexOf(one) === at);
    const line = (one: string) => ({
      label: one,
      note: `${one.length} letters`,
      value: '',
      copy: one,
    });
    const short = all.filter((one) => one.length <= SHORT);
    const long = all.filter((one) => one.length > SHORT);
    const first = short[0] ?? long[0] ?? who.slice(0, SHORT);
    return {
      label: 'Try this one first',
      words: true,
      big: first,
      under:
        all.length > 1
          ? `And ${all.length - 1} more below`
          : 'Try a shorter word for more',
      lists: [
        { title: 'Short enough for every big app', items: short.map(line) },
        { title: 'Too long for some of them', items: long.map(line) },
      ].filter(({ items }) => items.length),
      note: `We can’t see whether one is free. Type it in the app’s own search first. Some apps stop at ${SHORT} letters, and a few don’t take a dot.`,
      copy: all.join('\n') || first,
      copyLabel: 'Copy all of them',
      advice: true,
      steps: [
        {
          title: 'Say it out loud',
          how: 'On a podcast or at a party you can’t show it. If you have to say “with two underscores”, pick another.',
        },
        {
          title: 'Take the same one everywhere',
          how: 'Look in every app you might use, not only today’s. The one that’s free in all of them beats the prettiest.',
        },
        {
          title: 'Leave the year and the numbers out',
          how: '“asha1998” tells people your age and looks like a spare account.',
        },
        {
          title: 'Use it for your page, too',
          how: `With this one it would be ${addressFor(first)}, if it’s free. Then people have one thing to remember.`,
        },
      ],
      page: {
        group: 'online',
        person: 'social-media',
        layout: 'classic',
        sections: ['profile', 'links', 'gallery', 'form'],
        tagline: `Find me everywhere as ${first}`,
        made: { links: ['Watch my newest', 'Shop', 'Write to me'] },
      },
    };
  },
};
