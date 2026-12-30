'use client';

import {
  createAddOnPurchaseRedirectUrls,
  useSaaSAuth,
  useSaaSWorkspaces,
  usePurchaseAddOn,
} from '@buildbase/sdk/react';
import { useMutation } from '@tanstack/react-query';
import { type ComponentProps, useEffect, useId, useRef, useState } from 'react';
import { GetStarted } from '@/components/auth-buttons';
import { useReferralHref } from '@/components/referral-capture';
import { Alert } from '@/components/ui/alert';
import { Field, FieldLabel } from '@/components/ui/field';
import {
  NativeSelect,
  NativeSelectOption,
} from '@/components/ui/native-select';
import { isAuthConfigured } from '@/lib/buildbase-config';
import { goal } from '@/lib/goals';
import {
  choiceLabel,
  pageChoices,
  pageToBuy,
  pageToResume,
} from '@/lib/page-choice';
import { appUrl } from '@/lib/site';

const BUY_PARAM = 'buy';

/**
 * Buys a Buildbase add-on: for a workspace when the add-on is sold to
 * workspaces (each Levuche page is a workspace and pays for itself), or for
 * the signed-in person (`{ user: true }`) when it is sold to people. The
 * add-on's `payerType` is set in Billing, Add-ons.
 * Buildbase opens Stripe Checkout and the buyer comes back to /pricing.
 * Not signed in: Buildbase's sign-in first, then the purchase carries on
 * by itself (the `?buy=<slug>` on the way back). With no sign-in client
 * set up the button is "Get started" instead, a link to the dashboard.
 * A page that already has what the add-on gives (`grants`) can't be bought
 * again: it shows in the picker as "already paid" and can't be picked.
 * With no page yet, or every page paid, the button opens the dashboard.
 *
 * The button can be pressed while sign-in is still checked (website#366).
 * Pressed then, it shows "Opening…" and waits for the answer (and, signed
 * in, for the pages), then does what a press would have done: sign-in, or
 * checkout. A press waits only once at a time, so nothing starts twice.
 */
type Props = {
  slug: string;
  payerType: 'user' | 'workspace';
  /** The features the add-on switches on (Offer.grants). */
  grants: readonly string[];
  currency: string;
  label: string;
  className: string;
  /**
   * The request carried a session cookie, so the visitor may turn out
   * signed in (a hint for the layout, never for access). Only then does the
   * page picker's place stay held while sign-in and the pages load.
   */
  maybeSignedIn?: boolean;
};

export function BuyAddOn(props: Props) {
  if (!isAuthConfigured) {
    return <GetStarted className={props.className} />;
  }
  return <BuyWithBuildbase {...props} />;
}

function BuyWithBuildbase({
  slug,
  payerType,
  grants,
  currency,
  label,
  className,
  maybeSignedIn = true,
}: Props) {
  const { isAuthenticated, isLoading, signIn } = useSaaSAuth();
  // Each Levuche page is a workspace and buys its own add-on. Someone who
  // runs several pages picks which one; the current one is the default.
  // A page already paid for stays in the list, marked and not pickable, so
  // the creator sees why it isn't offered (owner, 5 Dec 2026).
  const {
    currentWorkspace,
    workspaces,
    loading: pagesLoading,
  } = useSaaSWorkspaces();
  const [pickedId, setPickedId] = useState<string | null>(null);
  const choices = pageChoices(workspaces, grants);
  const workspaceId = pageToBuy(choices, pickedId, currentWorkspace?._id);
  const allPaid = choices.length > 0 && workspaceId === null;
  // A page that paid before is billed in that currency for good (Buildbase),
  // wherever its creator is now.
  const paysIn =
    (payerType === 'workspace' &&
      workspaces
        .find((page) => page._id === workspaceId)
        ?.billingCurrency?.toLowerCase()) ||
    currency;
  // No page yet, or every page paid: the button opens the dashboard, where
  // a new page starts.
  const dashboardHref = useReferralHref(appUrl);
  // The picker's place: held (a disabled picker) while sign-in and the
  // pages load, then the picker (shown with one page too, which says which
  // page the purchase is for), or the note that there's no page yet in the
  // same place, so the card doesn't move when the answer comes (owner,
  // 2 Dec 2026). Signed out, nothing is held.
  const holdPicker =
    payerType === 'workspace' &&
    pagesLoading &&
    (isAuthenticated || (isLoading && maybeSignedIn));
  const showPicker =
    isAuthenticated &&
    !pagesLoading &&
    payerType === 'workspace' &&
    workspaces.length > 0;
  const nothingToBuy = showPicker && allPaid;
  const subject = payerType === 'user' ? { user: true as const } : workspaceId;
  const { purchaseAddOn, loading } = usePurchaseAddOn(subject);
  const noWorkspace =
    isAuthenticated &&
    !pagesLoading &&
    payerType === 'workspace' &&
    workspaces.length === 0;
  // Buildbase refuses a sign-in with a message (a wrong client ID or a
  // redirect address the client doesn't list) and the SDK only logs it in
  // development builds, so it is shown here.
  const [signInError, setSignInError] = useState<string | null>(null);
  const resumed = useRef(false);
  const pickerId = useId();

  // Opening Stripe Checkout through Buildbase. Never retried by itself.
  const checkoutMutation = useMutation({
    mutationKey: ['add-on', 'checkout', slug],
    mutationFn: async () => {
      if (!subject) throw new Error('No page to buy for');
      const urls = createAddOnPurchaseRedirectUrls(
        subject,
        `${window.location.origin}/pricing`
      );
      await purchaseAddOn({ offerSlug: slug, currency: paysIn, ...urls });
    },
  });
  const checkout = () => checkoutMutation.mutateAsync().catch(() => {});
  const opening = loading || checkoutMutation.isPending;
  // A press made before sign-in answered, waiting for it (and, signed in,
  // for the pages, so the purchase knows which page it's for).
  const [waiting, setWaiting] = useState(false);
  const ready =
    !isLoading &&
    !(isAuthenticated && payerType === 'workspace' && pagesLoading);

  const buy = async () => {
    if (opening || waiting) return;
    goal('buy_add_on', { slug });
    checkoutMutation.reset();
    setSignInError(null);
    if (!ready) {
      setWaiting(true);
      return;
    }
    await start();
  };

  const start = async () => {
    if (!isAuthenticated) {
      try {
        await signIn(`/pricing?${BUY_PARAM}=${encodeURIComponent(slug)}`);
      } catch (error) {
        setSignInError(error instanceof Error ? error.message : String(error));
      }
      return;
    }
    await checkout();
  };

  // Back from sign-in with ?buy=<slug>, once the pages are known: carry on
  // to checkout by itself only when one page is left to buy for (the one
  // the purchase is then for). With several the creator picks first, and
  // with every page paid there's nothing to buy; either way the request is
  // dropped and the card shows the picker or says so.
  const resumeId = pageToResume(choices);
  useEffect(() => {
    if (resumed.current || isLoading || !isAuthenticated) return;
    if (payerType === 'workspace' && choices.length === 0) return;
    if (new URL(window.location.href).searchParams.get(BUY_PARAM) !== slug) {
      return;
    }
    const timer = window.setTimeout(() => {
      resumed.current = true;
      const url = new URL(window.location.href);
      url.searchParams.delete(BUY_PARAM);
      window.history.replaceState(null, '', url.toString());
      if (payerType === 'user' || resumeId) void checkout();
    }, 0);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoading, isAuthenticated, slug, choices.length, resumeId]);

  // The answer is in for a press that waited: carry on as the press would
  // have. Signed in with several pages to buy for, the creator didn't see
  // the picker when they pressed, so they pick first, as after sign-in.
  useEffect(() => {
    if (!waiting || !ready) return;
    const timer = window.setTimeout(() => {
      setWaiting(false);
      // Back from sign-in with ?buy=, the effect above carries it on.
      const resuming =
        resumed.current ||
        new URL(window.location.href).searchParams.get(BUY_PARAM) === slug;
      if (resuming) return;
      if (!isAuthenticated || payerType === 'user' || resumeId) void start();
    }, 0);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [waiting, ready]);

  return (
    <>
      {holdPicker ? (
        <PagePicker id={pickerId} disabled>
          <NativeSelectOption value="">Loading your pages…</NativeSelectOption>
        </PagePicker>
      ) : showPicker && workspaceId ? (
        <PagePicker
          id={pickerId}
          value={workspaceId}
          onChange={(event) => setPickedId(event.target.value)}
        >
          {choices.map((choice) => (
            <NativeSelectOption
              key={choice.id}
              value={choice.id}
              disabled={choice.bought}
            >
              {choiceLabel(choice)}
            </NativeSelectOption>
          ))}
        </PagePicker>
      ) : noWorkspace || nothingToBuy ? (
        // As tall as the picker it replaces.
        <div className="grid">
          <p className="text-lv-text-2 text-small col-start-1 row-start-1 m-0 self-center">
            {nothingToBuy
              ? 'All your pages are paid for.'
              : 'Create your page first, then come back to buy it.'}
          </p>
          <div aria-hidden inert className="invisible col-start-1 row-start-1">
            <PagePicker id={`${pickerId}-space`} disabled />
          </div>
        </div>
      ) : null}
      {showPicker && workspaceId && paysIn !== currency && (
        <p className="text-lv-text-2 text-small m-0">
          This page paid in {paysIn.toUpperCase()} before, so it pays in{' '}
          {paysIn.toUpperCase()} again. You see the price at checkout.
        </p>
      )}
      {noWorkspace || nothingToBuy ? (
        <a href={dashboardHref} className={className}>
          Open your dashboard
        </a>
      ) : (
        <button
          type="button"
          onClick={() => void buy()}
          disabled={opening || waiting}
          aria-busy={opening || waiting || undefined}
          className={`${className} disabled:cursor-wait`}
        >
          {opening ? 'Opening checkout…' : waiting ? 'Opening…' : label}
        </button>
      )}
      {signInError && (
        <Alert variant="destructive">
          Sign-in didn’t open ({signInError}). Please try again in a moment.
        </Alert>
      )}
      {checkoutMutation.isError && (
        <Alert variant="destructive">
          Checkout didn’t open. Please try again in a moment.
        </Alert>
      )}
    </>
  );
}

/** "For which page?": one of the creator's pages to buy for. */
function PagePicker({
  id,
  ...props
}: ComponentProps<typeof NativeSelect> & { id: string }) {
  return (
    <Field>
      <FieldLabel htmlFor={id}>For which page?</FieldLabel>
      <NativeSelect id={id} {...props} />
    </Field>
  );
}
