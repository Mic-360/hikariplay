import { it, expect, describe } from 'vitest';
import { env } from '@hikariplay/env/server';
import { fetchAniListPoster, fetchOmdbPoster } from './poster.js';

const shouldRun = process.env.RUN_LIVE_TESTS === '1';

describe('poster fetchers — live integration', () => {
  it.skipIf(!shouldRun)('AniList: search "Naruto" returns a non-empty URL', async () => {
    const url = await fetchAniListPoster('Naruto');

    expect(typeof url).toBe('string');
    expect((url as string).length).toBeGreaterThan(0);
    expect(url).toMatch(/^https?:\/\//);

    // eslint-disable-next-line no-console
    console.log('AniList poster URL:', url);
  });

  it.skipIf(!shouldRun)(
    'OMDb: search "Inception" (2010) returns a non-empty URL',
    async () => {
      const apiKey = env.OMDB_API_KEY;
      expect(apiKey, 'OMDB_API_KEY must be set in .env for live tests').toBeTruthy();

      const url = await fetchOmdbPoster('Inception', 2010, apiKey!);

      expect(typeof url).toBe('string');
      expect((url as string).length).toBeGreaterThan(0);
      expect(url).toMatch(/^https?:\/\//);

      // eslint-disable-next-line no-console
      console.log('OMDb poster URL:', url);
    },
  );
});
