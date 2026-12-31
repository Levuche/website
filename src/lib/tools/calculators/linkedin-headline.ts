import type { Calculator } from '../calculator.ts';
import { bare, big, small } from '../words.ts';

/** LinkedIn takes 220. A search and a comment show about the first 60. */
export const LINKEDIN_MOST = 220;
const SHOWN = 60;

/** Six lines for under a name on LinkedIn, by who should read them. */
export const linkedinHeadline: Calculator = {
  form: 'Your work',
  preview: 'A page to put in your profile',
  name: 'Your name',
  currencies: false,
  sample: '6 headlines',
  panel: { ground: '#F1ECE6', ink: '#2A1A1F' },
  fields: [
    {
      id: 'role',
      label: 'What you are',
      kind: 'words',
      longest: 50,
      wide: true,
      hint: 'As someone would search for it.',
      start: 'bookkeeper',
    },
    {
      id: 'who',
      label: 'Who you work for',
      kind: 'words',
      longest: 60,
      wide: true,
      start: 'cafes and small shops',
    },
    {
      id: 'result',
      label: 'What’s different afterwards',
      kind: 'words',
      longest: 80,
      wide: true,
      hint: 'So that it reads on from “so that they …”.',
      start: 'know on Monday what they earned last week',
    },
    {
      id: 'proof',
      label: 'One fact',
      kind: 'words',
      longest: 60,
      wide: true,
      hint: 'A number, a place, a year.',
      start: '34 cafes since 2019',
    },
    { id: 'look', label: 'I’m looking for work', kind: 'tick', start: 'no' },
  ],
  work({ text, on }) {
    const role = big(bare(text('role'))) || 'Freelancer';
    const [who, result, proof] = ['who', 'result', 'proof'].map((id) =>
      small(bare(text(id)))
    );
    const open = on('look');
    const tries: (string | false)[] = [
      `${role}${who ? ` for ${who}` : ''}${result ? `, so that they ${result}` : ''}`,
      who && `${role} for ${who}${proof ? ` | ${big(proof)}` : ''}`,
      result && `${role} | My clients ${result}`,
      `${role}${proof ? ` | ${big(proof)}` : ''}${open ? ' | Looking for the next one' : ' | Write to me, I answer'}`,
      result && who && `I help ${who} ${result}`,
      open
        ? `${role}, free from next month${who ? ` | ${big(who)}` : ''}`
        : `${role}${who ? ` who likes ${who}` : ''}`,
      `${role} | Clear prices, short emails`,
      `${role}, and glad to explain it`,
      `${role} | One page with everything: see the link`,
      `Your next ${small(role)}`,
    ];
    const lines = [
      ...new Set(tries.filter((one): one is string => Boolean(one))),
    ]
      .filter((one) => one.length <= LINKEDIN_MOST)
      .slice(0, 6);
    return {
      label: 'The first of six',
      words: true,
      big: lines[0],
      under: `${lines[0].length} of ${LINKEDIN_MOST} characters. About ${SHOWN} show beside a comment`,
      lists: [
        {
          title: 'Six headlines',
          items: lines.map((label) => ({
            label,
            note: `Beside a comment: “${label.length > SHOWN ? `${label.slice(0, SHOWN).trimEnd()}…` : label}”`,
            value: '',
            copy: label,
          })),
        },
      ],
      note: 'People see this line under each comment you write, long before they open your profile. So it’s read by strangers in the middle of another conversation.',
      copy: lines.join('\n'),
      copyLabel: 'Copy all six',
      advice: true,
      steps: [
        {
          title: 'The plain word first',
          how: 'People search for “bookkeeper”. Nobody searches for “numbers storyteller”.',
        },
        {
          title: 'Say for whom',
          how: 'The cafe owner who reads “for cafes” stops. Everyone else goes on, and that’s fine.',
        },
        {
          title: 'Leave out what everyone is',
          how: '“Passionate, results-driven” is on thousands of profiles. “34 cafes since 2019” is on yours.',
        },
      ],
      page: {
        group: 'money',
        person: 'business-coach',
        layout: 'classic',
        sections: ['profile', 'note', 'links', 'form'],
        tagline: `${role}${who ? ` for ${who}` : ''}`,
        made: {
          links: [
            'What I do, with prices',
            'Pick a time to talk',
            'What clients say',
          ],
          swap: {
            note: {
              type: 'text-block',
              props: {
                text: `${lines[0]}.`,
                tone: 'plain',
                textStyles: { text: { size: 19, lineHeight: 1.45 } },
              },
            },
          },
        },
      },
    };
  },
};
