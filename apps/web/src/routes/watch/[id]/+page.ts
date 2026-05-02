import { error } from '@sveltejs/kit';
import type { Video } from '$lib/types.js';

export const load = async ({ fetch, params }: { fetch: typeof globalThis.fetch; params: { id: string } }) => {
  const res = await fetch('/api/videos');
  if (!res.ok) throw error(502, 'Library unavailable');
  const { videos } = (await res.json()) as { videos: Video[] };
  const video = videos.find((v) => v.id === params.id);
  if (!video) throw error(404, 'Video not found');
  return { video };
};
