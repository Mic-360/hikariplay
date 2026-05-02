import type { Video } from '$lib/types.js';

export const load = async ({ fetch }: { fetch: typeof globalThis.fetch }) => {
  const res = await fetch('/api/videos');
  if (!res.ok) {
    return { videos: [] as Video[], error: 'Failed to load library' };
  }
  const data = await res.json();
  return { videos: data.videos as Video[] };
};
