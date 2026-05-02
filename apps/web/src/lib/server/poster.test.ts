import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  fetchAniListPoster,
  fetchOmdbPoster,
  getPoster,
} from './poster.js';
import { __resetCache } from './posterCache.js';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function makeJsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  });
}

function anilistOk(extraLarge?: string, large?: string): Response {
  return makeJsonResponse({
    data: { Media: { coverImage: { extraLarge: extraLarge ?? null, large: large ?? null } } },
  });
}

function omdbOk(poster: string): Response {
  return makeJsonResponse({ Response: 'True', Poster: poster });
}

// ---------------------------------------------------------------------------
// fetchAniListPoster
// ---------------------------------------------------------------------------

describe('fetchAniListPoster', () => {
  afterEach(() => vi.restoreAllMocks());

  it('returns extraLarge URL on success', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce(
      anilistOk('https://img.anilist.co/extra.jpg', 'https://img.anilist.co/large.jpg'),
    ));

    const url = await fetchAniListPoster('Naruto');
    expect(url).toBe('https://img.anilist.co/extra.jpg');
  });

  it('falls back to large when extraLarge is null', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce(
      anilistOk(undefined, 'https://img.anilist.co/large.jpg'),
    ));

    const url = await fetchAniListPoster('Naruto');
    expect(url).toBe('https://img.anilist.co/large.jpg');
  });

  it('returns null on non-2xx response', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce(
      new Response('Not Found', { status: 404 }),
    ));

    const url = await fetchAniListPoster('NonExistent');
    expect(url).toBeNull();
  });

  it('returns null when data.Media is missing', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce(
      makeJsonResponse({ data: {} }),
    ));

    const url = await fetchAniListPoster('NonExistent');
    expect(url).toBeNull();
  });

  it('returns null on network error', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValueOnce(new TypeError('fetch failed')));

    const url = await fetchAniListPoster('Naruto');
    expect(url).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// fetchOmdbPoster
// ---------------------------------------------------------------------------

describe('fetchOmdbPoster', () => {
  afterEach(() => vi.restoreAllMocks());

  it('returns Poster URL on success', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce(
      omdbOk('https://m.media-amazon.com/poster.jpg'),
    ));

    const url = await fetchOmdbPoster('Inception', 2010, 'test-key');
    expect(url).toBe('https://m.media-amazon.com/poster.jpg');
  });

  it('returns null when Response is "False"', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce(
      makeJsonResponse({ Response: 'False', Error: 'Movie not found!' }),
    ));

    const url = await fetchOmdbPoster('UnknownTitle', undefined, 'test-key');
    expect(url).toBeNull();
  });

  it('returns null when Poster is "N/A"', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce(
      makeJsonResponse({ Response: 'True', Poster: 'N/A' }),
    ));

    const url = await fetchOmdbPoster('SomeMovie', 2000, 'test-key');
    expect(url).toBeNull();
  });

  it('returns null without making any fetch when apiKey is empty', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    const url = await fetchOmdbPoster('Inception', 2010, '');
    expect(url).toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('returns null without making any fetch when apiKey is falsy', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    // Cast needed to simulate missing key at runtime
    const url = await fetchOmdbPoster('Inception', 2010, undefined as unknown as string);
    expect(url).toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('returns null on network error', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValueOnce(new TypeError('fetch failed')));

    const url = await fetchOmdbPoster('Inception', 2010, 'test-key');
    expect(url).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// getPoster orchestration
// ---------------------------------------------------------------------------

describe('getPoster', () => {
  beforeEach(() => __resetCache());
  afterEach(() => {
    __resetCache();
    vi.restoreAllMocks();
  });

  it('type=anime calls AniList and returns anilist source', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce(
      anilistOk('https://img.anilist.co/extra.jpg'),
    ));

    const result = await getPoster({ title: 'Naruto', type: 'anime' });
    expect(result.source).toBe('anilist');
    expect(result.url).toBe('https://img.anilist.co/extra.jpg');
  });

  it('type=movie calls OMDb and returns omdb source', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce(
      omdbOk('https://m.media-amazon.com/poster.jpg'),
    ));

    const result = await getPoster({
      title: 'Inception',
      type: 'movie',
      year: 2010,
      omdbApiKey: 'test-key',
    });
    expect(result.source).toBe('omdb');
    expect(result.url).toBe('https://m.media-amazon.com/poster.jpg');
  });

  it('falls back to drive thumbnail when upstream returns null', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce(
      makeJsonResponse({ data: {} }),        // AniList → no Media
    ));

    const result = await getPoster({
      title: 'UnknownAnime',
      type: 'anime',
      driveThumbnail: 'https://drive.google.com/thumb.jpg',
    });
    expect(result.source).toBe('drive');
    expect(result.url).toBe('https://drive.google.com/thumb.jpg');
  });

  it('returns { url: null, source: "none" } when upstream null and no drive thumbnail', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce(
      makeJsonResponse({ data: {} }),
    ));

    const result = await getPoster({ title: 'Ghost', type: 'anime' });
    expect(result.source).toBe('none');
    expect(result.url).toBeNull();
  });

  it('second call with same args does not re-fetch (cache hit)', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      anilistOk('https://img.anilist.co/cached.jpg'),
    );
    vi.stubGlobal('fetch', fetchMock);

    const first = await getPoster({ title: 'Naruto', type: 'anime' });
    const callsAfterFirst = fetchMock.mock.calls.length;

    const second = await getPoster({ title: 'Naruto', type: 'anime' });

    expect(first.url).toBe(second.url);
    expect(fetchMock.mock.calls.length).toBe(callsAfterFirst); // no extra fetch
  });

  it('cache is case/whitespace-insensitive for title', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      anilistOk('https://img.anilist.co/cached.jpg'),
    );
    vi.stubGlobal('fetch', fetchMock);

    await getPoster({ title: 'Naruto', type: 'anime' });
    const callsAfterFirst = fetchMock.mock.calls.length;

    // Same title, different casing & whitespace — should hit cache
    await getPoster({ title: '  NARUTO  ', type: 'anime' });
    expect(fetchMock.mock.calls.length).toBe(callsAfterFirst);
  });

  it('negative caching: null result is cached and prevents re-fetch', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      makeJsonResponse({ data: {} }), // no Media → null
    );
    vi.stubGlobal('fetch', fetchMock);

    const first = await getPoster({ title: 'Ghost', type: 'anime' });
    expect(first.url).toBeNull();
    const callsAfterFirst = fetchMock.mock.calls.length;

    const second = await getPoster({ title: 'Ghost', type: 'anime' });
    expect(second.url).toBeNull();
    expect(fetchMock.mock.calls.length).toBe(callsAfterFirst);
  });
});
