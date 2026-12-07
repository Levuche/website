'use client';

import { useId, useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { NOTE_MAX } from '@/lib/docs-feedback';
import { cn } from '@/lib/utils';

type State = 'idle' | 'sending' | 'sent' | 'closed' | 'busy' | 'failed';

const SAID: Record<Exclude<State, 'idle' | 'sending'>, string> = {
  sent: 'Thanks for your answer.',
  closed: 'Answers aren’t open yet. Nothing was sent.',
  busy: 'Too many answers just now. Try again in a minute.',
  failed: 'Your answer didn’t send. Try again.',
};

/**
 * "Was this helpful?" at the foot of a doc or a section's page (#214): Yes
 * or No and an optional note. A plain form post, so it works with no
 * scripts (the answer lands on /docs/feedback); with scripts it is sent in
 * place and the thanks shows here. Nothing personal is asked.
 */
export function DocFeedback({ page }: { page: string }) {
  const [state, setState] = useState<State>('idle');
  const noteId = useId();

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    const data = new FormData(event.currentTarget, submitter);
    setState('sending');
    try {
      const res = await fetch('/api/docs-feedback', {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: new URLSearchParams(
          [...data.entries()].filter(
            (entry): entry is [string, string] => typeof entry[1] === 'string'
          )
        ),
      });
      const body = (await res.json().catch(() => ({}))) as { error?: string };
      if (res.ok) setState('sent');
      else if (body.error === 'closed' || res.status === 503)
        setState('closed');
      else if (res.status === 429) setState('busy');
      else setState('failed');
    } catch {
      setState('failed');
    }
  }

  // One status line that stays in the page from the start, so a screen
  // reader announces each change to it, the thanks included.
  return (
    <div
      className="border-lv-border flex flex-col gap-3 border-t pt-6"
      data-doc-feedback
    >
      {state !== 'sent' && (
        <form action="/api/docs-feedback" method="post" onSubmit={onSubmit}>
          <fieldset className="m-0 flex flex-col gap-3 border-0 p-0">
            <legend className="text-lead m-0 p-0 font-bold">
              Was this page helpful?
            </legend>
            <input type="hidden" name="page" value={page} />
            {/* Left empty by people; bots fill it. */}
            <div aria-hidden="true" className="hidden">
              <label>
                Company
                <input
                  type="text"
                  name="company"
                  tabIndex={-1}
                  autoComplete="off"
                />
              </label>
            </div>
            <details className="text-lv-text-2">
              <summary className="text-lv-link cursor-pointer font-semibold">
                Add a note (optional)
              </summary>
              <div className="flex flex-col gap-1.5 pt-3">
                <Label htmlFor={noteId}>What was missing or unclear?</Label>
                <Textarea
                  id={noteId}
                  name="note"
                  rows={3}
                  maxLength={NOTE_MAX}
                />
                <p className="text-small m-0">
                  Please don’t include anything personal. We read every note but
                  can’t reply to it.
                </p>
              </div>
            </details>
            <div className="flex flex-wrap gap-3">
              <Button
                type="submit"
                name="helpful"
                value="yes"
                variant="outline"
                disabled={state === 'sending'}
              >
                Yes
              </Button>
              <Button
                type="submit"
                name="helpful"
                value="no"
                variant="outline"
                disabled={state === 'sending'}
              >
                No
              </Button>
            </div>
          </fieldset>
        </form>
      )}
      <p
        role="status"
        className={cn(
          'm-0',
          state === 'sent' ? 'text-lv-text font-semibold' : 'text-lv-text-2',
          state === 'idle' && 'sr-only'
        )}
      >
        {state === 'sending' ? 'Sending…' : state === 'idle' ? '' : SAID[state]}
      </p>
    </div>
  );
}
