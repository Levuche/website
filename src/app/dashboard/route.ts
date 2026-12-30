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
 * it is dropped, and the app ignores an example it doesn't know. The home
 * page's "Start my page" adds ?showcase=example-<name>, one of Levuche's own
 * example pages (app docs/SITES.md, "Permanent showcases"): the app copies
 * it at once, with no sign-in needed first. `made=1` says that the page they
 * made is after the link's `#` (src/lib/home/hand-off.ts), which the browser
 * carries over this redirect by itself. `lang=hi` beside it is the language of
 * the page they came from, which the app goes on in.
 */
const EXAMPLE = /^[a-z]+\/[a-z0-9-]{1,80}$/;
const LANGUAGE = /^[a-z]{2,3}$/;
const SHOWCASE = /^example-[a-z]{1,30}$/;

export function GET(request: NextRequest) {
  const to = new URL(appUrl);
  const example = request.nextUrl.searchParams.get('example');
  if (example && EXAMPLE.test(example)) {
    to.pathname = '/new';
    to.searchParams.set('example', example);
  }
  const showcase = request.nextUrl.searchParams.get('showcase');
  if (showcase && SHOWCASE.test(showcase)) {
    to.pathname = '/new';
    to.searchParams.set('showcase', showcase);
    to.searchParams.set('quick', '1');
  }
  if (request.nextUrl.searchParams.get('made') === '1') {
    to.pathname = '/new';
    to.searchParams.set('quick', '1');
    to.searchParams.set('made', '1');
    const language = request.nextUrl.searchParams.get('lang');
    if (language && LANGUAGE.test(language))
      to.searchParams.set('lang', language);
  }
  return NextResponse.redirect(forwardReferral(request.nextUrl, to), 307);
}
