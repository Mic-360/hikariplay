import type { RequestHandler } from './$types';
import { error } from '@sveltejs/kit';
import { resolveStreamUrl } from '$lib/server/streamResolver.js';

export const GET: RequestHandler = async ({ params, request }) => {
  const id = params.id;

  if (!id || !/^[A-Za-z0-9_-]{10,}$/.test(id)) {
    throw error(400, 'Invalid id');
  }

  const userAgent =
    request.headers.get('user-agent') ??
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';

  // Use globalThis.fetch (not event.fetch): event.fetch forwards headers from the
  // original request (cookies, sec-*, accept-language) that cause Drive to 403.
  const result = await resolveStreamUrl(id, globalThis.fetch, userAgent);

  if (!result.ok) {
    throw error(result.status, result.message);
  }

  return new Response(null, {
    status: 302,
    headers: {
      location: result.url,
      'cache-control': 'no-store',
    },
  });
};
