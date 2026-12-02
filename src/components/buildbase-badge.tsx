'use client';

import { goal } from '@/lib/goals';

/**
 * Every tag the badge link carries, so BuildBase can tell a visit came from
 * levuche.com's footer. Its badge page (buildbase.app/badges) sets
 * utm_source=badge and utm_medium to the badge's name; BuildBase reads
 * `ref`, `via` and every `utm_*` part on arrival, and other tools read the
 * rest. Change a value only together with the owner: BuildBase's reports
 * are grouped by them.
 */
export const BUILDBASE_BADGE_TAGS = {
  utm_source: 'badge',
  utm_medium: 'built-with',
  utm_campaign: 'levuche',
  utm_content: 'website-footer',
  utm_term: 'built-with-buildbase',
  utm_id: 'levuche-badge',
  utm_source_platform: 'levuche',
  utm_creative_format: 'badge',
  utm_marketing_tactic: 'referral',
  ref: 'levuche',
  via: 'levuche',
} as const;

/** Where the badge leads: BuildBase's home page with every tag. */
export const BUILDBASE_BADGE_HREF =
  'https://www.buildbase.app/?' +
  new URLSearchParams(BUILDBASE_BADGE_TAGS).toString();

/**
 * BuildBase's own "Built with BuildBase" badge, drawn from its hosted image
 * (one file that follows the light or dark setting). Opens in a new tab with
 * rel="noopener" only, as the badge page has it: no noreferrer, so
 * BuildBase also sees levuche.com as the referrer. Pressing it counts the
 * `buildbase_badge` goal.
 */
export function BuildbaseBadge() {
  return (
    <a
      href={BUILDBASE_BADGE_HREF}
      target="_blank"
      rel="noopener"
      className="inline-flex"
      data-testid="buildbase-badge"
      onClick={() => goal('buildbase_badge', { place: 'footer' })}
    >
      {/* BuildBase's hosted badge, not a local file, so no next/image. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="https://www.buildbase.app/badge/v1/built-with.svg"
        alt="Built with BuildBase"
        width={120}
        height={40}
        loading="lazy"
        decoding="async"
      />
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}
