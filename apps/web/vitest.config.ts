import { defineConfig } from 'vitest/config';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

const libDir = resolve(fileURLToPath(import.meta.url), '..', 'src', 'lib');

export default defineConfig({
  resolve: {
    alias: {
      $lib: libDir,
    },
  },
  test: {
    environment: 'node',
    include: ['src/**/*.{test,spec}.ts'],
  },
});
