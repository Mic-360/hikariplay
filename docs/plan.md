# HikariPlay — Implementation Plan

## Phase 1 — Setup

1. Create SvelteKit app
2. Install dependencies:
   - idb
   - fuse.js
   - @vite-pwa/sveltekit

3. Configure Node adapter

---

## Phase 2 — API Layer

1. Create /api/videos endpoint
2. Implement:
   - Drive API fetch
   - recursive traversal
   - caching (TTL 10 min)

3. Transform output:
   - add streamUrl
   - flatten structure

---

## Phase 3 — Parsing + Detection

1. Implement filename parser
2. Implement type detection:
   - anime vs movie

---

## Phase 4 — Poster Service

1. Create poster service module
2. Implement:
   - AniList fetch
   - OMDb fetch
   - fallback logic

3. Add caching (IndexedDB)

---

## Phase 5 — UI

1. Build layout:
   - Continue Watching row
   - Library grid

2. Video card:
   - poster
   - title
   - play button

3. Modal player or dedicated page

---

## Phase 6 — Search

1. Integrate Fuse.js
2. Bind to input field
3. Filter displayed videos

---

## Phase 7 — Continue Watching

1. Track video progress
2. Save to localStorage
3. Resume playback

---

## Phase 8 — PWA

1. Configure plugin
2. Add manifest
3. Enable caching

---

## Phase 9 — Lazy Loading

1. Do NOT preload videos
2. Load only on click

---

## Phase 10 — Error Handling

1. Add retry UI
2. Handle:
   - API failure
   - playback failure

---

## Phase 11 — Deployment

1. Build app
2. Deploy using:
   gcloud run deploy --source . :contentReference[oaicite:2]{index=2}

3. Set environment variables:
   - DRIVE_API_KEY
   - DRIVE_FOLDER_ID
   - OMDB_API_KEY

---

## Phase 12 — Domain

1. Add custom domain in Cloud Run
2. Configure Cloudflare DNS:
   - CNAME → ghs.googlehosted.com

---

## Phase 13 — Polish

1. Add animations
2. Improve loading states
3. Optimize caching