// BROWSER MODULE — do NOT import anything from $lib/server/*
import type { Video } from '$lib/types.js';
import type { PosterResult, PosterSource } from '$lib/posterTypes.js';
import { readPoster, writePoster } from '$lib/idb.js';

export type { PosterSource, PosterResult };

// ---------------------------------------------------------------------------
// Cache TTL
// ---------------------------------------------------------------------------

const IDB_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days

// ---------------------------------------------------------------------------
// Cache key — mirrors the server's buildCacheKey() in posterCache.ts
// ---------------------------------------------------------------------------

function buildClientCacheKey(
  type: 'anime' | 'movie',
  title: string,
  year?: number,
): string {
  const normalized = title.toLowerCase().replace(/\s+/g, ' ').trim();
  return `${type}:${normalized}:${year ?? ''}`;
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Resolve a poster for the given video.
 *
 * Priority:
 *   1. IndexedDB cache (30-day TTL) — skip if SSR (no indexedDB global)
 *   2. /api/poster endpoint
 *   3. On fetch error: stale cached entry → drive thumbnail → { url: null, source: 'none' }
 */
export async function getPosterClient(video: Video): Promise<PosterResult> {
  const key = buildClientCacheKey(video.type, video.parsedTitle, video.year);
  const isSSR = typeof indexedDB === 'undefined';

  let stale: { url: string | null; source: PosterSource } | undefined;

  if (!isSSR) {
    const cached = await readPoster(key);
    if (cached) {
      // Invalidate ephemeral Google Drive URLs (they expire and cause 403s)
      const isEphemeral = cached.url?.includes('lh3.googleusercontent.com/drive-storage');
      
      if (!isEphemeral) {
        if (Date.now() - cached.cachedAt < IDB_TTL_MS) {
          return { url: cached.url, source: cached.source };
        }
        stale = { url: cached.url, source: cached.source };
      }
    }
  }

  // Build the /api/poster URL
  const params = new URLSearchParams({
    title: video.parsedTitle,
    type: video.type,
  });
  if (video.year != null) params.set('year', String(video.year));
  if (video.thumbnailUrl) params.set('thumb', video.thumbnailUrl);

  try {
    const res = await fetch(`/api/poster?${params.toString()}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const data = (await res.json()) as PosterResult;

    if (!isSSR) {
      await writePoster(key, { url: data.url, source: data.source, cachedAt: Date.now() });
    }

    return data;
  } catch {
    // Network / parse error — return stale or drive fallback
    if (stale) return { url: stale.url, source: stale.source };
    if (video.thumbnailUrl) return { url: video.thumbnailUrl, source: 'drive' };
    return { url: null, source: 'none' };
  }
}
