import { forwardReferral } from '@levuche/kit';
import { NextRequest, NextResponse } from 'next/server';
import { appUrl } from '@/lib/site';

/**
 * /dashboard sends people on to the Levuche app. Sign-in and "Get started"
 * come back here from Buildbase's hosted page, so a new sign-in or sign-up
 * lands in the dashboard, not on the marketing site. An affiliate code
 * (?ref=) goes along, so the app credits the same affiliate. An example's
 * "Get started" adds ?example=<category>/<slug>, which opens the app's new
 * page with that example's sections and theme (app #171); anything else in
 * it is dropped, and the app ignores an example it doesn't know.
 *
 * The redirect says noindex itself, on every host and with any query
 * (?ref=, ?example=), so search engines drop levuche.com/dashboard from
 * their results; the app it leads to is already noindex. Don't disallow
 * /dashboard in robots.txt: a crawler that can't fetch it never sees this.
 */
const EXAMPLE = /^[a-z]+\/[a-z0-9-]{1,80}$/;

export function GET(request: NextRequest) {
  const to = new URL(appUrl);
  const example = request.nextUrl.searchParams.get('example');
  if (example && EXAMPLE.test(example)) {
    to.pathname = '/new';
    to.searchParams.set('example', example);
  }
  const response = NextResponse.redirect(
    forwardReferral(request.nextUrl, to),
    307
  );
  response.headers.set('X-Robots-Tag', 'noindex, nofollow');
  return response;
}
