import type { ReactNode } from 'react';
import type { Device } from '@/lib/showcase-data';
import { cn } from '@/lib/utils';

/** How wide each frame may grow, so a phone isn't drawn as wide as a page. */
export const FRAME_WIDTH: Record<Device, string> = {
  computer: 'max-w-full',
  tablet: 'max-w-[560px]',
  phone: 'max-w-[300px]',
};

/**
 * A screenshot in a simple device frame, drawn with CSS only: a browser bar
 * for a computer, a bezel for a tablet, a rounder bezel with a speaker slot
 * for a phone. Decoration only; the picture inside carries the alt text.
 */
export function DeviceFrame({
  device,
  children,
  className,
}: {
  device: Device;
  children: ReactNode;
  className?: string;
}) {
  if (device === 'computer')
    return (
      <div
        className={cn(
          'border-lv-line bg-lv-surface-2 overflow-hidden rounded-xl border shadow-sm',
          className
        )}
      >
        <div
          aria-hidden
          className="border-lv-line flex h-7 items-center gap-1.5 border-b px-3"
        >
          <span className="bg-lv-text-3/40 size-2.5 rounded-full" />
          <span className="bg-lv-text-3/40 size-2.5 rounded-full" />
          <span className="bg-lv-text-3/40 size-2.5 rounded-full" />
          <span className="bg-lv-surface ml-3 h-3.5 max-w-[50%] flex-1 rounded-full" />
        </div>
        <div className="bg-lv-surface">{children}</div>
      </div>
    );
  const phone = device === 'phone';
  return (
    <div
      className={cn(
        'border-lv-line mx-auto border bg-[#16173d] shadow-sm',
        phone ? 'rounded-[2rem] p-2' : 'rounded-[1.5rem] p-3',
        className
      )}
    >
      {phone ? (
        <div aria-hidden className="flex h-4 items-center justify-center">
          <span className="h-1 w-10 rounded-full bg-white/30" />
        </div>
      ) : null}
      <div
        className={cn(
          'bg-lv-surface overflow-hidden',
          phone ? 'rounded-[1.4rem]' : 'rounded-lg'
        )}
      >
        {children}
      </div>
    </div>
  );
}
