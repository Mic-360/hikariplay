# HikariPlay — Design

## Architecture

User → Cloudflare (movies.bhaumicsingh.tech)
        ↓
Cloud Run (SvelteKit fullstack)
        ↓
Google Drive API
        ↓
Direct video streaming (client-side)

---

## Framework Choice

Using SvelteKit fullstack because:
- Supports server + client in one app
- Works natively with Cloud Run :contentReference[oaicite:0]{index=0}
- Reduces infra complexity

---

## Server Responsibilities

Located in:
src/routes/api/

Responsibilities:
- Fetch Google Drive files
- Recursive traversal
- Transform data
- Cache results

---

## Client Responsibilities

- Render UI
- Handle search
- Manage playback
- Cache posters
- Track progress

---

## Data Flow

1. Client calls /api/videos
2. Server fetches Drive data
3. Server returns processed list
4. Client:
   - parses filenames
   - fetches posters
   - caches results

---

## Drive Indexing Strategy

- Recursive traversal
- Parallel fetching with Promise.all
- Limit concurrency (5–10)

Output format:
{
  id,
  name,
  parsedTitle,
  path,
  streamUrl
}

---

## Poster System Design

### Step 1: Detect type
- anime → AniList
- movie → OMDb

### Step 2: Fetch poster
- GraphQL (AniList)
- REST (OMDb)

### Step 3: Cache result

### Step 4: Fallback
- Drive thumbnail

---

## Search Design

Library is small → client-side search

Use:
- Fuse.js

Indexed fields:
- name
- parsedTitle

---

## Continue Watching Design

Storage:
- localStorage

Structure:
{
  videoId: {
    progress,
    duration,
    lastWatched
  }
}

---

## Streaming Design

Client directly streams from Google Drive:
- reduces Cloud Run bandwidth usage
- avoids proxy overhead

---

## PWA Design

Use:
- Service Worker
- Cache:
  - UI shell
  - poster images

---

## Deployment Design

- Single container
- SvelteKit Node adapter
- Exposes port via $PORT env var :contentReference[oaicite:1]{index=1}

---

## Domain Setup

- Cloudflare DNS → Cloud Run
- Subdomain:
  movies.bhaumicsingh.tech