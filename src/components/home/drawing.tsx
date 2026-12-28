import { memo } from 'react';
import { pictureFile } from '@/lib/home/blocks';
import type { Picture } from '@/lib/home/people';

/**
 * One of the page's own drawings, from the same file a kept page shows.
 * Decoration, never named.
 */
export const Drawing = memo(function Drawing({
  picture,
}: {
  picture: Picture;
}) {
  return (
    <span className="art" aria-hidden>
      {/* eslint-disable-next-line @next/next/no-img-element -- a small file of the site's own */}
      <img
        src={`/home/pages/${pictureFile(picture)}`}
        alt=""
        loading="lazy"
        decoding="async"
      />
    </span>
  );
});
