import type { Page } from '@playwright/test';
import { expect, test } from '@playwright/test';

// These prove the rules under "Camera" in CLAUDE.md, on the built site. The camera and the readings are made up.

declare global {
  interface Window { cameras: { asked: number; tracks: MediaStreamTrack[] } }
}

test.skip(({ hasTouch }) => !hasTouch, 'Only things held in the hand have the button');

/** With a problem, the browser gives that error in place of a picture. */
async function open(page: Page, problem?: string): Promise<void> {
  await page.addInitScript((name) => {
    window.cameras = { asked: 0, tracks: [] };
    const getUserMedia = () => {
      window.cameras.asked++;
      if (name) return Promise.reject(new DOMException('', name));
      const canvas = Object.assign(document.createElement('canvas'), innerWidth < innerHeight ? { width: 720, height: 1280 } : { width: 1280, height: 720 });
      const brush = canvas.getContext('2d');
      let shade = 0;
      setInterval(() => {
        if (brush) brush.fillStyle = `rgb(120 160 ${String(200 + (shade++ % 40))})`;
        brush?.fillRect(0, 0, 1280, 1280);
      }, 40);
      const stream = canvas.captureStream();
      window.cameras.tracks.push(...stream.getTracks());
      return Promise.resolve(stream);
    };
    Object.defineProperty(navigator, 'mediaDevices', { value: { getUserMedia } });
    Object.defineProperty(window, 'DeviceOrientationEvent', { value: class extends Event {} });
    Object.defineProperty(navigator, 'maxTouchPoints', { value: 5 });
    if ('ScreenOrientation' in window) Object.defineProperty(ScreenOrientation.prototype, 'angle', { value: 0 });
  }, problem);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.locator('#clock').click();
  await page.locator('#strip-button').click();
}
const cameras = (page: Page) => page.evaluate(() => ({ asked: window.cameras.asked, live: window.cameras.tracks.filter((t) => t.readyState === 'live').length }));
const face = (page: Page, azimuth: number, altitude: number) => page.evaluate(([a, b]) => {
  window.dispatchEvent(Object.assign(new Event('deviceorientationabsolute'), { alpha: a, beta: b, gamma: 0, absolute: true }));
}, [360 - azimuth, 90 + altitude] as const);
/** Taps through the panel and waits for the picture. */
async function start(page: Page): Promise<void> {
  await page.locator('#camera-button').click();
  await page.locator('#camera-open').click();
  await expect(page.locator('#motion-text')).not.toHaveText('');
  await face(page, 0, 0);
  await expect(page.locator('body')).toHaveClass(/through/).catch(async (e: unknown) => {
    // TEMPORARY
    console.log(JSON.stringify(await page.evaluate(() => {
      const v = document.querySelector('video');
      return { note: document.getElementById('motion-text')?.textContent, stream: typeof MediaStream, cap: typeof HTMLCanvasElement.prototype.captureStream, cams: window.cameras, v: v && [v.videoWidth, v.paused, v.readyState, v.error?.message] };
    })));
    throw e;
  });
}

test('the camera stays shut until the visitor has read what it does and opens it', async ({ page }) => {
  await open(page);
  await page.locator('#motion-button').click();
  await face(page, 0, 0);
  await expect(page.locator('#motion-text')).toContainText('Point your phone at the sky');
  await page.locator('#motion-button').click();
  await page.locator('#camera-button').click();
  await expect(page.locator('#camera-dialog')).toContainText('Nothing is recorded, kept or sent.');
  expect(await cameras(page)).toEqual({ asked: 0, live: 0 });
  await page.locator('#camera-cancel').click();
  expect(await cameras(page)).toEqual({ asked: 0, live: 0 });
  await start(page);
  expect(await cameras(page)).toEqual({ asked: 1, live: 1 });
});

test('closing it stops the camera, unlocks the sky and puts the view back', async ({ page }) => {
  await open(page);
  await start(page);
  await page.getByRole('button', { name: 'Close camera' }).click();
  await expect(page.locator('#camera')).toHaveCount(0);
  await expect(page.locator('body')).not.toHaveClass(/through/);
  expect(await cameras(page)).toEqual({ asked: 1, live: 0 });
  await expect(page.locator('#motion-button')).toHaveText('Lock to motion');
  // Once it has been explained, one tap is enough.
  await page.locator('#camera-button').click();
  await face(page, 0, 0);
  await expect.poll(() => cameras(page)).toEqual({ asked: 2, live: 1 });
});

test('leaving or hiding the page stops the camera, and it does not come back by itself', async ({ page }) => {
  await open(page);
  await start(page);
  await page.evaluate(() => window.dispatchEvent(new PageTransitionEvent('pagehide', { persisted: true })));
  expect(await cameras(page)).toEqual({ asked: 1, live: 0 });
  await page.locator('#camera-button').click();
  await face(page, 0, 0);
  await expect(page.locator('body')).toHaveClass(/through/);
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { value: true, configurable: true });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  expect(await cameras(page)).toEqual({ asked: 2, live: 0 });
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { value: false });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await expect(page.locator('#camera-button')).toHaveText('Camera');
  await page.waitForTimeout(300);
  expect(await cameras(page)).toEqual({ asked: 2, live: 0 });
});

test('the picture and the sky share one middle and grow together', async ({ page, viewport }) => {
  await open(page);
  await start(page);
  const [width, height] = [viewport?.width ?? 0, viewport?.height ?? 0];
  const north = async () => {
    const box = await page.locator('.label.compass', { hasText: /^N$/ }).boundingBox({ timeout: 3000 });
    return { x: (box?.x ?? 0) + (box?.width ?? 0) / 2, y: (box?.y ?? 0) + (box?.height ?? 0) / 2 };
  };
  // The compass names stand 1.6 degrees under the horizon.
  await expect.poll(async () => Math.abs((await north()).y - height / 2)).toBeLessThan(30);
  await face(page, 350, 0);
  const [across, down] = width < height ? [720, 1280] : [1280, 720];
  const focal = (1280 / 2 / Math.tan((33 * Math.PI) / 180)) * Math.max(width / across, height / down);
  const tenAside = width / 2 + focal * Math.tan((10.3 * Math.PI) / 180);
  await expect.poll(async () => Math.abs((await north()).x - tenAside)).toBeLessThan(8);
  await page.locator('#view').focus();
  await page.keyboard.press('+');
  await expect.poll(() => page.locator('#camera').evaluate((e) => new DOMMatrix(getComputedStyle(e).transform).a)).toBeGreaterThan(1.1);
  for (let i = 0; i < 4; i++) await page.keyboard.press('-');
  await expect.poll(() => page.locator('#camera').evaluate((e) => new DOMMatrix(getComputedStyle(e).transform).a)).toBe(1);
});

test('the picture shows behind the sky, and says how the places differ', async ({ page, viewport }) => {
  await open(page);
  await start(page);
  await face(page, 0, 60);
  await expect(page.locator('#motion-text')).toContainText('The real Moon and planets can be some degrees away', { timeout: 15_000 });
  await expect.poll(() => cameras(page)).toEqual({ asked: 1, live: 1 });
  const shot = (await page.screenshot({ clip: { x: 0, y: 70, width: viewport?.width ?? 0, height: 60 } })).toString('base64');
  const blue = await page.evaluate(async (data) => {
    // The page's own policy lets it read no such picture, so it is unpacked by hand.
    const bitmap = await createImageBitmap(new Blob([Uint8Array.from(atob(data), (c) => c.charCodeAt(0))], { type: 'image/png' }));
    const canvas = Object.assign(document.createElement('canvas'), { width: bitmap.width, height: bitmap.height });
    const brush = canvas.getContext('2d');
    brush?.drawImage(bitmap, 0, 0);
    const { data: dots } = brush?.getImageData(0, 0, bitmap.width, bitmap.height) ?? { data: new Uint8ClampedArray() };
    let count = 0;
    for (let i = 0; i < dots.length; i += 4) if ((dots[i + 2] ?? 0) > 130 && (dots[i + 2] ?? 0) > (dots[i] ?? 0) + 30) count++;
    return count / (dots.length / 4);
  }, shot);
  expect(blue).toBeGreaterThan(0.6);
});

for (const [error, words] of [['NotAllowedError', 'did not allow the camera'], ['NotFoundError', 'No camera was found'], ['NotReadableError', 'another app is using it']] as const) {
  test(`says so on ${error}`, async ({ page }) => {
    await open(page, error);
    await page.locator('#camera-button').click();
    await page.locator('#camera-open').click();
    await face(page, 0, 0);
    await expect(page.locator('#motion-text')).toContainText(words);
    await expect(page.locator('#camera-button')).toHaveText('Camera');
    await expect(page.locator('#motion-button')).toHaveText('Lock to motion');
  });
}

test('opening the cosmos stops the camera', async ({ page }) => {
  await open(page);
  await start(page);
  // Its button is put away meanwhile, but a keyboard or a pinch could still ask for it.
  await page.evaluate(() => { document.getElementById('cosmos-button')?.click(); });
  await expect(page.locator('#cosmos')).toBeVisible();
  expect(await cameras(page)).toEqual({ asked: 1, live: 0 });
});

test('works with Chrome’s own camera and motion, under the page’s own policy', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'Only Chrome comes with a made-up camera');
  await page.context().grantPermissions(['camera', 'accelerometer', 'gyroscope', 'magnetometer']);
  const requests: string[] = [];
  await page.goto('/');
  const chrome = await page.context().newCDPSession(page);
  const hold = () => chrome.send('DeviceOrientation.setDeviceOrientationOverride', { alpha: Math.random(), beta: 90, gamma: 0 });
  await hold();
  await page.locator('#camera-button').click();
  await expect(page.locator('#camera-dialog')).toBeVisible();
  page.on('request', (r) => requests.push(new URL(r.url()).pathname));
  await page.locator('#camera-open').click();
  await expect.poll(async () => {
    await hold();
    return page.locator('#camera').evaluateAll((all) => all.some((e) => e instanceof HTMLVideoElement && e.videoWidth > 0 && !e.paused));
  }).toBe(true);
  await expect(page.locator('body')).toHaveClass(/through/);
  // The one thing that may still be fetched is the table of the compass's error.
  expect(requests.filter((path) => !/declination/.test(path))).toEqual([]);
});
