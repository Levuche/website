'use client';

import { XIcon } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Device } from '@/lib/showcase-data';
import { cn } from '@/lib/utils';
import { DeviceFrame, FRAME_WIDTH } from './device-frame';

/**
 * One screenshot in its device frame with its caption under it. The
 * picture is a link to the full image, so it opens with no script; with
 * one, the link opens a lightbox (a modal <dialog>: Close, Escape or a
 * click outside closes it).
 */
export function ScreenshotFigure({
  src,
  alt,
  caption,
  device,
  picture,
  large,
}: {
  src: string;
  alt: string;
  caption?: string;
  device: Device;
  /** The framed picture (ShowcasePicture), drawn on the server. */
  picture: ReactNode;
  /** The same picture for the lightbox, loaded only when it opens. */
  large: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <figure
      data-device={device}
      data-testid="showcase-screenshot"
      className={cn('m-0 flex w-full flex-col gap-2', FRAME_WIDTH[device])}
    >
      <a
        href={src}
        className="focus-visible:outline-lv-focus block rounded-[2rem] focus-visible:outline-2 focus-visible:outline-offset-4"
        onClick={(event) => {
          if (event.metaKey || event.ctrlKey || event.shiftKey) return;
          event.preventDefault();
          setOpen(true);
        }}
        aria-label={`${alt} (open larger)`}
      >
        <DeviceFrame device={device}>{picture}</DeviceFrame>
      </a>
      {caption ? (
        <figcaption className="text-small text-lv-text-2 text-center">
          {caption}
        </figcaption>
      ) : null}
      {open ? (
        <Lightbox label={alt} onClose={() => setOpen(false)}>
          {large}
        </Lightbox>
      ) : null}
    </figure>
  );
}

function Lightbox({
  label,
  onClose,
  children,
}: {
  label: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const node = dialog.current;
    if (!node) return;
    node.showModal();
    const root = document.documentElement;
    const overflow = root.style.overflow;
    root.style.overflow = 'hidden';
    return () => {
      root.style.overflow = overflow;
      if (node.open) node.close();
    };
  }, []);
  return (
    <dialog
      ref={dialog}
      aria-label={label}
      // The close event comes late: React runs the effect twice in
      // development, so it can arrive after the dialog opened again.
      onClose={(event) => {
        if (!event.currentTarget.open) onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
      className="bg-lv-surface text-lv-text border-lv-line rounded-card m-auto max-h-[calc(100dvh-2rem)] w-[min(1400px,calc(100vw-2rem))] max-w-none overflow-hidden border p-0 shadow-2xl backdrop:bg-black/70"
    >
      <div className="flex max-h-[calc(100dvh-2rem)] flex-col">
        <div className="border-lv-line flex items-center justify-between gap-3 border-b px-4 py-2">
          <p className="text-small m-0 min-w-0 truncate font-semibold">
            {label}
          </p>
          <button
            type="button"
            autoFocus
            aria-label="Close"
            onClick={() => dialog.current?.close()}
            className="text-lv-text-2 hover:text-lv-text hover:bg-lv-surface-2 inline-flex size-9 shrink-0 items-center justify-center rounded-full"
          >
            <XIcon aria-hidden className="size-5" />
          </button>
        </div>
        <div className="bg-lv-surface-2 flex min-h-0 flex-1 items-start justify-center overflow-auto p-2 sm:p-4">
          {children}
        </div>
      </div>
    </dialog>
  );
}
