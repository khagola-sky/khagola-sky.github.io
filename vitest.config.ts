import { defineConfig } from 'vitest/config';

// tests/ui holds the browser tests, which Playwright runs.
export default defineConfig({ test: { include: ['tests/**/*.test.ts'] } });
