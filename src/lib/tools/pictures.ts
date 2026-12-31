/*
 * What a tool knows of someone's pictures, and the pictures it makes of them.
 * The files stay in their browser: a sum sees only sizes and colors, and
 * says what to draw as a list of marks (components/tools/sheets.tsx draws
 * it). Pure code only, so the tests can check both.
 */

/** One picture someone opened, as a sum sees it. */
export type Seen = {
  width: number;
  height: number;
  /** For a tool that asks for them: its main colors, the most of it first. */
  colors?: string[];
  /** For a tool that asks for it: the QR code in it, or null. */
  code?: SeenCode | null;
};

export type SeenCode = {
  text: string;
  /** Squares on a side, without the border. */
  squares: number;
  /** Light squares on a dark ground, which some phones can't read. */
  inverted: boolean;
  /** Between the dark and the light, from 1 to 21. */
  contrast: number;
};

/** Left, top, width and height. */
export type Box = readonly [x: number, y: number, w: number, h: number];

export type Mark =
  | { kind: 'fill'; color: string; at: Box; round?: number }
  /** A part of a picture, given in its own size from 0 to 1. */
  | { kind: 'picture'; from: number; part: Box; at: Box; round?: number }
  /** Words around a point, made smaller when they'd be wider than `most`. */
  | {
      kind: 'words';
      text: string;
      x: number;
      y: number;
      size: number;
      most: number;
      color: string;
      bold?: boolean;
    };

/** One picture a tool makes. */
export type Sheet = {
  /** Its file name, without what comes after the dot. */
  file: string;
  /** What it shows, for someone who can't see it. */
  label: string;
  width: number;
  height: number;
  marks: Mark[];
  /** Has parts you can see through, or sharp edges: saved as a PNG. */
  clear?: true;
};

export const readSeen = (text: string): Seen[] => {
  try {
    const seen: unknown = JSON.parse(text);
    return Array.isArray(seen) ? (seen as Seen[]) : [];
  } catch {
    return [];
  }
};

/** The most of a picture that has this shape, from its middle or its top. */
export function partOf(
  { width, height }: Pick<Seen, 'width' | 'height'>,
  shape: number,
  from: 'middle' | 'top' = 'middle'
): Box {
  const own = width / height;
  if (own > shape) {
    const w = shape / own;
    return [(1 - w) / 2, 0, w, 1];
  }
  const h = own / shape;
  return [0, from === 'top' ? 0 : (1 - h) / 2, 1, h];
}

const hex = (value: number) => Math.round(value).toString(16).padStart(2, '0');

type Shade = { r: number; g: number; b: number; count: number };

/** How different two colors look, near enough for a palette. */
const apart = (a: Shade, b: Shade) => {
  const red = (a.r + b.r) / 2;
  return Math.sqrt(
    (2 + red / 256) * (a.r - b.r) ** 2 +
      4 * (a.g - b.g) ** 2 +
      (2 + (255 - red) / 256) * (a.b - b.b) ** 2
  );
};

/** The main colors of a picture, from its red, green, blue and clear parts. */
export function mainColors(data: ArrayLike<number>, most = 5): string[] {
  const shades = new Map<number, Shade>();
  for (let at = 0; at + 3 < data.length; at += 4) {
    if (data[at + 3] < 128) continue;
    const [r, g, b] = [data[at], data[at + 1], data[at + 2]];
    const id = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4);
    const was = shades.get(id) ?? { r: 0, g: 0, b: 0, count: 0 };
    shades.set(id, {
      r: was.r + r,
      g: was.g + g,
      b: was.b + b,
      count: was.count + 1,
    });
  }
  const all = [...shades.values()]
    .map(({ r, g, b, count }) => ({
      r: r / count,
      g: g / count,
      b: b / count,
      count,
    }))
    .sort((a, b) => b.count - a.count);
  // Those that look most different first, then closer ones until it's enough.
  for (const far of [150, 110, 80, 55, 35, 20, 0]) {
    const kept: Shade[] = [];
    for (const shade of all)
      if (kept.length < most && kept.every((one) => apart(one, shade) > far))
        kept.push(shade);
    if (kept.length >= most || far === 0)
      return kept.map(({ r, g, b }) => `#${hex(r)}${hex(g)}${hex(b)}`);
  }
  return [];
}
