import { json, error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { env } from '@hikariplay/env/server';
import { getPoster } from '$lib/server/poster.js';

export const GET: RequestHandler = async ({ url }) => {
  const title = url.searchParams.get('title');
  const type = url.searchParams.get('type');
  const yearParam = url.searchParams.get('year');
  const thumb = url.searchParams.get('thumb');

  if (!title || !type) {
    throw error(400, 'Missing required query params: title, type');
  }

  if (type !== 'anime' && type !== 'movie') {
    throw error(400, 'Invalid type: must be "anime" or "movie"');
  }

  const year = yearParam ? parseInt(yearParam, 10) : undefined;

  const result = await getPoster({
    title,
    type,
    year: Number.isNaN(year) ? undefined : year,
    driveThumbnail: thumb || undefined,
    omdbApiKey: env.OMDB_API_KEY,
  });

  return json(result, {
    headers: {
      'cache-control': 'public, max-age=86400, stale-while-revalidate=604800',
    },
  });
};
