import type { Calculator } from '../calculator.ts';
import { bare } from '../words.ts';
import { asTitle } from './podcast-names.ts';

type Names = readonly ((topic: string) => string)[];

const KINDS: Record<string, { label: string; names: Names }> = {
  plain: {
    label: 'Plain: people know what’s in it',
    names: [
      (t) => `The ${t} Letter`,
      (t) => `${t}, Briefly`,
      (t) => `Notes on ${t}`,
      (t) => `The ${t} Weekly`,
      (t) => `Five Things About ${t}`,
      (t) => `${t} by Email`,
      (t) => `One Page of ${t}`,
      (t) => `The Short ${t} Report`,
    ],
  },
  warm: {
    label: 'Warm: like mail from a friend',
    names: [
      (t) => `${t} on Sunday`,
      (t) => `Dear ${t} People`,
      (t) => `Tea and ${t}`,
      (t) => `From My ${t} Desk`,
      (t) => `A Slow Note on ${t}`,
      (t) => `Postcards from ${t}`,
      (t) => `${t}, With Love`,
      (t) => `The Kitchen Table: ${t}`,
    ],
  },
  odd: {
    label: 'Odd: people ask what it means',
    names: [
      (t) => `Not Another ${t} Letter`,
      (t) => `${t} for Tired People`,
      (t) => `Slightly Too Much ${t}`,
      (t) => `${t} at Midnight`,
      (t) => `Ask Me About ${t}`,
      (t) => `The Unfinished ${t} Letter`,
      (t) => `${t}, but Honest`,
      (t) => `My Mother Reads This: ${t}`,
    ],
  },
};

/** Ten names for a letter: eight for its mood, two with someone's own. */
export const newsletterNames: Calculator = {
  form: 'Your letter',
  preview: 'A page to sign up on',
  name: 'Your name',
  currencies: false,
  sample: '10 names',
  panel: { ground: '#FBF4E6', ink: '#26201A' },
  fields: [
    {
      id: 'topic',
      label: 'What it’s about',
      kind: 'words',
      longest: 30,
      wide: true,
      hint: 'One or two words: “bread”, “small gardens”.',
      start: 'small gardens',
    },
    {
      id: 'kind',
      label: 'How it should sound',
      kind: 'choice',
      wide: true,
      start: 'plain',
      options: Object.entries(KINDS).map(
        ([id, { label }]) => [id, label] as const
      ),
    },
    {
      id: 'place',
      label: 'Your town or street',
      kind: 'words',
      longest: 30,
      wide: true,
      hint: 'If it’s part of the story. It can stay empty.',
      start: '',
    },
  ],
  work({ text, name }) {
    const topic = asTitle(bare(text('topic'))) || 'Small Gardens';
    const kind = KINDS[text('kind')] ?? KINDS.plain;
    const place = asTitle(bare(text('place')));
    const first = name.split(/\s+/)[0];
    const own = [
      first ? `${first}’s ${topic} Letter` : `The Sunday ${topic} Letter`,
      place ? `${topic} from ${place}` : `${topic} This Week`,
    ];
    const names = [...kind.names.map((make) => make(topic)), ...own];
    return {
      label: 'The first of ten',
      words: true,
      big: names[0],
      under: 'Press Copy beside the ones you like',
      lists: [
        {
          title: 'All ten',
          items: names.map((label) => ({ label, value: '', copy: label })),
        },
      ],
      note: 'Someone may use one already. Look it up as a newsletter and as a web address before you print it on anything.',
      copy: names.join('\n'),
      copyLabel: 'Copy all ten',
      advice: true,
      steps: [
        {
          title: 'It’s read in a list of subjects',
          how: 'Between a bill and a parcel. About thirty letters show, so the topic goes at the start.',
        },
        {
          title: 'Your name is the sender',
          how: 'People open mail from a person. Set “Asha from Small Gardens” as the sender and let the title be short.',
        },
        {
          title: 'Leave room to change',
          how: '“Tomatoes on Balconies” is lovely until you write about roses. Go one size bigger.',
        },
      ],
      page: {
        group: 'shows',
        person: 'newsletter',
        layout: 'classic',
        sections: ['profile', 'form', 'links', 'note'],
        tagline: names[0],
        made: {
          links: ['Read the last one', 'What it’s about', 'Write back to me'],
          swap: {
            form: {
              type: 'newsletter-band',
              props: {
                title: names[0],
                detail: 'One letter a week. Leave any time.',
                buttonLabel: 'Send it to me',
                placeholder: 'Your email',
              },
            },
          },
        },
      },
    };
  },
};
