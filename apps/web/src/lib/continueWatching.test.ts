// @vitest-environment jsdom
import { describe, it, expect, beforeEach } from 'vitest';
import {
  getAllEntries,
  getEntry,
  saveProgress,
  clearEntry,
  isResumable,
} from './continueWatching.js';

const STORAGE_KEY = 'hp:cw';

beforeEach(() => {
  localStorage.clear();
});

describe('saveProgress + getEntry', () => {
  it('saves an entry and retrieves it with correct fields', () => {
    const before = Date.now();
    saveProgress('v1', 30, 120);
    const after = Date.now();

    const entry = getEntry('v1');
    expect(entry).not.toBeNull();
    expect(entry!.videoId).toBe('v1');
    expect(entry!.progress).toBe(30);
    expect(entry!.duration).toBe(120);
    expect(entry!.lastWatched).toBeGreaterThanOrEqual(before);
    expect(entry!.lastWatched).toBeLessThanOrEqual(after);
  });

  it('does not save entry when progress < 1', () => {
    saveProgress('v2', 0.5, 120);
    expect(getEntry('v2')).toBeNull();
  });

  it('does not save entry when progress === 0', () => {
    saveProgress('v3', 0, 120);
    expect(getEntry('v3')).toBeNull();
  });
});

describe('clearEntry', () => {
  it('removes an existing entry', () => {
    saveProgress('v4', 10, 100);
    expect(getEntry('v4')).not.toBeNull();
    clearEntry('v4');
    expect(getEntry('v4')).toBeNull();
  });

  it('does not throw when entry does not exist', () => {
    expect(() => clearEntry('nonexistent')).not.toThrow();
  });
});

describe('getAllEntries', () => {
  it('returns all saved entries', () => {
    saveProgress('a', 10, 100);
    saveProgress('b', 20, 200);
    const all = getAllEntries();
    expect(Object.keys(all)).toHaveLength(2);
    expect(all['a'].progress).toBe(10);
    expect(all['b'].progress).toBe(20);
  });

  it('returns empty object when nothing saved', () => {
    expect(getAllEntries()).toEqual({});
  });
});

describe('isResumable', () => {
  it('returns true for progress=10, duration=100', () => {
    const entry = { videoId: 'x', progress: 10, duration: 100, lastWatched: Date.now() };
    expect(isResumable(entry)).toBe(true);
  });

  it('returns false when progress >= 95% (progress=99, duration=100)', () => {
    const entry = { videoId: 'x', progress: 99, duration: 100, lastWatched: Date.now() };
    expect(isResumable(entry)).toBe(false);
  });

  it('returns false when progress <= 5s (progress=2, duration=100)', () => {
    const entry = { videoId: 'x', progress: 2, duration: 100, lastWatched: Date.now() };
    expect(isResumable(entry)).toBe(false);
  });

  it('returns false at exactly 5s', () => {
    const entry = { videoId: 'x', progress: 5, duration: 100, lastWatched: Date.now() };
    expect(isResumable(entry)).toBe(false);
  });
});

describe('corrupted localStorage', () => {
  it('getAllEntries returns {} and does not throw on invalid JSON', () => {
    localStorage.setItem(STORAGE_KEY, 'not-valid-json{{{');
    expect(() => getAllEntries()).not.toThrow();
    expect(getAllEntries()).toEqual({});
  });
});
