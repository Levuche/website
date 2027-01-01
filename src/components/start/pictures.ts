import { MOST_PHOTO } from '@/lib/start/own';

/*
 * A photo from a phone is several megabytes. It is made small in the browser
 * before it goes anywhere, which also leaves out where it was taken.
 */

/** A file as a picture the browser can draw. */
export async function load(
  file: Blob
): Promise<ImageBitmap | HTMLImageElement> {
  if (typeof createImageBitmap === 'function')
    try {
      return await createImageBitmap(file);
    } catch {
      // Some browsers open more kinds of picture in an <img>.
    }
  const image = new Image();
  const url = URL.createObjectURL(file);
  try {
    image.src = url;
    await image.decode();
    return image;
  } finally {
    URL.revokeObjectURL(url);
  }
}

function draw(
  picture: ImageBitmap | HTMLImageElement,
  [x, y, w, h]: readonly [number, number, number, number],
  width: number,
  height: number,
  quality: number
): string {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  const on = canvas.getContext('2d');
  if (!on) throw new Error('no canvas');
  // A picture with nothing behind it would turn black.
  on.fillStyle = '#fff';
  on.fillRect(0, 0, canvas.width, canvas.height);
  on.drawImage(picture, x, y, w, h, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', quality);
}

export const sizeOf = (picture: ImageBitmap | HTMLImageElement) =>
  picture instanceof HTMLImageElement
    ? [picture.naturalWidth, picture.naturalHeight]
    : [picture.width, picture.height];

/** The whole photo, big enough for its words to be read. */
export async function toRead(file: Blob): Promise<string> {
  const picture = await load(file);
  const [w, h] = sizeOf(picture);
  if (!w || !h) throw new Error('empty');
  const scale = Math.min(1, 1500 / Math.max(w, h));
  return draw(picture, [0, 0, w, h], w * scale, h * scale, 0.8);
}

/** The middle of the photo as a square, for the page. */
export async function toShow(file: Blob): Promise<string> {
  const picture = await load(file);
  const [w, h] = sizeOf(picture);
  if (!w || !h) throw new Error('empty');
  const side = Math.min(w, h);
  const from = [(w - side) / 2, (h - side) / 2, side, side] as const;
  for (const [size, quality] of [
    [560, 0.82],
    [440, 0.72],
    [320, 0.6],
  ]) {
    const width = Math.min(size, side);
    const text = draw(picture, from, width, width, quality);
    if (text.length <= MOST_PHOTO) return text;
  }
  throw new Error('too big');
}
