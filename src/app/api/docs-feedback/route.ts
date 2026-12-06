import { buildbaseEnvironmentId } from '@levuche/kit';
import { NextResponse } from 'next/server';
import { buildbase } from '@/lib/buildbase-config';
import {
  feedbackPage,
  readFeedback,
  thanksHref,
  type FeedbackResult,
} from '@/lib/docs-feedback';
import { rateLimited } from '@/lib/rate-limit';

/**
 * "Was this helpful?" (#214): a doc's or section page's answer, sent to the
 * Buildbase form `docs-feedback` (Content, Forms) through its public submit
 * endpoint, so the owner reads every answer in the console. Its public id is
 * BUILDBASE_DOCS_FEEDBACK_FORM_ID.
 *
 * A plain form post (no scripts) gets a 303 to the thanks page; the form's
 * script asks for JSON and shows the answer in place. Only this site may
 * post: the browser's Origin must be this host. Each address can answer a
 * few times a minute (DOCS_FEEDBACK_LIMITER). Nothing personal is asked or
 * stored, and no cookie is read or set.
 */
export async function POST(request: Request) {
  const wantsJson = (request.headers.get('accept') ?? '').includes(
    'application/json'
  );
  const reply = (result: FeedbackResult, page: string | null, status = 200) =>
    wantsJson
      ? NextResponse.json(
          result === 'sent' ? { ok: true } : { error: result },
          { status, headers: { 'Cache-Control': 'no-store' } }
        )
      : NextResponse.redirect(new URL(thanksHref(page, result), request.url), {
          status: 303,
          headers: { 'Cache-Control': 'no-store' },
        });

  if (!fromThisSite(request)) {
    return NextResponse.json(
      { error: 'Cross-origin request refused' },
      { status: 403 }
    );
  }
  const limited = await rateLimited(
    request,
    'DOCS_FEEDBACK_LIMITER',
    'docs-feedback'
  );
  if (limited) return wantsJson ? limited : reply('busy', null, 429);

  const fields = await postedFields(request);
  // A bot fills the hidden field; tell it it worked and keep nothing.
  if (typeof fields.company === 'string' && fields.company.trim()) {
    return reply('sent', feedbackPage(fields.page));
  }
  const feedback = readFeedback(fields);
  if (feedback === 'invalid_fields') {
    return wantsJson
      ? NextResponse.json({ error: 'invalid_fields' }, { status: 400 })
      : reply('failed', feedbackPage(fields.page), 400);
  }

  const org = buildbaseEnvironmentId(buildbase);
  const formId = process.env.BUILDBASE_DOCS_FEEDBACK_FORM_ID?.trim();
  if (!org || !formId) return reply('closed', feedback.page, 503);

  const server = buildbase.serverUrl.replace(/\/+$/, '');
  try {
    const res = await fetch(
      `${server}/api/forms/public/${org}/${encodeURIComponent(formId)}/submit`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          page: feedback.page,
          helpful: feedback.helpful,
          ...(feedback.note ? { note: feedback.note } : {}),
        }),
        cache: 'no-store',
        signal: AbortSignal.timeout(10_000),
      }
    );
    const body = (await res.json().catch(() => ({}))) as { success?: boolean };
    if (res.ok && body.success !== false) return reply('sent', feedback.page);
    if (res.status === 429) return reply('busy', feedback.page, 429);
    console.warn(`Docs feedback: Buildbase answered ${res.status}`);
  } catch (error) {
    console.warn(
      'Docs feedback: Buildbase unavailable:',
      error instanceof Error ? error.message : String(error)
    );
  }
  return reply('failed', feedback.page, 502);
}

/**
 * Whether the browser says the post came from this site. A form post from
 * another site carries that site's Origin (or `null`); browsers send Origin
 * on every POST, so a missing one is refused too.
 */
function fromThisSite(request: Request): boolean {
  const site = request.headers.get('sec-fetch-site');
  if (site && site !== 'same-origin') return false;
  const origin = request.headers.get('origin');
  if (!origin || origin === 'null') return false;
  try {
    return new URL(origin).host === new URL(request.url).host;
  } catch {
    return false;
  }
}

/** The posted fields, from a form post or JSON; empty when unreadable. */
async function postedFields(
  request: Request
): Promise<Record<string, unknown>> {
  const type = (request.headers.get('content-type') ?? '').toLowerCase();
  try {
    if (type.startsWith('application/json')) {
      const body = (await request.json()) as unknown;
      return body && typeof body === 'object' && !Array.isArray(body)
        ? (body as Record<string, unknown>)
        : {};
    }
    if (
      type.startsWith('application/x-www-form-urlencoded') ||
      type.startsWith('multipart/form-data')
    ) {
      const form = await request.formData();
      const fields: Record<string, unknown> = {};
      for (const name of ['page', 'helpful', 'note', 'company']) {
        const value = form.get(name);
        if (typeof value === 'string') fields[name] = value;
      }
      return fields;
    }
  } catch {
    return {};
  }
  return {};
}
