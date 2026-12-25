import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'tests/ui',
  testMatch: '*.spec.ts',
  fullyParallel: true,
  forbidOnly: !!process.env['CI'],
  reporter: 'list',
  use: {
    baseURL: 'http://localhost:4173',
    timezoneId: 'Asia/Kolkata',
    // GitHub's runners come with Chrome, so CI needs no browser download.
    ...(process.env['CI'] ? { channel: 'chrome' } : {}),
    // Software drawing, so that the sky renders on machines without a graphics card.
    launchOptions: { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] },
  },
  projects: [
    { name: 'phone', use: { viewport: { width: 360, height: 800 }, hasTouch: true, isMobile: true } },
    { name: 'phone-sideways', use: { viewport: { width: 800, height: 360 }, hasTouch: true, isMobile: true }, testIgnore: '*privacy*' },
    { name: 'laptop', use: { viewport: { width: 1440, height: 900 } }, testIgnore: '*privacy*' },
  ],
  webServer: { command: 'npm run build && npm run preview', port: 4173, reuseExistingServer: false },
});
