'use client';

import { useSaaSAuth } from '@buildbase/sdk/react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { useReferralHref } from '@/components/referral-capture';
import { buttonVariants } from '@/components/ui/button';
import { isAuthConfigured } from '@/lib/buildbase-config';
import { goal } from '@/lib/goals';
import { appUrl } from '@/lib/site';
import { cn } from '@/lib/utils';

/** Where sign-up and sign-in come back to: it sends them to the dashboard. */
const DASHBOARD_PATH = '/dashboard';

/**
 * The words the header's one action can show. Both are as wide as the
 * longest of them and as tall as a button, so nothing in the header moves
 * when Get started turns into Dashboard.
 */
const ACTION_LABELS = ['Get started', 'Dashboard'] as const;

/**
 * The header's one action. Signed out: "Get started", which opens
 * Buildbase's hosted page (sign up, or sign in for someone who has an
 * account) and comes back to the dashboard. Signed in: the "Dashboard"
 * button. Signing out is in the app's account menu; the sign-in is shared,
 * so that signs out of this site too. Until sign-in is set up in the
 * environment, "Get started" is a plain link to the dashboard.
 *
 * While the browser is still asking whether someone is signed in, the
 * header shows Get started, a real link in the server HTML, and swaps it
 * for Dashboard if the answer is signed in (website#366, owner, 13 Dec
 * 2026; it replaces the spinner placeholder set on 2 Dec).
 *
 * `signedOut={false}` leaves the signed-out button out, for a page whose
 * own Get started is in view right below the header (the home page's
 * hero), so the screen offers it once. There, `maybeSignedIn` (the request
 * carried a session cookie) decides whether to keep Dashboard's place
 * while sign-in is checked: an empty, invisible space of the button's size
 * (`ActionSpace`), so the links don't jump when Dashboard appears. A
 * visitor with no cookie can't turn out signed in, so theirs keeps none.
 */
export function AuthButtons({
  signedOut = true,
  maybeSignedIn = true,
}: {
  signedOut?: boolean;
  maybeSignedIn?: boolean;
}) {
  if (!isAuthConfigured) {
    return signedOut ? (
      <GetStarted label={<ActionLabel text="Get started" />} />
    ) : null;
  }
  return (
    <AuthButtonsInner signedOut={signedOut} maybeSignedIn={maybeSignedIn} />
  );
}

function AuthButtonsInner({
  signedOut,
  maybeSignedIn,
}: {
  signedOut: boolean;
  maybeSignedIn: boolean;
}) {
  const { isAuthenticated, isLoading } = useSaaSAuth();
  // An affiliate's code goes along into the app.
  const dashboardHref = useReferralHref(appUrl);

  if (isAuthenticated) {
    return (
      <a href={dashboardHref} className={buttonVariants()}>
        <ActionLabel text="Dashboard" />
      </a>
    );
  }
  // Signed out, or not known yet (the session check, or the sign-in code
  // coming back): Get started, a real link. Pressed before the check
  // answers, it goes to the dashboard (website#366).
  if (signedOut) {
    return <GetStarted label={<ActionLabel text="Get started" />} />;
  }
  return isLoading && maybeSignedIn ? <ActionSpace /> : null;
}

/**
 * The action's words, with every other label it can show laid invisibly in
 * the same spot, so the button is always as wide as the longest.
 */
function ActionLabel({ text }: { text?: string }) {
  return (
    <span className="grid justify-items-center">
      {text ? <span className="col-start-1 row-start-1">{text}</span> : null}
      {ACTION_LABELS.map((label) => (
        <span
          key={label}
          aria-hidden
          className="invisible col-start-1 row-start-1"
        >
          {label}
        </span>
      ))}
    </span>
  );
}

/**
 * Dashboard's place on a page with no header Get started (home), while
 * sign-in is checked for a visitor who may be signed in: empty space
 * exactly as big as the button, with nothing to see, read or press.
 */
function ActionSpace() {
  return (
    <span
      aria-hidden
      data-testid="header-action-space"
      className={cn(buttonVariants(), 'invisible')}
    >
      <ActionLabel />
    </span>
  );
}

type GetStartedProps = {
  className?: string;
  size?: 'default' | 'lg';
  variant?: 'default' | 'accent' | 'outline';
  label?: ReactNode;
  /** An example's `<category>/<slug>`: the new page starts from it. */
  example?: string;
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
  example,
}: GetStartedProps) {
  const classes = cn(buttonVariants({ size, variant }), className);
  const href = useReferralHref(
    example
      ? `${DASHBOARD_PATH}?${new URLSearchParams({ example })}`
      : DASHBOARD_PATH
  );
  const props = () => ({
    page: window.location.pathname,
    ...(example ? { example } : {}),
  });
  if (!isAuthConfigured) {
    return (
      <Link
        href={href}
        prefetch={false}
        className={classes}
        onClick={() => goal('get_started', props())}
      >
        {label}
      </Link>
    );
  }
  return (
    <GetStartedWithBuildbase
      classes={classes}
      label={label}
      href={href}
      props={props}
    />
  );
}

function GetStartedWithBuildbase({
  classes,
  label,
  href,
  props,
}: {
  classes: string;
  label: ReactNode;
  /** /dashboard, with the affiliate's ?ref= when there is one. */
  href: string;
  /** The get_started goal's details: the page, and the example if any. */
  props: () => Record<string, string>;
}) {
  const { isAuthenticated, isLoading, signIn } = useSaaSAuth();
  return (
    <a
      href={href}
      className={classes}
      onClick={(event) => {
        goal('get_started', props());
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
