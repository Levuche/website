import { contact } from '@/lib/contact';
import { absoluteUrl } from '@/lib/site';

export const dynamic = 'force-static';

/**
 * /.well-known/security.txt (RFC 9116). The contact is security@levuche.com
 * unless NEXT_PUBLIC_SECURITY_EMAIL names another levuche.com address.
 */
/**
 * A fixed date, as RFC 9116 means it (website#360): review this file and
 * move the date on by a year before it passes.
 */
const SECURITY_TXT_EXPIRES = '2027-12-01T00:00:00.000Z';

export function GET() {
  const body = [
    `Contact: mailto:${contact.security}`,
    `Expires: ${SECURITY_TXT_EXPIRES}`,
    'Preferred-Languages: en',
    `Canonical: ${absoluteUrl('/.well-known/security.txt')}`,
    `Policy: ${absoluteUrl('/security')}`,
    '',
  ].join('\n');
  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
