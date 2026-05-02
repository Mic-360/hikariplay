import { json, error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { env } from '@hikariplay/env/server';
import { getVideos } from '$lib/server/drive.js';

export const GET: RequestHandler = async ({ url }) => {
  const force = url.searchParams.get('refresh') === '1';
  try {
    const result = await getVideos(env.DRIVE_FOLDER_ID, { force });
    return json(
      {
        videos: result.videos,
        cached: result.cached,
        fetchedAt: result.fetchedAt,
      },
      {
        headers: {
          'cache-control': 'no-store',
        },
      },
    );
  } catch (e) {
    const message = e instanceof Error ? e.message : 'Drive fetch failed';
    throw error(502, message);
  }
};
