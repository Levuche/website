'use client';

import { CheckIcon } from 'lucide-react';
import { useId, useState } from 'react';
import { Turnstile } from '@/components/turnstile';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useContactCheck } from '@/hooks/use-contact-check';
import {
  useSendContactMessage,
  type ContactMessage,
} from '@/hooks/use-send-contact-message';
import { ApiError } from '@/lib/api';

const MESSAGES: Record<string, string> = {
  invalid_fields: 'Please add your name, a valid email and a message.',
  rate_limited: 'Too many messages just now. Please try again in a minute.',
  not_configured:
    'The form isn’t open yet. Please email us at the address above.',
  captcha_failed:
    'We couldn’t check that you’re not a bot. Please try again, or email us.',
  email_refused: 'Please use a different email address.',
  captcha_needed: 'Please finish the check above, then send your message.',
  captcha_unavailable:
    'The check that you’re not a bot didn’t load. Please reload the page, or email us.',
};

/**
 * The contact form. It posts to /api/contact, which hands the message to
 * the Contact form in Buildbase. When that form uses Cloudflare Turnstile,
 * the "Verify you are human" check shows above the button and its token goes
 * with the message; with the built-in check nothing shows.
 */
export function ContactForm() {
  const id = useId();
  const send = useSendContactMessage();
  const check = useContactCheck();
  const checkData = check.data;
  const siteKey =
    checkData?.captcha === 'turnstile' ? checkData.siteKey : null;
  const [token, setToken] = useState<string | null>(null);
  // A token works once: after a failed send, the widget asks for a new one.
  const [resetKey, setResetKey] = useState(0);
  const [localError, setLocalError] = useState<string | null>(null);

  if (send.isSuccess) {
    return (
      <Alert variant="success" className="text-body p-5">
        <CheckIcon aria-hidden />
        <AlertDescription>
          Thanks, your message is on its way. We’ll reply by email.
        </AlertDescription>
      </Alert>
    );
  }

  const error = localError
    ? MESSAGES[localError]
    : send.error
      ? ((send.error instanceof ApiError && MESSAGES[send.error.code]) ??
        'Your message didn’t send. Please try again, or email us instead.')
      : null;

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        const fields = Object.fromEntries(
          new FormData(event.currentTarget).entries()
        ) as ContactMessage;
        if (siteKey && !token) {
          setLocalError('captcha_needed');
          return;
        }
        setLocalError(null);
        send.mutate(
          { ...fields, turnstileToken: token },
          {
            onError: () => {
              if (siteKey) setResetKey((n) => n + 1);
            },
          }
        );
      }}
      className="flex flex-col gap-4"
    >
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor={`${id}-name`}>Name</FieldLabel>
          <Input
            id={`${id}-name`}
            name="name"
            required
            maxLength={200}
            autoComplete="name"
          />
        </Field>
        <Field>
          <FieldLabel htmlFor={`${id}-email`}>Email</FieldLabel>
          <Input
            id={`${id}-email`}
            name="email"
            type="email"
            required
            maxLength={320}
            autoComplete="email"
          />
        </Field>
        <Field>
          <FieldLabel htmlFor={`${id}-message`}>Message</FieldLabel>
          <Textarea
            id={`${id}-message`}
            name="message"
            required
            rows={6}
            maxLength={5000}
          />
        </Field>
      </FieldGroup>
      {/* Left empty by people; bots tend to fill it. */}
      <div aria-hidden className="hidden">
        <label htmlFor={`${id}-company`}>Company</label>
        <input
          id={`${id}-company`}
          name="company"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>
      {siteKey && (
        <Turnstile
          siteKey={siteKey}
          resetKey={resetKey}
          onToken={(next) => {
            setToken(next);
            if (next) setLocalError(null);
          }}
          onUnavailable={() => setLocalError('captcha_unavailable')}
        />
      )}
      {error && <Alert variant="destructive">{error}</Alert>}
      <Button
        type="submit"
        loading={send.isPending}
        className="self-start px-6"
      >
        {send.isPending ? 'Sending…' : 'Send message'}
      </Button>
    </form>
  );
}
