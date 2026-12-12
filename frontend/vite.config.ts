/// <reference types="vitest/config" />
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// In development the API is proxied, so the app can always call relative "/api" URLs.
const proxy = { '/api': process.env.API_URL ?? 'http://localhost:4000' };

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { proxy },
  preview: { proxy },
  test: {
    environment: 'jsdom',
    setupFiles: './tests/setup.ts',
    coverage: { include: ['src/**/*.{ts,tsx}'], exclude: ['src/main.tsx'] },
  },
});
