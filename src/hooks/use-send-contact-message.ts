'use client';

import { useTracking } from '@buildbase/sdk/tracking';
import { useMutation } from '@tanstack/react-query';
import { ApiError, postJson } from '@/lib/api';
import { goal } from '@/lib/goals';
import { solveChallenge, type PowChallenge } from '@/lib/solve-challenge';

export type ContactMessage = {
  name: string;
  email: string;
  message: string;
  /** The hidden field bots fill in; people leave it empty. */
  company?: string;
};

/** A message, with the Turnstile widget's token when the form shows one. */
export type ContactSend = ContactMessage & {
  turnstileToken?: string | null;
};

type Check =
  | { captcha: null }
  | { captcha: 'pow'; challenge: PowChallenge }
  | { captcha: 'turnstile'; siteKey: string }
  | { captcha: 'unsupported' };

/**
 * The answer to the form's spam check, when Buildbase asks for one. A fresh
 * challenge for every attempt, since each can be used once.
 */
async function spamCheck(): Promise<string | undefined> {
  const res = await fetch('/api/contact/challenge', { cache: 'no-store' });
  if (!res.ok) {
    const code = res.status === 429 ? 'rate_limited' : 'unavailable';
    throw new ApiError(code, res.status);
  }
  const check = (await res.json()) as Check;
  if (check.captcha === 'pow') return solveChallenge(check.challenge);
  // Turnstile's answer comes from the widget on the form; without one there
  // is nothing to send.
  if (check.captcha === 'turnstile')
    throw new ApiError('captcha_needed', 400);
  if (check.captcha === 'unsupported')
    throw new ApiError('captcha_failed', 400);
  return undefined;
}

/**
 * Sends the contact form to /api/contact, which passes it to Buildbase,
 * with the answer to the spam check when the form has one: the Turnstile
 * widget's token when the form shows it, otherwise the built-in check solved
 * here. A sent message
 * also counts as a `lead`, which Tracking & tags passes to the ad tags that
 * are attached (Meta's pixel sends it as Lead), only with the visitor's yes
 * to marketing cookies. Without the Buildbase provider, `track` does nothing.
 */
export function useSendContactMessage() {
  const { track } = useTracking();
  return useMutation({
    mutationKey: ['contact', 'send'],
    mutationFn: async ({ turnstileToken, ...message }: ContactSend) => {
      const captcha = turnstileToken || (await spamCheck());
      return postJson<{ ok: true }>('/api/contact', { ...message, captcha });
    },
    onSuccess: () => {
      goal('contact_sent');
      try {
        track('lead', { source: 'contact_form' });
      } catch {
        // A tag's error never turns a sent message into a failed one.
      }
    },
  });
}
