# HikariPlay — Specification

## Overview
HikariPlay is a personal streaming web app that:
- Indexes video files from a public Google Drive folder
- Displays them in a Netflix-like UI
- Streams videos directly from Google Drive
- Runs as a single fullstack SvelteKit app deployed on Cloud Run

---

## Core Constraints

- No authentication
- Only public Google Drive files
- No database (use in-memory + IndexedDB)
- Max users: 1–4
- Library size: 10–50 videos

---

## Functional Requirements

### 1. Video Indexing
- Accept a Google Drive folder ID
- Recursively fetch all files
- Include nested folders
- Filter only video files (mimeType: video/*)

---

### 2. Video Playback
- Use direct Google Drive streaming URL:
  https://drive.google.com/uc?export=download&id=FILE_ID
- Must support:
  - HTML5 video playback
  - External playback (VLC compatibility)

---

### 3. UI Layout

Sections:
- Continue Watching (top row)
- Library (grid layout)

Each video card includes:
- Poster
- Title
- Play button

---

### 4. Search (Client-side)
- Fuzzy search using Fuse.js
- Search fields:
  - filename
  - parsed title

---

### 5. Continue Watching
- Store locally (localStorage)
- Track:
  - progress
  - duration
  - last watched timestamp
- Resume playback automatically

---

### 6. Poster System

Priority:
1. Anime → AniList API
2. Movies → OMDb API
3. Fallback → Google Drive thumbnail

---

### 7. File Parsing

Extract from filename:
- Title
- Episode info (if exists)

Example:
Naruto.S01E03.mp4 → "Naruto"

---

### 8. Content Detection

Determine:
- anime (series)
- movie

Rules:
- If contains SxxExx or epXX → anime
- Else → movie

---

### 9. Caching

Server:
- In-memory cache (10 min TTL)

Client:
- IndexedDB:
  - video list
  - posters

---

### 10. PWA Support

- Installable app
- Offline UI shell
- Cached assets

---

### 11. Error Handling

Handle:
- Drive API failure
- Poster fetch failure
- Video playback failure

UI must show:
- Retry option
- Fallback messaging

---

## Non-Goals

- No user accounts
- No uploads
- No transcoding
- No DRM