import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { listVideosRecursive, getVideos, __resetCache } from './drive.js';

// ---------------------------------------------------------------------------
// Helpers to build mock Drive API responses
// ---------------------------------------------------------------------------
function makeDriveResponse(
  files: Array<{
    id: string;
    name: string;
    mimeType: string;
    thumbnailLink?: string;
  }>,
  nextPageToken?: string,
): Response {
  return new Response(
    JSON.stringify({ files, nextPageToken }),
    { status: 200, headers: { 'content-type': 'application/json' } },
  );
}

function driveFolder(id: string, name: string) {
  return { id, name, mimeType: 'application/vnd.google-apps.folder' };
}

function driveVideo(
  id: string,
  name: string,
  opts: { thumbnailLink?: string } = {},
) {
  return { id, name, mimeType: 'video/mp4', ...opts };
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------
describe('listVideosRecursive', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    __resetCache();
  });

  it('returns videos from a flat folder (single fetch)', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        makeDriveResponse([
          driveVideo('v1', 'Akira.mp4', {
            thumbnailLink: 'https://lh3.googleusercontent.com/thumb1',
          }),
          driveVideo('v2', 'Inception.2010.mp4'),
        ]),
      );
    vi.stubGlobal('fetch', fetchMock);

    const videos = await listVideosRecursive('root-folder-id');

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(videos).toHaveLength(2);
    expect(videos[0].id).toBe('v1');
    expect(videos[0].path).toBe('');
    expect(videos[0].streamUrl).toBe(
      'https://drive.google.com/uc?export=download&id=v1',
    );
    expect(videos[0].thumbnailUrl).toBe(
      'https://lh3.googleusercontent.com/thumb1',
    );
    expect(videos[1].id).toBe('v2');
  });

  it('descends into subfolders; videos in subfolders get correct path', async () => {
    const fetchMock = vi
      .fn()
      // root listing: one folder "Movies", one video at root
      .mockResolvedValueOnce(
        makeDriveResponse([
          driveFolder('folder-movies', 'Movies'),
          driveVideo('v-root', 'Akira.mp4'),
        ]),
      )
      // Movies listing: one sub-folder "Action", one video
      .mockResolvedValueOnce(
        makeDriveResponse([
          driveFolder('folder-action', 'Action'),
          driveVideo('v-movies', 'Parasite.2019.mp4'),
        ]),
      )
      // Movies/Action listing
      .mockResolvedValueOnce(
        makeDriveResponse([driveVideo('v-action', 'The.Dark.Knight.2008.mp4')]),
      );

    vi.stubGlobal('fetch', fetchMock);

    const videos = await listVideosRecursive('root-folder-id');

    expect(videos).toHaveLength(3);

    const rootVideo = videos.find((v) => v.id === 'v-root')!;
    expect(rootVideo.path).toBe('');

    const moviesVideo = videos.find((v) => v.id === 'v-movies')!;
    expect(moviesVideo.path).toBe('Movies');

    const actionVideo = videos.find((v) => v.id === 'v-action')!;
    expect(actionVideo.path).toBe('Movies/Action');
  });

  it('follows nextPageToken and combines results', async () => {
    const fetchMock = vi
      .fn()
      // page 1 — has a nextPageToken
      .mockResolvedValueOnce(
        makeDriveResponse(
          [driveVideo('v1', 'File1.mp4')],
          'token-page-2',
        ),
      )
      // page 2 — no more pages
      .mockResolvedValueOnce(
        makeDriveResponse([driveVideo('v2', 'File2.mp4')]),
      );

    vi.stubGlobal('fetch', fetchMock);

    const videos = await listVideosRecursive('root-folder-id');

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(videos).toHaveLength(2);
    expect(videos.map((v) => v.id).sort()).toEqual(['v1', 'v2']);
  });

  it('filters out non-video mimeTypes', async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(
      makeDriveResponse([
        { id: 'd1', name: 'README.txt', mimeType: 'text/plain' },
        { id: 'd2', name: 'cover.jpg', mimeType: 'image/jpeg' },
        driveVideo('v1', 'Akira.mp4'),
      ]),
    );
    vi.stubGlobal('fetch', fetchMock);

    const videos = await listVideosRecursive('root-folder-id');

    expect(videos).toHaveLength(1);
    expect(videos[0].id).toBe('v1');
  });

  it('uses fallback thumbnail URL when thumbnailLink is absent', async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(
      makeDriveResponse([driveVideo('vid-no-thumb', 'Akira.mp4')]),
    );
    vi.stubGlobal('fetch', fetchMock);

    const videos = await listVideosRecursive('root-folder-id');

    expect(videos[0].thumbnailUrl).toBe(
      'https://drive.google.com/thumbnail?id=vid-no-thumb&sz=w480',
    );
  });

  it('populates parsedTitle and type for anime-style file', async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(
      makeDriveResponse([driveVideo('n1', 'Naruto.S01E03.mp4')]),
    );
    vi.stubGlobal('fetch', fetchMock);

    const videos = await listVideosRecursive('root-folder-id');

    expect(videos[0].parsedTitle).toBe('Naruto');
    expect(videos[0].type).toBe('anime');
    expect(videos[0].season).toBe(1);
    expect(videos[0].episode).toBe(3);
  });

  it('populates parsedTitle and type for movie-style file', async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(
      makeDriveResponse([driveVideo('i1', 'Inception.2010.mp4')]),
    );
    vi.stubGlobal('fetch', fetchMock);

    const videos = await listVideosRecursive('root-folder-id');

    expect(videos[0].parsedTitle).toBe('Inception');
    expect(videos[0].type).toBe('movie');
    expect(videos[0].year).toBe(2010);
    expect(videos[0].season).toBeUndefined();
    expect(videos[0].episode).toBeUndefined();
  });
});

describe('getVideos cache', () => {
  beforeEach(() => {
    __resetCache();
    vi.restoreAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    __resetCache();
  });

  it('caches: second consecutive call returns cached: true with no extra fetches', async () => {
    // Use mockImplementation so a fresh Response is created per call
    const fetchMock = vi
      .fn()
      .mockImplementation(() =>
        Promise.resolve(makeDriveResponse([driveVideo('v1', 'Akira.mp4')])),
      );
    vi.stubGlobal('fetch', fetchMock);

    const first = await getVideos('root-folder-id');
    const callsAfterFirst = fetchMock.mock.calls.length;

    const second = await getVideos('root-folder-id');

    expect(first.cached).toBe(false);
    expect(second.cached).toBe(true);
    // No additional fetches for the second call
    expect(fetchMock.mock.calls.length).toBe(callsAfterFirst);
  });

  it('force: true bypasses cache', async () => {
    // Use mockImplementation so a fresh Response is created per call
    // (Response body can only be consumed once)
    const fetchMock = vi
      .fn()
      .mockImplementation(() =>
        Promise.resolve(makeDriveResponse([driveVideo('v1', 'Akira.mp4')])),
      );
    vi.stubGlobal('fetch', fetchMock);

    await getVideos('root-folder-id');
    const callsAfterFirst = fetchMock.mock.calls.length;

    const forced = await getVideos('root-folder-id', { force: true });

    expect(forced.cached).toBe(false);
    expect(fetchMock.mock.calls.length).toBeGreaterThan(callsAfterFirst);
  });

  it('rethrows on fetch failure when no prior cache exists', async () => {
    const fetchMock = vi
      .fn()
      .mockImplementation(() =>
        Promise.resolve(new Response('Internal Server Error', { status: 500 })),
      );
    vi.stubGlobal('fetch', fetchMock);

    await expect(getVideos('root-folder-id')).rejects.toThrow(/Drive API error 500/);
  });

  it('returns stale cache on fetch failure when prior cache exists', async () => {
    let callCount = 0;
    // Use mockImplementation: first call returns success, subsequent fail
    const fetchMock = vi.fn().mockImplementation(() => {
      callCount++;
      if (callCount === 1) {
        return Promise.resolve(makeDriveResponse([driveVideo('v1', 'Akira.mp4')]));
      }
      return Promise.resolve(new Response('Service Unavailable', { status: 503 }));
    });
    vi.stubGlobal('fetch', fetchMock);

    const first = await getVideos('root-folder-id');
    expect(first.cached).toBe(false);

    // Force a refetch that will fail
    const fallback = await getVideos('root-folder-id', { force: true });

    expect(fallback.cached).toBe(true);
    expect(fallback.videos).toHaveLength(1);
    expect(fallback.videos[0].id).toBe('v1');
  });
});
