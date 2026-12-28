import { mix } from './color.ts';
import { OBJECTS, type ObjectName } from './objects.ts';

/*
 * A picture made of one or two objects (objects.ts), in a page's own colors.
 * The home page draws it as it is; the build also saves each niche's as a
 * file (scripts/niche-pictures.mjs), for a page someone keeps.
 */

/** Ways to put an object in a picture. */
export const SCENES = [
  'still',
  'color',
  'pattern',
  'close',
  'rays',
  'shelf',
] as const;
export type Scene = (typeof SCENES)[number];

/** What a picture is painted with: the page, its cards, words and buttons. */
export type Paint = {
  bg: string;
  surface: string;
  text: string;
  accent: string;
};

type Role = 'bg' | 'surface' | 'text' | 'accent' | 'white';
/** `a`, with this many percent of it over `b`. */
type Tone = readonly [a: Role, percent: number, b: Role];

/** The colors an object is drawn with (A, B, D, L, W) and its ground. */
type Tones = Record<
  'A' | 'B' | 'D' | 'L' | 'W' | 'ground' | 'shape' | 'floor',
  Tone
>;

const W: Tone = ['white', 100, 'white'];
/** On the page's own light: the main color stands out. */
const PLAIN: Tones = {
  A: ['accent', 100, 'bg'],
  B: ['accent', 48, 'surface'],
  D: ['text', 90, 'accent'],
  L: ['surface', 82, 'white'],
  W,
  ground: ['accent', 14, 'bg'],
  shape: ['accent', 26, 'bg'],
  floor: ['accent', 34, 'bg'],
};
/** On the main color: the object turns light. */
const COLOR: Tones = {
  A: ['bg', 92, 'white'],
  B: ['bg', 58, 'accent'],
  D: ['text', 86, 'accent'],
  L: ['surface', 60, 'white'],
  W,
  ground: ['accent', 100, 'bg'],
  shape: ['accent', 82, 'text'],
  floor: ['accent', 72, 'text'],
};
/** On the words' color. */
const DEEP: Tones = {
  A: ['accent', 88, 'bg'],
  B: ['accent', 50, 'bg'],
  D: ['bg', 86, 'accent'],
  L: ['surface', 80, 'white'],
  W,
  ground: ['text', 90, 'accent'],
  shape: ['text', 72, 'accent'],
  floor: ['text', 66, 'accent'],
};

type Ink = (tone: Tone) => string;

const inFile =
  (paint: Paint): Ink =>
  ([a, percent, b]) => {
    const color = (role: Role) => (role === 'white' ? '#ffffff' : paint[role]);
    return mix(color(a), percent, color(b));
  };

/** One shape of an object, as SVG. */
function shape(text: string, ink: (letter: string) => string): string {
  const [kind, ...rest] = text.trim().split(' ');
  const fill = (letter: string) => `fill="${ink(letter)}"`;
  switch (kind) {
    case 'c': {
      const [x, y, r, f] = rest;
      return `<circle cx="${x}" cy="${y}" r="${r}" ${fill(f)}/>`;
    }
    case 'e': {
      const [x, y, rx, ry, f] = rest;
      return `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" ${fill(f)}/>`;
    }
    case 'r': {
      const [x, y, w, h, r, f] = rest;
      return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" ${fill(f)}/>`;
    }
    case 'p':
      return `<path d="${rest.slice(1).join(' ')}" ${fill(rest[0])}/>`;
    case 'l':
      return `<path d="${rest.slice(2).join(' ')}" fill="none" stroke-width="${rest[1]}" stroke-linecap="round" stroke-linejoin="round" stroke="${ink(rest[0])}"/>`;
    case 't': {
      const [deg, x, y] = rest;
      return `<g transform="rotate(${deg} ${x} ${y})">${shape(text.slice(text.indexOf('/') + 1), ink)}</g>`;
    }
    default:
      throw new Error(`No such shape: ${text}`);
  }
}

const TONES: Record<Scene, Tones> = {
  still: PLAIN,
  color: COLOR,
  pattern: PLAIN,
  close: DEEP,
  rays: PLAIN,
  shelf: COLOR,
};

const isObject = (name: string): name is ObjectName =>
  Object.hasOwn(OBJECTS, name);

/** Is `name` one or two objects this file can draw? */
export const isScene = (name: string) =>
  name.split('+').length <= 2 && name.split('+').every(isObject);

function draw(name: string, scene: Scene, ink: Ink): string {
  const tones = TONES[scene];
  const letter = (one: string) => ink(tones[one as keyof Tones]);
  const [first, second] = name.split('+') as ObjectName[];
  const object = (one: ObjectName) =>
    OBJECTS[one]
      .split(';')
      .map((part) => shape(part, letter))
      .join('');
  const at = (one: ObjectName, x: number, y: number, k: number, turn = 0) =>
    `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${k})">${object(one)}</g>`;
  const style = (tone: keyof Tones, more = '') =>
    `fill="${letter(tone)}"${more}`;
  const ground = `<rect width="400" height="250" ${style('ground')}/>`;
  const shade = (x: number, w: number) =>
    `<ellipse cx="${x}" cy="222" rx="${w}" ry="9" ${style('D', ' opacity=".22"')}/>`;
  const floor = `<path d="M0 206H400V250H0Z" ${style('floor')}/>`;
  const table = second
    ? `${shade(140, 84)}${at(first, 146, 128, 0.92)}${shade(278, 56)}${at(second, 278, 158, 0.62)}`
    : `${shade(200, 88)}${at(first, 200, 122, 1.02)}`;
  switch (scene) {
    case 'still':
      return `${ground}<circle cx="200" cy="112" r="104" ${style('shape')}/>${floor}${table}`;
    case 'color':
      return `${ground}<circle cx="${second ? 146 : 200}" cy="125" r="116" ${style('shape')}/>${second ? `${at(first, 146, 125, 0.98)}${at(second, 292, 152, 0.62, 8)}` : at(first, 200, 125, 1.06)}`;
    case 'pattern': {
      let all = '';
      for (let row = 0; row < 3; row++)
        for (let col = 0; col < 5; col++) {
          const which = second && (row + col) % 2 ? second : first;
          all += at(
            which,
            col * 96 + (row % 2 ? 56 : 8),
            row * 92 + 33,
            0.4,
            ((row * 3 + col * 5) % 5) * 13 - 26
          );
        }
      return ground + all;
    }
    case 'close':
      return `${ground}<circle cx="300" cy="40" r="150" ${style('shape')}/>${at(first, 206, 140, 1.55, -8)}`;
    case 'rays': {
      let rays = '';
      for (let i = 0; i < 9; i++) {
        const [a, b] = [i * 40, i * 40 + 20].map(
          (deg) => (deg * Math.PI) / 180
        );
        const point = (angle: number) =>
          `${Math.round(200 + 320 * Math.cos(angle))} ${Math.round(125 + 320 * Math.sin(angle))}`;
        rays += `M200 125L${point(a)}L${point(b)}Z`;
      }
      return `${ground}<path d="${rays}" ${style('shape')}/>${second ? `${at(first, 150, 118, 0.9, -5)}${at(second, 276, 150, 0.62, 7)}` : at(first, 200, 125, 1.04)}`;
    }
    case 'shelf':
      return `${ground}<path d="M0 176H400V192H0Z" ${style('D')}/><path d="M0 192H400V250H0Z" ${style('floor')}/>${at(first, 82, 124, 0.56)}${at(second ?? first, 200, 124, 0.56)}${at(first, 318, 124, 0.56)}`;
  }
}

/** The picture, painted in a page's colors. */
export const drawScene = (name: string, scene: Scene, paint: Paint) =>
  `<svg viewBox="0 0 400 250" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${draw(name, scene, inFile(paint))}</svg>`;

/** What it shows, for someone who can't see it. */
export function sceneWords(name: string): string {
  const [first, second] = name
    .split('+')
    .map((one) =>
      /s$/.test(one) && !/ss$/.test(one)
        ? one
        : `${/^[aeiou]/i.test(one) ? 'an' : 'a'} ${one}`
    );
  return `A drawing of ${second ? `${first} and ${second}` : first}`;
}
