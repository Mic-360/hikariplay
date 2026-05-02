# HikariPlay

Personal streaming web app that indexes and plays videos from a public Google Drive folder.

## Prerequisites

- Node 20+
- [Bun](https://bun.sh) (monorepo package manager)

## Setup

```bash
bun install
cp .env.example .env
# Fill in DRIVE_API_KEY, DRIVE_FOLDER_ID, OMDB_API_KEY in .env
```

## Development

```bash
bun run dev:web
```

## Build

```bash
bun run build
```

## Deploy

```bash
gcloud run deploy --source .
```
