// BROWSER MODULE — do NOT import anything from $lib/server/*
// Centralized IndexedDB schema + helpers for hikariplay.
import { openDB, type IDBPDatabase, type DBSchema } from 'idb';
import type { Video } from '$lib/types.js';
import type { PosterSource } from '$lib/posterTypes.js';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface CachedPoster {
  url: string | null;
  source: PosterSource;
  cachedAt: number;
}

export interface VideoListEntry {
  videos: Video[];
  fetchedAt: number;
}

// ---------------------------------------------------------------------------
// DB schema
// ---------------------------------------------------------------------------

interface HikariplayDB extends DBSchema {
  posters: {
    key: string;
    value: CachedPoster;
  };
  videoList: {
    key: string;
    value: VideoListEntry;
  };
}

const DB_NAME = 'hikariplay';
const DB_VERSION = 2;

// ---------------------------------------------------------------------------
// Memoized DB open (SSR-safe)
// ---------------------------------------------------------------------------

let dbPromise: Promise<IDBPDatabase<HikariplayDB>> | null = null;

export function getDB(): Promise<IDBPDatabase<HikariplayDB>> {
  if (typeof indexedDB === 'undefined') {
    // SSR or environments without IDB — return a promise that never resolves
    // to a real DB; callers handle null returns.
    return Promise.reject(new Error('IndexedDB not available'));
  }

  if (!dbPromise) {
    dbPromise = openDB<HikariplayDB>(DB_NAME, DB_VERSION, {
      upgrade(db, oldVersion) {
        // v0 → v1: create posters store
        if (oldVersion < 1) {
          db.createObjectStore('posters');
        }
        // v1 → v2: create videoList store
        if (oldVersion < 2) {
          db.createObjectStore('videoList');
        }
      },
    });
  }

  return dbPromise;
}

// ---------------------------------------------------------------------------
// videoList helpers
// ---------------------------------------------------------------------------

export async function readVideoList(): Promise<VideoListEntry | null> {
  try {
    const db = await getDB();
    const entry = await db.get('videoList', 'all');
    return entry ?? null;
  } catch {
    return null;
  }
}

export async function writeVideoList(entry: VideoListEntry): Promise<void> {
  try {
    const db = await getDB();
    await db.put('videoList', entry, 'all');
  } catch {
    // IDB write failure is non-fatal
  }
}

// ---------------------------------------------------------------------------
// poster helpers
// ---------------------------------------------------------------------------

export async function readPoster(key: string): Promise<CachedPoster | null> {
  try {
    const db = await getDB();
    const value = await db.get('posters', key);
    return value ?? null;
  } catch {
    return null;
  }
}

export async function writePoster(key: string, value: CachedPoster): Promise<void> {
  try {
    const db = await getDB();
    await db.put('posters', value, key);
  } catch {
    // IDB write failure is non-fatal
  }
}
