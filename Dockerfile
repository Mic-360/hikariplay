# syntax=docker/dockerfile:1.7

# --- builder ---
FROM oven/bun:1 AS builder
WORKDIR /app

# Copy workspace manifests + lockfile for cache-friendly layer
COPY package.json bun.lock turbo.json tsconfig.json bts.jsonc ./
COPY apps/web/package.json apps/web/
COPY packages/env/package.json packages/env/
COPY packages/config/package.json packages/config/

RUN bun install --frozen-lockfile

# Copy the actual source
COPY apps/web apps/web
COPY packages packages

# Build the SvelteKit app (skip env validation — vars are injected at runtime)
WORKDIR /app/apps/web
RUN SKIP_ENV_VALIDATION=true bun run build

# --- runtime ---
FROM node:20-alpine AS runtime
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=8080

COPY --from=builder /app /app

WORKDIR /app/apps/web

EXPOSE 8080
CMD ["node", "build/index.js"]
