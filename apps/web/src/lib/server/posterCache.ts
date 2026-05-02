import type { PosterResult, PosterSource } from '$lib/posterTypes.js';

export type { PosterSource, PosterResult };

// ---------------------------------------------------------------------------
// In-memory poster cache with 24-hour TTL
// ---------------------------------------------------------------------------
// Trade-off note: we use the same 24h TTL for both hits (url != null) and
// misses (url == null). A miss means the upstream API returned nothing, so we
// won't hammer it again for 24h. If you want faster retries for misses you
// could use a 1h TTL for null-URL entries — left as a future improvement.
// ---------------------------------------------------------------------------

const CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

interface CacheEntry {
  url: string | null;
  source: PosterSource;
  cachedAt: number;
}

const cache = new Map<string, CacheEntry>();

/** Build the canonical cache key from type, title, and year. */
export function buildCacheKey(
  type: 'anime' | 'movie',
  title: string,
  year?: number,
): string {
  const normalized = title.toLowerCase().replace(/\s+/g, ' ').trim();
  return `${type}:${normalized}:${year ?? ''}`;
}

/**
 * Returns a cached PosterResult if present and not older than TTL.
 * Pass a custom `ttlMs` to override the default 24h TTL (e.g. for tests).
 */
export function readCache(key: string, ttlMs = CACHE_TTL_MS): PosterResult | null {
  const entry = cache.get(key);
  if (!entry) return null;
  if (Date.now() - entry.cachedAt > ttlMs) {
    cache.delete(key);
    return null;
  }
  return { url: entry.url, source: entry.source };
}

/** Store a PosterResult in the in-memory cache. */
export function writeCache(key: string, result: PosterResult): void {
  cache.set(key, { url: result.url, source: result.source, cachedAt: Date.now() });
}

/** Reset the cache — for use in tests only. */
export function __resetCache(): void {
  cache.clear();
}
