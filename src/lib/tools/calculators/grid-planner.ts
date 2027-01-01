import type { Calculator } from '../calculator.ts';
import { partOf, type Mark } from '../pictures.ts';

const MOST = 12;
/** Instagram shows a profile's pictures three to a row, 3 wide and 4 high. */
const [WIDE, HIGH] = [360, 480];
const GAP = 4;
const EMPTY = [
  '#C9BFF0',
  '#F3C9B5',
  '#BFE0D2',
  '#F5E1A4',
  '#B9D3EE',
  '#EFC0D3',
];

/** How the next posts look beside each other on a profile. */
export const gridPlanner: Calculator = {
  form: 'Your next posts',
  preview: 'The page your profile links to',
  name: 'Your name or brand',
  currencies: false,
  sample: 'Up to 12 pictures',
  panel: { ground: '#C9D1BB', ink: '#252A1C' },
  fields: [
    {
      id: 'photos',
      label: 'The pictures, the newest first',
      kind: 'picture',
      pictures: { most: MOST },
      wide: true,
      hint: `Up to ${MOST}. Move them with the arrows.`,
      start: '[]',
    },
  ],
  work({ seen }) {
    const photos = seen('photos');
    const rows = Math.max(3, Math.ceil(photos.length / 3));
    const marks: Mark[] = [
      {
        kind: 'fill',
        color: '#ffffff',
        at: [0, 0, 3 * WIDE + 2 * GAP, rows * (HIGH + GAP) - GAP],
      },
    ];
    let wide = 0;
    for (let at = 0; at < rows * 3; at += 1) {
      const box = [
        (at % 3) * (WIDE + GAP),
        Math.floor(at / 3) * (HIGH + GAP),
        WIDE,
        HIGH,
      ] as const;
      const photo = photos[at];
      if (photo) {
        if (photo.width > photo.height) wide += 1;
        marks.push({
          kind: 'picture',
          from: at,
          part: partOf(photo, WIDE / HIGH),
          at: box,
        });
      } else
        marks.push({
          kind: 'fill',
          color: photos.length ? '#ECECF2' : EMPTY[(at * 5) % EMPTY.length],
          at: box,
        });
    }
    const left = photos.length ? rows * 3 - photos.length : 0;
    return {
      label: photos.length
        ? 'Your profile, as people see it'
        : 'An empty profile',
      words: true,
      big: photos.length
        ? `${photos.length} ${photos.length === 1 ? 'picture' : 'pictures'}, ${rows} rows`
        : 'Pick your next pictures',
      under: !photos.length
        ? 'They’ll show here, three to a row'
        : left
          ? `Room for ${left} more in these rows`
          : 'All the rows are full',
      sheets: {
        across: 1,
        items: [
          {
            file: 'instagram-grid',
            label: `A profile with ${photos.length || 'no'} pictures, three to a row`,
            width: 3 * WIDE + 2 * GAP,
            height: rows * (HIGH + GAP) - GAP,
            marks,
          },
        ],
      },
      note: wide
        ? `${wide === 1 ? 'One of them is' : `${wide} of them are`} wider than high, so the profile shows only the middle. Check that nothing important is cut off.`
        : 'The profile shows the middle of each picture, 3 wide and 4 high. Post the last one first, and the newest ends up at the top left.',
      copy: '',
      copyLabel: '',
      advice: true,
      steps: [
        {
          title: 'Look at it from far away',
          how: 'Hold the phone at arm’s length. If all nine look the same, or none belong together, move two of them.',
        },
        {
          title: 'Put a calm one beside a busy one',
          how: 'A close-up, then something with space around it. People look longer.',
        },
        {
          title: 'Show a person in each three',
          how: 'Hands count. A profile with only products looks like a catalog.',
        },
        {
          title: 'Don’t wait for a perfect row',
          how: 'Most people see your post in between others, never beside your last one. Post it.',
        },
      ],
      page: {
        group: 'crafts',
        person: 'home-decor',
        layout: 'classic',
        sections: ['profile', 'gallery', 'links', 'form'],
        tagline: 'New pictures, and what they lead to',
        made: { links: ['From the last post', 'Prices', 'Ask about a piece'] },
      },
    };
  },
};
