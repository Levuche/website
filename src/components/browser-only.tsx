'use client';

import { Suspense, useSyncExternalStore, type ReactNode } from 'react';

const subscribe = () => () => {};

/**
 * Shows `fallback`, drawn on the server, until the page is running in the
 * browser and `children` (usually a React.lazy component) has loaded. The
 * server never draws `children`, so a heavy part stays out of the server's
 * work while its plain fallback is still in the HTML.
 */
export function BrowserOnly({
  children,
  fallback,
}: {
  children: ReactNode;
  fallback: ReactNode;
}) {
  const inBrowser = useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  );
  if (!inBrowser) return fallback;
  return <Suspense fallback={fallback}>{children}</Suspense>;
}
