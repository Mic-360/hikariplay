/**
 * Resolves a Google Drive file ID to a streamable download URL.
 *
 * Strategy 1 — Drive API with API key (`alt=media`). This bypasses the public
 *   download quota since it authenticates via the project's API key.
 *
 * Strategy 2 (fallback) — Drive's /uc?export=download endpoint. Parses the
 *   HTML confirmation page to extract the short-lived uuid/at tokens.
 *
 * The proxied response supports Range requests / 206 responses.
 */

import { env } from '@hikariplay/env/server';

export type ResolveOk = { ok: true; url: string };
export type ResolveErr = { ok: false; status: number; message: string };
export type ResolveResult = ResolveOk | ResolveErr;

/**
 * @param id      - The Drive file ID (already validated by the caller).
 * @param fetcher - A `fetch`-compatible function. Pass SvelteKit's `fetch`
 *                  from the request handler so SSR platform behaviour is used.
 * @param userAgent - Forward the original request's User-Agent so Drive
 *                    returns the confirmation HTML rather than a JSON error.
 */
export async function resolveStreamUrl(
  id: string,
  fetcher: typeof fetch,
  userAgent: string,
): Promise<ResolveResult> {
  // ─── Strategy 1: Drive API with API key ──────────────────────
  // This uses the authenticated API endpoint which has a much higher quota
  // and does not trigger the "too many users" public sharing limit.
  const apiKey = env.DRIVE_API_KEY;
  if (apiKey) {
    const apiUrl =
      `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(id)}` +
      `?alt=media&key=${encodeURIComponent(apiKey)}`;

    // HEAD-check first so we don't consume bandwidth on a 404/403.
    try {
      const probe = await fetcher(apiUrl, {
        method: 'HEAD',
        headers: { 'user-agent': userAgent },
        redirect: 'follow',
      });

      if (probe.ok || probe.status === 206) {
        return { ok: true, url: apiUrl };
      }
    } catch (err: any) {
      // If the API key method throws (e.g. network error), fall through to public method.
      console.error('Strategy 1 failed:', err);
    }

    // If 403/404 we'll fall through to the public method, which may
    // give a more descriptive error (quota page, sharing error, etc.)
  }

  // ─── Strategy 2: Public /uc?export=download ──────────────────
  let initial: Response;
  try {
    initial = await fetcher(
      `https://drive.google.com/uc?export=download&id=${encodeURIComponent(id)}`,
      {
        headers: { 'user-agent': userAgent },
      },
    );
  } catch (err: any) {
    return { ok: false, status: 502, message: `Could not reach Drive: ${err.message}` };
  }

  // If Drive served the file directly (non-HTML response), redirect straight to
  // the resolved URL (initial.url reflects the final URL after any redirect chain).
  const ctype = initial.headers.get('content-type') ?? '';
  if (!ctype.includes('text/html')) {
    return { ok: true, url: initial.url };
  }

  const html = await initial.text();

  // Quota / permission errors.
  if (/Quota exceeded|too many users|Sorry, you can't view or download/i.test(html)) {
    return {
      ok: false,
      status: 503,
      message: 'Drive is rate-limiting this file. Try again later.',
    };
  }

  // Extract every hidden input from the confirmation form. Drive requires not
  // just `uuid` but also a short-lived `at` CSRF token (and optionally
  // `authuser`); building the URL by hand and dropping `at` causes Drive to
  // 403 the redirected request.
  const inputs = parseHiddenInputs(html);

  if (!inputs.uuid) {
    return { ok: false, status: 502, message: 'Could not resolve Drive download URL' };
  }

  // Canonical param order matches what Drive's own form submission produces,
  // which keeps URLs comparable across requests for debugging.
  const order = ['id', 'export', 'authuser', 'confirm', 'uuid', 'at'] as const;
  const params: Record<string, string> = {
    id,
    export: 'download',
    confirm: 't',
    ...inputs,
  };

  const query = order
    .filter((k) => params[k] !== undefined && params[k] !== '')
    .map((k) => `${k}=${encodeURIComponent(params[k]!)}`)
    .join('&');

  return {
    ok: true,
    url: `https://drive.usercontent.google.com/download?${query}`,
  };
}

function parseHiddenInputs(html: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const tag of html.matchAll(/<input\b[^>]*>/gi)) {
    const nameMatch = tag[0].match(/\bname="([^"]+)"/i);
    const valueMatch = tag[0].match(/\bvalue="([^"]*)"/i);
    if (nameMatch && valueMatch) {
      out[nameMatch[1]] = valueMatch[1];
    }
  }
  return out;
}
