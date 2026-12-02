'use client';

import { useEffect, useRef, useState } from 'react';
import { BlockPreview } from './draw-block';
import { DEFAULT_LOOK, galleryTheme } from './theme';

/** The room the section has on the right of a share picture, in pixels. */
const ROOM = { width: 520, height: 530 };

/**
 * A section drawn as a creator's page shows it, shrunk to fit the right of
 * a 1200x630 share picture when it's taller than the room there. Sets
 * data-ready once it's drawn and sized, for the script that photographs it
 * (scripts/share-images/sections.mjs).
 */
export function ShareSection({
  id,
  settings,
  name,
}: {
  id: string;
  settings: Record<string, unknown>;
  name: string;
}) {
  const inner = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState<number | null>(null);
  useEffect(() => {
    const node = inner.current;
    if (!node) return;
    const fit = () => {
      const height = node.scrollHeight;
      if (height > 0) setScale(Math.min(1, ROOM.height / height));
    };
    const observer = new ResizeObserver(fit);
    // It reports the first size as soon as it starts watching.
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return (
    <div
      className="flex items-center justify-center overflow-hidden"
      style={{ width: ROOM.width, height: ROOM.height }}
      data-ready={scale === null ? undefined : 'true'}
    >
      <div
        ref={inner}
        style={{
          width: ROOM.width,
          transform: `scale(${scale ?? 1})`,
          transformOrigin: 'center center',
        }}
      >
        <BlockPreview
          id={id}
          settings={settings}
          theme={galleryTheme(DEFAULT_LOOK)}
          label={`${name}, an example`}
          className="shadow-2xl"
          zoom={false}
        />
      </div>
    </div>
  );
}
