'use client';

import {
  Suspense,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import { whenNear } from '@/lib/when-near';

const subscribe = () => () => {};

/**
 * Shows `fallback`, drawn on the server, until the page is running in the
 * browser, the visitor has come near this part, and `children` (usually a
 * React.lazy component) has loaded. The server never draws `children`, so a
 * heavy part stays out of the server's work while its plain fallback is
 * still in the HTML, and someone who never scrolls to it never downloads it.
 *
 * `space` is a min-height class about as tall as `children`, set once the
 * page runs in the browser, so what is below barely moves when they appear.
 */
export function BrowserOnly({
  children,
  fallback,
  space,
}: {
  children: ReactNode;
  fallback: ReactNode;
  space?: string;
}) {
  const inBrowser = useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  );
  const place = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    if (near || !place.current) return;
    return whenNear(place.current, () => setNear(true));
  }, [near]);
  return (
    <div ref={place} className={inBrowser ? space : undefined}>
      {near ? <Suspense fallback={fallback}>{children}</Suspense> : fallback}
    </div>
  );
}
