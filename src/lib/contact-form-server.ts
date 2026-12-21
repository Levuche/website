import { environmentId } from '@buildbase/sdk';
import { buildbase } from '@/lib/buildbase-config';
import { readContactCheck, type ContactCheck } from '@/lib/contact-check';

/** The Contact form's public id in Buildbase; it never leaves the server. */
const FORM_ID = process.env.BUILDBASE_CONTACT_FORM_ID?.trim() ?? '';

/**
 * The address of the Contact form's public description, or null when this
 * build has no Buildbase form (the CI build): then no check is needed.
 */
export function contactFormBase(): string | null {
  if (!FORM_ID || !/^[0-9a-f]{24}$/i.test(buildbase.orgId)) return null;
  const org = environmentId(buildbase.orgId, buildbase.environment);
  return `${buildbase.serverUrl.replace(/\/$/, '')}/api/forms/public/${org}/${encodeURIComponent(FORM_ID)}`;
}

/** Which check the Contact form asks for. Throws when Buildbase can't say. */
export async function contactCheck(base: string): Promise<ContactCheck> {
  const form = await fetch(base, {
    cache: 'no-store',
    signal: AbortSignal.timeout(10_000),
  }).then((r) => {
    if (!r.ok) throw new Error(`form ${r.status}`);
    return r.json();
  });
  return readContactCheck(form);
}
