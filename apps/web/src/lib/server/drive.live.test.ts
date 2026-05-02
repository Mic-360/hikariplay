import { it, expect, describe } from 'vitest';
import { env } from '@hikariplay/env/server';
import { listVideosRecursive } from './drive.js';

const shouldRun =
  process.env.RUN_LIVE_TESTS === '1' && !!env.DRIVE_API_KEY;

describe('listVideosRecursive — live integration', () => {
  it.skipIf(!shouldRun)(
    'fetches real videos from the configured Drive folder',
    async () => {
      const videos = await listVideosRecursive(env.DRIVE_FOLDER_ID);

      expect(Array.isArray(videos)).toBe(true);
      expect(videos.length).toBeGreaterThan(0);

      for (const v of videos) {
        expect(typeof v.id).toBe('string');
        expect(v.id.length).toBeGreaterThan(0);

        expect(typeof v.name).toBe('string');
        expect(v.name.length).toBeGreaterThan(0);

        expect(v.streamUrl).toMatch(
          /^https:\/\/drive\.google\.com\/uc\?export=download&id=/,
        );

        expect(['anime', 'movie']).toContain(v.type);
      }

      // eslint-disable-next-line no-console
      console.log(`Live test: fetched ${videos.length} video(s).`);
    },
  );
});
