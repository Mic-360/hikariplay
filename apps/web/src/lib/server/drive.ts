import { env } from '@hikariplay/env/server';
import { parseFilename, detectType } from '$lib/parse.js';
import type { Video } from '$lib/types.js';

// ---------------------------------------------------------------------------
// pLimit: tiny concurrency limiter — no external dep
// ---------------------------------------------------------------------------
function pLimit(concurrency: number) {
  let running = 0;
  const queue: Array<() => void> = [];

  function next() {
    if (running < concurrency && queue.length > 0) {
      running++;
      const run = queue.shift()!;
      run();
    }
  }

  return function limit<T>(fn: () => Promise<T>): Promise<T> {
    return new Promise<T>((resolve, reject) => {
      queue.push(() => {
        fn()
          .then(resolve, reject)
          .finally(() => {
            running--;
            next();
          });
      });
      next();
    });
  };
}

// ---------------------------------------------------------------------------
// Drive API types
// ---------------------------------------------------------------------------
interface DriveFile {
  id: string;
  name: string;
  mimeType: string;
  parents?: string[];
  thumbnailLink?: string;
}

interface DriveListResponse {
  files: DriveFile[];
  nextPageToken?: string;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
const DRIVE_API_BASE = 'https://www.googleapis.com/drive/v3/files';
const FOLDER_MIME = 'application/vnd.google-apps.folder';

async function listPage(
  folderId: string,
  apiKey: string,
  pageToken?: string,
): Promise<DriveListResponse> {
  const q = encodeURIComponent(`'${folderId}' in parents and trashed = false`);
  const fields = encodeURIComponent(
    'files(id,name,mimeType,parents,thumbnailLink),nextPageToken',
  );
  let url =
    `${DRIVE_API_BASE}?q=${q}&fields=${fields}&pageSize=1000&key=${apiKey}`;
  if (pageToken) url += `&pageToken=${encodeURIComponent(pageToken)}`;

  const res = await globalThis.fetch(url);
  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(
      `Drive API error ${res.status}: ${body.slice(0, 200)}`,
    );
  }
  return res.json() as Promise<DriveListResponse>;
}

async function listAllPages(
  folderId: string,
  apiKey: string,
): Promise<DriveFile[]> {
  const files: DriveFile[] = [];
  let pageToken: string | undefined;
  do {
    const page = await listPage(folderId, apiKey, pageToken);
    files.push(...page.files);
    pageToken = page.nextPageToken;
  } while (pageToken);
  return files;
}

// ---------------------------------------------------------------------------
// Recursive listing
// ---------------------------------------------------------------------------
export async function listVideosRecursive(folderId: string): Promise<Video[]> {
  const apiKey = env.DRIVE_API_KEY;
  const limit = pLimit(6);
  const videos: Video[] = [];

  async function walk(parentId: string, pathPrefix: string) {
    const files = await listAllPages(parentId, apiKey);

    const folderTasks: Array<Promise<void>> = [];

    for (const file of files) {
      if (file.mimeType === FOLDER_MIME) {
        const folderPath = pathPrefix
          ? `${pathPrefix}/${file.name}`
          : file.name;
        folderTasks.push(limit(() => walk(file.id, folderPath)));
      } else if (file.mimeType.startsWith('video/')) {
        const parsed = parseFilename(file.name);
        const type = detectType(parsed);
        const video: Video = {
          id: file.id,
          name: file.name,
          parsedTitle: parsed.title,
          type,
          path: pathPrefix,
          streamUrl: `https://drive.google.com/uc?export=download&id=${file.id}`,
          thumbnailUrl: file.thumbnailLink
            ? file.thumbnailLink
            : `https://drive.google.com/thumbnail?id=${file.id}&sz=w480`,
        };
        if (parsed.season != null) video.season = parsed.season;
        if (parsed.episode != null) video.episode = parsed.episode;
        if (parsed.year != null) video.year = parsed.year;
        videos.push(video);
      }
    }

    await Promise.all(folderTasks);
  }

  await walk(folderId, '');

  videos.sort((a, b) => {
    const pathCmp = a.path.localeCompare(b.path);
    if (pathCmp !== 0) return pathCmp;
    return a.name.localeCompare(b.name);
  });

  return videos;
}

// ---------------------------------------------------------------------------
// In-memory cache
// ---------------------------------------------------------------------------
const CACHE_TTL_MS = 10 * 60 * 1000;

type CacheEntry = { videos: Video[]; fetchedAt: number };
const cache = new Map<string, CacheEntry>();

export function __resetCache() {
  cache.clear();
}

export async function getVideos(
  folderId: string,
  opts?: { force?: boolean },
): Promise<{ videos: Video[]; cached: boolean; fetchedAt: number }> {
  const existing = cache.get(folderId);
  const now = Date.now();

  if (
    !opts?.force &&
    existing &&
    now - existing.fetchedAt < CACHE_TTL_MS
  ) {
    return { videos: existing.videos, cached: true, fetchedAt: existing.fetchedAt };
  }

  try {
    const videos = await listVideosRecursive(folderId);
    const fetchedAt = Date.now();
    cache.set(folderId, { videos, fetchedAt });
    return { videos, cached: false, fetchedAt };
  } catch (err) {
    if (existing) {
      return { videos: existing.videos, cached: true, fetchedAt: existing.fetchedAt };
    }
    throw err;
  }
}
