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

/** The header's own words, for a page in another language. */
export type AuthWords = { logIn: string; dashboard: string };
const WORDS: AuthWords = { logIn: 'Log in', dashboard: 'Dashboard' };

/**
 * The header's actions. Signed out: "Log in", for someone who already has
 * an account, and "Get started", for someone new. Both open Buildbase's
 * hosted page (it signs people in, and new people up) and come back to the
 * dashboard; Buildbase's SDK has no way to open it on one or the other.
 * Signed in: the "Dashboard" button only. Signing out is in the app's
 * account menu; the sign-in is shared, so that signs out of this site too.
 * Until sign-in is set up in the environment, both are plain links to the
 * dashboard.
 *
 * While the browser is still asking whether someone is signed in, the
 * header shows Log in and Get started, real links in the server HTML, and
 * swaps Get started for Dashboard if the answer is signed in (website#366,
 * owner, 13 Dec 2026; it replaces the spinner placeholder set on 2 Dec).
 * Signed in, an invisible "Log in" (`LogInPlace`) keeps the link's place,
 * so nothing in the header moves. Below `sm` Log in is in Menu instead
 * (`LogInMenuItem`), so the header stays one row on phones.
 *
 * `signedOut={false}` leaves the signed-out button out, for a page whose
 * own Get started is in view right below the header (the home page's
 * hero), so the screen offers it once; Log in stays. There,
 * `maybeSignedIn` (the request carried a session cookie) decides whether
 * to keep Dashboard's place while sign-in is checked: an empty, invisible
 * space of the button's size (`ActionSpace`), so the links don't jump when
 * Dashboard appears. A visitor with no cookie can't turn out signed in, so
 * theirs keeps none.
 */
export function AuthButtons({
  signedOut = true,
  maybeSignedIn = true,
  words = WORDS,
}: {
  signedOut?: boolean;
  maybeSignedIn?: boolean;
  words?: AuthWords;
}) {
  if (!isAuthConfigured) {
    return (
      <Actions
        logIn={<LogInLink className={LOG_IN_ROW} label={words.logIn} />}
        action={
          signedOut ? (
            <GetStarted label={<ActionLabel text="Get started" />} />
          ) : null
        }
      />
    );
  }
  return (
    <AuthButtonsInner
      signedOut={signedOut}
      maybeSignedIn={maybeSignedIn}
      words={words}
    />
  );
}

function AuthButtonsInner({
  signedOut,
  maybeSignedIn,
  words,
}: {
  signedOut: boolean;
  maybeSignedIn: boolean;
  words: AuthWords;
}) {
  const { isAuthenticated, isLoading } = useSaaSAuth();
  // An affiliate's code goes along into the app.
  const dashboardHref = useReferralHref(appUrl);

  if (isAuthenticated) {
    return (
      <Actions
        logIn={<LogInPlace label={words.logIn} />}
        action={
          <a href={dashboardHref} className={buttonVariants()}>
            <ActionLabel text={words.dashboard} />
          </a>
        }
      />
    );
  }
  // Signed out, or not known yet (the session check, or the sign-in code
  // coming back): Log in and Get started, real links. Pressed before the
  // check answers, they go to the dashboard (website#366).
  const logIn = <LogInLink className={LOG_IN_ROW} label={words.logIn} />;
  if (signedOut) {
    return (
      <Actions
        logIn={logIn}
        action={<GetStarted label={<ActionLabel text="Get started" />} />}
      />
    );
  }
  return (
    <Actions
      logIn={logIn}
      action={isLoading && maybeSignedIn ? <ActionSpace /> : null}
    />
  );
}

/** Log in and the one button, side by side and a little closer together. */
function Actions({ logIn, action }: { logIn: ReactNode; action: ReactNode }) {
  return (
    <span className="flex items-center gap-x-3 sm:gap-x-4">
      {logIn}
      {action}
    </span>
  );
}

/** Log in on the header's row: like the links, a little bolder. */
const LOG_IN_ROW =
  'text-lv-text-2 hover:text-lv-text font-semibold no-underline max-sm:hidden';

/**
 * Holds Log in's place on the row, exactly as wide, once someone is signed
 * in, so Dashboard appearing moves nothing. Hidden and not focusable.
 */
function LogInPlace({ label }: { label: string }) {
  return (
    <span aria-hidden className={cn(LOG_IN_ROW, 'invisible')}>
      {label}
    </span>
  );
}

/**
 * Log in as an item in the header's Menu, which phones only show (from
 * `sm` it is on the row, in `AuthButtons`). Signed in, the Menu has no
 * Log in; pressed while sign-in is still checked, it goes to the dashboard.
 */
export function LogInMenuItem({ label = WORDS.logIn }: { label?: string }) {
  if (!isAuthConfigured) return <MenuItem label={label} />;
  return <LogInMenuItemWithBuildbase label={label} />;
}

function LogInMenuItemWithBuildbase({ label }: { label: string }) {
  const { isAuthenticated } = useSaaSAuth();
  return isAuthenticated ? null : <MenuItem label={label} />;
}

function MenuItem({ label }: { label: string }) {
  return (
    <li className="sm:hidden">
      <LogInLink
        label={label}
        className="text-lv-text hover:bg-lv-surface-2 rounded-tile block px-3 py-2.5 font-semibold no-underline"
      />
    </li>
  );
}

/**
 * The Log in link: opens Buildbase's hosted page and comes back to the
 * dashboard. It is a link to /dashboard underneath (the app sends someone
 * signed out to the same page), so it works before the page's script has
 * loaded, while sign-in is checked, and with sign-in not set up. Buildbase
 * counts the sign-in itself, so no goal is sent here.
 */
type LogInProps = { className?: string; label: string };

function LogInLink({ className, label }: LogInProps) {
  if (!isAuthConfigured) {
    return (
      <Link href={DASHBOARD_PATH} prefetch={false} className={className}>
        {label}
      </Link>
    );
  }
  return <LogInLinkWithBuildbase className={className} label={label} />;
}

function LogInLinkWithBuildbase({ className, label }: LogInProps) {
  const { isAuthenticated, isLoading, signIn } = useSaaSAuth();
  return (
    <a
      href={DASHBOARD_PATH}
      className={className}
      onClick={(event) => {
        // Signed in, or not known yet: the link itself goes to the dashboard.
        if (isAuthenticated || isLoading) return;
        event.preventDefault();
        signIn(DASHBOARD_PATH).catch((error: unknown) => {
          console.error('Sign-in refused:', error);
        });
      }}
    >
      {label}
    </a>
  );
}

/**
 * The action's words, with every other label it can show laid invisibly in
 * the same spot, so the button is always as wide as the longest. Those are
 * drawn by CSS from `data-label`, so the button's text is its own words only,
 * not "Get startedDashboard" (website#356).
 */
function ActionLabel({ text }: { text?: string }) {
  return (
    <span className="grid justify-items-center">
      {text ? <span className="col-start-1 row-start-1">{text}</span> : null}
      {ACTION_LABELS.map((label) => (
        <span
          key={label}
          aria-hidden
          data-label={label}
          className="invisible col-start-1 row-start-1 after:content-[attr(data-label)]"
        />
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
