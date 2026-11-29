// Server-side Buildbase client, as `npx @buildbase/sdk init` writes it.
// Import from here in route handlers and server components only.
import BuildBase from '@buildbase/sdk';
import { sessionCookieName } from '@levuche/kit/server';
import { cookies } from 'next/headers';
import { buildbase } from '@/lib/buildbase-config';

// The cookie that carries the signed-in visitor's session id, named by
// @levuche/kit as the Levuche app names it. A development environment has
// its own, so a development and a production build don't read each other's
// session.
export const SESSION_COOKIE_NAME = sessionCookieName(buildbase.environment);

export const { exchangeCode } = BuildBase({
  serverUrl: buildbase.serverUrl,
  // Empty until .env.local is filled in: `next build` still succeeds, and the
  // first call throws an error that names NEXT_PUBLIC_BUILDBASE_ORG_ID.
  orgId: buildbase.orgId,
  environment: buildbase.environment,
  getSessionId: async () => {
    const c = await cookies();
    return c.get(SESSION_COOKIE_NAME)?.value ?? null;
  },
});

/**
 * Ends a session at Buildbase (`POST /api/v1/public/logout`), so the session
 * id stops working on every Levuche site, the app included, even in a copy
 * of the cookie a browser kept. The SDK's `signOut()` revokes it from the
 * browser too, but clears its own state even when that call fails, so the
 * sign-out route ends it again here, as the app's does. Idempotent. Never
 * throws: signing out must still clear the cookie.
 */
export async function endSession(id: string): Promise<boolean> {
  if (!buildbase.orgId || !id) return false;
  try {
    const res = await fetch(`${buildbase.serverUrl}/api/v1/public/logout`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-session-id': id },
      body: '{}',
      signal: AbortSignal.timeout(5000),
    });
    if (res.ok) return true;
    // Status only: the session id is a credential and never goes in a log.
    console.error(
      JSON.stringify({
        message: 'Buildbase did not end the session',
        status: res.status,
      })
    );
  } catch (error) {
    console.error(
      JSON.stringify({
        message: 'Buildbase did not end the session',
        error: error instanceof Error ? error.name : 'unknown',
      })
    );
  }
  return false;
}
