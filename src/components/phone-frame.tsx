import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/** A phone outline to show a creator site in, as on the home page. */
export function PhoneFrame({
  scheme = 'dark',
  label,
  caption,
  children,
  className,
}: {
  scheme?: 'light' | 'dark';
  /** Accessible name, such as "Example creator site on Levuche". */
  label: string;
  /** Shown under the screen, such as the site's address. */
  caption?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <figure
      data-site={scheme}
      aria-label={label}
      className={cn(
        'border-lv-text bg-site-bg text-site-text shadow-lv rounded-device m-0 box-border flex w-full max-w-80 flex-col gap-3.5 border-[10px] px-5 py-6.5',
        className
      )}
    >
      {children}
      {caption ? (
        <figcaption className="text-site-text-2 text-small text-center">
          {caption}
        </figcaption>
      ) : null}
    </figure>
  );
}
