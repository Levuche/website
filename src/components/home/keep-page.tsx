'use client';

import { useEffect, useRef, useState } from 'react';
import { CreatorPage, Getting } from '@/components/home/creator-page';
import { useHome } from '@/components/home/home-demo';
import { useReferralHref } from '@/components/referral-capture';
import { goal } from '@/lib/goals';
import { START_HREF } from '@/lib/home/demo';
import { keepHref } from '@/lib/home/hand-off';
import { withReferral } from '@/lib/referral';

/**
 * "Keep this page". A link to the app underneath, so it works with no
 * script; with one, it asks first and says what happens next.
 */
export function KeepButton({ className = 'btn' }: { className?: string }) {
  const { demo, keep } = useHome();
  const href = useReferralHref(START_HREF);
  return (
    <a
      href={href}
      data-keep=""
      className={className}
      onClick={(event) => {
        // In a new tab or window, the page they made goes straight along.
        if (event.metaKey || event.ctrlKey || event.shiftKey) {
          event.currentTarget.href = withReferral(keepHref(demo));
          return;
        }
        event.preventDefault();
        keep();
      }}
    >
      Keep this page
    </a>
  );
}

/**
 * Keep this page in the header, or at the bottom of a narrow window. It steps
 * aside whenever the page's own Keep button is on screen, so there is one at
 * a time (owner's layout rule, 30 Nov 2026), and while the cookie question
 * is open (home.css).
 */
export function KeepBar() {
  const { root } = useHome();
  const bar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = bar.current;
    if (!el || !root.current) return;
    const seen = new Set<Element>();
    const watch = new IntersectionObserver((entries) => {
      for (const entry of entries)
        if (entry.isIntersecting) seen.add(entry.target);
        else seen.delete(entry.target);
      el.toggleAttribute('data-on', seen.size === 0);
      el.inert = seen.size > 0;
    });
    for (const button of root.current.querySelectorAll('[data-keep]'))
      if (!el.contains(button)) watch.observe(button);
    return () => watch.disconnect();
  }, [root]);
  return (
    <div ref={bar} className="kb" inert data-testid="keep-bar">
      <KeepButton className="btn amber" />
    </div>
  );
}

export function KeepDialog({
  page = '/',
  price,
}: {
  /** The page it is on, for the goal. */
  page?: string;
  /** "₹900", where the page has one price to say. */
  price?: string;
}) {
  const { demo, address, asking, stopAsking } = useHome();
  const dialog = useRef<HTMLDialogElement>(null);
  const href = useReferralHref(keepHref(demo));
  const [leaving, setLeaving] = useState(false);
  // Back from the editor, the browser may show this page as it was left.
  useEffect(() => {
    const back = () => setLeaving(false);
    window.addEventListener('pageshow', back);
    return () => window.removeEventListener('pageshow', back);
  }, []);
  useEffect(() => {
    if (asking) dialog.current?.showModal();
    else dialog.current?.close();
  }, [asking]);
  return (
    <dialog
      ref={dialog}
      className="keep"
      aria-labelledby="keep-title"
      onClose={stopAsking}
      onClick={(event) => {
        // A press outside the card is on the dialog itself.
        if (event.target === dialog.current) stopAsking();
      }}
    >
      {asking ? (
        <div className="dg">
          <div className="v" inert aria-hidden>
            <CreatorPage demo={demo} sections={['profile', 'product']} />
          </div>
          <div className="t">
            <h2 id="keep-title">Ready to keep it?</h2>
            <p className="adr">{address}</p>
            <p>
              The editor opens with this page as you left it. Then add your own
              pictures and links.
            </p>
            <p>
              You don’t need an email to try it. You{' '}
              {price ? `pay ${price} once, and only` : 'only pay'} when you put
              it online.
            </p>
            <p>
              If that address is taken, you get one close to it and can change
              it later.
            </p>
            <div className="act">
              <a
                href={href}
                className="btn"
                aria-busy={leaving || undefined}
                onClick={(event) => {
                  goal('get_started', { page, example: demo.person });
                  // In a new tab this page stays as it is.
                  if (!(event.metaKey || event.ctrlKey || event.shiftKey))
                    setLeaving(true);
                }}
              >
                {leaving ? (
                  <>
                    <Getting /> Opening the editor…
                  </>
                ) : (
                  'Start my page'
                )}
              </a>
              <button type="button" className="btn line" onClick={stopAsking}>
                Go back
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </dialog>
  );
}
