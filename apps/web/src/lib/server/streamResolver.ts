/**
 * Resolves a Google Drive file ID to a streamable download URL.
 *
 * Drive's /uc?export=download endpoint now always returns an HTML confirmation
 * page instead of file bytes. This resolver fetches that page, extracts the
 * short-lived uuid, and returns the drive.usercontent.google.com URL that
 * actually serves the file bytes (supports Range requests / 206 responses).
 */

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
  const initial = await fetcher(
    `https://drive.google.com/uc?export=download&id=${encodeURIComponent(id)}`,
    {
      headers: { 'user-agent': userAgent },
    },
  );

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
