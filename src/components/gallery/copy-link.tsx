'use client';

import { CheckIcon, CopyIcon, LinkIcon, type LucideIcon } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';

type CopyProps = {
  /** What's copied, for the button's accessible name ("Copy link: Profile"). */
  name: string;
  fallback?: string;
  variant?: 'outline' | 'default' | 'ghost';
  /** The button's words. */
  label?: string;
  /** What's said once it's copied. */
  copied?: string;
};

/**
 * Copies some text: says so where a screen reader hears it, and if the
 * browser won't copy, says to copy it from the page instead (`fallback`).
 */
export function CopyText({
  text,
  name,
  fallback = 'Your browser didn’t copy it. Select it on the page and copy it.',
  variant = 'outline',
  label = 'Copy',
  copied = 'Copied.',
  icon: Icon = CopyIcon,
  attributes,
}: CopyProps & {
  text: string;
  icon?: LucideIcon;
  /** Data attributes for the button, as data-component-link. */
  attributes?: Record<`data-${string}`, string>;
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
        {...attributes}
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(text);
            setState('copied');
          } catch {
            setState('failed');
          }
        }}
      >
        {state === 'copied' ? <CheckIcon aria-hidden /> : <Icon aria-hidden />}
        {state === 'copied' ? 'Copied' : label}
      </Button>
      <p role="status" className="text-lv-text-2 text-small m-0">
        {state === 'copied' ? copied : state === 'failed' ? fallback : ''}
      </p>
    </div>
  );
}

/**
 * Copies a component link, to paste into the Levuche editor's "Paste a
 * link" box.
 */
export function CopyLink({
  link,
  fallback = 'Your browser didn’t copy it. Select the link and copy it.',
  label = 'Copy link',
  copied = 'Copied. Paste it into Paste a link in the Levuche editor.',
  ...rest
}: CopyProps & { link: string }) {
  return (
    <CopyText
      text={link}
      fallback={fallback}
      label={label}
      copied={copied}
      icon={LinkIcon}
      attributes={{ 'data-component-link': link }}
      {...rest}
    />
  );
}
