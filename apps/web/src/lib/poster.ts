// BROWSER MODULE — do NOT import anything from $lib/server/*
import { openDB, type IDBPDatabase } from 'idb';
import type { Video } from '$lib/types.js';
import type { PosterResult, PosterSource } from '$lib/posterTypes.js';

export type { PosterSource, PosterResult };

// ---------------------------------------------------------------------------
// IndexedDB setup
// ---------------------------------------------------------------------------

const DB_NAME = 'hikariplay';
const STORE_NAME = 'posters';
const DB_VERSION = 1;

interface CachedPoster {
  url: string | null;
  source: PosterSource;
  cachedAt: number;
}

const IDB_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days

// Lazily opened DB — memoized so upgrade only runs once.
let dbPromise: Promise<IDBPDatabase> | null = null;

function getDb(): Promise<IDBPDatabase> {
  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          // No keyPath — we supply the key explicitly in put/get calls.
          db.createObjectStore(STORE_NAME);
        }
      },
    });
  }
  return dbPromise;
}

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
// IDB helpers
// ---------------------------------------------------------------------------

async function idbGet(key: string): Promise<CachedPoster | undefined> {
  const db = await getDb();
  return db.get(STORE_NAME, key) as Promise<CachedPoster | undefined>;
}

async function idbPut(key: string, value: CachedPoster): Promise<void> {
  const db = await getDb();
  await db.put(STORE_NAME, value, key);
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

  let stale: CachedPoster | undefined;

  if (!isSSR) {
    try {
      const cached = await idbGet(key);
      if (cached && Date.now() - cached.cachedAt < IDB_TTL_MS) {
        return { url: cached.url, source: cached.source };
      }
      stale = cached; // keep for error fallback
    } catch {
      // IDB failure is non-fatal — continue to network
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
      try {
        await idbPut(key, { url: data.url, source: data.source, cachedAt: Date.now() });
      } catch {
        // IDB write failure is non-fatal
      }
    }

    return data;
  } catch {
    // Network / parse error — return stale or drive fallback
    if (stale) return { url: stale.url, source: stale.source };
    if (video.thumbnailUrl) return { url: video.thumbnailUrl, source: 'drive' };
    return { url: null, source: 'none' };
  }
}
