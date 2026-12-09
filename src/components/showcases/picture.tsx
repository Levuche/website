import type { ImageSize } from '@/lib/showcase-data';
import { cn } from '@/lib/utils';

/**
 * A showcase picture: the stored image, with its WebP copies (480, 960 and
 * 1440 px wide, made by the import script) offered first where the browser
 * takes WebP. Lazy unless `eager`. Width and height come from the import,
 * so the page doesn't jump while it loads.
 */
export function ShowcasePicture({
  src,
  alt,
  size,
  sizes = '(min-width: 1024px) 960px, 100vw',
  eager = false,
  className,
}: {
  src: string;
  alt: string;
  size?: ImageSize;
  sizes?: string;
  eager?: boolean;
  className?: string;
}) {
  const copies = Object.entries(size?.webp ?? {})
    .map(([width, url]) => [Number(width), url] as const)
    .sort((a, b) => a[0] - b[0]);
  const img = (
    // A plain <img>: the copies are already made, and Buildbase's storage
    // takes no resize options.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      width={size?.width || undefined}
      height={size?.height || undefined}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      className={cn('block h-auto w-full', className)}
    />
  );
  if (!copies.length) return img;
  return (
    <picture>
      <source
        type="image/webp"
        srcSet={copies.map(([width, url]) => `${url} ${width}w`).join(', ')}
        sizes={sizes}
      />
      {img}
    </picture>
  );
}
