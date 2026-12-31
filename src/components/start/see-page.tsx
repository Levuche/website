'use client';

import type { PageWordsInput } from '@levuche/ui';
import { useState } from 'react';
import { SectionWords } from '@/components/home/creator-page';
import RealPage from '@/components/home/real-page';
import type { Demo } from '@/lib/home/demo';
import { meet } from '@/lib/home/everyone';
import { made, type Niche } from '@/lib/home/niche';

/** A page on a private link: only its maker's own number and links open. */
export function SeePage({
  demo,
  niche,
  words,
}: {
  demo: Demo;
  niche?: Niche;
  words?: PageWordsInput;
}) {
  useState(() => {
    if (niche) meet([made(niche)]);
  });
  const theirs = new Set(
    [demo.own?.reach?.href, ...(demo.own?.links ?? []).map(({ href }) => href)]
      .filter((href) => href)
      .map(String)
  );
  return (
    <SectionWords value={words}>
      <div
        className="st-page"
        // Before the preview's own guard, which lets no link open.
        onClickCapture={(event) => {
          const href = (event.target as HTMLElement)
            .closest('a')
            ?.getAttribute('href');
          if (!href || !theirs.has(href)) return;
          event.preventDefault();
          if (href.startsWith('tel:')) window.location.href = href;
          else window.open(href, '_blank', 'noopener,noreferrer');
        }}
      >
        <RealPage demo={demo} wide />
      </div>
    </SectionWords>
  );
}
