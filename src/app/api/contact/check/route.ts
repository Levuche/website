import { NextResponse } from 'next/server';
import { contactCheck, contactFormBase } from '@/lib/contact-form-server';
import { rateLimited } from '@/lib/rate-limit';

/**
 * Which spam check the contact form shows, asked once when the page opens:
 * `{ captcha: 'turnstile', siteKey }` draws Cloudflare Turnstile on the form,
 * `{ captcha: 'pow' }` and `{ captcha: null }` show nothing (the built-in
 * check is solved on send, through /api/contact/challenge). The site key is
 * public; the form's id stays on the server.
 */
export const dynamic = 'force-dynamic';

const noStore = { headers: { 'Cache-Control': 'no-store' } };

export async function GET(request: Request) {
  const limited = await rateLimited(request, 'CONTACT_LIMITER', 'check');
  if (limited) return limited;
  const base = contactFormBase();
  if (!base) return NextResponse.json({ captcha: null }, noStore);
  try {
    return NextResponse.json(await contactCheck(base), noStore);
  } catch {
    return NextResponse.json(
      { error: 'unavailable' },
      { status: 502, ...noStore }
    );
  }
}
