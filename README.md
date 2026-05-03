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

## Deployment (Cloud Run)

1. Authenticate: `gcloud auth login` and set project.
2. From the repo root: `gcloud run deploy hikariplay --source . --platform managed --region <YOUR_REGION> --allow-unauthenticated`
3. Set environment variables in the Cloud Run service:
   - `DRIVE_API_KEY`
   - `DRIVE_FOLDER_ID`
   - `OMDB_API_KEY`

The container exposes `8080` (mapped to `$PORT` automatically by Cloud Run).
