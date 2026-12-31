'use client';

import type { PageWordsInput } from '@levuche/ui';
import { useState, type ReactNode } from 'react';
import { SectionWords } from '@/components/home/creator-page';
import { HomeDemo } from '@/components/home/home-demo';
import { meet } from '@/lib/home/everyone';
import { made, type Niche } from '@/lib/home/niche';
import type { HomeWords } from '@/lib/home/words';
import type { Own } from '@/lib/start/own';

/** HomeDemo with the people and the number's place /start begins with. */
export function StartHome({
  niches,
  sections,
  children,
  ...home
}: {
  start: string;
  niches: readonly Niche[];
  own: Own;
  say?: HomeWords;
  /** Said by the editor's sections themselves (creator-page.tsx). */
  sections?: PageWordsInput;
  sky?: string;
  className?: string;
  children: ReactNode;
}) {
  // Before anything is drawn, on the server and in the browser.
  useState(() => meet(niches.map(made)));
  return (
    <SectionWords value={sections}>
      <HomeDemo {...home}>{children}</HomeDemo>
    </SectionWords>
  );
}
