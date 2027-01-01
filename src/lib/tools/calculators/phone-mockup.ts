import type { Calculator } from '../calculator.ts';
import { partOf, type Mark } from '../pictures.ts';

const GROUNDS: Record<string, { label: string; color: string }> = {
  peach: { label: 'Peach', color: '#FFD2B8' },
  navy: { label: 'Navy', color: '#1B1F4B' },
  mint: { label: 'Mint', color: '#C9EBD9' },
  lilac: { label: 'Lilac', color: '#DDD3F7' },
  sand: { label: 'Sand', color: '#EFE6D8' },
  none: { label: 'None, to lay over something', color: '' },
};
const SIZES: Record<
  string,
  { label: string; size: readonly [number, number] }
> = {
  post: { label: 'A post, 4 to 5', size: [1080, 1350] },
  story: { label: 'A story', size: [1080, 1920] },
  wide: { label: 'Wide, for a website', size: [1600, 1000] },
};
/** A phone's screen today: about 2.16 times as high as it's wide. */
const SHAPE = 2.16;

/** A screenshot, shown on a phone, as a picture to post. */
export const phoneMockup: Calculator = {
  form: 'Your screenshot',
  preview: 'A page worth a screenshot',
  name: 'Your name or brand',
  currencies: false,
  sample: 'From a screenshot',
  panel: { ground: '#FF8A5B', ink: '#2A0F08' },
  fields: [
    {
      id: 'shot',
      label: 'A screenshot from your phone',
      kind: 'picture',
      wide: true,
      start: '[]',
    },
    {
      id: 'size',
      label: 'For',
      kind: 'choice',
      wide: true,
      start: 'post',
      options: Object.entries(SIZES).map(
        ([id, { label }]) => [id, label] as const
      ),
    },
    {
      id: 'ground',
      label: 'Background',
      kind: 'choice',
      wide: true,
      start: 'peach',
      options: Object.entries(GROUNDS).map(
        ([id, { label }]) => [id, label] as const
      ),
    },
  ],
  work({ seen, text }) {
    const [shot] = seen('shot');
    const { size } = SIZES[text('size')] ?? SIZES.post;
    const { color } = GROUNDS[text('ground')] ?? GROUNDS.peach;
    const [width, height] = size;
    const high = height * 0.84;
    const edge = high * 0.018;
    const wide = (high - 2 * edge) / SHAPE + 2 * edge;
    const [x, y] = [(width - wide) / 2, (height - high) / 2];
    const screen = [
      x + edge,
      y + edge,
      wide - 2 * edge,
      high - 2 * edge,
    ] as const;
    const round = wide * 0.15;
    const line = (row: number, w: number, h: number, tint: string): Mark => ({
      kind: 'fill',
      color: tint,
      at: [x + (wide - w * wide) / 2, y + row * high, w * wide, h * high],
      round: (h * high) / 3,
    });
    const marks: Mark[] = [
      ...(color
        ? [{ kind: 'fill', color, at: [0, 0, width, height] } as const]
        : []),
      { kind: 'fill', color: '#17171C', at: [x, y, wide, high], round },
      { kind: 'fill', color: '#ffffff', at: screen, round: round - edge },
      ...(shot
        ? [
            {
              kind: 'picture',
              from: 0,
              part: partOf(shot, 1 / SHAPE, 'top'),
              at: screen,
              round: round - edge,
            } as const,
          ]
        : [
            line(0.12, 0.3, 0.09, '#F2A07B'),
            line(0.24, 0.6, 0.03, '#C9C3D9'),
            line(0.33, 0.8, 0.08, '#E7E2F3'),
            line(0.43, 0.8, 0.08, '#E7E2F3'),
            line(0.53, 0.8, 0.08, '#E7E2F3'),
            line(0.66, 0.8, 0.22, '#F7CDB9'),
          ]),
    ];
    const cut = shot && shot.height / shot.width > SHAPE * 1.1;
    const flat = shot && shot.height / shot.width < 1.6;
    return {
      label: shot ? 'Your picture' : 'What you’ll get',
      words: true,
      big: shot ? 'Ready to post' : 'Pick a screenshot',
      under: `${width.toLocaleString('en-US')} × ${height.toLocaleString('en-US')}`,
      sheets: {
        across: 1,
        items: [
          {
            file: 'on-a-phone',
            label: shot ? 'Your screenshot on a phone' : 'An empty phone',
            width,
            height,
            marks,
            clear: true,
          },
        ],
      },
      note: flat
        ? 'This picture isn’t as tall as a phone’s screen, so its sides are cut off. Take the screenshot on a phone.'
        : cut
          ? 'It’s longer than a screen, so the phone shows the top of it, as a visitor would see it first.'
          : 'Look at the screenshot before you post it. Messages, names and your battery at 4% are on it, too.',
      copy: '',
      copyLabel: '',
      advice: true,
      steps: [
        {
          title: 'Tidy up the screen first',
          how: 'Turn on “Do not disturb”, and take the picture when the clock and the battery look fine.',
        },
        {
          title: 'Show the part with the promise',
          how: 'The first screen of your page: what it is, for whom, and the button.',
        },
        {
          title: 'Say what to do',
          how: 'A phone on a colored ground looks nice and says nothing. Put “Link in bio” or your address in the caption.',
        },
      ],
      page: {
        group: 'online',
        person: 'ux-designer',
        layout: 'classic',
        sections: ['profile', 'links', 'gallery', 'form'],
        tagline: 'It looks good on a phone',
        made: { links: ['See it', 'What it costs', 'Ask me something'] },
      },
    };
  },
};
