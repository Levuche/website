/* Sums on colors written as #rgb or #rrggbb. */

const parts = (color: string) => {
  const c = color.replace('#', '');
  const six = c.length === 3 ? [...c].map((x) => x + x).join('') : c;
  return [0, 2, 4].map((i) => parseInt(six.slice(i, i + 2), 16));
};

/** `a` over `b`, with this many percent of `a`, as CSS color-mix gives it. */
export function mix(a: string, percent: number, b: string): string {
  const [x, y] = [parts(a), parts(b)];
  return `#${x
    .map((v, i) =>
      Math.round((v * percent + y[i] * (100 - percent)) / 100)
        .toString(16)
        .padStart(2, '0')
    )
    .join('')}`;
}

/** How light a color is to the eye, 0 to 1 (WCAG's relative luminance). */
export function light(color: string): number {
  const [r, g, b] = parts(color).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG's contrast between two colors, 1 to 21. */
export function contrast(a: string, b: string): number {
  const [x, y] = [light(a), light(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

/** The first of `colors` that reads well on `on`, else the one that reads best. */
export const readable = (on: string, colors: readonly string[], least = 4.5) =>
  colors.find((color) => contrast(color, on) >= least) ??
  [...colors].sort((a, b) => contrast(b, on) - contrast(a, on))[0];
