import type { Calculator } from '../calculator.ts';
import { writeNumber } from '../money.ts';
import { partOf, type Mark, type Sheet } from '../pictures.ts';

const WIDE = 1080;
const SHAPES: Record<string, { label: string; high: number }> = {
  tall: { label: 'Tall, 4 to 5', high: 1350 },
  taller: { label: 'As on a profile, 3 to 4', high: 1440 },
  square: { label: 'Square', high: 1080 },
};
const [LEAST, MOST] = [2, 10];
const HILLS = [
  '#F7B98B',
  '#F29C6B',
  '#D9775A',
  '#A9566B',
  '#6B4675',
  '#463A6B',
];

/** One wide photo, cut into pictures that people swipe through. */
export const carouselSplitter: Calculator = {
  form: 'Your wide photo',
  preview: 'The page the last picture names',
  name: 'Your name or brand',
  currencies: false,
  sample: 'One photo, 2 to 10 parts',
  panel: { ground: '#C8D5B9', ink: '#22301A' },
  fields: [
    {
      id: 'photo',
      label: 'A wide photo',
      kind: 'picture',
      wide: true,
      start: '[]',
    },
    { id: 'parts', label: 'Parts', kind: 'number', start: '3' },
    {
      id: 'shape',
      label: 'Shape',
      kind: 'choice',
      start: 'tall',
      options: Object.entries(SHAPES).map(
        ([id, { label }]) => [id, label] as const
      ),
    },
    {
      id: 'last',
      label: 'Words on a last picture',
      kind: 'words',
      longest: 40,
      wide: true,
      hint: 'Leave it empty to have none.',
      start: 'More on my page',
    },
  ],
  work({ text, number, seen, name }) {
    const [photo] = seen('photo');
    const parts = Math.min(
      MOST,
      Math.max(LEAST, Math.round(number('parts')) || LEAST)
    );
    const { high } = SHAPES[text('shape')] ?? SHAPES.tall;
    const last = text('last');
    const [left, top, w, h] = photo
      ? partOf(photo, (parts * WIDE) / high)
      : [0, 0, 1, 1];
    const items: Sheet[] = Array.from({ length: parts }, (_, at) => ({
      file: `part-${at + 1}`,
      label: `Part ${at + 1} of ${parts}`,
      width: WIDE,
      height: high,
      marks: photo
        ? [
            {
              kind: 'picture',
              from: 0,
              part: [left + (at * w) / parts, top, w / parts, h],
              at: [0, 0, WIDE, high],
            },
          ]
        : HILLS.map((color, row): Mark => ({
            kind: 'fill',
            color,
            at: [0, (row * high) / HILLS.length, WIDE, high / HILLS.length + 1],
          })),
    }));
    if (last)
      items.push({
        file: `part-${parts + 1}`,
        label: `The last picture: ${last}`,
        width: WIDE,
        height: high,
        marks: [
          { kind: 'fill', color: '#1E2B25', at: [0, 0, WIDE, high] },
          {
            kind: 'words',
            text: last,
            x: WIDE / 2,
            y: high / 2 - (name ? 40 : 0),
            size: 104,
            most: WIDE - 160,
            bold: true,
            color: '#ffffff',
          },
          ...(name
            ? [
                {
                  kind: 'words',
                  text: name,
                  x: WIDE / 2,
                  y: high / 2 + 80,
                  size: 48,
                  most: WIDE - 160,
                  color: '#D7E5DC',
                } as const,
              ]
            : []),
        ],
      });
    // How far the photo has to be blown up to fill its parts.
    const blown = photo ? (parts * WIDE) / (w * photo.width) : 1;
    const kept = Math.round(w * h * 100);
    const fits = photo
      ? Math.min(
          MOST,
          Math.max(
            LEAST,
            Math.round(photo.width / photo.height / (WIDE / high))
          )
        )
      : parts;
    return {
      label: photo ? 'Ready to post, in this order' : 'How it will be cut',
      big: `${items.length} pictures`,
      under: `${writeNumber(WIDE)} × ${writeNumber(high)} each`,
      sheets: { across: Math.min(items.length, 4), items },
      note: !photo
        ? 'A photo about three times as wide as it’s high works best: a long table, a view, a row of things.'
        : blown > 1.5
          ? 'This photo is too small for so many parts, so they’ll look soft. Take fewer, or a bigger photo.'
          : kept < 70 && fits !== parts
            ? `Only ${kept}% of the photo is used, because of its shape. With ${fits} parts it’s cut the least.`
            : 'Post them in this order as one carousel. Look where each cut falls: a face should be whole on one of them.',
      copy: '',
      copyLabel: '',
      advice: true,
      steps: [
        {
          title: 'Let something cross the first cut',
          how: 'An arm, a road, a cake’s edge. People swipe to see the rest of it.',
        },
        {
          title: 'Keep faces whole',
          how: 'If a cut goes through one, change the number of parts, or crop the photo a little on one side first.',
        },
        {
          title: 'End with what to do',
          how: 'The last picture is for the ones who swiped all the way. Tell them where to go.',
        },
      ],
      page: {
        group: 'travel',
        person: 'hiker',
        layout: 'classic',
        sections: ['profile', 'links', 'gallery', 'form'],
        tagline: last || 'The whole story',
        made: {
          links: ['The whole photo', 'Prints of it', 'Where it was taken'],
        },
      },
    };
  },
};
