<div align="center">
<br/><br/>

<h1>光 HikariPlay</h1>

<p><strong>A private cinema for the films you actually own.</strong></p>

<p>
  Personal streaming web app — indexes video files from a public Google Drive folder,
  fetches cover art automatically, and plays everything in the browser or hands the
  stream straight to VLC.
</p>

<p>
  <img alt="SvelteKit" src="https://img.shields.io/badge/SvelteKit-v2-FF3E00?style=flat-square&logo=svelte&logoColor=white" />
  <img alt="Bun" src="https://img.shields.io/badge/Bun-1.3-fbf0df?style=flat-square&logo=bun&logoColor=black" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-6-3178C6?style=flat-square&logo=typescript&logoColor=white" />
  <img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind_CSS-v4-38BDF8?style=flat-square&logo=tailwindcss&logoColor=white" />
  <img alt="Deploy" src="https://img.shields.io/badge/Deploy-Cloud_Run-4285F4?style=flat-square&logo=googlecloud&logoColor=white" />
</p>

<img src="docs/screenshots/01-landing-hero.png" alt="HikariPlay — landing page" width="100%" style="border-radius:6px;" />

</div>

---

## Table of Contents

- [Overview](#overview)
- [Screenshots](#screenshots)
- [Feature Highlights](#feature-highlights)
- [Architecture](#architecture)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Setup](#setup)
- [Environment Variables](#environment-variables)
- [Development](#development)
- [Building](#building)
- [Testing](#testing)
- [Deployment](#deployment)
- [Design System](#design-system)
- [Roadmap](#roadmap)

---

## Overview

HikariPlay is a single-household streaming platform that turns a public Google Drive folder into a curated media catalog. It is intentionally small:

| Constraint         | Value                        |
| ------------------ | ---------------------------- |
| Authentication     | None — single household      |
| Database           | None — in-memory + IndexedDB |
| Library size       | 10–50 titles                 |
| Concurrent viewers | 1–4                          |
| Backend            | SvelteKit (Node adapter)     |
| Deployment         | Google Cloud Run             |

The architecture is deliberately lean. There are no background workers, no queues, and no databases to manage. The Drive API is the only external write dependency.

---

## Screenshots

### Landing page — the private cinema index

<img src="docs/screenshots/01-landing-hero.png" alt="Landing page hero" width="100%" />

### Feature highlights — how it works

<img src="docs/screenshots/02-landing-features.png" alt="Feature cards section" width="100%" />

### Manifesto & tech spec sheet

<img src="docs/screenshots/03-landing-manifesto.png" alt="Manifesto and spec sheet" width="100%" />

### Gallery — the full catalogue

<img src="docs/screenshots/04-gallery.png" alt="Gallery page with video cards and type filters" width="100%" />

### Player — cinematic projection room

<img src="docs/screenshots/05-player-top.png" alt="Player page — video and metadata" width="100%" />

### Player — VLC handoff & stream URL

<img src="docs/screenshots/06-player-actions.png" alt="Player page — Play in VLC and Copy URL buttons" width="100%" />

> **Demo video**: Drop a recording of the full flow into `docs/demo.mp4` and it will appear inline:
>
> ```html
> <video
>   src="docs/demo.mp4"
>   controls
>   width="100%"
> ></video>
> ```
>
> _(GitHub does not render `<video>` in Markdown — host the recording on YouTube or Loom and link it here.)_

---

## Feature Highlights

### 🎬 Indexed from Drive

Point HikariPlay at a single public Google Drive folder ID. It walks the tree recursively, finds every `video/*` file, parses filenames for title / season / episode, and builds an in-memory catalog with a 10-minute TTL cache.

### 🖼️ Automatic cover art

- **Anime** → AniList GraphQL API
- **Films** → OMDb REST API
- **Fallback** → Google Drive `thumbnailLink`
- Posters are persisted in IndexedDB; the shelf stays dressed even when APIs are unreachable.

### ▶️ In-browser streaming + VLC handoff

HTML5 `<video>` handles the common case. Every player page also exposes:

- **Play in VLC** — opens the `vlc://` deep-link, works on desktop and mobile
- **Copy stream URL** — one-click clipboard copy of the direct Drive URL for pasting into any player

### 💾 Continue Watching (offline-first)

Progress, duration, and last-watched timestamp are stored in IndexedDB. Resume picks up automatically on next visit — no server, no account, no telemetry.

### 🔍 Fuzzy search

Client-side search powered by **Fuse.js** across raw filename and parsed title with a 0.35 threshold and location-ignore mode.

### 📱 PWA

Installable app shell with service-worker asset caching. Works as a home-screen icon on mobile.

---

## Architecture

```
┌────────────────────────────────────────────────────────────────┐
│  Browser                                                       │
│                                                                │
│  SvelteKit (SSR)          IndexedDB                           │
│  ┌──────────────┐         ┌────────────────────────────┐      │
│  │  /           │  ←───→  │  video list (cache)        │      │
│  │  /gallery    │         │  poster blobs              │      │
│  │  /watch/[id] │         │  continue-watching entries │      │
│  └──────┬───────┘         └────────────────────────────┘      │
│         │ fetch                                                │
└─────────┼──────────────────────────────────────────────────────┘
          │  HTTPS
┌─────────┼──────────────────────────────────────────────────────┐
│  Server (Cloud Run — Node)                                     │
│                                                                │
│  /api/videos  ───► Google Drive API ──► parse ──► in-memory   │
│  /api/poster  ───► AniList / OMDb   ──► proxy                 │
│  /api/stream  ───► Drive redirect   ──► browser / VLC         │
└────────────────────────────────────────────────────────────────┘
```

The server is stateless. All persistence lives in the client (IndexedDB). The only mutable server state is a two-map in-memory cache (video list + poster results) that resets on container restart.

---

## Project Structure

```
hikariplay/
├── apps/
│   └── web/                  # SvelteKit application
│       ├── src/
│       │   ├── routes/
│       │   │   ├── +layout.svelte        # Global shell with nav
│       │   │   ├── +page.svelte          # Landing page
│       │   │   ├── gallery/
│       │   │   │   └── +page.svelte      # Video catalogue + filters
│       │   │   ├── watch/[id]/
│       │   │   │   └── +page.svelte      # Player (video + VLC handoff)
│       │   │   └── api/
│       │   │       ├── videos/           # List all Drive videos
│       │   │       ├── poster/           # Poster proxy (AniList / OMDb)
│       │   │       └── stream/[id]/      # Streaming redirect
│       │   └── lib/
│       │       ├── components/           # Shared UI components
│       │       ├── server/               # Drive + poster server logic
│       │       ├── continueWatching.ts   # IDB progress tracker
│       │       ├── idb.ts                # IndexedDB helpers
│       │       ├── parse.ts              # Filename parser
│       │       └── types.ts              # Shared TypeScript types
│       └── static/                       # SVG icons, favicon
├── packages/
│   ├── env/                  # Zod-validated env schema (@t3-oss/env-core)
│   └── config/               # Shared tsconfig
├── Dockerfile
├── turbo.json
└── package.json              # Bun workspace root
```

---

## Prerequisites

| Tool                                             | Version               |
| ------------------------------------------------ | --------------------- |
| [Node.js](https://nodejs.org/)                   | 20 +                  |
| [Bun](https://bun.sh/)                           | 1.3 +                 |
| [Google Cloud SDK](https://cloud.google.com/sdk) | Any (for deploy only) |

---

## Setup

```bash
# 1. Clone
git clone https://github.com/<you>/hikariplay.git
cd hikariplay

# 2. Install dependencies
bun install

# 3. Create env file
cp .env.example .env
```

Then fill in the values — see [Environment Variables](#environment-variables).

---

## Environment Variables

| Variable          | Required | Description                                               |
| ----------------- | -------- | --------------------------------------------------------- |
| `DRIVE_API_KEY`   | ✅       | Google API key with Drive API enabled                     |
| `DRIVE_FOLDER_ID` | ✅       | ID of the public root Drive folder containing your videos |
| `OMDB_API_KEY`    | ❌       | OMDb API key for movie poster / metadata lookup           |

**How to get them:**

1. **`DRIVE_API_KEY`** — [Google Cloud Console](https://console.cloud.google.com/) → APIs & Services → Credentials → Create API Key → restrict to "Google Drive API".
2. **`DRIVE_FOLDER_ID`** — Open the Drive folder in your browser; the long ID appears in the URL: `drive.google.com/drive/folders/<FOLDER_ID>`.
3. **`OMDB_API_KEY`** — Free at [omdbapi.com](https://www.omdbapi.com/apikey.aspx) (1,000 requests/day).

> The folder **must** be shared as "Anyone with the link can view" for the API to read it without OAuth.

---

## Development

```bash
# Start the SvelteKit dev server (hot reload)
bun run dev:web
```

The app is available at **http://localhost:5173**.

To run all packages in parallel via Turborepo:

```bash
bun run dev
```

---

## Building

```bash
bun run build
```

Builds the SvelteKit app with the Node adapter into `apps/web/build/`.

---

## Testing

```bash
# Unit tests (Vitest)
cd apps/web
bun run test

# Watch mode
bun run test:watch

# Type-check entire monorepo
bun run check-types
```

Tests cover:

- `parse.ts` — filename → title / episode / season extraction
- `continueWatching.ts` — progress persistence helpers
- `idb.ts` — IndexedDB read/write helpers
- `server/drive.ts` — Drive API response parsing
- `server/poster.ts` — poster resolver priority logic

---

## Deployment

### Google Cloud Run (recommended)

```bash
# Authenticate once
gcloud auth login
gcloud config set project <YOUR_PROJECT_ID>

# Deploy from repo root (builds Docker image automatically)
gcloud run deploy hikariplay \
  --source . \
  --platform managed \
  --region <YOUR_REGION> \
  --allow-unauthenticated
```

After the first deploy, set environment variables in the Cloud Run service:

```bash
gcloud run services update hikariplay \
  --region <YOUR_REGION> \
  --set-env-vars DRIVE_API_KEY=<key>,DRIVE_FOLDER_ID=<id>,OMDB_API_KEY=<key>
```

The container listens on `$PORT` (Cloud Run injects `8080` automatically).

### Docker (local / self-hosted)

```bash
docker build -t hikariplay .
docker run -p 8080:8080 \
  -e DRIVE_API_KEY=<key> \
  -e DRIVE_FOLDER_ID=<id> \
  -e OMDB_API_KEY=<key> \
  hikariplay
```

---

## Design System

HikariPlay uses a custom design language called **Midnight Cinema × Tokyo Print Edition**.

| Token              | Value                   | Description                |
| ------------------ | ----------------------- | -------------------------- |
| `--color-bg`       | `#0a0908`               | Warm theater black         |
| `--color-text`     | `#f3ecdf`               | Bone paper                 |
| `--color-accent`   | `#ff3b2f`               | Vermilion — signature red  |
| `--color-accent-2` | `#7cf9ff`               | Jade glow                  |
| `--font-serif`     | Instrument Serif        | Display / italic headers   |
| `--font-sans`      | Zen Kaku Gothic Antique | Body / UI labels           |
| `--font-mono`      | JetBrains Mono          | Catalog numbers / metadata |

Built with **Tailwind CSS v4** using custom `@theme` tokens and `@utility` directives.

---

## Roadmap

- [ ] Subtitles / SRT sidecar file support
- [ ] Per-folder season grouping in the gallery
- [ ] Keyboard shortcuts in the player
- [ ] Chromecast / AirPlay handoff
- [ ] Watchlist (IDB-persisted bookmarks)
- [ ] Drag-and-drop manual poster override

---

<div align="center">
  <p>光 — a private cinema</p>
  <p><sub>No login. No tracking. No buffering excuses.</sub></p>
</div>
