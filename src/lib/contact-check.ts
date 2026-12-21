/**
 * Which spam check the Contact form in Buildbase asks for, read from the
 * form's public description (`GET /api/forms/public/<org>/<form>`; docs:
 * Forms > Custom forms > Captcha in your own UI). The form's id stays on the
 * server; the browser only learns which check to run.
 *
 * - `null`: no check, the message goes as it is.
 * - `pow`: Buildbase's Built-in check. Nothing shows; the browser fetches a
 *   challenge from /api/contact/challenge and solves it before sending.
 * - `turnstile`: Cloudflare Turnstile with the form's own site key. The
 *   widget shows on the form and its token goes on as the answer.
 * - `unsupported`: hCaptcha or reCAPTCHA, which this site doesn't draw.
 */
export type ContactCheck =
  | { captcha: null }
  | { captcha: 'pow' }
  | { captcha: 'turnstile'; siteKey: string }
  | { captcha: 'unsupported' };

type Widget = { widget?: unknown; siteKey?: unknown } | null | undefined;

/** A Turnstile site key: letters, digits, `_` and `-`, never a secret. */
const SITE_KEY = /^[0-9A-Za-z_-]{10,100}$/;

/**
 * Reads the check from the form's public description. Buildbase has answered
 * both with the form at the top and wrapped in `data`, so both are read.
 */
export function readContactCheck(form: unknown): ContactCheck {
  const body = (form ?? {}) as {
    captcha?: Widget;
    data?: { captcha?: Widget };
  };
  const captcha = body.captcha ?? body.data?.captcha;
  const widget = captcha?.widget;
  if (!widget) return { captcha: null };
  if (widget === 'pow') return { captcha: 'pow' };
  if (widget === 'turnstile') {
    const siteKey =
      typeof captcha?.siteKey === 'string' ? captcha.siteKey.trim() : '';
    // A Turnstile form without a usable key can't be sent from this site.
    return SITE_KEY.test(siteKey)
      ? { captcha: 'turnstile', siteKey }
      : { captcha: 'unsupported' };
  }
  return { captcha: 'unsupported' };
}
