import type { Calculator } from '../calculator.ts';
import { bare, big, sentences, small, withArticle } from '../words.ts';

/** For a poster, a program and a wall: about someone, in no "he" or "she". */
export const artistBio: Calculator = {
  form: 'You and your work',
  preview: 'Your page with these words',
  name: 'Your name or your band’s',
  nameFirst: true,
  currencies: false,
  sample: '4 lengths',
  panel: { ground: '#3C0D2B', ink: '#FFE9F3' },
  fields: [
    {
      id: 'role',
      label: 'What you are',
      kind: 'words',
      longest: 50,
      hint: '“Singer”, “painter”, “trio”.',
      start: 'singer and guitar player',
    },
    {
      id: 'place',
      label: 'Where you’re from',
      kind: 'words',
      longest: 40,
      start: 'Leeds',
    },
    {
      id: 'work',
      label: 'Your work, in a few words',
      kind: 'words',
      longest: 100,
      wide: true,
      hint: 'So that someone can hear it or see it.',
      start: 'Quiet songs about loud cities',
    },
    {
      id: 'from',
      label: 'Where it comes from',
      kind: 'words',
      longest: 140,
      wide: true,
      start: 'Learned in a church choir and on too many night buses',
    },
    {
      id: 'done',
      label: 'One thing you’ve done',
      kind: 'words',
      longest: 120,
      wide: true,
      hint: 'With the year.',
      start: 'Sold out the Old Fire Station in 2026',
    },
    {
      id: 'next',
      label: 'What’s next',
      kind: 'words',
      longest: 120,
      wide: true,
      start: 'The first album comes out in March',
    },
  ],
  work({ text, name }) {
    const [role, place, work, from, done, next] = [
      'role',
      'place',
      'work',
      'from',
      'done',
      'next',
    ].map((id) => bare(text(id)));
    const at = place ? ` from ${place}` : '';
    const who = role ? `${withArticle(small(role))}${at}` : '';
    const line = role ? `${big(role)}${at}` : big(place);
    const them = name ? (who ? `${name} is ${who}` : name) : line;
    const texts = [
      {
        label: [name, work ? small(work) : small(line)]
          .filter(Boolean)
          .join(': '),
        note: 'On a poster',
      },
      { label: sentences([them, work]), note: 'In a program' },
      {
        label: sentences([them, work, from, done]),
        note: 'For a festival or a gallery',
      },
      {
        label: sentences([them, work, from, done, next]),
        note: 'For the press, and your page',
      },
    ].filter(({ label }) => label);
    const all = texts.filter(
      ({ label }, index) =>
        texts.findIndex((one) => one.label === label) === index
    );
    return {
      label: 'For a program',
      words: true,
      big: sentences([them, work]) || 'Say what you are',
      under: name
        ? 'Shorter and longer ones below'
        : 'Add your name to see it in there',
      lists: [
        {
          title: 'From short to long',
          items: all.map((one) => ({
            ...one,
            label: big(one.label),
            value: '',
            copy: big(one.label),
          })),
        },
      ],
      note: 'It’s in the words of someone else, because that’s how a poster and a press text are written. On your own page you can say “I”.',
      copy: all.length ? big(all[all.length - 1].label) : '',
      copyLabel: 'Copy the long one',
      advice: true,
      steps: [
        {
          title: 'What it sounds or looks like, first',
          how: '“Quiet songs about loud cities” makes someone curious. “A unique voice” makes nobody anything.',
        },
        {
          title: 'One thing you’ve done, not ten',
          how: 'The best one, with its year. A list of small evenings reads as a list of small evenings.',
        },
        {
          title: 'Leave out the praise',
          how: 'If someone wrote something kind about you, quote them with their name. Don’t say it yourself.',
        },
        {
          title: 'Change it twice a year',
          how: '“Comes out in March” is news in January and sad in August.',
        },
      ],
      page: {
        group: 'music',
        person: 'singer',
        layout: 'classic',
        sections: ['profile', 'track', 'note', 'form'],
        tagline: work ? big(work) : line || 'Music and dates',
        made: {
          swap: {
            note: {
              type: 'text-block',
              props: {
                text: sentences([them, from, done, next]) || 'More soon.',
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
