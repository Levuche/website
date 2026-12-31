import { writeRows, type Calculator } from '../calculator.ts';
import { bare, big, small, withArticle } from '../words.ts';

const MOST = 8;
const START = [
  { title: 'Night bus', what: 'Poster for a small theater', year: '2026' },
  { title: 'Forty birds', what: 'Drawings for a school book', year: '2026' },
  { title: 'Plum season', what: 'Labels for a jam maker', year: '2025' },
];

/** What someone has made, in an order that gets them the next job. */
export const portfolioPage: Calculator = {
  form: 'Your work',
  preview: 'Your portfolio on one page',
  name: 'Your name',
  nameFirst: true,
  currencies: false,
  sample: 'One page, 3 works',
  panel: { ground: '#EDEBE4', ink: '#191919' },
  fields: [
    {
      id: 'role',
      label: 'What you are',
      kind: 'words',
      longest: 40,
      start: 'illustrator',
    },
    { id: 'place', label: 'Where', kind: 'words', longest: 40, start: 'Leeds' },
    {
      id: 'want',
      label: 'The work you’d like more of',
      kind: 'words',
      longest: 60,
      wide: true,
      start: 'book covers',
    },
    {
      id: 'works',
      label: 'Your best work, the best one first',
      kind: 'rows',
      wide: true,
      max: MOST,
      add: 'Add a work',
      start: writeRows(START),
      columns: [
        { id: 'title', label: 'Its name', kind: 'words', longest: 50 },
        { id: 'year', label: 'Year', kind: 'words', longest: 9 },
        {
          id: 'what',
          label: 'What it was, and for whom',
          kind: 'words',
          longest: 80,
          wide: true,
        },
      ],
    },
  ],
  work({ text, rows, name }) {
    const [role, place, want] = ['role', 'place', 'want'].map((id) =>
      bare(text(id))
    );
    const works = rows('works')
      .slice(0, MOST)
      .map((row) => ({
        title: (row.title ?? '').trim(),
        what: (row.what ?? '').trim(),
        year: (row.year ?? '').trim(),
      }))
      .filter(({ title }) => title);
    const line = [
      role && `${big(role)}${place ? ` in ${place}` : ''}`,
      want && `Free for ${small(want)}`,
    ]
      .filter(Boolean)
      .join('. ');
    const hello =
      `${name ? `I’m ${name}${role ? `, ${withArticle(small(role))}${place ? ` in ${place}` : ''}` : ''}.` : role ? `I’m ${withArticle(small(role))}${place ? ` in ${place}` : ''}.` : ''}${want ? ` I’d like to make more ${small(want)}.` : ''}`.trim();
    const items = works.map(({ title, what, year }) => ({
      label: title,
      note: [what, year].filter(Boolean).join(', ') || undefined,
      value: '',
      copy: [title, what, year].filter(Boolean).join(', '),
    }));
    return {
      label: 'Under your name',
      words: true,
      big: line || 'Say what you are',
      under: works.length
        ? `And ${works.length} ${works.length === 1 ? 'work' : 'works'}, the best one first`
        : 'Add your best work',
      lists: [
        ...(hello
          ? [
              {
                title: 'To start with',
                items: [{ label: hello, value: '', copy: hello }],
              },
            ]
          : []),
        ...(items.length ? [{ title: 'Under each picture', items }] : []),
      ],
      note:
        works.length > 6
          ? 'Six are plenty. People remember the weakest one, so take that out and see if you miss it.'
          : 'Show the kind of work you want, not all the kinds you’ve done. People hire you for what they see.',
      copy: [line, hello, '', ...items.map(({ copy }) => copy)]
        .join('\n')
        .trim(),
      copyLabel: 'Copy the words',
      advice: true,
      steps: [
        {
          title: 'The best one first',
          how: 'Many people look at one picture and decide. Don’t make them scroll to the good part.',
        },
        {
          title: 'Say what you did',
          how: '“Poster for a small theater” is enough. If you worked with others, name your part of it.',
        },
        {
          title: 'Three to six works',
          how: 'Two look like the start, twenty look like a drawer. Change one every few months.',
        },
        {
          title: 'End with how to hire you',
          how: 'What you’re free for, from when, and one button to write. A portfolio without it is an exhibition.',
        },
      ],
      page: {
        group: 'online',
        person: 'web-designer',
        layout: 'classic',
        sections: ['profile', 'gallery', 'list', 'form'],
        tagline: line || 'My work',
        made: {
          goods: {
            title: 'Selected work',
            still: true,
            items: works.map(({ title, what, year }) => ({
              title,
              text: [what, year].filter(Boolean).join(', '),
              price: '',
            })),
          },
        },
      },
    };
  },
};
