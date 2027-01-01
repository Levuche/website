import type { Calculator } from '../calculator.ts';
import { bare } from '../words.ts';
import { asTitle } from './podcast-names.ts';

type Names = readonly ((topic: string) => string)[];
const KINDS: Record<string, { label: string; names: Names }> = {
  teach: {
    label: 'I show how it’s done',
    names: [
      (t) => `${t} Made Easy`,
      (t) => `${t} Step by Step`,
      (t) => `The ${t} Bench`,
      (t) => `${t} in Ten Minutes`,
      (t) => `Learn ${t} Slowly`,
      (t) => `The ${t} Lab`,
      (t) => `One ${t} Trick`,
    ],
  },
  watch: {
    label: 'People like to watch',
    names: [
      (t) => `Quiet ${t}`,
      (t) => `${t} After Work`,
      (t) => `The ${t} Window`,
      (t) => `Long Days, ${t}`,
      (t) => `${t} and Rain`,
      (t) => `A Year of ${t}`,
      (t) => `Only ${t}`,
    ],
  },
  talk: {
    label: 'I say what I think',
    names: [
      (t) => `${t}, Honestly`,
      (t) => `Is It Good ${t}?`,
      (t) => `${t} on Trial`,
      (t) => `The ${t} Verdict`,
      (t) => `Cheap ${t}, Good ${t}`,
      (t) => `${t} Under Pressure`,
      (t) => `Too Loud About ${t}`,
    ],
  },
};
/** YouTube takes 3 to 30 letters, digits, dots, dashes and lines. */
export const handleFor = (name: string) =>
  name
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/[^\p{L}\p{N}]/gu, '')
    .toLowerCase()
    .slice(0, 30);

/** Ten names for a YouTube channel, each with a handle that fits it. */
export const channelNames: Calculator = {
  form: 'Your channel',
  preview: 'A page to go with it',
  name: 'Your name',
  currencies: false,
  sample: '10 names',
  panel: { ground: '#0D1B2A', ink: '#E0F7FF' },
  fields: [
    {
      id: 'topic',
      label: 'What it’s about',
      kind: 'words',
      longest: 24,
      wide: true,
      hint: 'One or two words: “bikes”, “small kitchens”.',
      start: 'old bikes',
    },
    {
      id: 'kind',
      label: 'What kind of channel',
      kind: 'choice',
      wide: true,
      start: 'teach',
      options: Object.entries(KINDS).map(
        ([id, { label }]) => [id, label] as const
      ),
    },
  ],
  work({ text, name }) {
    const topic = asTitle(bare(text('topic'))) || 'Old Bikes';
    const first = asTitle(name.split(/\s+/)[0]);
    const kind = KINDS[text('kind')] ?? KINDS.teach;
    const own = first
      ? [
          `${first} and ${topic}`,
          `${topic} With ${first}`,
          `${first} Tries ${topic}`,
        ]
      : [`Me and ${topic}`, `${topic} at Home`, `Mostly ${topic}`];
    const names = [...kind.names.map((make) => make(topic)), ...own];
    return {
      label: 'The first of ten',
      words: true,
      big: names[0],
      under:
        handleFor(names[0]).length > 2
          ? `As a handle: @${handleFor(names[0])}`
          : 'Press Copy beside the ones you like',
      lists: [
        {
          title: 'All ten',
          items: names.map((label) => ({
            label,
            note:
              handleFor(label).length > 2 ? `@${handleFor(label)}` : undefined,
            value: '',
            copy: label,
          })),
        },
      ],
      note: 'Someone may have it already. Type the handle after youtube.com/ and see what opens. If it’s taken by a channel that stopped years ago, take another one anyway.',
      copy: names.join('\n'),
      copyLabel: 'Copy all ten',
      advice: true,
      steps: [
        {
          title: 'Say it in a noisy room',
          how: 'Could someone find you after hearing it once? If you have to spell it, it’s the wrong one.',
        },
        {
          title: 'Leave out numbers and years',
          how: '“Bikes2027” is old in January. A number at the end says that the good one was taken.',
        },
        {
          title: 'Check the handle everywhere',
          how: 'The same one on every app is worth more than the perfect one on YouTube.',
        },
        {
          title: 'Then stop looking',
          how: 'After ten videos nobody hears the name any more, they hear you. Nobody has ever left because of a name that was only fine.',
        },
      ],
      page: {
        group: 'shows',
        person: 'gamer',
        layout: 'classic',
        sections: ['profile', 'video', 'links', 'form'],
        tagline: names[0],
        made: { links: ['Watch the newest', 'Start here', 'What I use'] },
      },
    };
  },
};
