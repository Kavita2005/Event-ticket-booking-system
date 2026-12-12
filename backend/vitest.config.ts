import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    coverage: {
      include: ['src/**/*.ts'],
      // Process bootstrap and demo data: exercised by running the app, not by unit tests.
      exclude: ['src/server.ts', 'src/seed.ts'],
    },
  },
});
