'use client';

import { ChevronDown } from 'lucide-react';
import { useState } from 'react';

/**
 * The languages /india is in. What is picked shows at once and turns pale
 * while its page is on the way. With no script, the footer links to them all.
 */
export function IndiaLanguages({
  label,
  here,
  all,
}: {
  label: string;
  /** This page's language. */
  here: string;
  all: readonly { language: string; own: string; href: string }[];
}) {
  const [going, setGoing] = useState<string | null>(null);
  return (
    <span className="lng" data-going={going !== null || undefined}>
      <select
        aria-label={label}
        value={going ?? here}
        aria-busy={going !== null || undefined}
        onChange={(event) => {
          const next = all.find((one) => one.language === event.target.value);
          if (!next || next.language === here) return;
          setGoing(next.language);
          // The same business, in the other language.
          window.location.assign(next.href + window.location.search);
        }}
      >
        {all.map(({ language, own }) => (
          <option key={language} value={language} lang={language}>
            {own}
          </option>
        ))}
      </select>
      <ChevronDown aria-hidden className="size-4" />
    </span>
  );
}
