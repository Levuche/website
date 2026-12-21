import { NextResponse } from 'next/server';
import { contactCheck, contactFormBase } from '@/lib/contact-form-server';
import { rateLimited } from '@/lib/rate-limit';

/**
 * The contact form's spam check, asked for on each send. When the Contact
 * form in Buildbase has **Require a captcha** on with the **Built-in check**
 * (Forms > Spam protection), this hands the browser a fresh proof-of-work
 * challenge to solve; /api/contact passes the answer on as `_captcha`.
 * The form's id stays on the server.
 *
 * Answers `{ captcha: null }` when no check is needed, `{ captcha: 'pow',
 * challenge }` for the built-in check, `{ captcha: 'turnstile', siteKey }`
 * when the form uses Cloudflare Turnstile (the browser sends the widget's
 * token instead), and `{ captcha: 'unsupported' }` for hCaptcha or
 * reCAPTCHA, which this site doesn't draw.
 */
export const dynamic = 'force-dynamic';

const noStore = { headers: { 'Cache-Control': 'no-store' } };

export async function GET(request: Request) {
  const limited = await rateLimited(request, 'CONTACT_LIMITER', 'challenge');
  if (limited) return limited;
  const base = contactFormBase();
  if (!base) return NextResponse.json({ captcha: null }, noStore);

  try {
    const check = await contactCheck(base);
    if (check.captcha !== 'pow') return NextResponse.json(check, noStore);

    const res = await fetch(`${base}/challenge`, {
      cache: 'no-store',
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) throw new Error(`challenge ${res.status}`);
    const challenge = await res.json();
    return NextResponse.json({ captcha: 'pow', challenge }, noStore);
  } catch {
    return NextResponse.json(
      { error: 'unavailable' },
      { status: 502, ...noStore }
    );
  }
}
