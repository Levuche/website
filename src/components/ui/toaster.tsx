'use client';

import {
  CircleAlertIcon,
  CircleCheckIcon,
  InfoIcon,
  XIcon,
  type LucideIcon,
} from 'lucide-react';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { cn } from '@/lib/utils';

/*
 * Toasts: a short note in a corner of the screen that says how an action
 * went (copied, kept, failed), then goes by itself. Mounted once in the root
 * layout; any client component calls useToast(). Success and info notes are
 * read politely by screen readers, errors at once. The lists are live regions
 * by aria-live alone, with no status or alert role, so a page's own
 * getByRole('status') or ('alert') still finds only the page's message.
 */

export type ToastTone = 'success' | 'error' | 'info';

export type ToastInput = {
  title: string;
  description?: string;
  tone?: ToastTone;
  /** How long it stays, in milliseconds; errors stay longer. */
  duration?: number;
};

type Toast = Required<Omit<ToastInput, 'description'>> & {
  id: number;
  description?: string;
};

type Show = (toast: ToastInput) => void;

const ToastContext = createContext<Show | null>(null);

/** At most this many at once; the oldest goes first. */
const MAX = 3;

const TONES: Record<ToastTone, { icon: LucideIcon; className: string }> = {
  success: { icon: CircleCheckIcon, className: 'text-lv-success' },
  error: { icon: CircleAlertIcon, className: 'text-lv-danger' },
  info: { icon: InfoIcon, className: 'text-lv-link' },
};

/** Shows a toast. Outside the provider it does nothing. */
export function useToast(): Show {
  return useContext(ToastContext) ?? noToast;
}

const noToast: Show = () => {};

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const next = useRef(0);
  const dismiss = useCallback(
    (id: number) => setToasts((all) => all.filter((toast) => toast.id !== id)),
    []
  );
  const show = useCallback<Show>(
    ({ title, description, tone = 'success', duration }) => {
      const id = ++next.current;
      setToasts((all) =>
        [
          ...all,
          {
            id,
            title,
            description,
            tone,
            duration: duration ?? (tone === 'error' ? 7000 : 4000),
          },
        ].slice(-MAX)
      );
    },
    []
  );
  const value = useMemo(() => show, [show]);
  const polite = toasts.filter((toast) => toast.tone !== 'error');
  const urgent = toasts.filter((toast) => toast.tone === 'error');
  return (
    <ToastContext.Provider value={value}>
      {children}
      <section
        aria-label="Notifications"
        className="pointer-events-none fixed inset-x-0 bottom-0 z-[90] flex flex-col items-center gap-2 p-4 sm:right-0 sm:left-auto sm:items-end"
      >
        <ol
          aria-live="polite"
          className="m-0 flex w-full list-none flex-col items-center gap-2 p-0 sm:items-end"
        >
          {polite.map((toast) => (
            <ToastItem key={toast.id} toast={toast} onDismiss={dismiss} />
          ))}
        </ol>
        <ol
          aria-live="assertive"
          className="m-0 flex w-full list-none flex-col items-center gap-2 p-0 sm:items-end"
        >
          {urgent.map((toast) => (
            <ToastItem key={toast.id} toast={toast} onDismiss={dismiss} />
          ))}
        </ol>
      </section>
    </ToastContext.Provider>
  );
}

function ToastItem({
  toast,
  onDismiss,
}: {
  toast: Toast;
  onDismiss: (id: number) => void;
}) {
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused) return;
    const timer = window.setTimeout(() => onDismiss(toast.id), toast.duration);
    return () => window.clearTimeout(timer);
  }, [paused, toast.id, toast.duration, onDismiss]);
  const { icon: Icon, className } = TONES[toast.tone];
  return (
    <li
      data-toast={toast.tone}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className={cn(
        'bg-lv-card text-lv-text animate-in fade-in slide-in-from-bottom-2 pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-xl border p-4 shadow-lg motion-reduce:animate-none',
        toast.tone === 'error' ? 'border-lv-danger-border' : 'border-lv-border'
      )}
    >
      <Icon aria-hidden className={cn('mt-0.5 size-5 shrink-0', className)} />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p className="text-body m-0 font-semibold">{toast.title}</p>
        {toast.description ? (
          <p className="text-lv-text-2 text-small m-0">{toast.description}</p>
        ) : null}
      </div>
      <button
        type="button"
        aria-label={`Dismiss: ${toast.title}`}
        onClick={() => onDismiss(toast.id)}
        className="text-lv-text-2 hover:text-lv-text -m-1 inline-flex size-8 shrink-0 items-center justify-center rounded-md"
      >
        <XIcon aria-hidden className="size-4" />
      </button>
    </li>
  );
}
