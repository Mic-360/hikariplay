// @vitest-environment jsdom
import 'fake-indexeddb/auto';
import { describe, it, expect, beforeEach } from 'vitest';
import { readVideoList, writeVideoList, readPoster, writePoster } from './idb.js';

// Reset the memoized dbPromise between tests so each test gets a fresh DB state.
// We do this by re-importing the module with a fresh fake-indexeddb instance
// via the resetModules approach — but since fake-indexeddb/auto patches the global
// once per file, we rely on store-level isolation instead (different keys).

describe('videoList', () => {
  it('readVideoList returns null when nothing stored', async () => {
    const result = await readVideoList();
    expect(result).toBeNull();
  });

  it('writeVideoList then readVideoList returns the stored entry', async () => {
    const entry = {
      videos: [
        {
          id: 'abc123',
          name: 'Naruto S01E01.mkv',
          parsedTitle: 'Naruto',
          type: 'anime' as const,
          season: 1,
          episode: 1,
          path: 'Anime/Naruto',
          streamUrl: 'https://drive.example.com/abc123',
        },
      ],
      fetchedAt: 1700000000000,
    };

    await writeVideoList(entry);
    const result = await readVideoList();

    expect(result).not.toBeNull();
    expect(result!.fetchedAt).toBe(1700000000000);
    expect(result!.videos).toHaveLength(1);
    expect(result!.videos[0].parsedTitle).toBe('Naruto');
  });

  it('writeVideoList overwrites a previous entry', async () => {
    await writeVideoList({ videos: [], fetchedAt: 1000 });
    await writeVideoList({ videos: [], fetchedAt: 2000 });

    const result = await readVideoList();
    expect(result!.fetchedAt).toBe(2000);
  });
});

describe('poster', () => {
  it('readPoster returns null for a key that was never written', async () => {
    const result = await readPoster('anime:ghost:');
    expect(result).toBeNull();
  });

  it('writePoster then readPoster returns the stored value', async () => {
    const value = { url: 'https://img.example.com/poster.jpg', source: 'anilist' as const, cachedAt: 9999 };
    await writePoster('anime:naruto:2002', value);

    const result = await readPoster('anime:naruto:2002');
    expect(result).not.toBeNull();
    expect(result!.url).toBe('https://img.example.com/poster.jpg');
    expect(result!.source).toBe('anilist');
    expect(result!.cachedAt).toBe(9999);
  });

  it('writePoster overwrites an existing entry for the same key', async () => {
    await writePoster('movie:inception:2010', { url: 'https://old.example.com/1.jpg', source: 'omdb' as const, cachedAt: 100 });
    await writePoster('movie:inception:2010', { url: 'https://new.example.com/2.jpg', source: 'drive' as const, cachedAt: 200 });

    const result = await readPoster('movie:inception:2010');
    expect(result!.url).toBe('https://new.example.com/2.jpg');
    expect(result!.source).toBe('drive');
    expect(result!.cachedAt).toBe(200);
  });

  it('readPoster returns null for a key not in the posters store', async () => {
    const result = await readPoster('nonexistent:key:');
    expect(result).toBeNull();
  });
});
