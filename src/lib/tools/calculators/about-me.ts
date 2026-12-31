import type { Calculator } from '../calculator.ts';
import { bare, big, sentences, small, withArticle } from '../words.ts';

const START = {
  role: 'home baker',
  place: 'Leeds',
  does: 'bake birthday cakes',
  who: 'busy parents',
  why: 'My sister’s cake went wrong one year, so I made her another',
  off: 'On Sundays I swim in cold water',
};

/** Someone in four lengths, from six facts and nothing else. */
export const aboutMe: Calculator = {
  form: 'About you',
  preview: 'Your page with these words',
  name: 'Your name',
  nameFirst: true,
  currencies: false,
  sample: '4 lengths',
  panel: { ground: '#F7F3EC', ink: '#20201E' },
  fields: [
    {
      id: 'role',
      label: 'What you are',
      kind: 'words',
      longest: 40,
      hint: '“Piano teacher”, “potter”.',
      start: START.role,
    },
    {
      id: 'place',
      label: 'Where you are',
      kind: 'words',
      longest: 40,
      hint: 'Leave it empty if you work online.',
      start: START.place,
    },
    {
      id: 'does',
      label: 'What you do. I …',
      kind: 'words',
      longest: 80,
      wide: true,
      start: START.does,
    },
    {
      id: 'who',
      label: 'Who it’s for',
      kind: 'words',
      longest: 60,
      wide: true,
      start: START.who,
    },
    {
      id: 'why',
      label: 'How it started',
      kind: 'long',
      longest: 200,
      wide: true,
      hint: 'One small thing that happened.',
      start: START.why,
    },
    {
      id: 'off',
      label: 'Something that isn’t work',
      kind: 'words',
      longest: 120,
      wide: true,
      start: START.off,
    },
  ],
  work({ text, name }) {
    const [role, place, does, who, why, off] = [
      'role',
      'place',
      'does',
      'who',
      'why',
      'off',
    ].map((id) => bare(text(id)));
    const at = place ? ` in ${place}` : '';
    const what = does.replace(/^I\s+/i, '');
    const work = what
      ? `I ${small(what)}${who ? ` for ${small(who)}` : ''}`
      : '';
    const am = role ? `${withArticle(small(role))}${at}` : '';
    const line = role ? `${big(role)}${at}` : big(place);
    const hello = name
      ? am
        ? `I’m ${name}, ${am}`
        : `I’m ${name}`
      : am && `I’m ${am}`;
    const texts = [
      { label: line, note: 'Under your name' },
      { label: sentences([line, work]), note: 'In a bio' },
      { label: sentences([hello, work, why]), note: 'At the top of a page' },
      {
        label: sentences([
          hello,
          work,
          why,
          off,
          'Write to me, I answer myself',
        ]),
        note: 'On an about page',
      },
    ].filter(({ label }) => label);
    // Two of them can be the same while boxes are empty.
    const all = texts.filter(
      ({ label }, at) => texts.findIndex((one) => one.label === label) === at
    );
    return {
      label: 'For the top of your page',
      words: true,
      big: sentences([hello, work]) || 'Tell it what you do',
      under: name
        ? 'And longer ones below'
        : 'Add your name to see it in there',
      lists: [
        {
          title: 'From short to long',
          items: all.map((one) => ({ ...one, value: '', copy: one.label })),
        },
      ],
      note: 'It only joins up what you typed. Read it out loud and change what you’d never say. A sentence that’s a bit odd and yours is better than a smooth one that could be anyone’s.',
      copy: all.at(-1)?.label ?? '',
      copyLabel: 'Copy the long one',
      advice: true,
      steps: [
        {
          title: 'What you do goes first',
          how: 'People want to know if they’re in the right place. Your story is for those who stay.',
        },
        {
          title: 'One small thing that happened',
          how: '“The cake went wrong” tells more about you than “I’ve always loved baking”.',
        },
        {
          title: 'Something to talk about',
          how: 'The cold water is why a stranger writes “I swim too!” and then orders.',
        },
        {
          title: 'End on what to do next',
          how: 'Write, book or look. Without it people nod and go back.',
        },
      ],
      page: {
        group: 'learning',
        person: 'writing-coach',
        layout: 'classic',
        sections: ['profile', 'note', 'links', 'form'],
        tagline: line || 'Hello',
        made: {
          links: ['What I make', 'Prices and dates', 'Write to me'],
          ...(why
            ? {
                swap: {
                  note: {
                    type: 'text-block',
                    props: {
                      text: sentences([hello, work, why, off]),
                      tone: 'plain',
                      textStyles: { text: { size: 19, lineHeight: 1.45 } },
                    },
                  },
                },
              }
            : {}),
        },
      },
    };
  },
};
