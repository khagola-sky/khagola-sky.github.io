import type { Page } from '@playwright/test';
import { expect, test } from '@playwright/test';

// These prove the rules under "Live location" in CLAUDE.md, on the built site.

interface Live { started: number; stopped: number; options: PositionOptions | undefined; send: (latitude: number, longitude: number, accuracy: number) => void }
declare global {
  interface Window { gps: Live }
}

/** A device that answers when the test says so. */
async function device(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const following = new Map<number, PositionCallback>();
    window.gps = {
      started: 0, stopped: 0, options: undefined,
      send: (latitude, longitude, accuracy) => {
        for (const ok of following.values()) ok({ coords: { latitude, longitude, accuracy }, timestamp: Date.now() } as GeolocationPosition);
      },
    };
    Geolocation.prototype.watchPosition = (ok, _, options) => {
      following.set(++window.gps.started, ok);
      window.gps.options = options;
      return window.gps.started;
    };
    Geolocation.prototype.clearWatch = (id) => { if (following.delete(id)) window.gps.stopped++; };
  });
}
const send = (page: Page, ...where: [number, number, number]) => page.evaluate((w) => { window.gps.send(...w); }, where);
const uses = (page: Page) => page.evaluate(() => [window.gps.started, window.gps.stopped]);

async function hide(page: Page, hidden: boolean): Promise<void> {
  await page.evaluate((on) => {
    Object.defineProperty(document, 'hidden', { value: on, configurable: true });
    document.dispatchEvent(new Event('visibilitychange'));
  }, hidden);
}

async function accept(page: Page): Promise<void> {
  await page.locator('#place-button').click();
  await page.locator('#live-location').click();
  await page.getByRole('button', { name: 'I accept, turn it on' }).click();
}

test('it tells of battery and heat first, and only accepting turns it on', async ({ page }) => {
  await device(page);
  await page.goto('/');
  await page.locator('#place-button').click();
  await page.locator('#live-location').click();
  await expect(page.locator('#live-dialog')).toContainText('Battery: it will run down noticeably faster');
  await expect(page.locator('#live-dialog')).toContainText('Heat: your phone may get warm');
  // That it waits for a yes, and the button to give it, are in view without scrolling.
  await expect(page.locator('#live-off')).toHaveText('It stays off until you accept.');
  await expect(page.locator('#live-off')).toBeInViewport({ ratio: 1 });
  await expect(page.locator('#live-accept')).toBeInViewport({ ratio: 1 });
  await page.locator('#live-cancel').click();
  await expect(page.locator('#live-dialog')).toBeHidden();
  expect(await uses(page)).toEqual([0, 0]);
  await page.locator('#live-location').click();
  await page.getByRole('button', { name: 'I accept, turn it on' }).click();
  expect(await uses(page)).toEqual([1, 0]);
  expect(await page.evaluate(() => window.gps.options)).toEqual({ enableHighAccuracy: true, maximumAge: 0 });
  await expect(page.locator('#place-status')).toHaveText('Live location is on. Finding you.');
});

test('it follows every reading, shows that it is on, and stops when told', async ({ page }) => {
  await device(page);
  await page.goto('/');
  await accept(page);
  await send(page, 26.187654, 91.751234, 12.3);
  await expect(page.locator('#place-now')).toHaveText('Your location, 26.18765° N, 91.75123° E');
  await expect(page.locator('#place-updated')).toHaveText(/^Updated at \d?\d:\d\d:\d\d\s[ap]m$/);
  await send(page, 26.287654, 91.751234, 1840);
  await expect(page.locator('#place-now')).toHaveText('Your location, 26.28765° N, 91.75123° E');
  await page.locator('#place-dialog .close').click();
  await expect(page.locator('#place-button')).toContainText('Live, within 2 km');
  await expect(page.locator('#place-button')).toHaveClass('live');
  await page.locator('#place-button').click();
  await page.getByRole('button', { name: 'Stop live location' }).click();
  expect(await uses(page)).toEqual([1, 1]);
  await expect(page.locator('#place-now')).toHaveText('Your location, 26.29° N, 91.75° E');
  await expect(page.locator('#place-status')).toContainText(/^Last read at .*Not being accessed now\.$/);
  await expect(page.locator('#place-updated')).toBeHidden();
  await expect(page.locator('#refresh-location')).toBeVisible();
});

test('it rests while the page is hidden or the cosmos is open, and goes on after', async ({ page }) => {
  await device(page);
  await page.goto('/');
  await accept(page);
  await send(page, 26.187654, 91.751234, 12);
  await page.locator('#place-dialog .close').click();
  await hide(page, true);
  expect(await uses(page)).toEqual([1, 1]);
  await hide(page, false);
  expect(await uses(page)).toEqual([2, 1]);
  await send(page, 26.187654, 91.751234, 12);
  await page.locator('#cosmos-button').click();
  await expect(page.locator('#cosmos')).toBeVisible();
  await expect.poll(() => uses(page)).toEqual([2, 2]);
  // Coming back to the page is not coming back to the sky.
  await hide(page, true);
  await hide(page, false);
  expect(await uses(page)).toEqual([2, 2]);
  await page.locator('#cosmos-back').click();
  await expect.poll(() => uses(page)).toEqual([3, 2]);
});

test('it rests during a birth sky, and comes back with "Back to now"', async ({ page }) => {
  await device(page);
  await page.goto('/');
  await accept(page);
  await send(page, 26.187654, 91.751234, 12);
  await page.locator('#place-dialog .close').click();
  await page.locator('#birth-button').click();
  await page.locator('#birth-day').fill('5');
  await page.locator('#birth-month').selectOption('3');
  await page.locator('#birth-year').fill('1990');
  await page.locator('#birth-time-unknown').check();
  await page.locator('#birth-place').fill('Kolkata');
  await page.locator('#birth-places button').first().click();
  await page.locator('#birth-show').click();
  await expect(page.locator('#place-button')).toContainText(/Kolkata\s*Your location is not in use/);
  expect(await uses(page)).toEqual([1, 1]);
  await page.locator('#now').click();
  await expect(page.locator('#place-button')).toContainText('Live, finding you');
  expect(await uses(page)).toEqual([2, 1]);
});

test('leaving the page ends it, and a new load starts without it', async ({ page }) => {
  await device(page);
  await page.goto('/');
  await accept(page);
  await send(page, 26.187654, 91.751234, 12);
  await page.evaluate(() => window.dispatchEvent(new PageTransitionEvent('pagehide', { persisted: true })));
  expect(await uses(page)).toEqual([1, 1]);
  await expect(page.locator('#place-button')).toContainText(/Kanchrapara\s*Your location is not in use/);
  await page.reload();
  await expect(page.locator('#place-button')).toContainText(/Kanchrapara\s*Your location is not in use/);
  expect(await uses(page)).toEqual([0, 0]);
});

test('the exact place is never stored, logged or sent', async ({ page }) => {
  const told: string[] = [];
  page.on('request', (r) => told.push(`${r.url()} ${r.postData() ?? ''} ${JSON.stringify(r.headers())}`));
  page.on('console', (m) => told.push(m.text()));
  await device(page);
  await page.goto('/');
  await accept(page);
  await send(page, 26.187654, 91.751234, 12);
  await expect(page.locator('#place-now')).toContainText('26.18765');
  told.push(await page.evaluate(() => JSON.stringify([{ ...localStorage }, { ...sessionStorage }, document.cookie, location.href, history.state])));
  await page.locator('#place-dialog .close').click();
  await page.locator('#share-button').click();
  await expect(page.locator('#share-save')).toBeEnabled();
  told.push(await page.locator('#share-picture').getAttribute('aria-label') ?? '');
  for (const text of told) expect(text).not.toMatch(/26\.1|91\.7/);
});

test('it works with the browser’s own location', async ({ page }) => {
  await page.context().grantPermissions(['geolocation']);
  await page.context().setGeolocation({ latitude: 26.187654, longitude: 91.751234, accuracy: 8 });
  await page.goto('/');
  await accept(page);
  await expect(page.locator('#place-now')).toHaveText('Your location, 26.18765° N, 91.75123° E');
  await page.context().setGeolocation({ latitude: 26.2, longitude: 91.8, accuracy: 8 });
  await expect(page.locator('#place-now')).toHaveText('Your location, 26.20000° N, 91.80000° E');
});
