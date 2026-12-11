/**
 * Public contact addresses, one for each purpose, so a message reaches the
 * right inbox. Each can be changed with its environment variable. Only
 * addresses on levuche.com are accepted (rollout checklist: every public
 * address uses @levuche.com); anything else falls back to the default.
 */
function levucheAddress(value: string | undefined): string | null {
  const address = value?.trim().toLowerCase();
  return address && /^[a-z0-9._+-]+@levuche\.com$/.test(address)
    ? address
    : null;
}

export const contact = {
  /** Questions about Levuche, an account or a page. */
  general:
    levucheAddress(process.env.NEXT_PUBLIC_CONTACT_EMAIL) ??
    'support@levuche.com',
  /** Personal data, the privacy and cookie policies, subprocessors. */
  privacy:
    levucheAddress(process.env.NEXT_PUBLIC_PRIVACY_EMAIL) ??
    'privacy@levuche.com',
  /** Security reports (the Security page and security.txt). */
  security:
    levucheAddress(process.env.NEXT_PUBLIC_SECURITY_EMAIL) ??
    'security@levuche.com',
  /** The terms, pack terms and creator rules. */
  legal:
    levucheAddress(process.env.NEXT_PUBLIC_LEGAL_EMAIL) ?? 'legal@levuche.com',
  /** Fees, refunds and payments. */
  billing:
    levucheAddress(process.env.NEXT_PUBLIC_BILLING_EMAIL) ??
    'billing@levuche.com',
  /** Copyright notices and takedown requests. */
  copyright:
    levucheAddress(process.env.NEXT_PUBLIC_COPYRIGHT_EMAIL) ??
    'copyright@levuche.com',
};

export type ContactPurpose = keyof typeof contact;

/** Which address each legal or trust page gives (see src/lib/legal.ts). */
const legalPageContact: Record<string, ContactPurpose> = {
  terms: 'legal',
  'seller-terms': 'legal',
  'buying-from-a-creator': 'legal',
  'creator-rules': 'legal',
  privacy: 'privacy',
  cookies: 'privacy',
  subprocessors: 'privacy',
  refunds: 'billing',
  fees: 'billing',
  copyright: 'copyright',
  security: 'security',
};

/** The address a legal or trust page gives; support for any other page. */
export function contactForLegalPage(slug: string): string {
  return contact[legalPageContact[slug] ?? 'general'];
}
