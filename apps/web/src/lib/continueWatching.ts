import type { ContinueWatchingEntry } from '$lib/types';

const STORAGE_KEY = 'hp:cw';

function readStore(): Record<string, ContinueWatchingEntry> {
  if (typeof localStorage === 'undefined') return {};
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Record<string, ContinueWatchingEntry>;
  } catch {
    return {};
  }
}

function writeStore(data: Record<string, ContinueWatchingEntry>): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // quota exceeded or private browsing — silently ignore
  }
}

export function getAllEntries(): Record<string, ContinueWatchingEntry> {
  return readStore();
}

export function getEntry(videoId: string): ContinueWatchingEntry | null {
  const store = readStore();
  return store[videoId] ?? null;
}

export function saveProgress(videoId: string, progress: number, duration: number): void {
  if (progress < 1) return;
  const store = readStore();
  store[videoId] = {
    videoId,
    progress,
    duration,
    lastWatched: Date.now(),
  };
  writeStore(store);
}

export function clearEntry(videoId: string): void {
  const store = readStore();
  delete store[videoId];
  writeStore(store);
}

/**
 * Returns true if the entry represents a resumable position:
 * - more than 5 seconds in
 * - less than 95% complete
 */
export function isResumable(entry: ContinueWatchingEntry): boolean {
  if (entry.progress <= 5) return false;
  if (entry.duration <= 0) return false;
  const pct = entry.progress / entry.duration;
  return pct < 0.95;
}
