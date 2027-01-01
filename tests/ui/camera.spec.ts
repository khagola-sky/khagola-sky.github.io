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
  await expect(page.locator('body')).toHaveClass(/through/);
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
  await page.locator('#camera-close').click();
  await expect(page.locator('#camera')).toHaveCount(0);
  await expect(page.locator('body')).not.toHaveClass(/through/);
  expect(await cameras(page)).toEqual({ asked: 1, live: 0 });
  await expect(page.locator('#motion-button')).toHaveText('Lock to motion');
  // Once it has been explained, one tap is enough.
  await page.locator('#camera-button').click();
  await face(page, 0, 0);
  await expect.poll(() => cameras(page)).toEqual({ asked: 2, live: 1 });
});

test('leaving the page stops the camera for good, and hiding it only for the while', async ({ page }) => {
  await open(page);
  await start(page);
  await page.evaluate(() => window.dispatchEvent(new PageTransitionEvent('pagehide', { persisted: true })));
  expect(await cameras(page)).toEqual({ asked: 1, live: 0 });
  await page.locator('#camera-button').click();
  await face(page, 0, 0);
  await expect(page.locator('body')).toHaveClass(/through/);
  const hide = (hidden: boolean) => page.evaluate((value) => {
    Object.defineProperty(document, 'hidden', { value, configurable: true });
    document.dispatchEvent(new Event('visibilitychange'));
  }, hidden);
  await hide(true);
  expect(await cameras(page)).toEqual({ asked: 2, live: 0 });
  await hide(false);
  await face(page, 0, 0);
  await expect(page.locator('body')).toHaveClass(/through/);
  expect(await cameras(page)).toEqual({ asked: 3, live: 1 });
  // Closed by the visitor, it stays closed.
  await page.locator('#camera-close').click();
  await hide(true);
  await hide(false);
  await page.waitForTimeout(300);
  expect(await cameras(page)).toEqual({ asked: 3, live: 0 });
});

test('it stays on while things are tapped and panels opened', async ({ page }) => {
  await open(page);
  await start(page);
  await page.locator('#table-button').click();
  await page.locator('#table').getByRole('button', { name: 'Moon' }).click();
  await expect(page.locator('#card')).toBeVisible();
  // Taps all over the sky, wherever a card then comes to stand.
  const [width, height] = [page.viewportSize()?.width ?? 0, page.viewportSize()?.height ?? 0];
  for (let x = 0.15; x < 1; x += 0.23) for (let y = 0.25; y < 0.85; y += 0.12) {
    const at = [x * width, y * height] as const;
    if (await page.evaluate(([a, b]) => document.elementFromPoint(a, b)?.id !== 'view', at)) continue;
    await page.touchscreen.tap(...at);
  }
  // The last tap may have cleared the screen or left a card, depending on where the stars stood.
  await page.evaluate(() => { document.body.classList.remove('clear'); });
  for (const name of ['panjika', 'birth']) {
    if (!await page.locator(`#${name}-button`).isVisible()) await page.locator('#card-close').click();
    await page.locator(`#${name}-button`).click();
    await page.locator(`#${name}-dialog .close`).click();
  }
  await expect(page.locator('body')).toHaveClass(/through/);
  expect(await cameras(page)).toEqual({ asked: 1, live: 1 });
});

test('a tap that opens a card does not press what the card puts under the finger', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'Only Chrome sends a whole tap from a test');
  await open(page);
  await page.locator('#table-button').click();
  await page.locator('#table').getByRole('button', { name: 'Moon' }).click();
  // The Moon, at the middle of the view, is tapped with a button made to slide in with the card.
  await page.locator('#card-close').click();
  await page.evaluate(() => {
    const trap = Object.assign(document.createElement('button'), { id: 'trap' });
    trap.addEventListener('click', () => { document.title = 'pressed'; });
    new MutationObserver(() => { document.body.append(trap); }).observe(document.getElementById('card') as HTMLElement, { attributes: true });
    const sheet = new CSSStyleSheet();
    sheet.insertRule('#trap { position: fixed; inset: 0; z-index: 9; }');
    document.adoptedStyleSheets = [sheet];
  });
  // On a slow machine the view may still be sliding back from the closed card, and the tap would miss.
  await expect(async () => {
    await page.evaluate(() => { document.body.classList.remove('clear'); });
    const box = await page.locator('.label.body', { hasText: 'Chandra' }).boundingBox({ timeout: 1000 });
    await page.touchscreen.tap((box?.x ?? 0) + (box?.width ?? 0) / 2, (box?.y ?? 0) + (box?.height ?? 0) / 2 - 30);
    await expect(page.locator('#card')).toBeVisible({ timeout: 1500 });
  }).toPass({ timeout: 30_000 });
  await page.waitForTimeout(400);
  expect(await page.title()).not.toBe('pressed');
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

test('by Drik Siddhanta it says how to line the sky up, and a finger does so', async ({ page, viewport }) => {
  await open(page);
  await page.locator('#system button[value=drik]').click();
  await start(page);
  await expect(page.locator('#motion-text')).toContainText('slide the sky to fit', { timeout: 15_000 });
  const north = page.locator('.label', { hasText: /^N$/ });
  const middle = async () => { const box = await north.boundingBox(); return (box?.x ?? NaN) + (box?.width ?? 0) / 2; };
  const [before, from] = [await middle(), (viewport?.width ?? 0) / 2];
  const y = from < 350 ? 200 : 110;
  await page.mouse.move(from, y);
  await page.mouse.down();
  await page.mouse.move(from + 60, y, { steps: 4 });
  await page.mouse.up();
  await expect.poll(middle).not.toBe(before);
  // It stays there while the phone goes on reading its compass.
  await face(page, 0, 0.5);
  await expect.poll(async () => Math.abs((await middle()) - before - 60)).toBeLessThan(15);
});

test('the picture shows behind the sky, and says how the places differ', async ({ page, viewport }) => {
  await open(page);
  await start(page);
  await face(page, 0, 60);
  await expect(page.locator('#motion-text')).toContainText('The real Moon and planets can be some degrees away', { timeout: 15_000 });
  await expect.poll(() => cameras(page)).toEqual({ asked: 1, live: 1 });
  // Under the place and the switch, which has a row of its own on an upright phone.
  const top = (viewport?.width ?? 0) < 700 ? 130 : 70;
  const shot = (await page.screenshot({ clip: { x: 0, y: top, width: viewport?.width ?? 0, height: 60 } })).toString('base64');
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

test('the cosmos stops the camera, and coming back opens it again', async ({ page }) => {
  await open(page);
  await start(page);
  await page.locator('#cosmos-button').click();
  await expect(page.locator('#cosmos')).toBeVisible();
  expect(await cameras(page)).toEqual({ asked: 1, live: 0 });
  await page.locator('#cosmos-back').click();
  await face(page, 0, 0);
  await expect(page.locator('body')).toHaveClass(/through/);
  expect(await cameras(page)).toEqual({ asked: 2, live: 1 });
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
    // Chrome's own camera takes longer than 5 seconds to start when GitHub's machine is slow.
  }, { timeout: 30_000 }).toBe(true);
  await expect(page.locator('body')).toHaveClass(/through/);
  // The one thing that may still be fetched is the table of the compass's error.
  expect(requests.filter((path) => !/declination/.test(path))).toEqual([]);
});
