'use client';

import { ChevronLeftIcon, ChevronRightIcon, XIcon } from 'lucide-react';
import { useRef, useState } from 'react';
import { load, sizeOf } from '@/components/start/pictures';
import { Button } from '@/components/ui/button';
import { FieldLabel } from '@/components/ui/field';
import type { Field } from '@/lib/tools/calculator';
import { contrast } from '@/lib/home/color';
import { mainColors, type Seen, type SeenCode } from '@/lib/tools/pictures';
import { cn } from '@/lib/utils';

/** A picture someone opened: to draw from, to show small, and what's in it. */
export type Opened = { canvas: HTMLCanvasElement; small: string; seen: Seen };

function paint(
  picture: CanvasImageSource,
  width: number,
  height: number,
  clear = false
) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  const brush = canvas.getContext('2d', { willReadFrequently: clear });
  if (!brush) throw new Error('no canvas');
  if (!clear) {
    // A picture with nothing behind it would turn black.
    brush.fillStyle = '#fff';
    brush.fillRect(0, 0, canvas.width, canvas.height);
  }
  brush.drawImage(picture, 0, 0, canvas.width, canvas.height);
  return { canvas, brush };
}

/** The middle light of the darkest and of the lightest squares. */
function contrastIn({ data, width, height }: ImageData, corners: number[][]) {
  const xs = corners.map(([x]) => x);
  const ys = corners.map(([, y]) => y);
  const [left, right] = [Math.min(...xs), Math.max(...xs)];
  const [top, bottom] = [Math.min(...ys), Math.max(...ys)];
  const lights: { light: number; color: string }[] = [];
  const step = Math.max(1, Math.floor((right - left) / 90));
  for (let y = Math.max(0, top | 0); y < Math.min(height, bottom); y += step)
    for (let x = Math.max(0, left | 0); x < Math.min(width, right); x += step) {
      const at = (y * width + x) * 4;
      const [r, g, b] = [data[at], data[at + 1], data[at + 2]];
      lights.push({
        light: 0.2126 * r + 0.7152 * g + 0.0722 * b,
        color: `#${[r, g, b].map((one) => one.toString(16).padStart(2, '0')).join('')}`,
      });
    }
  lights.sort((a, b) => a.light - b.light);
  const at = (part: number) =>
    lights[Math.floor((lights.length - 1) * part)]?.color ?? '#000000';
  return contrast(at(0.2), at(0.8));
}

/** Reads a QR code in a picture, at a few sizes: a big photo has blur. */
async function codeIn(picture: HTMLCanvasElement): Promise<SeenCode | null> {
  const { default: read } = await import('jsqr');
  const longest = Math.max(picture.width, picture.height);
  for (const size of [800, 500, 1400]) {
    const scale = Math.min(1, size / longest);
    const { canvas, brush } = paint(
      picture,
      picture.width * scale,
      picture.height * scale,
      true
    );
    const pixels = brush.getImageData(0, 0, canvas.width, canvas.height);
    for (const inverted of [false, true]) {
      const found = read(pixels.data, pixels.width, pixels.height, {
        inversionAttempts: inverted ? 'onlyInvert' : 'dontInvert',
      });
      if (!found) continue;
      const { location: at } = found;
      return {
        text: found.data,
        squares: 17 + 4 * found.version,
        inverted,
        contrast: contrastIn(
          pixels,
          [
            at.topLeftCorner,
            at.topRightCorner,
            at.bottomLeftCorner,
            at.bottomRightCorner,
          ].map(({ x, y }) => [x, y])
        ),
      };
    }
  }
  return null;
}

async function open(
  file: File,
  look: NonNullable<Field['pictures']>['look'],
  /** How many pixels it may have, so a phone can hold them all. */
  room: number
): Promise<Opened> {
  const picture = await load(file);
  const [w, h] = sizeOf(picture);
  if (!w || !h) throw new Error('empty');
  const scale = Math.min(1, Math.sqrt(room / (w * h)));
  const { canvas } = paint(picture, w * scale, h * scale);
  const fit = 160 / Math.max(w, h);
  const small = paint(canvas, w * fit, h * fit).canvas.toDataURL('image/jpeg');
  const seen: Seen = { width: w, height: h };
  if (look === 'colors') {
    const few = 120 / Math.max(w, h);
    const { canvas: tiny, brush } = paint(canvas, w * few, h * few, true);
    seen.colors = mainColors(
      brush.getImageData(0, 0, tiny.width, tiny.height).data
    );
  }
  if (look === 'code') seen.code = await codeIn(canvas);
  return { canvas, small, seen };
}

/** A picture or a few of someone's own. They stay in this browser. */
export function PictureField({
  id,
  field: { label, hint, pictures: { most = 1, look } = {} },
  opened,
  onChange,
  className,
}: {
  id: string;
  field: Field;
  opened: readonly Opened[];
  onChange: (opened: Opened[]) => void;
  className?: string;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [state, setState] = useState<'' | 'opening' | string>('');
  const pick = async (files: File[]) => {
    if (!files.length) return;
    setState('opening');
    const now = most === 1 ? [] : [...opened];
    let missed = 0;
    for (const file of files.slice(0, most - now.length))
      try {
        now.push(await open(file, look, most === 1 ? 12e6 : 3e6));
      } catch {
        missed += 1;
      }
    if (now.length !== opened.length || most === 1)
      if (now.length) onChange(now);
    setState(
      missed
        ? 'Your browser can’t open that kind of picture. Try a JPG or a PNG.'
        : ''
    );
  };
  const move = (from: number, to: number) => {
    const next = [...opened];
    next.splice(to, 0, ...next.splice(from, 1));
    onChange(next);
  };
  const full = most > 1 && opened.length >= most;
  return (
    <div className={cn('mb-2.5 flex min-w-0 flex-col gap-3', className)}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <input
        ref={input}
        id={id}
        type="file"
        accept="image/*"
        multiple={most > 1}
        className="sr-only"
        tabIndex={-1}
        onChange={({ target }) => {
          void pick([...(target.files ?? [])]);
          // So the same one can be picked again.
          target.value = '';
        }}
      />
      {opened.length ? (
        <ul className="m-0 grid list-none grid-cols-3 gap-2 p-0">
          {opened.map(({ small }, at) => (
            // A picture has no name of its own: its place is all it has.
            <li key={at} className="flex min-w-0 flex-col gap-1">
              {/* From their own file, so there is nothing to make smaller. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={small}
                alt={`Picture ${at + 1}`}
                className="rounded-tile border-lv-line aspect-square w-full border object-cover"
              />
              <span className="flex justify-center">
                {opened.length > 1 ? (
                  <Small
                    label={`Move picture ${at + 1} forward`}
                    off={at === 0}
                    onClick={() => move(at, at - 1)}
                  >
                    <ChevronLeftIcon aria-hidden />
                  </Small>
                ) : null}
                <Small
                  label={`Take out picture ${at + 1}`}
                  onClick={() => onChange(opened.filter((_, i) => i !== at))}
                >
                  <XIcon aria-hidden />
                </Small>
                {opened.length > 1 ? (
                  <Small
                    label={`Move picture ${at + 1} back`}
                    off={at === opened.length - 1}
                    onClick={() => move(at, at + 1)}
                  >
                    <ChevronRightIcon aria-hidden />
                  </Small>
                ) : null}
              </span>
            </li>
          ))}
        </ul>
      ) : null}
      <Button
        variant="outline"
        className="w-full"
        disabled={full}
        loading={state === 'opening'}
        onClick={() => input.current?.click()}
      >
        {state === 'opening'
          ? 'Opening…'
          : most === 1
            ? opened.length
              ? 'Pick another picture'
              : 'Pick a picture'
            : opened.length
              ? 'Add more'
              : 'Pick your pictures'}
      </Button>
      <p className="text-small text-lv-text-2 m-0">
        {hint ? `${hint} ` : ''}It stays in your browser. Nothing is sent.
      </p>
      <p role="status" className="text-small m-0 font-semibold empty:hidden">
        {state === 'opening' ? '' : state}
      </p>
    </div>
  );
}

function Small({
  label,
  off,
  onClick,
  children,
}: {
  label: string;
  off?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={off}
      onClick={onClick}
      className="focus-visible:outline-lv-focus text-lv-text-2 hover:text-lv-text inline-flex h-11 min-w-0 flex-1 cursor-pointer items-center justify-center rounded-lg border-0 bg-transparent p-0 focus-visible:outline-3 disabled:cursor-default disabled:opacity-35 [&>svg]:size-5"
    >
      {children}
    </button>
  );
}
