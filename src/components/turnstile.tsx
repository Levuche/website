'use client';

import { useEffect, useRef } from 'react';

type TurnstileApi = {
  render: (
    element: HTMLElement,
    options: {
      sitekey: string;
      callback: (token: string) => void;
      'expired-callback': () => void;
      'error-callback': () => void;
      theme: 'auto';
      size: 'flexible';
    }
  ) => string;
  reset: (widgetId?: string) => void;
  remove: (widgetId: string) => void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

/** Cloudflare's script, drawn only where we ask (`render=explicit`). */
export const TURNSTILE_SCRIPT =
  'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';

let loading: Promise<TurnstileApi> | null = null;

/** Loads Cloudflare's script once per page, however many widgets ask. */
function loadTurnstile(): Promise<TurnstileApi> {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  loading ??= new Promise<TurnstileApi>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = TURNSTILE_SCRIPT;
    script.async = true;
    script.onload = () =>
      window.turnstile
        ? resolve(window.turnstile)
        : reject(new Error('turnstile missing'));
    script.onerror = () => {
      loading = null;
      reject(new Error('turnstile failed to load'));
    };
    document.head.appendChild(script);
  });
  return loading;
}

/**
 * Cloudflare Turnstile, the "Verify you are human" check. It hands its token
 * to `onToken`, and `null` when the token expires or the check fails, since a
 * token works once and for a few minutes. Change `resetKey` to ask for a new
 * one, for example after a send that failed.
 */
export function Turnstile({
  siteKey,
  onToken,
  resetKey,
  onUnavailable,
}: {
  siteKey: string;
  onToken: (token: string | null) => void;
  resetKey: number;
  onUnavailable: () => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const widget = useRef<string | null>(null);
  // The latest callbacks, without drawing the widget again when they change.
  const handlers = useRef({ onToken, onUnavailable });
  useEffect(() => {
    handlers.current = { onToken, onUnavailable };
  });

  useEffect(() => {
    let gone = false;
    let id: string | null = null;
    const element = box.current;
    loadTurnstile()
      .then((turnstile) => {
        if (gone || !element) return;
        id = turnstile.render(element, {
          sitekey: siteKey,
          callback: (token) => handlers.current.onToken(token),
          'expired-callback': () => handlers.current.onToken(null),
          'error-callback': () => handlers.current.onToken(null),
          theme: 'auto',
          size: 'flexible',
        });
        widget.current = id;
      })
      .catch(() => {
        if (!gone) handlers.current.onUnavailable();
      });
    return () => {
      gone = true;
      if (id) window.turnstile?.remove(id);
      widget.current = null;
    };
  }, [siteKey]);

  useEffect(() => {
    if (resetKey === 0 || !widget.current) return;
    handlers.current.onToken(null);
    window.turnstile?.reset(widget.current);
  }, [resetKey]);

  return <div ref={box} className="min-h-[65px]" />;
}
