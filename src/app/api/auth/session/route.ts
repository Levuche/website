// The SDK asks this route on every page load whether someone is signed in.
// It only reads this site's cookie and never calls Buildbase, so it has no
// rate limit (a limit here would sign people out of the page mid-browse).
import { NextRequest, NextResponse } from 'next/server';

import { clearHostOnlyCookie, sessionIdsIn } from '@/lib/session-cookie';

export async function GET(request: NextRequest) {
  // A browser that signed in before the cookie was shared may hold two: the
  // old one for this host only, sent first because it is older, and the
  // shared one. The shared one is the current session.
  const ids = sessionIdsIn(request);
  const response = NextResponse.json({ sessionId: ids.at(-1) ?? null });
  // Drop the old per-host copy, so the app and this site read the same one.
  if (ids.length) clearHostOnlyCookie(response, request);
  return response;
}
