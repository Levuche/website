'use client';

import { qrEncode, qrSvg } from '@levuche/ui';
import { Maximize2Icon, QrCodeIcon, XIcon } from 'lucide-react';
import Link from 'next/link';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { GetStarted } from '@/components/auth-buttons';
import type { ExampleCardData } from '@/lib/examples/cards';
import { goal } from '@/lib/goals';
import { ExampleScreen, ScreenSwitch, type Screen } from './example-screen';

/*
 * The preview window: pressing an example's card in the gallery opens the
 * example over the gallery, with Phone, Tablet and Desktop at the top
 * right, a QR code to open it on a phone, Full screen and Close. The
 * address changes to the example's own page while it's open, so it can be
 * copied and shared, and Back closes it. The card stays a plain link to
 * that page, so it works before scripts load, opens in a new tab with a
 * modifier key, and search engines follow it.
 *
 * Cards inside <ExamplePreviews> open the window; cards anywhere else (the
 * home page's row, More like this) open the example's page as before.
 */

type Open = (example: ExampleCardData) => void;

const PreviewContext = createContext<Open | null>(null);

/** Opens an example in the preview window, or null outside a gallery. */
export const useExamplePreview = () => useContext(PreviewContext);

const exampleId = (example: Pick<ExampleCardData, 'category' | 'slug'>) =>
  `${example.category}/${example.slug}`;

/** The screen a window opens on: desktop on a wide window, else phone. */
const firstScreen = (): Screen =>
  typeof window !== 'undefined' && window.innerWidth >= 1024
    ? 'desktop'
    : 'phone';

export function ExamplePreviews({
  from,
  children,
}: {
  /** Where the cards are, for the example_open goal: gallery, category or layout. */
  from: string;
  children: ReactNode;
}) {
  const [example, setExample] = useState<ExampleCardData | null>(null);
  // True while the window's own entry is in the history, so closing it
  // goes Back to the gallery's address instead of adding another entry.
  const pushed = useRef(false);

  const open = useCallback<Open>(
    (card) => {
      setExample(card);
      goal('example_open', { example: exampleId(card), from });
      if (!pushed.current) {
        window.history.pushState(null, '', card.href);
        pushed.current = true;
      }
    },
    [from]
  );

  const close = useCallback(() => {
    setExample(null);
    if (pushed.current) {
      pushed.current = false;
      window.history.back();
    }
  }, []);

  // Back (or a swipe) while it's open closes it.
  useEffect(() => {
    const onPop = () => {
      if (!pushed.current) return;
      pushed.current = false;
      setExample(null);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  return (
    <PreviewContext.Provider value={open}>
      {children}
      {example ? (
        <PreviewWindow
          key={exampleId(example)}
          example={example}
          onClose={close}
          onLeave={() => {
            // A link inside goes to another page: its entry replaces the
            // window's, so Back from there comes to the gallery.
            pushed.current = false;
          }}
        />
      ) : null}
    </PreviewContext.Provider>
  );
}

const iconButton =
  'text-lv-text hover:bg-lv-surface-2 focus-visible:outline-lv-focus border-lv-line inline-flex size-11 shrink-0 items-center justify-center rounded-full border-2 focus-visible:outline-2 focus-visible:outline-offset-2 aria-pressed:border-lv-brand aria-pressed:bg-lv-brand aria-pressed:text-lv-on-brand';

/**
 * The QR code of an example's page, as an SVG picture. The window opens
 * only after a click, so this runs in the browser and knows the site's
 * address (levuche.com, or the dev site's own).
 */
function useQr(href: string, name: string) {
  return useMemo(() => {
    if (typeof window === 'undefined') return null;
    const address = new URL(href, window.location.origin).toString();
    const modules = qrEncode(address);
    if (!modules.length) return null;
    const svg = qrSvg(modules, { title: `QR code for ${name}` });
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  }, [href, name]);
}

function PreviewWindow({
  example,
  onClose,
  onLeave,
}: {
  example: ExampleCardData;
  onClose: () => void;
  onLeave: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [screen, setScreen] = useState<Screen>(firstScreen);
  const [showQr, setShowQr] = useState(false);
  const qr = useQr(example.href, example.name);
  const id = exampleId(example);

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
      aria-labelledby="example-preview-title"
      aria-describedby="example-preview-about"
      data-testid="example-preview"
      data-example={id}
      onClose={onClose}
      onClick={(event) => {
        // A click on the backdrop lands on the dialog itself.
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
      className="bg-lv-surface text-lv-text border-lv-line m-0 h-dvh max-h-none w-screen max-w-none p-0 shadow-2xl backdrop:bg-black/60 sm:m-auto sm:h-[calc(100dvh-2rem)] sm:w-[calc(100vw-2rem)] sm:rounded-[1.25rem] sm:border"
    >
      <div className="flex h-full flex-col">
        <div className="border-lv-line flex flex-wrap items-center gap-x-4 gap-y-2 border-b px-3 py-2 sm:px-5 sm:py-3">
          <div className="flex min-w-0 basis-full flex-col sm:flex-1 sm:basis-auto">
            <h2
              id="example-preview-title"
              className="text-body m-0 truncate font-bold"
            >
              {example.name}
            </h2>
            <p
              id="example-preview-about"
              className="text-small text-lv-text-2 m-0 truncate"
            >
              {example.categoryTitle} · A made-up creator, built to show what
              you can make.
            </p>
          </div>
          <ScreenSwitch
            compact
            screen={screen}
            onChange={(next) => {
              setScreen(next);
              goal('example_screen', {
                example: id,
                screen: next,
                from: 'preview',
              });
            }}
          />
          <div className="ml-auto flex items-center gap-1.5">
            <button
              type="button"
              aria-pressed={showQr}
              aria-label="QR code to open it on your phone"
              aria-controls="example-preview-qr"
              onClick={() => {
                if (!showQr) goal('example_qr', { example: id });
                setShowQr(!showQr);
              }}
              className={iconButton}
            >
              <QrCodeIcon aria-hidden className="size-5" />
            </button>
            <Link
              href={`${example.href}/view`}
              replace
              aria-label="Full screen"
              onClick={() => {
                goal('example_full_screen', { example: id, from: 'preview' });
                onLeave();
              }}
              className={iconButton}
            >
              <Maximize2Icon aria-hidden className="size-5" />
            </Link>
            <button
              type="button"
              autoFocus
              aria-label="Close"
              onClick={() => dialog.current?.close()}
              className={iconButton}
            >
              <XIcon aria-hidden className="size-5" />
            </button>
          </div>
        </div>

        <div className="bg-lv-surface-2 relative flex min-h-0 flex-1 justify-center p-3 sm:p-5">
          <ExampleScreen example={example} screen={screen} className="h-full" />
          {showQr ? (
            <div
              id="example-preview-qr"
              className="bg-lv-surface border-lv-line rounded-card absolute top-3 right-3 flex w-56 flex-col items-center gap-2 border p-4 shadow-xl sm:top-5 sm:right-5"
            >
              {qr ? (
                // eslint-disable-next-line @next/next/no-img-element -- a drawn SVG, nothing to optimise
                <img
                  src={qr}
                  alt={`QR code that opens ${example.name} on your phone`}
                  width={176}
                  height={176}
                  className="size-44"
                />
              ) : null}
              <p className="text-small m-0 text-center">
                Scan with your phone’s camera to open this example there.
              </p>
            </div>
          ) : null}
        </div>

        <div className="border-lv-line flex flex-wrap items-center gap-x-4 gap-y-2 border-t px-3 py-2 sm:px-5 sm:py-3">
          <p className="text-small text-lv-text-2 m-0 hidden min-w-0 flex-1 truncate italic md:block">
            “{example.tagline}”
          </p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 md:ml-auto">
            <GetStarted example={id} label="Make a page like this" />
            <Link
              href={example.href}
              replace
              onClick={onLeave}
              className="text-lv-link text-small inline-flex min-h-11 items-center font-semibold"
            >
              How it’s made
            </Link>
          </div>
        </div>
      </div>
    </dialog>
  );
}
