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

  // Extract the short-lived uuid from the confirmation form.
  const match = html.match(/name="uuid"\s+value="([^"]+)"/i);
  if (!match) {
    return { ok: false, status: 502, message: 'Could not resolve Drive download URL' };
  }

  const uuid = match[1];
  const url =
    `https://drive.usercontent.google.com/download` +
    `?id=${encodeURIComponent(id)}` +
    `&export=download` +
    `&confirm=t` +
    `&uuid=${encodeURIComponent(uuid)}`;

  return { ok: true, url };
}
