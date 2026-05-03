import { describe, it, expect, vi } from 'vitest';
import { resolveStreamUrl } from './streamResolver.js';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
function makeFetcher(response: Response) {
  return vi.fn().mockResolvedValue(response);
}

function htmlResponse(body: string, finalUrl = 'https://drive.google.com/uc') {
  const res = new Response(body, {
    status: 200,
    headers: { 'content-type': 'text/html; charset=utf-8' },
  });
  // Simulate final URL after redirect chain (Response.url is read-only, so we
  // construct via Object.defineProperty).
  Object.defineProperty(res, 'url', { value: finalUrl, configurable: true });
  return res;
}

function nonHtmlResponse(finalUrl: string) {
  const res = new Response(new Uint8Array(4), {
    status: 200,
    headers: { 'content-type': 'application/octet-stream' },
  });
  Object.defineProperty(res, 'url', { value: finalUrl, configurable: true });
  return res;
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------
describe('resolveStreamUrl', () => {
  const UA = 'TestAgent/1.0';

  it('returns the usercontent URL when HTML contains a uuid', async () => {
    const html = `
      <form action="https://drive.usercontent.google.com/download">
        <input type="hidden" name="uuid" value="abc-123-xyz">
        <input type="hidden" name="id" value="FILE_ID_HERE">
      </form>
    `;
    const fetcher = makeFetcher(htmlResponse(html));

    const result = await resolveStreamUrl('FILE_ID_HERE', fetcher as unknown as typeof fetch, UA);

    expect(result.ok).toBe(true);
    if (!result.ok) throw new Error('Expected ok');
    expect(result.url).toBe(
      'https://drive.usercontent.google.com/download?id=FILE_ID_HERE&export=download&confirm=t&uuid=abc-123-xyz',
    );
  });

  it('forwards the id and user-agent to Drive', async () => {
    const html = `<input name="uuid" value="u1">`;
    const fetcher = makeFetcher(htmlResponse(html));

    await resolveStreamUrl('MY_FILE_ID', fetcher as unknown as typeof fetch, 'CustomUA/2.0');

    expect(fetcher).toHaveBeenCalledWith(
      'https://drive.google.com/uc?export=download&id=MY_FILE_ID',
      { headers: { 'user-agent': 'CustomUA/2.0' } },
    );
  });

  it('returns error 503 when HTML contains "Quota exceeded"', async () => {
    const html = `<p>Quota exceeded</p>`;
    const fetcher = makeFetcher(htmlResponse(html));

    const result = await resolveStreamUrl('FILE_ID', fetcher as unknown as typeof fetch, UA);

    expect(result.ok).toBe(false);
    if (result.ok) throw new Error('Expected error');
    expect(result.status).toBe(503);
    expect(result.message).toMatch(/rate-limiting/i);
  });

  it('returns error 503 when HTML contains "too many users"', async () => {
    const html = `<p>Sorry, too many users have viewed or downloaded this file recently.</p>`;
    const fetcher = makeFetcher(htmlResponse(html));

    const result = await resolveStreamUrl('FILE_ID', fetcher as unknown as typeof fetch, UA);

    expect(result.ok).toBe(false);
    if (result.ok) throw new Error('Expected error');
    expect(result.status).toBe(503);
  });

  it('returns error 503 when HTML contains "Sorry, you can\'t view or download"', async () => {
    const html = `<p>Sorry, you can't view or download this file at this time.</p>`;
    const fetcher = makeFetcher(htmlResponse(html));

    const result = await resolveStreamUrl('FILE_ID', fetcher as unknown as typeof fetch, UA);

    expect(result.ok).toBe(false);
    if (result.ok) throw new Error('Expected error');
    expect(result.status).toBe(503);
  });

  it('returns error 502 when HTML has no uuid and no quota error', async () => {
    const html = `<html><body><p>Some unexpected page</p></body></html>`;
    const fetcher = makeFetcher(htmlResponse(html));

    const result = await resolveStreamUrl('FILE_ID', fetcher as unknown as typeof fetch, UA);

    expect(result.ok).toBe(false);
    if (result.ok) throw new Error('Expected error');
    expect(result.status).toBe(502);
    expect(result.message).toMatch(/Could not resolve/i);
  });

  it('returns the final URL directly when Drive serves a non-HTML response', async () => {
    const directUrl = 'https://drive.usercontent.google.com/download?id=FILE_ID&direct=1';
    const fetcher = makeFetcher(nonHtmlResponse(directUrl));

    const result = await resolveStreamUrl('FILE_ID', fetcher as unknown as typeof fetch, UA);

    expect(result.ok).toBe(true);
    if (!result.ok) throw new Error('Expected ok');
    expect(result.url).toBe(directUrl);
  });

  it("includes the 'at' token from the confirmation form (Drive 403s without it)", async () => {
    const html = `
      <form action="https://drive.usercontent.google.com/download" method="get">
        <input type="hidden" name="id" value="FILE_ID">
        <input type="hidden" name="export" value="download">
        <input type="hidden" name="authuser" value="0">
        <input type="hidden" name="confirm" value="t">
        <input type="hidden" name="uuid" value="cbc4ece0-8757-4cd6-a4e7-5d0712b3a523">
        <input type="hidden" name="at" value="APcXIO3ylqPo_WTaiYEMmU5LFBUk:1771859433323">
      </form>
    `;
    const fetcher = makeFetcher(htmlResponse(html));

    const result = await resolveStreamUrl('FILE_ID', fetcher as unknown as typeof fetch, UA);

    expect(result.ok).toBe(true);
    if (!result.ok) throw new Error('Expected ok');
    expect(result.url).toContain('at=APcXIO3ylqPo_WTaiYEMmU5LFBUk%3A1771859433323');
    expect(result.url).toContain('authuser=0');
    expect(result.url).toContain('uuid=cbc4ece0-8757-4cd6-a4e7-5d0712b3a523');
    expect(result.url).toContain('confirm=t');
    expect(result.url).toContain('id=FILE_ID');
    expect(result.url).toContain('export=download');
  });

  it("omits 'at' and 'authuser' params when not present in the form (back-compat)", async () => {
    const html = `<input type="hidden" name="uuid" value="u1">`;
    const fetcher = makeFetcher(htmlResponse(html));

    const result = await resolveStreamUrl('FILE_ID', fetcher as unknown as typeof fetch, UA);

    expect(result.ok).toBe(true);
    if (!result.ok) throw new Error('Expected ok');
    expect(result.url).not.toContain('at=');
    expect(result.url).not.toContain('authuser=');
  });

  it('URL-encodes special characters in id and uuid', async () => {
    const html = `<input name="uuid" value="uuid+has/special=chars">`;
    const fetcher = makeFetcher(htmlResponse(html));

    const result = await resolveStreamUrl('id with spaces', fetcher as unknown as typeof fetch, UA);

    expect(result.ok).toBe(true);
    if (!result.ok) throw new Error('Expected ok');
    // encodeURIComponent encodes spaces as %20, not +
    expect(result.url).toContain('id=id%20with%20spaces');
    expect(result.url).toContain('uuid=uuid%2Bhas%2Fspecial%3Dchars');
  });
});
