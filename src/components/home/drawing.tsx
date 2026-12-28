import { memo, useId } from 'react';
import { DRAWINGS, type DrawingName } from '@/components/home/drawings';
import { ownDrawing } from '@/lib/home/everyone';
import type { Picture } from '@/lib/home/people';

/** One of the page's own drawings (drawings.ts). Decoration, never named. */
export const Drawing = memo(function Drawing({
  picture: [name, variant],
}: {
  picture: Picture;
}) {
  // useId, so a gradient's id is the same on the server and in the browser.
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const html =
    ownDrawing([name, variant]) ??
    (DRAWINGS[name as DrawingName] as (id: string, n?: number) => string)(
      id,
      variant
    );
  return (
    <span
      className="art"
      aria-hidden
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
});
