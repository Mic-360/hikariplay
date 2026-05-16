import { resolveStreamUrl } from '$lib/server/streamResolver.js';
import { env } from '@hikariplay/env/server';
import { error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

const DEFAULT_UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';

// Headers to forward from the upstream Drive response to the client.
const PASSTHROUGH_RESPONSE_HEADERS = [
  'content-type',
  'content-length',
  'content-range',
  'accept-ranges',
  'last-modified',
  'etag',
];

async function handle(
  id: string | undefined,
  request: Request,
  method: 'GET' | 'HEAD',
): Promise<Response> {
  if (!id || !/^[A-Za-z0-9_-]{10,}$/.test(id)) {
    throw error(400, 'Invalid id');
  }

  const userAgent = request.headers.get('user-agent') ?? DEFAULT_UA;

  // Resolve via globalThis.fetch (not event.fetch): event.fetch forwards
  // headers from the original request (cookies, sec-*, accept-language) that
  // cause Drive to 403.
  const result = await resolveStreamUrl(id, globalThis.fetch, userAgent);

  if (!result.ok) {
    throw error(result.status, result.message);
  }

  // Proxy the bytes through our server. We cannot 302-redirect the browser:
  // Drive's short-lived `uuid` is bound to the session/IP that fetched the
  // confirmation HTML (our server). When the browser hits the resolved URL
  // directly with its own cookies/session, Drive returns 403.
  const upstreamHeaders: Record<string, string> = {
    'user-agent': userAgent,
    'accept-encoding': 'identity',
  };
  
  let range = request.headers.get('range');
  if (!range) {
    // If no range is provided, force a chunk to prevent buffering the whole file
    range = 'bytes=0-';
  }

  // Cloud Run buffers non-chunked responses and fails at 32MB.
  // We clamp the requested range to 15MB chunks so the proxy never hits the limit.
  const CHUNK_SIZE = 15 * 1024 * 1024; // 15MB
  const match = range.match(/bytes=(\d+)-(\d*)/);
  if (match) {
    const start = parseInt(match[1], 10);
    let end = start + CHUNK_SIZE - 1;
    if (match[2]) {
      const reqEnd = parseInt(match[2], 10);
      if (reqEnd < end) end = reqEnd;
    }
    range = `bytes=${start}-${end}`;
  }
  
  upstreamHeaders['range'] = range;

  // For Drive API URLs (alt=media), the API key is already in the URL.
  // No additional auth headers needed.

  let upstream: Response;
  try {
    upstream = await globalThis.fetch(result.url, {
      method,
      headers: upstreamHeaders,
      redirect: 'follow',
    });
  } catch (err: any) {
    throw error(502, `Upstream fetch failed: ${err.message}`);
  }

  if (upstream.status === 403 || upstream.status === 401) {
    // If the API key URL failed, it may be a permissions issue. Return a
    // descriptive error instead of a generic 502.
    const body = await upstream.text().catch(() => '');
    const isQuota = /quota|rate|limit/i.test(body);
    if (isQuota) {
      throw error(503, 'Drive API quota exceeded. Try again later.');
    }
    throw error(502, 'Drive rejected the resolved URL (uuid/key may have expired)');
  }

  const responseHeaders = new Headers();
  for (const name of PASSTHROUGH_RESPONSE_HEADERS) {
    const value = upstream.headers.get(name);
    if (value) responseHeaders.set(name, value);
  }
  if (!responseHeaders.has('accept-ranges')) {
    responseHeaders.set('accept-ranges', 'bytes');
  }
  responseHeaders.set('cache-control', 'no-store');

  // For HEAD requests, drop the body. For GET, pipe through.
  const body = method === 'HEAD' ? null : upstream.body;

  return new Response(body, {
    status: upstream.status,
    headers: responseHeaders,
  });
}

export const GET: RequestHandler = ({ params, request }) => handle(params.id, request, 'GET');
export const HEAD: RequestHandler = ({ params, request }) => handle(params.id, request, 'HEAD');
