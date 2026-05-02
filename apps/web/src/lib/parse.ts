export interface ParsedFilename {
  title: string;
  season?: number;
  episode?: number;
  year?: number;
}

// Scene tags with their original separators (pre-normalization)
// Listed longest/most-specific first to avoid partial matches.
const SCENE_TAGS_RAW = [
  'WEB-DL', 'WEBRip', 'HQ-Rip', 'Dual-Audio', 'Dual Audio',
  'AAC5\\.1', 'DDP5\\.1', 'AAC5 1', 'DDP5 1',
  '2160p', '1080p', '720p', '480p',
  '10bit',
  'BluRay', 'BRRip', 'HDRip', 'HDTC',
  'x265', 'x264', 'H264', 'HEVC',
  'AAC', 'DTS',
  'WEB', '4K',
  'Hindi', 'MULTi',
  'REPACK', 'PROPER', 'EXTENDED', 'IMAX', 'LiNE',
];

// Build a single regex from the tag list, word-bounded, case-insensitive
function buildTagsRe(tags: string[]): RegExp {
  return new RegExp(`(?<![\\w])(?:${tags.join('|')})(?![\\w])`, 'gi');
}

const SCENE_TAGS_RE = buildTagsRe(SCENE_TAGS_RAW);

export function parseFilename(name: string): ParsedFilename {
  // 1. Strip file extension (last .ext)
  let s = name.replace(/\.[^.]+$/, '');

  // 2. Extract year early — handle both (YEAR) with parens and bare YEAR
  //    Do this before separator normalization so we catch "Inception (2010)"
  let year: number | undefined;

  // Try (YEAR) form first — strip the whole parenthesised group
  s = s.replace(/\(\s*((?:19|20)\d{2})\s*\)/, (_, y) => {
    year = parseInt(y, 10);
    return ' ';
  });

  // Strip scene tags before separator conversion (handles AAC5.1, HQ-Rip, etc.)
  s = s.replace(SCENE_TAGS_RE, ' ');

  // 3. Replace separators with spaces, collapse
  s = s.replace(/[._]/g, ' ').replace(/-/g, ' ');
  s = s.replace(/\s+/g, ' ').trim();

  // 3b. Strip scene tags again after normalization (catches AAC5 1, DDP5 1, Dual Audio, etc.)
  s = s.replace(SCENE_TAGS_RE, ' ');
  s = s.replace(/\s+/g, ' ').trim();

  // 4. Extract year from bare position (if not already found via parens)
  if (year == null) {
    s = s.replace(/\b((?:19|20)\d{2})\b/, (_, y) => {
      year = parseInt(y, 10);
      return ' ';
    });
    s = s.replace(/\s+/g, ' ').trim();
  }

  // 5. Extract season/episode
  let season: number | undefined;
  let episode: number | undefined;

  // Priority 1: S01E03 / s01e03 / S1E3
  const seMatch = s.match(/\bS(\d{1,2})E(\d{1,3})\b/i);
  if (seMatch) {
    season = parseInt(seMatch[1], 10);
    episode = parseInt(seMatch[2], 10);
    s = s.replace(/\bS\d{1,2}E\d{1,3}\b/i, ' ');
  }

  if (season == null) {
    // Priority 2: 1x05 / 01x05
    const xMatch = s.match(/\b(\d{1,2})x(\d{2,3})\b/i);
    if (xMatch) {
      season = parseInt(xMatch[1], 10);
      episode = parseInt(xMatch[2], 10);
      s = s.replace(/\b\d{1,2}x\d{2,3}\b/i, ' ');
    }
  }

  if (season == null && episode == null) {
    // Priority 3: Season N Episode M
    const seFullMatch = s.match(/\bSeason\s+(\d+)\s+Episode\s+(\d+)\b/i);
    if (seFullMatch) {
      season = parseInt(seFullMatch[1], 10);
      episode = parseInt(seFullMatch[2], 10);
      s = s.replace(/\bSeason\s+\d+\s+Episode\s+\d+\b/i, ' ');
    }
  }

  if (season == null && episode == null) {
    // Priority 4: Episode N / Ep N / Ep0N / E0N (no season prefix)
    const epMatch = s.match(/\b(?:Episode|Ep|E)[\s]?(\d{1,3})\b/i);
    if (epMatch) {
      episode = parseInt(epMatch[1], 10);
      s = s.replace(/\b(?:Episode|Ep|E)[\s]?\d{1,3}\b/i, ' ');
    }
  }

  // Strip leftover "Season N" tag
  s = s.replace(/\bSeason\s+\d+\b/i, ' ');

  // 6a. Strip square-bracket and curly-brace groups entirely
  s = s.replace(/\[[^\]]*\]/g, ' ');
  s = s.replace(/\{[^}]*\}/g, ' ');

  // 6b. Strip empty parentheses (leftover after year extraction)
  s = s.replace(/\(\s*\)/g, ' ');

  // 6c. Strip trailing release-group suffix after final space+hyphen/underscore
  //     Only if the suffix is all-caps/alphanumeric, length 2–15, no spaces
  s = s.replace(/\s[-_]([A-Za-z0-9]{2,15})$/, () => ' ');

  // Collapse spaces
  s = s.replace(/\s+/g, ' ').trim();

  // 7. Title-case: capitalize first word-char of each word.
  //    Preserve all-caps tokens of length ≤ 4 (AOT, MHA, etc.)
  const titled = s
    .split(' ')
    .filter(Boolean)
    .map((word) => {
      if (/^[A-Z]{1,4}$/.test(word)) return word;
      return word[0].toUpperCase() + word.slice(1).toLowerCase();
    })
    .join(' ');

  // 8. Fallback to original if title ended up empty
  const title = titled.trim() || name;

  const result: ParsedFilename = { title };
  if (year != null) result.year = year;
  if (season != null) result.season = season;
  if (episode != null) result.episode = episode;
  return result;
}

export function detectType(parsed: ParsedFilename): 'anime' | 'movie' {
  return parsed.season != null || parsed.episode != null ? 'anime' : 'movie';
}
