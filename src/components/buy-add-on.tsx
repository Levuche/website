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
import { Alert } from '@/components/ui/alert';
import { Field, FieldLabel } from '@/components/ui/field';
import {
  NativeSelect,
  NativeSelectOption,
} from '@/components/ui/native-select';
import { isAuthConfigured } from '@/lib/buildbase-config';
import { goal } from '@/lib/goals';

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
 */
type Props = {
  slug: string;
  payerType: 'user' | 'workspace';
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
  currency,
  label,
  className,
  maybeSignedIn = true,
}: Props) {
  const { isAuthenticated, isLoading, signIn } = useSaaSAuth();
  // Each Levuche page is a workspace and buys its own add-on. Someone who
  // runs several pages picks which one; the current one is the default.
  const {
    currentWorkspace,
    workspaces,
    loading: pagesLoading,
  } = useSaaSWorkspaces();
  const [pickedId, setPickedId] = useState<string | null>(null);
  const workspaceId =
    (pickedId && workspaces.some((w) => w._id === pickedId)
      ? pickedId
      : null) ??
    currentWorkspace?._id ??
    workspaces[0]?._id ??
    null;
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
  const subject = payerType === 'user' ? { user: true as const } : workspaceId;
  const { purchaseAddOn, loading } = usePurchaseAddOn(subject);
  const noWorkspace =
    isAuthenticated &&
    !pagesLoading &&
    payerType === 'workspace' &&
    !workspaceId;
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
      await purchaseAddOn({ offerSlug: slug, currency, ...urls });
    },
  });
  const checkout = () => checkoutMutation.mutateAsync().catch(() => {});
  const opening = loading || checkoutMutation.isPending;

  const buy = async () => {
    goal('buy_add_on', { slug });
    checkoutMutation.reset();
    setSignInError(null);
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

  // Back from sign-in with ?buy=<slug>: carry on to checkout once.
  useEffect(() => {
    if (resumed.current || isLoading || !isAuthenticated) return;
    if (payerType === 'workspace' && !workspaceId) return;
    if (new URL(window.location.href).searchParams.get(BUY_PARAM) !== slug) {
      return;
    }
    const timer = window.setTimeout(() => {
      resumed.current = true;
      const url = new URL(window.location.href);
      url.searchParams.delete(BUY_PARAM);
      window.history.replaceState(null, '', url.toString());
      void checkout();
    }, 0);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoading, isAuthenticated, slug, workspaceId]);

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
          {workspaces.map((w) => (
            <NativeSelectOption key={w._id} value={w._id}>
              {w.name}
            </NativeSelectOption>
          ))}
        </PagePicker>
      ) : noWorkspace ? (
        // As tall as the picker it replaces.
        <div className="grid">
          <p className="text-lv-text-2 text-small col-start-1 row-start-1 m-0 self-center">
            Create your page first, then come back to buy it.
          </p>
          <div aria-hidden inert className="invisible col-start-1 row-start-1">
            <PagePicker id={`${pickerId}-space`} disabled />
          </div>
        </div>
      ) : null}
      <button
        type="button"
        onClick={() => void buy()}
        disabled={opening || isLoading || holdPicker || noWorkspace}
        aria-busy={opening || undefined}
        className={`${className} disabled:cursor-wait`}
      >
        {opening ? 'Opening checkout…' : label}
      </button>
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
