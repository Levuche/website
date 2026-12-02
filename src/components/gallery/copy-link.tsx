'use client';

import { CheckIcon, LinkIcon } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';

/**
 * Copies a component link, to paste into the Levuche editor's "Paste a
 * link" box. Says so where a screen reader hears it; if the browser won't
 * copy, it says to copy the link shown instead (`fallback`).
 */
export function CopyLink({
  link,
  name,
  fallback = 'Your browser didn’t copy it. Select the link and copy it.',
  variant = 'outline',
  label = 'Copy link',
  copied = 'Copied. Paste it into Paste a link in the Levuche editor.',
}: {
  link: string;
  /** What's copied, for the button's accessible name ("Copy link: Profile"). */
  name: string;
  fallback?: string;
  variant?: 'outline' | 'default';
  /** The button's words. */
  label?: string;
  /** What's said once it's copied. */
  copied?: string;
}) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle');
  useEffect(() => {
    if (state !== 'copied') return;
    const timer = window.setTimeout(() => setState('idle'), 4000);
    return () => window.clearTimeout(timer);
  }, [state]);
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button
        type="button"
        variant={variant}
        aria-label={`${label}: ${name}`}
        data-component-link={link}
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(link);
            setState('copied');
          } catch {
            setState('failed');
          }
        }}
      >
        {state === 'copied' ? (
          <CheckIcon aria-hidden />
        ) : (
          <LinkIcon aria-hidden />
        )}
        {state === 'copied' ? 'Copied' : label}
      </Button>
      <p role="status" className="text-lv-text-2 text-small m-0">
        {state === 'copied' ? copied : state === 'failed' ? fallback : ''}
      </p>
    </div>
  );
}
