import { contrast, mix } from '../../home/color.ts';
import type { Calculator } from '../calculator.ts';
import type { Mark } from '../pictures.ts';

/** From a picture of oranges on a blue cloth, so there is something to see. */
const SAMPLE = ['#e8872b', '#1f3a5f', '#f6e7cf', '#7fa3b8', '#8a3b12'];
const WIDE = 1200;
const HIGH = 630;

const rgb = (color: string) =>
  [1, 3, 5].map((at) => parseInt(color.slice(at, at + 2), 16));
/** How much color is in it, from 0 for a gray to 1. */
const strength = (color: string) => {
  const parts = rgb(color);
  const most = Math.max(...parts);
  return most ? (most - Math.min(...parts)) / most : 0;
};
const light = (color: string) => contrast(color, '#000000');

/** The five main colors of a photo, and which of them go together. */
export const photoColors: Calculator = {
  form: 'Your photo',
  preview: 'A page in these colors',
  name: 'Your name or brand',
  currencies: false,
  sample: '5 colors from one photo',
  panel: { ground: '#D6B8A5', ink: '#32170C' },
  fields: [
    {
      id: 'photo',
      label: 'A photo you like',
      kind: 'picture',
      pictures: { look: 'colors' },
      wide: true,
      start: '[]',
    },
  ],
  work({ seen }) {
    const [photo] = seen('photo');
    const colors = photo?.colors?.length ? photo.colors : SAMPLE;
    const pairs = colors
      .flatMap((one, at) =>
        colors
          .slice(at + 1)
          .map((two) => ({ one, two, far: contrast(one, two) }))
      )
      .sort((a, b) => b.far - a.far);
    const read = pairs.filter(({ far }) => far >= 4.5).slice(0, 3);
    const palest = [...colors].sort((a, b) => light(b) - light(a))[0];
    const strongest =
      [...colors]
        .filter((one) => one !== palest)
        .sort((a, b) => strength(b) - strength(a))[0] ?? palest;
    // A page is easier to read on a pale ground, whatever the photo.
    const ground = light(palest) > 13 ? palest : mix(palest, 30, '#ffffff');
    const wide = WIDE / colors.length;
    const marks: Mark[] = colors.flatMap((color, at): Mark[] => [
      { kind: 'fill', color, at: [at * wide, 0, wide, HIGH] },
      {
        kind: 'words',
        text: color.toUpperCase(),
        x: (at + 0.5) * wide,
        y: HIGH - 60,
        size: 34,
        most: wide - 30,
        bold: true,
        color:
          contrast(color, '#ffffff') > contrast(color, '#141414')
            ? '#ffffff'
            : '#141414',
      },
    ]);
    return {
      label: photo
        ? 'The colors of your photo'
        : 'An example, from a photo of oranges',
      words: true,
      big: colors
        .slice(0, 3)
        .map((one) => one.toUpperCase())
        .join('  '),
      under: photo
        ? 'The first one covers the most of it'
        : 'Pick a photo to see its own',
      sheets: {
        across: 1,
        items: [
          {
            file: 'colors',
            label: `Stripes in ${colors.join(', ')}`,
            width: WIDE,
            height: HIGH,
            marks,
            clear: true,
          },
        ],
      },
      lists: [
        {
          title: 'To copy',
          items: colors.map((color) => ({
            label: color.toUpperCase(),
            note: `rgb(${rgb(color).join(', ')})`,
            value: '',
            copy: color.toUpperCase(),
          })),
        },
        {
          title: 'Words in one are easy to read on the other',
          items: read.map(({ one, two }) => ({
            label: `${one.toUpperCase()} and ${two.toUpperCase()}`,
            value: '',
          })),
        },
      ],
      note: read.length
        ? 'Take one color for the ground, one for words and one for buttons. The other two are for small things, or for nothing at all.'
        : 'These colors are close to each other. For words, use black or white, and keep the colors for the ground and the buttons.',
      copy: colors.map((one) => one.toUpperCase()).join('\n'),
      copyLabel: 'Copy all five',
      advice: true,
      steps: [
        {
          title: 'Pick a photo of your work',
          how: 'Not a stranger’s sunset. The clay, the cloth or the cake you sell already has your colors.',
        },
        {
          title: 'One color does the shouting',
          how: 'Use the strongest one for buttons only. If everything is orange, nobody sees the button.',
        },
        {
          title: 'Keep the same five everywhere',
          how: 'Your page, your posts, your labels. After a while people know it’s you before they read the name.',
        },
      ],
      page: {
        group: 'crafts',
        person: 'potter',
        layout: 'classic',
        yours: { page: ground, button: strongest, heading: 'syne' },
        sections: ['profile', 'links', 'gallery', 'form'],
        tagline: 'In the colors of my work',
        made: { links: ['What’s new', 'Prices', 'Made to order'] },
      },
    };
  },
};
