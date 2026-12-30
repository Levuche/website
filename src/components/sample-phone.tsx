import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/** The top of a phone, cut off at the bottom, with a page or a list on it. */
export function SamplePhone({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        'border-lv-line-strong bg-lv-surface-2 overflow-hidden rounded-t-[1.75rem] border-[6px] border-b-0',
        className
      )}
    >
      {children}
    </div>
  );
}

/** A sample teacher's page, from public/tutors/ (640 by 1217). */
export function SamplePicture({
  id,
  alt,
  eager = false,
}: {
  id: string;
  alt: string;
  eager?: boolean;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/tutors/${id}.webp`}
      alt={alt}
      width={640}
      height={1217}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      className="block h-auto w-full"
    />
  );
}
