// Ends the session at Buildbase and clears the session cookie, on this site
// and the Levuche app. The SDK calls it on sign-out.
import { refuseCrossSiteAuthPost } from '@buildbase/sdk';
import { NextRequest, NextResponse } from 'next/server';

import { endSession } from '@/lib/buildbase';
import { rateLimited } from '@/lib/rate-limit';
import { clearSessionCookie, sessionIdsIn } from '@/lib/session-cookie';

export async function POST(request: NextRequest) {
  // Only this app's own JSON call: another site must not sign the visitor out.
  const refused = refuseCrossSiteAuthPost(request);
  if (refused) return refused;
  const limited = await rateLimited(request, 'AUTH_LIMITER', 'signout');
  if (limited) return limited;
  // Every copy the browser sent, the old per-host one included.
  await Promise.all(sessionIdsIn(request).map((id) => endSession(id)));
  const response = NextResponse.json({ success: true });
  clearSessionCookie(response, request);
  return response;
}
