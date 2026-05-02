export type ContentType = 'anime' | 'movie';

export interface Video {
  id: string;
  name: string;          // raw filename
  parsedTitle: string;
  type: ContentType;
  season?: number;
  episode?: number;
  year?: number;
  path: string;          // slash-joined folder path inside the Drive root
  streamUrl: string;     // direct Drive URL
  thumbnailUrl?: string; // Drive thumbnailLink
}

export interface ContinueWatchingEntry {
  videoId: string;
  progress: number;     // seconds
  duration: number;     // seconds
  lastWatched: number;  // ms epoch
}
