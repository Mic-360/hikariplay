import type { PosterResult } from '$lib/posterTypes.js';
import { buildCacheKey, readCache, writeCache } from './posterCache.js';

export type { PosterResult };

// ---------------------------------------------------------------------------
// AniList fetcher
// ---------------------------------------------------------------------------

const ANILIST_URL = 'https://graphql.anilist.co';
const ANILIST_QUERY = `query ($search: String) { Media(search: $search, type: ANIME) { coverImage { extraLarge large } } }`;

/**
 * Fetch an anime poster from AniList GraphQL API.
 * Returns null on any error (network, non-2xx, missing fields).
 */
export async function fetchAniListPoster(title: string): Promise<string | null> {
  try {
    const res = await fetch(ANILIST_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({ query: ANILIST_QUERY, variables: { search: title } }),
    });

    if (!res.ok) return null;

    const json = (await res.json()) as {
      data?: { Media?: { coverImage?: { extraLarge?: string; large?: string } } };
    };

    const cover = json?.data?.Media?.coverImage;
    if (!cover) return null;

    return cover.extraLarge ?? cover.large ?? null;
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------------------
// OMDb fetcher
// ---------------------------------------------------------------------------

const OMDB_BASE = 'https://www.omdbapi.com/';

/**
 * Fetch a movie poster from OMDb.
 * Returns null when apiKey is missing, on errors, or when OMDb has no poster.
 */
export async function fetchOmdbPoster(
  title: string,
  year: number | undefined,
  apiKey: string,
): Promise<string | null> {
  if (!apiKey) return null;

  try {
    let url = `${OMDB_BASE}?apikey=${apiKey}&t=${encodeURIComponent(title)}`;
    if (year != null) url += `&y=${year}`;

    const res = await fetch(url);
    if (!res.ok) return null;

    const json = (await res.json()) as {
      Response?: string;
      Poster?: string;
    };

    if (json.Response === 'False') return null;
    if (!json.Poster || json.Poster === 'N/A') return null;

    return json.Poster;
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------------------
// Orchestrator
// ---------------------------------------------------------------------------

/**
 * Resolve a poster for a video using the priority order:
 *   1. In-memory cache (24h TTL)
 *   2. AniList (anime) or OMDb (movie)
 *   3. Drive thumbnail fallback
 *   4. { url: null, source: 'none' }
 *
 * Pass omdbApiKey from the route handler so this module stays env-free
 * and is easily testable.
 */
export async function getPoster(args: {
  title: string;
  type: 'anime' | 'movie';
  year?: number;
  driveThumbnail?: string;
  omdbApiKey?: string;
}): Promise<PosterResult> {
  const { title, type, year, driveThumbnail, omdbApiKey } = args;

  const key = buildCacheKey(type, title, year);
  const cached = readCache(key);
  if (cached && !cached.url?.includes('lh3.googleusercontent.com/drive-storage')) {
    return cached;
  }

  let result: PosterResult;

  if (type === 'anime') {
    const url = await fetchAniListPoster(title);
    if (url != null) {
      result = { url, source: 'anilist' };
    } else if (driveThumbnail) {
      result = { url: driveThumbnail, source: 'drive' };
    } else {
      result = { url: null, source: 'none' };
    }
  } else {
    // type === 'movie'
    const url = await fetchOmdbPoster(title, year, omdbApiKey ?? '');
    if (url != null) {
      result = { url, source: 'omdb' };
    } else if (driveThumbnail) {
      result = { url: driveThumbnail, source: 'drive' };
    } else {
      result = { url: null, source: 'none' };
    }
  }

  writeCache(key, result);
  return result;
}
