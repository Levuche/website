import { trackGoal } from '@buildbase/sdk/tracking';
import { buildbase } from '@/lib/buildbase-config';

/**
 * The steps from visit to sale, counted as goals in Buildbase Analytics
 * (console: Analytics > Overview > Goals). Sign-up, login, checkout and
 * payment are counted by Buildbase itself, so they are not sent here.
 *
 * The example goals carry `example` as `<category>/<slug>`, so the steps
 * from an example to a sign-up can be counted by example (website#521).
 * Get started from an example also takes it into the app as ?example=.
 */
export type Goal =
  | 'get_started' // a Get started button was pressed
  | 'pricing_view' // the pricing page was opened
  | 'buy_add_on' // a Buy button for the $9 page was pressed
  | 'contact_sent' // the contact form sent a message
  | 'buildbase_badge' // the Built with BuildBase badge in the footer was pressed
  | 'example_open' // an example's preview window was opened from a card
  | 'example_screen' // Phone, Tablet or Desktop was pressed on an example
  | 'example_full_screen' // an example's full-screen view was opened
  | 'example_qr' // an example's QR code was shown
  | 'start_touched' // the first press on the page or a question on /start
  | 'start_filled' // prices were put on it (`by`: photo, site or line)
  | 'start_number' // their number went on it
  | 'start_link' // a private link was made
  | 'tool_used' // the first number was typed in a free tool (`tool`)
  | 'tool_copied'; // a free tool's answer was copied (`tool`)

/** Counts a goal. Nothing is sent while web analytics is off. */
export function goal(name: Goal, props?: Record<string, string>) {
  if (!buildbase.analytics || typeof window === 'undefined') return;
  trackGoal(name, props);
}
