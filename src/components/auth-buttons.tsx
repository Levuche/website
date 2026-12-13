'use client';

import { useSaaSAuth } from '@buildbase/sdk/react';
import { Loader2 } from 'lucide-react';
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
 * The words the header's one action can show. Every state of it (checking,
 * Get started, Dashboard) is as wide as the longest of them and as tall as
 * a button, so nothing in the header moves when sign-in answers.
 */
const ACTION_LABELS = ['Get started', 'Dashboard'] as const;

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
 * While the browser is still asking whether someone is signed in, a greyed
 * placeholder of the same size holds the button's place (`ActionLoading`)
 * and an invisible "Log in" holds the link's, unless the request had no
 * session cookie (`maybeSignedIn={false}`): that visitor gets both straight
 * away. Signed in, the invisible "Log in" stays, so nothing in the header
 * moves when sign-in answers. Below `sm` Log in is in Menu instead
 * (`LogInMenuItem`), so the header stays one row on phones.
 *
 * `signedOut={false}` leaves the signed-out button out, for a page whose
 * own Get started is in view right below the header (the home page's
 * hero), so the screen offers it once; Log in stays. There,
 * `maybeSignedIn` (the request carried a session cookie) decides whether
 * to hold the button's place at all: a visitor with no cookie can't turn
 * out signed in, so their header has no placeholder to take away.
 */
export function AuthButtons({
  signedOut = true,
  maybeSignedIn = true,
}: {
  signedOut?: boolean;
  maybeSignedIn?: boolean;
}) {
  if (!isAuthConfigured) {
    return (
      <Actions
        logIn={<LogInLink className={LOG_IN_ROW} />}
        action={
          signedOut ? (
            <GetStarted label={<ActionLabel text="Get started" />} />
          ) : null
        }
      />
    );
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
      <Actions
        logIn={<LogInPlace />}
        action={
          <a href={dashboardHref} className={buttonVariants()}>
            <ActionLabel text="Dashboard" />
          </a>
        }
      />
    );
  }
  // Not known yet (the session check, or the sign-in code coming back), or
  // on the way to the hosted sign-in page. A request with no session cookie
  // can only be signed out, so it gets Log in and Get started, real links,
  // at once instead of the placeholders (website#366); pressed before the
  // check answers, the links go to the dashboard.
  if (isLoading && maybeSignedIn) {
    return <Actions logIn={<LogInPlace />} action={<ActionLoading />} />;
  }
  return (
    <Actions
      logIn={<LogInLink className={LOG_IN_ROW} />}
      action={
        signedOut ? (
          <GetStarted label={<ActionLabel text="Get started" />} />
        ) : null
      }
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
 * Holds Log in's place on the row, exactly as wide, while sign-in is
 * checked and once someone is signed in. Hidden and not focusable.
 */
function LogInPlace() {
  return (
    <span aria-hidden className={cn(LOG_IN_ROW, 'invisible')}>
      Log in
    </span>
  );
}

/**
 * Log in as an item in the header's Menu, which phones only show (from
 * `sm` it is on the row, in `AuthButtons`). Signed in, the Menu has no
 * Log in; pressed while sign-in is still checked, it goes to the dashboard.
 */
export function LogInMenuItem() {
  if (!isAuthConfigured) return <MenuItem />;
  return <LogInMenuItemWithBuildbase />;
}

function LogInMenuItemWithBuildbase() {
  const { isAuthenticated } = useSaaSAuth();
  return isAuthenticated ? null : <MenuItem />;
}

function MenuItem() {
  return (
    <li className="sm:hidden">
      <LogInLink className="text-lv-text hover:bg-lv-surface-2 rounded-tile block px-3 py-2.5 font-semibold no-underline" />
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
function LogInLink({ className }: { className?: string }) {
  if (!isAuthConfigured) {
    return (
      <Link href={DASHBOARD_PATH} prefetch={false} className={className}>
        Log in
      </Link>
    );
  }
  return <LogInLinkWithBuildbase className={className} />;
}

function LogInLinkWithBuildbase({ className }: { className?: string }) {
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
      Log in
    </a>
  );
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
 * Holds the action's place while sign-in is checked: a greyed, disabled
 * button with a spinner, exactly as big as Get started or Dashboard. Hidden
 * from screen readers; it's gone in a moment and offers nothing to press.
 */
function ActionLoading() {
  return (
    <span
      aria-hidden
      data-testid="header-action-loading"
      className={cn(
        buttonVariants(),
        'bg-secondary text-muted-foreground pointer-events-none relative'
      )}
    >
      <ActionLabel />
      <Loader2 className="absolute size-4 animate-spin motion-reduce:animate-none" />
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
