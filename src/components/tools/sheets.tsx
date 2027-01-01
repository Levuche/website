'use client';

import { useEffect, useRef } from 'react';
import { saveFile } from '@/components/tools/answer-extras';
import { Button } from '@/components/ui/button';
import type { Answer } from '@/lib/tools/calculator';
import type { Box, Sheet } from '@/lib/tools/pictures';
import { cn } from '@/lib/utils';

/** How wide a sheet is drawn on the screen. It is saved in its full size. */
const ON_SCREEN = 720;

const FONT = '"Sora", "Segoe UI Emoji", system-ui, sans-serif';

const scaled = (box: Box, by: number) =>
  box.map((one) => one * by) as unknown as Box;

function drawSheet(
  canvas: HTMLCanvasElement,
  { width, height, marks }: Sheet,
  pictures: readonly HTMLCanvasElement[],
  scale: number
) {
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  const brush = canvas.getContext('2d');
  if (!brush) return;
  brush.imageSmoothingQuality = 'high';
  for (const mark of marks) {
    if (mark.kind === 'words') {
      const font = (size: number) =>
        `${mark.bold ? 700 : 500} ${size * scale}px ${FONT}`;
      brush.font = font(mark.size);
      const wide = brush.measureText(mark.text).width / scale;
      brush.font = font(mark.size * Math.min(1, mark.most / wide));
      brush.fillStyle = mark.color;
      brush.textAlign = 'center';
      brush.textBaseline = 'middle';
      brush.fillText(mark.text, mark.x * scale, mark.y * scale);
      continue;
    }
    const [x, y, w, h] = scaled(mark.at, scale);
    brush.save();
    if (mark.round) {
      brush.beginPath();
      brush.roundRect(x, y, w, h, mark.round * scale);
      brush.clip();
    }
    if (mark.kind === 'fill') {
      brush.fillStyle = mark.color;
      brush.fillRect(x, y, w, h);
    } else {
      const picture = pictures[mark.from];
      if (picture) {
        const [left, top, wide, high] = mark.part;
        brush.drawImage(
          picture,
          left * picture.width,
          top * picture.height,
          wide * picture.width,
          high * picture.height,
          x,
          y,
          w,
          h
        );
      }
    }
    brush.restore();
  }
}

const saveSheet = (sheet: Sheet, pictures: readonly HTMLCanvasElement[]) =>
  new Promise<void>((done) => {
    const canvas = document.createElement('canvas');
    drawSheet(canvas, sheet, pictures, 1);
    canvas.toBlob(
      (blob) => {
        if (blob)
          saveFile(blob, `${sheet.file}.${sheet.clear ? 'png' : 'jpg'}`);
        done();
      },
      sheet.clear ? 'image/png' : 'image/jpeg',
      0.92
    );
  });

function Preview({
  sheet,
  pictures,
}: {
  sheet: Sheet;
  pictures: readonly HTMLCanvasElement[];
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (canvas.current)
      drawSheet(
        canvas.current,
        sheet,
        pictures,
        Math.min(1, ON_SCREEN / sheet.width)
      );
  }, [sheet, pictures]);
  return (
    <canvas
      ref={canvas}
      role="img"
      aria-label={sheet.label}
      width={sheet.width}
      height={sheet.height}
      className={cn(
        'block h-auto w-full rounded-lg',
        // Squares behind what you can see through, as in a drawing program.
        sheet.clear &&
          'bg-[repeating-conic-gradient(#FFFFFF_0_25%,#D9D9E3_0_50%)] bg-[length:16px_16px]'
      )}
      style={{ aspectRatio: `${sheet.width} / ${sheet.height}` }}
    />
  );
}

/** The pictures a tool made, and a way to save them. */
export function Sheets({
  items,
  across,
  pictures,
  onSave,
}: NonNullable<Answer['sheets']> & {
  pictures: readonly HTMLCanvasElement[];
  onSave: () => void;
}) {
  const save = async (some: readonly Sheet[]) => {
    onSave();
    for (const sheet of some) {
      await saveSheet(sheet, pictures);
      // A browser drops files that come all at once.
      if (some.length > 1) await new Promise((next) => setTimeout(next, 250));
    }
  };
  const one = items.length === 1;
  return (
    <div className="mt-5 flex flex-col gap-4 border-t border-white/25 pt-5">
      <ul
        className="m-0 grid list-none gap-x-2 gap-y-1 p-0"
        style={{
          gridTemplateColumns: `repeat(${Math.min(across, items.length)}, minmax(0, 1fr))`,
        }}
      >
        {items.map((sheet, at) => (
          <li key={sheet.file} className="flex min-w-0 flex-col">
            <Preview sheet={sheet} pictures={pictures} />
            {one ? null : (
              <button
                type="button"
                aria-label={`Save picture ${at + 1}`}
                onClick={() => void save([sheet])}
                className="text-small min-h-11 cursor-pointer border-0 bg-transparent font-semibold text-white underline underline-offset-4"
              >
                Save
              </button>
            )}
          </li>
        ))}
      </ul>
      <Button
        variant="accent"
        className="w-full"
        onClick={() => void save(items)}
      >
        {one
          ? 'Save the picture'
          : items.length === 2
            ? 'Save both'
            : `Save all ${items.length}`}
      </Button>
    </div>
  );
}
