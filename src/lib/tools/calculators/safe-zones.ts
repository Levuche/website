import type { Calculator } from '../calculator.ts';
import { partOf, type Box, type Mark } from '../pictures.ts';

/** A phone's screen as these apps want it. */
const [WIDE, HIGH] = [1080, 1920];

type App = {
  label: string;
  top: number;
  bottom: number;
  left: number;
  right: number;
  from: string;
};
/*
 * What each app covers with its own buttons and words, at 1080 × 1920. TikTok:
 * its template for ads, measured. Reels and stories: Meta's 14% above, 35% and
 * 20% below and 6% at the sides. Shorts: Google's drawing for upright video.
 * Checked in December 2026.
 */
export const APPS: Record<string, App> = {
  tiktok: {
    label: 'TikTok',
    top: 240,
    bottom: 660,
    left: 120,
    right: 180,
    from: 'TikTok’s own template for ads',
  },
  reels: {
    label: 'Instagram Reels',
    top: 270,
    bottom: 672,
    left: 65,
    right: 65,
    from: 'what Meta tells advertisers',
  },
  shorts: {
    label: 'YouTube Shorts',
    top: 288,
    bottom: 672,
    left: 48,
    right: 192,
    from: 'Google’s drawing for advertisers',
  },
  stories: {
    label: 'Instagram stories',
    top: 270,
    bottom: 384,
    left: 65,
    right: 65,
    from: 'what Meta tells advertisers',
  },
};
const OVER = 'rgba(214, 31, 60, 0.45)';

/** What an app covers on an upright video or a story. */
export const safeZones: Calculator = {
  form: 'Your picture',
  preview: 'The page it leads to',
  name: 'Your name or brand',
  currencies: false,
  sample: 'TikTok, Reels, Shorts, stories',
  panel: { ground: '#6A00F4', ink: '#FFFFFF' },
  fields: [
    {
      id: 'photo',
      label: 'A frame of your video, or a story',
      kind: 'picture',
      wide: true,
      hint: 'A screenshot of it is fine.',
      start: '[]',
    },
    {
      id: 'app',
      label: 'Where it goes',
      kind: 'choice',
      wide: true,
      start: 'tiktok',
      options: Object.entries(APPS).map(
        ([id, { label }]) => [id, label] as const
      ),
    },
  ],
  work({ seen, text }) {
    const [photo] = seen('photo');
    const app = APPS[text('app')] ?? APPS.tiktok;
    const { label, top, bottom, left, right } = app;
    const middle = HIGH - top - bottom;
    const covered: Box[] = [
      [0, 0, WIDE, top],
      [0, HIGH - bottom, WIDE, bottom],
      [0, top, left, middle],
      [WIDE - right, top, right, middle],
    ];
    const over: Mark[] = [
      ...covered.map((at): Mark => ({ kind: 'fill', color: OVER, at })),
      {
        kind: 'words',
        text: 'Covered',
        x: WIDE / 2,
        y: top / 2,
        size: 48,
        most: WIDE,
        bold: true,
        color: '#ffffff',
      },
      {
        kind: 'words',
        text: 'Covered',
        x: WIDE / 2,
        y: HIGH - bottom / 2,
        size: 48,
        most: WIDE,
        bold: true,
        color: '#ffffff',
      },
    ];
    const under: Mark[] = photo
      ? [
          {
            kind: 'picture',
            from: 0,
            part: partOf(photo, WIDE / HIGH),
            at: [0, 0, WIDE, HIGH],
          },
        ]
      : [
          { kind: 'fill', color: '#5B6BC0', at: [0, 0, WIDE, HIGH] },
          {
            kind: 'words',
            text: 'Your words here',
            x: (left + WIDE - right) / 2,
            y: top + middle / 2,
            size: 80,
            most: WIDE - left - right - 40,
            bold: true,
            color: '#ffffff',
          },
        ];
    const free = Math.round(
      (((WIDE - left - right) * middle) / (WIDE * HIGH)) * 100
    );
    const tall = photo && photo.width / photo.height > 0.6;
    return {
      label: `Free on ${label}`,
      big: `${free}%`,
      under: 'of the screen, in the middle',
      sheets: {
        across: 2,
        items: [
          {
            file: 'what-is-covered',
            label: `What ${label} covers, in red`,
            width: WIDE,
            height: HIGH,
            marks: [...under, ...over],
          },
          {
            file: 'frame-to-lay-over',
            label: `The red parts alone, to lay over a video for ${label}`,
            width: WIDE,
            height: HIGH,
            marks: over,
            clear: true,
          },
        ],
      },
      rows: [
        { label: 'Keep free at the top', value: `${top} px` },
        { label: 'At the bottom', value: `${bottom} px` },
        { label: 'On the left', value: `${left} px` },
        { label: 'On the right', value: `${right} px` },
      ],
      note: tall
        ? 'Your picture isn’t as tall as a phone’s screen, so its sides are cut off here. The app may show it whole, with bars above and below.'
        : `These numbers come from ${app.from}, for a screen of 1,080 × 1,920. An ordinary post may cover a little less, and apps move their buttons, so look at it once on your phone.`,
      copy: `${label}: keep ${top} px free at the top, ${bottom} px at the bottom, ${left} px on the left and ${right} px on the right, at 1080 × 1920.`,
      copyLabel: 'Copy the numbers',
      advice: true,
      steps: [
        {
          title: 'Words go in the middle, a bit up',
          how: 'The lower third belongs to the app: your name, the caption, the sound.',
        },
        {
          title: 'Lay the frame over your video',
          how: 'Save the second picture and add it as a layer in your editor. Take it off before you export.',
        },
        {
          title: 'Make one for all of them',
          how: 'Keep to the strictest numbers of each, and the same video works on TikTok, Reels and Shorts.',
        },
      ],
      page: {
        group: 'shows',
        person: 'streamer',
        layout: 'classic',
        sections: ['profile', 'video', 'links', 'form'],
        tagline: 'You saw it in the video',
        made: { links: ['From the last video', 'What I use', 'Work with me'] },
      },
    };
  },
};
