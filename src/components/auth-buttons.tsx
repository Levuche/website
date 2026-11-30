'use client';

import { useSaaSAuth } from '@buildbase/sdk/react';
import Link from 'next/link';
import { useReferralHref } from '@/components/referral-capture';
import { buttonVariants } from '@/components/ui/button';
import { isAuthConfigured } from '@/lib/buildbase-config';
import { goal } from '@/lib/goals';
import { appUrl } from '@/lib/site';
import { cn } from '@/lib/utils';

/** Where sign-up and sign-in come back to: it sends them to the dashboard. */
const DASHBOARD_PATH = '/dashboard';

/**
 * The header's one action. Signed out: "Get started", which opens
 * Buildbase's hosted page (sign up, or sign in for someone who has an
 * account) and comes back to the dashboard. Signed in: the "Dashboard"
 * button. Signing out is in the app's account menu; the sign-in is shared,
 * so that signs out of this site too. Until sign-in is set up in the
 * environment, "Get started" is a plain link to the dashboard.
 *
 * `signedOut={false}` leaves the signed-out button out, for a page whose
 * own Get started is in view right below the header (the home page's
 * hero), so the screen offers it once.
 */
export function AuthButtons({ signedOut = true }: { signedOut?: boolean }) {
  if (!isAuthConfigured) return signedOut ? <GetStarted /> : null;
  return <AuthButtonsInner signedOut={signedOut} />;
}

function AuthButtonsInner({ signedOut }: { signedOut: boolean }) {
  const { isAuthenticated } = useSaaSAuth();
  // An affiliate's code goes along into the app.
  const dashboardHref = useReferralHref(appUrl);

  if (isAuthenticated) {
    return (
      <a href={dashboardHref} className={buttonVariants()}>
        Dashboard
      </a>
    );
  }
  return signedOut ? <GetStarted /> : null;
}

type GetStartedProps = {
  className?: string;
  size?: 'default' | 'lg';
  variant?: 'default' | 'accent' | 'outline';
  label?: string;
};

/**
 * "Get started": opens Buildbase's hosted page, where a new creator signs up,
 * and lands them in the dashboard. Someone already signed in goes straight to
 * the dashboard. It is a link to /dashboard underneath, so it still works
 * before the page's script has loaded or with sign-in not set up.
 */
export function GetStarted({
  className,
  size = 'default',
  variant = 'default',
  label = 'Get started',
}: GetStartedProps) {
  const classes = cn(buttonVariants({ size, variant }), className);
  const href = useReferralHref(DASHBOARD_PATH);
  if (!isAuthConfigured) {
    return (
      <Link
        href={href}
        prefetch={false}
        className={classes}
        onClick={() => goal('get_started', { page: window.location.pathname })}
      >
        {label}
      </Link>
    );
  }
  return (
    <GetStartedWithBuildbase classes={classes} label={label} href={href} />
  );
}

function GetStartedWithBuildbase({
  classes,
  label,
  href,
}: {
  classes: string;
  label: string;
  /** /dashboard, with the affiliate's ?ref= when there is one. */
  href: string;
}) {
  const { isAuthenticated, isLoading, signIn } = useSaaSAuth();
  return (
    <a
      href={href}
      className={classes}
      onClick={(event) => {
        goal('get_started', { page: window.location.pathname });
        // Signed in, or not known yet: the link itself goes to the dashboard.
        if (isAuthenticated || isLoading) return;
        event.preventDefault();
        signIn(href).catch((error: unknown) => {
          console.error('Sign-in refused:', error);
        });
      }}
    >
      {label}
    </a>
  );
}
