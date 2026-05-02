// Shared poster types — imported by both server (posterCache.ts, poster.ts)
// and client (poster.ts). No logic, no side-effects.

export type PosterSource = 'anilist' | 'omdb' | 'drive' | 'none';

export interface PosterResult {
  url: string | null;
  source: PosterSource;
}
