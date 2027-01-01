import { defineConfig } from '@playwright/test';

/** Software drawing, so that the sky renders on machines without a graphics card. Windows draws through Direct3D, as visitors' laptops do, which refuses some shaders that others take. */
const drawing = process.platform === 'win32' ? ['--ignore-gpu-blocklist', '--use-angle=d3d11'] : ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'];
const chrome = {
  // GitHub's runners come with Chrome, so CI needs no browser download.
  ...(process.env['CI'] ? { channel: 'chrome' } : {}),
  launchOptions: { args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', ...drawing] },
};
const phone = { viewport: { width: 360, height: 800 }, hasTouch: true };

/** Safari's engine, which every iPhone browser uses, and Firefox. They need `npx playwright install webkit firefox`. */
const others = [
  { name: 'iphone', use: { ...phone, browserName: 'webkit' as const, viewport: { width: 390, height: 844 }, isMobile: true } },
  { name: 'firefox', use: { ...phone, browserName: 'firefox' as const, headless: false, launchOptions: { firefoxUserPrefs: { 'webgl.force-enabled': true } } } },
];

export default defineConfig({
  testDir: 'tests/ui',
  testMatch: '*.spec.ts',
  fullyParallel: true,
  // The sky is drawn in software there, and GitHub's machines differ in speed by half or more.
  timeout: 90_000,
  // The view glides by frames, and at the slowest it was still on its way after the usual 5 seconds.
  expect: { timeout: process.env['CI'] ? 20_000 : 5000 },
  forbidOnly: !!process.env['CI'],
  reporter: 'list',
  use: {
    baseURL: 'http://localhost:4173',
    timezoneId: 'Asia/Kolkata',
  },
  projects: [
    { name: 'phone', use: { ...chrome, ...phone, isMobile: true } },
    { name: 'phone-sideways', use: { ...chrome, viewport: { width: 800, height: 360 }, hasTouch: true, isMobile: true }, testIgnore: ['*privacy*', '*sizes*'] },
    { name: 'laptop', use: { ...chrome, viewport: { width: 1440, height: 900 } }, testIgnore: ['*privacy*', '*sizes*'] },
    ...(process.env['ALL_ENGINES'] ? others : []),
  ],
  webServer: { command: 'npm run build && npm run preview', port: 4173, reuseExistingServer: false },
});
