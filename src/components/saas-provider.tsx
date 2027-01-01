'use client';

import { ApiVersion } from '@buildbase/sdk';
import { SaaSOSProvider } from '@buildbase/sdk/react';
import {
  getAnalyticsConsent,
  setAnalyticsConsent,
} from '@buildbase/sdk/tracking';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { CookieBanner } from '@/components/cookie-banner';
import { NewRelicUser } from '@/components/new-relic-user';
import { useConsentCategories } from '@/hooks/use-consent-categories';
import { buildbase, isAuthConfigured } from '@/lib/buildbase-config';
import { answerFromSignal, type WithSignal } from '@/lib/privacy-signal';
import { isPrivatePath } from '@/lib/start/see-path';
import { keepNumbersOutOfLinks, type Tagged } from '@/lib/tag-links';

/**
 * The Buildbase provider, as `npx @buildbase/sdk init` writes it: sign-in
 * through Buildbase's hosted page, with the session kept in an httpOnly
 * cookie by /api/auth/*. Until the org and its sign-in client are set in the
 * environment the site renders without Buildbase instead of throwing.
 *
 * A private link's address is its key, so its page has none of this: no visit
 * is counted there, no tag loads, and nobody signs in.
 */
export function SaaSProvider({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  if (!isAuthConfigured || isPrivatePath(path)) return <>{children}</>;

  return (
    <SaaSOSProvider
      serverUrl={buildbase.serverUrl}
      version={ApiVersion.V1}
      orgId={buildbase.orgId}
      environment={buildbase.environment}
      // Web analytics stays off unless NEXT_PUBLIC_BUILDBASE_ANALYTICS=on,
      // so nothing is collected before the privacy and cookie pages say so.
      analytics={buildbase.analytics}
      // Loads the tags attached to this site's sign-in client in the
      // Buildbase console (Settings > Tracking & tags): GA4, Google Ads, the
      // Meta, LinkedIn, X and TikTok pixels and the rest. Google tags start
      // with cookies off; every other tag waits for the visitor's yes in the
      // cookie banner. With nothing attached, nothing loads.
      tracking={{}}
      // No full-screen "Redirecting..." / "Signing you in..." overlay. It
      // covered the whole page with a bare line of text in the middle, and
      // nothing took it down when someone came Back from the hosted page.
      // The header already waits on useSaaSAuth().isLoading instead.
      fullScreenLoader={false}
      // The cookie banner's link opens /cookies, so it says so (website#317).
      ui={{ messages: { cookieBanner: { privacy: 'Cookie policy' } } }}
      auth={{
        clientId: buildbase.clientId,
        redirectUrl: buildbase.redirectUrl,
        callbacks: {
          // Who is signed in? Answered by /api/auth/session from the cookie.
          getSession: async () => {
            const res = await fetch('/api/auth/session');
            return ((await res.json()) as { sessionId: string | null })
              .sessionId;
          },
          // Called with the ?code from the hosted sign-in page's redirect.
          handleAuthentication: async (code: string) => {
            const res = await fetch('/api/auth/token', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ code }),
            });
            const body = (await res.json().catch(() => ({}))) as {
              sessionId?: string;
              message?: string;
            };
            if (!res.ok || !body.sessionId) {
              throw new Error(
                `Sign-in failed (${res.status}): ${body.message ?? 'no session'}`
              );
            }
            return { sessionId: body.sessionId };
          },
          onSignOut: async () => {
            await fetch('/api/auth/signout', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: '{}',
            });
          },
        },
      }}
    >
      <PlainLinks />
      <PrivacySignal />
      {children}
      <ConsentBanner />
      <NewRelicUser />
    </SaaSOSProvider>
  );
}

/**
 * Inside the provider, so it runs before the provider's own effects, and
 * long before the tags have come.
 */
function PlainLinks() {
  useEffect(() => keepNumbersOutOfLinks(window as Tagged), []);
  return null;
}

/**
 * Answers the cookie question with a no for a browser that sends Global
 * Privacy Control (lib/privacy-signal.ts). Inside the provider for the same
 * reason as PlainLinks: the answer is there before any tag is. It is kept in
 * the bb_consent cookie, which the app reads too.
 */
function PrivacySignal() {
  useEffect(() => {
    const answer = answerFromSignal(
      navigator as WithSignal,
      getAnalyticsConsent()
    );
    if (answer) setAnalyticsConsent(answer, { source: 'browser_signal' });
  }, []);
  return null;
}

/**
 * Asks visitors first whenever something needs their consent: web analytics,
 * or a tag attached in the console. It shows once, remembers the answer in
 * the bb_consent cookie, and "Cookie settings" in the footer opens it again.
 * It asks only about the kinds of tag that are really on the page, so the
 * Marketing switch appears once an ad pixel is attached. Its look is ours:
 * see components/cookie-banner.tsx.
 */
function ConsentBanner() {
  const categories = useConsentCategories();
  if (categories.length === 0) return null;
  return <CookieBanner categories={categories} />;
}
