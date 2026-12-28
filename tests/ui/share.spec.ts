import { readFileSync } from 'node:fs';
import type { Page } from '@playwright/test';
import { expect, test } from '@playwright/test';

interface Given { type: string; name: string; size: number; text: string }
declare global {
  interface Window { given: Given[]; written: string[] }
}

/** Stands in for the phone's own list of apps, and notes every word written on a canvas. */
const watch = (page: Page, fails = '') => page.addInitScript((failure) => {
  window.given = [];
  window.written = [];
  Object.defineProperty(navigator, 'canShare', { value: () => true });
  Object.defineProperty(navigator, 'share', {
    value: ({ files, text }: { files: File[]; text: string }) => {
      if (failure) return Promise.reject(new DOMException('', failure));
      for (const f of files) window.given.push({ type: f.type, name: f.name, size: f.size, text });
      return Promise.resolve();
    },
  });
  const real = CanvasRenderingContext2D.prototype.fillText;
  CanvasRenderingContext2D.prototype.fillText = function (text, ...rest) {
    if (this.canvas.id === 'share-picture') window.written.push(text);
    real.call(this, text, ...rest);
  };
}, fails);

async function open(page: Page, path = '/', time = '2026-12-26T10:30:00+05:30'): Promise<void> {
  const start = new Date(time).getTime();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.clock.install({ time: start - 60_000 });
  await page.goto(path);
  await page.clock.pauseAt(start);
  await page.clock.runFor(11_000);
}

const ready = (page: Page) => expect(page.locator('#share-save')).toBeEnabled();
const written = (page: Page) => page.evaluate(() => window.written.join('\n'));
/** Picks something that draws the picture again, and tells only what the new one says. */
async function again(page: Page, press: () => Promise<void>): Promise<string> {
  await page.evaluate(() => { window.written = []; });
  await press();
  await expect.poll(() => written(page)).toContain('khagola-sky.github.io');
  await ready(page);
  return written(page);
}

/** How many colours stand on a line across the sky of the picture. An empty copy of the canvas has one. */
const colours = (page: Page) => page.locator('#share-picture').evaluate((canvas) => {
  if (!(canvas instanceof HTMLCanvasElement)) return 0;
  const data = canvas.getContext('2d')?.getImageData(0, 0, canvas.width, 700).data ?? [];
  const seen = new Set<number>();
  for (let i = 0; i < data.length; i += 4) seen.add((data[i] ?? 0) * 65_536 + (data[i + 1] ?? 0) * 256 + (data[i + 2] ?? 0));
  return seen.size;
});

test('Coming up lists the next days, and a tap shows the sky of one', async ({ page }) => {
  await open(page);
  await expect(page.locator('#coming-next')).toHaveText('Krishna Ekadashi, 3 Jan');
  await page.locator('#coming-button').click();
  const rows = page.locator('#coming-list button');
  await expect(rows.first()).toContainText(/Krishna Ekadashi\s*Sun,? 3 Jan 2027\s*2 Jan, 5:2\d\spm to 3 Jan, 6:1\d\spm/);
  await expect(rows.first()).toContainText('In 8 days');
  await expect(rows.nth(2)).toContainText(/Makara Sankranti.*The last day of Poush/);
  await expect(page.locator('#coming-dialog')).toContainText('Calculated by the Surya Siddhanta. Tithi times were within 8 minutes of a printed Gupta Press panjika (1989-90). For vrata and puja, follow your own panjika.', { useInnerText: true });
  const count = await rows.count();
  await page.locator('#coming-more').click();
  expect(await rows.count()).toBeGreaterThan(count + 5);

  await rows.nth(4).click();
  await page.clock.runFor(500);
  await expect(page.locator('#coming-dialog')).toBeHidden();
  await expect(page.locator('#card-title')).toHaveText('Purnima');
  await expect(page.locator('#card-facts')).toContainText('Begins21 Jan, 9:0');
  await expect(page.locator('#tithi')).toHaveText('Purnima');
  await expect(page.locator('.label.body', { hasText: 'Chandra' })).toBeVisible();
  await page.locator('#now').click();
  await page.clock.runFor(300);
  await expect(page.locator('#card')).toBeHidden();
  await expect(page.locator('#clock')).toHaveText('10:30 am');
});

test('shares tonight’s sky as a picture, and puts the page’s own sky back', async ({ page }) => {
  const problems: string[] = [];
  page.on('pageerror', (e) => problems.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') problems.push(m.text()); });
  await watch(page);
  await open(page);
  const before = await page.locator('#view').evaluate((c) => c instanceof HTMLCanvasElement && [c.width, c.height]);
  await page.locator('#share-button').click();
  await ready(page);
  const tonight = await again(page, () => page.locator('#share-which').getByRole('button', { name: 'Tonight' }).click());
  expect(tonight).toContain('Tonight’s sky');
  expect(tonight).toMatch(/Sat,? 26 Dec 2026, 8:\d\d\spm/);
  expect(tonight).toContain('10 Poush 1433 · Kanchrapara');
  expect(tonight).toContain('Chandra');
  expect(tonight).toContain('For vrata and puja, follow your own panjika');
  expect(await colours(page)).toBeGreaterThan(200);
  expect(await page.locator('#view').evaluate((c) => c instanceof HTMLCanvasElement && [c.width, c.height])).toEqual(before);
  await expect(page.locator('#clock')).toHaveText('10:30 am');

  await page.locator('#share-send').click();
  const [given] = await page.evaluate(() => window.given);
  expect(given).toMatchObject({ type: 'image/jpeg', name: 'khagola-sky.jpg', text: 'See the sky for yourself: https://khagola-sky.github.io/' });
  expect(given?.size).toBeGreaterThan(30_000);
  expect(given?.size).toBeLessThan(1_000_000);
  expect(problems).toEqual([]);
});

test('saves a picture of the size it promises, and not before it is ready', async ({ page }) => {
  // A slow connection: the code that makes the picture comes late.
  await page.route(/assets\/share-/, async (route) => {
    await new Promise((done) => { setTimeout(done, 600); });
    await route.continue();
  });
  await open(page);
  await expect(page.locator('#share-save')).toBeDisabled();
  await page.locator('#share-button').click();
  await ready(page);
  const [download] = await Promise.all([page.waitForEvent('download'), page.locator('#share-save').click()]);
  expect(download.suggestedFilename()).toBe('khagola-sky.jpg');
  const jpeg = readFileSync(await download.path());
  expect([...jpeg.subarray(0, 2)]).toEqual([0xff, 0xd8]);
  expect(await page.locator('#share-picture').evaluate((c) => c instanceof HTMLCanvasElement && [c.width, c.height])).toEqual([1080, 1350]);
});

test('says so when sharing fails, but not when the visitor changes their mind', async ({ page, context }) => {
  await watch(page, 'NotAllowedError');
  await open(page);
  await page.locator('#share-button').click();
  await ready(page);
  await page.locator('#share-send').click();
  await expect(page.locator('#share-problem')).toContainText('could not be shared');
  const other = await context.newPage();
  await watch(other, 'AbortError');
  await open(other);
  await other.locator('#share-button').click();
  await ready(other);
  await other.locator('#share-send').click();
  await expect(other.locator('#share-problem')).toBeHidden();
});

test('a birth is shared without its details unless they are ticked, and leaves with the page', async ({ page }) => {
  const sent: string[] = [];
  page.on('request', (r) => sent.push(`${r.url()} ${r.postData() ?? ''}`));
  await watch(page);
  await open(page);
  await page.locator('#birth-button').click();
  await page.locator('#birth-day').fill('14');
  await page.locator('#birth-month').selectOption('8');
  await page.locator('#birth-year').fill('1996');
  await page.locator('#birth-time-hour').selectOption('3');
  await page.locator('#birth-time-minute').selectOption('20');
  await page.locator('#birth-time-half').selectOption('0');
  await page.locator('#birth-place').fill('kanchip');
  await page.locator('#birth-places').getByRole('button', { name: /^Kanchipuram/ }).click();
  await page.locator('#birth-show').click();
  await page.clock.runFor(300);
  await page.locator('#card-share').click();
  await ready(page);
  await expect(page.locator('#share-which')).toBeHidden();
  await expect(page.locator('#share-born')).not.toBeChecked();
  const less = await written(page);
  expect(less).toContain('The sky at this birth');
  expect(less).toContain('Nakshatra');
  expect(less).not.toMatch(/1996|1403|3:20|Kanchipuram/);
  await expect(page.locator('#share-picture')).not.toHaveAttribute('aria-label', /1996|Kanchipuram/);
  const all = await again(page, () => page.locator('#share-born').check());
  expect(all).toMatch(/14 Aug 1996, 3:20\sam/);
  expect(all).toContain('Kanchipuram');
  // It is asked anew each time.
  await page.locator('#share-dialog .close').click();
  await page.locator('#card-share').click();
  await expect(page.locator('#share-born')).not.toBeChecked();
  await ready(page);
  for (const text of sent) expect(text).not.toMatch(/1996|kanchip/i);

  await page.evaluate(() => window.dispatchEvent(new PageTransitionEvent('pagehide', { persisted: true })));
  await expect(page.locator('#share-dialog')).toBeHidden();
  expect(await page.locator('#share-picture').evaluate((c) => c instanceof HTMLCanvasElement && c.width)).toBe(0);
});

test('a picture never names a place read from the device', async ({ page, context, browserName }) => {
  test.skip(browserName === 'firefox', 'Firefox asks, and a test cannot answer');
  await context.grantPermissions(['geolocation']);
  await context.setGeolocation({ latitude: 26.187654, longitude: 91.751234 });
  await watch(page);
  await page.goto('/');
  await page.locator('#place-button').click();
  await page.getByRole('button', { name: 'Use my location' }).click();
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.locator('#place-status')).toContainText('Read once at');
  await page.locator('#place-dialog .close').click();
  await page.locator('#share-button').click();
  await ready(page);
  const text = await written(page);
  expect(text).toContain('khagola-sky.github.io');
  expect(text).not.toMatch(/26\.1|91\.7|Your location|Kanchrapara/);
});
