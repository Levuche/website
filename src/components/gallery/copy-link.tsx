'use client';

import { CheckIcon, CopyIcon, LinkIcon, type LucideIcon } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/toaster';

type CopyProps = {
  /** What's copied, for the button's accessible name ("Copy link: Profile"). */
  name: string;
  fallback?: string;
  variant?: 'outline' | 'default' | 'ghost';
  /** The button's words. */
  label?: string;
  /** The toast's heading once it's copied ("Link copied"). */
  copiedTitle?: string;
  /** The toast's line under it: what to do with what was copied. */
  copied?: string;
};

/**
 * Copies some text and says so in a toast (read out by screen readers), with
 * what to do next; if the browser won't copy, an error toast says to copy it
 * from the page instead (`fallback`). The button shows Copied for a moment.
 */
export function CopyText({
  text,
  name,
  fallback = 'Your browser didn’t copy it. Select it on the page and copy it.',
  variant = 'outline',
  label = 'Copy',
  copiedTitle = 'Copied',
  copied,
  icon: Icon = CopyIcon,
  attributes,
}: CopyProps & {
  text: string;
  icon?: LucideIcon;
  /** Data attributes for the button, as data-component-link. */
  attributes?: Record<`data-${string}`, string>;
}) {
  const toast = useToast();
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle');
  useEffect(() => {
    if (state === 'idle') return;
    const timer = window.setTimeout(() => setState('idle'), 2500);
    return () => window.clearTimeout(timer);
  }, [state]);
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button
        type="button"
        variant={variant}
        // A long label wraps inside the button on a small phone.
        className="max-w-full py-2 text-center whitespace-normal"
        aria-label={`${label}: ${name}`}
        {...attributes}
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(text);
            setState('copied');
            toast({ tone: 'success', title: copiedTitle, description: copied });
          } catch {
            setState('failed');
            toast({
              tone: 'error',
              title: 'Couldn’t copy',
              description: fallback,
            });
          }
        }}
      >
        {state === 'copied' ? <CheckIcon aria-hidden /> : <Icon aria-hidden />}
        {state === 'copied' ? 'Copied' : label}
      </Button>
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
  copiedTitle = 'Link copied',
  copied = 'Paste it into Paste a link in the Levuche editor.',
  ...rest
}: CopyProps & { link: string }) {
  return (
    <CopyText
      text={link}
      fallback={fallback}
      label={label}
      copiedTitle={copiedTitle}
      copied={copied}
      icon={LinkIcon}
      attributes={{ 'data-component-link': link }}
      {...rest}
    />
  );
}
