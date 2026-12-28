import { memo, useId } from 'react';
import { DRAWINGS } from '@/components/home/drawings';
import type { Picture } from '@/lib/home/people';

/** One of the page's own drawings (drawings.ts). Decoration, never named. */
export const Drawing = memo(function Drawing({
  picture: [name, variant],
}: {
  picture: Picture;
}) {
  // useId, so a gradient's id is the same on the server and in the browser.
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const draw: (id: string, variant?: number) => string = DRAWINGS[name];
  return (
    <span
      className="art"
      aria-hidden
      dangerouslySetInnerHTML={{ __html: draw(id, variant) }}
    />
  );
});
