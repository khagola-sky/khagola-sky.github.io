import type { Page } from '@playwright/test';
import { expect, test } from '@playwright/test';

const NOTICE = 'For vrata and puja, follow your own panjika.';

async function open(page: Page, time = '2026-12-25T21:30:00+05:30'): Promise<void> {
  // Stop the clock once the page is up, so that only runFor moves it, however slow the machine.
  const start = new Date(time).getTime();
  await page.clock.install({ time: start - 60_000 });
  await page.goto('/');
  await page.clock.pauseAt(start);
  await page.clock.runFor(11_000);
}

async function openStrip(page: Page): Promise<void> {
  await page.locator('#strip-button').click();
  await expect(page.locator('#tape')).toBeVisible();
  await page.clock.runFor(1500);
}

async function dragBy(page: Page, selector: string, dx: number): Promise<void> {
  const box = await page.locator(selector).boundingBox();
  if (!box) throw new Error(`${selector} is not on screen`);
  const [x, y] = [box.x + box.width / 2, box.y + box.height / 3];
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + dx / 2, y);
  await page.mouse.move(x + dx, y);
  await page.clock.runFor(200);
  await page.mouse.up();
  await page.clock.runFor(200);
}

test('shows the computed tithi and nakshatra, the notice and the numbers in use', async ({ page }) => {
  await open(page);
  // The same times as the command line gives.
  await expect(page.locator('#tithi')).toHaveText('Krishna Dvitiya');
  await expect(page.locator('#tithi-end')).toHaveText('until 3:14 am');
  await expect(page.locator('#nakshatra')).toHaveText('Punarvasu');
  await expect(page.locator('#nakshatra-end')).toHaveText('until 2:55 am');
  await expect(page.locator('#notice').getByText(NOTICE)).toBeVisible();
  // Only the numbers that were compared with a panjika say so.
  const compared = page.locator('#notice .compared');
  await expect(compared).toHaveText('Tithi times were within 8 minutes of a printed Gupta Press panjika (1989-90).');
  await page.locator('#about-button').click();
  await page.getByLabel('Plain Surya Siddhanta (no bija)').check();
  await expect(compared).toHaveCSS('display', 'none');
});

test('tapping an empty part of the sky clears all but the notice, and brings it back', async ({ page }) => {
  await open(page);
  const { width, height } = page.viewportSize() ?? { width: 0, height: 0 };
  // Look for a spot with nothing in it.
  let spot: { x: number; y: number } | undefined;
  for (let i = 0; i < 12 && !spot; i++) {
    const position = { x: width * (0.7 + 0.06 * (i % 4)), y: height * (0.3 + 0.06 * Math.floor(i / 4)) };
    await page.locator('#view').click({ position });
    if (await page.locator('#card').isVisible()) await page.locator('#card-close').click();
    else spot = position;
  }
  if (!spot) throw new Error('Everything tapped was something');
  await expect(page.locator('#time')).toBeHidden();
  await expect(page.locator('#notice').getByText(NOTICE)).toBeVisible();
  await page.locator('#view').click({ position: spot });
  await expect(page.locator('#time')).toBeVisible();
});

test('fits the screen, with targets of at least 44 px', async ({ page }) => {
  await open(page);
  const check = async () => {
    const found = await page.evaluate(() => {
      const root = document.documentElement;
      const small = [...document.querySelectorAll<HTMLElement>('button, summary, input:not([type=radio], [type=checkbox], #time-input), select, fieldset label')]
        .filter((e) => e.checkVisibility())
        .map((e) => ({ id: e.id || e.textContent, box: e.getBoundingClientRect() }))
        .filter(({ box }) => box.width < 44 || box.height < 44)
        .map(({ id }) => id);
      const wide = [...document.querySelectorAll('.sheet')].filter((e) => e.scrollWidth > e.clientWidth).length;
      return { small, wide, overflow: root.scrollWidth > innerWidth || root.scrollHeight > innerHeight };
    });
    expect(found).toEqual({ small: [], wide: 0, overflow: false });
  };
  await check();
  for (const [name, opener] of [['place', 'place-button'], ['table', 'table-button'], ['about', 'about-button'], ['panjika', 'panjika-button'], ['birth', 'birth-button'], ['coming', 'coming-button'], ['share', 'share-button']]) {
    await page.locator(`#${opener}`).click();
    await expect(page.locator(`#${name}-dialog`)).toBeVisible();
    await check();
    await page.locator(`#${name}-dialog .close`).click();
  }
  for (const opener of ['strip-button', 'tour']) {
    await page.locator(`#${opener}`).click();
    await page.clock.runFor(1500);
    await check();
    // What opens above the bar stays clear of the top row.
    const top = await page.locator('#top').boundingBox();
    const opened = await page.locator(opener === 'tour' ? '#card' : '#strip').boundingBox();
    expect((top?.y ?? 0) + (top?.height ?? 0)).toBeLessThanOrEqual(opened?.y ?? 0);
  }
  await expect(page.locator('#tour-next')).toBeInViewport({ ratio: 1 });
});

test('the tape, buttons and keys move time', async ({ page }) => {
  await open(page);
  await openStrip(page);
  await dragBy(page, '#tape', -90);
  await expect(page.locator('#time')).toContainText('3:30 amSat 26 Dec');
  await expect(page.locator('#tithi')).toHaveText('Krishna Tritiya');
  await page.locator('#day-forward').click();
  await page.clock.runFor(100);
  await expect(page.locator('#time')).toContainText('3:30 amSun 27 Dec');
  await page.locator('#tape').focus();
  await page.keyboard.press('ArrowLeft');
  await page.clock.runFor(100);
  await expect(page.locator('#time')).toContainText('3:20 amSun 27 Dec');
  await page.locator('#now').click();
  await page.clock.runFor(100);
  await expect(page.locator('#time')).toContainText('9:30 pmFri 25 Dec');
});

test('counts every move of a drag, even several between two frames', async ({ page }) => {
  await open(page);
  await openStrip(page);
  await page.locator('#tape').evaluate((tape) => {
    const fire = (type: string, clientX: number) => tape.dispatchEvent(new PointerEvent(type, { pointerId: 1, clientX }));
    tape.setPointerCapture = () => undefined;
    fire('pointerdown', 200);
    for (const x of [170, 140, 110]) fire('pointermove', x);
    fire('pointercancel', 110);
  });
  await page.clock.runFor(100);
  await expect(page.locator('#time')).toContainText('3:30 amSat 26 Dec');
});

test('tapping the strip explains a tithi or nakshatra, without moving the time', async ({ page }) => {
  await open(page);
  await openStrip(page);
  const box = await page.locator('#tape').boundingBox();
  if (!box) throw new Error('No tape');
  const lanes = [
    ['Krishna Dvitiya', 0.5, 'Fri 25 Dec, 5:35 am', 'Sat 26 Dec, 3:14 am', 'from 192° to 204° ahead of the Sun', 'Vidhata'],
    ['Punarvasu', 0.8, 'Fri 25 Dec, 4:', 'Sat 26 Dec, 2:55 am', 'from 80°00′ to 93°20′', 'Aditi, mother of the Adityas'],
  ] as const;
  for (const [title, down, from, to, text, deity] of lanes) {
    await page.mouse.click(box.x + box.width / 2 + 20, box.y + box.height * down);
    const dialog = page.locator('#meaning-dialog');
    await expect(page.locator('#meaning-title')).toHaveText(title);
    await expect(page.locator('#meaning-from')).toContainText(from);
    await expect(page.locator('#meaning-to')).toHaveText(to);
    await expect(dialog).toContainText(text);
    await expect(page.locator('#meaning-facts')).toContainText(deity);
    await expect(dialog).toContainText(NOTICE);
    await dialog.getByRole('button', { name: 'Close' }).click();
  }
  await expect(page.locator('#time')).toContainText('9:30 pmFri 25 Dec');
});

test('play runs time forward, and pausing stops it', async ({ page }) => {
  // Draws over a hundred frames. Without a graphics chip, as on GitHub's machines, each can take 0.2 s.
  test.slow();
  await open(page);
  await openStrip(page);
  const shown = () => page.locator('#tape').getAttribute('aria-valuenow').then(Number);
  const start = await shown();
  await page.locator('#play').click();
  await page.clock.runFor(2000);
  await page.locator('#play').click();
  await page.clock.runFor(100);
  const stopped = await shown();
  expect(stopped - start).toBeGreaterThan(45);
  expect(stopped - start).toBeLessThan(75);
  await page.clock.runFor(30_000);
  expect(await shown()).toBe(stopped);
});

test('dragging the sky turns it, and Find brings the Moon back', async ({ page }) => {
  await open(page);
  const moon = page.locator('.label.body', { hasText: 'Chandra' });
  await expect(moon).toBeVisible();
  const before = await moon.boundingBox();
  await dragBy(page, '#view', 60);
  const after = await moon.boundingBox();
  expect((after?.x ?? 0) - (before?.x ?? 0)).toBeGreaterThan(40);
  const width = page.viewportSize()?.width ?? 0;
  for (let i = 0; i < (width < 500 ? 6 : 3); i++) await dragBy(page, '#view', width * 0.45);
  await expect(moon).toBeHidden();
  await page.locator('#table-button').click();
  await page.clock.runFor(100);
  await page.locator('#table').getByRole('button', { name: 'Chandra' }).click();
  await page.clock.runFor(1300);
  await expect(moon).toBeVisible();
  await expect(page.locator('#card-title')).toHaveText('Chandra');
  await expect(page.locator('#card-kind')).toHaveText('Moon');
  await expect(page.locator('#card-text')).toContainText('in the tithi Krishna Dvitiya');
});

test('tapping a body in the sky opens its card, and closing it puts it away', async ({ page }) => {
  await open(page);
  const moon = await page.locator('.label.body', { hasText: 'Chandra' }).boundingBox();
  if (!moon) throw new Error('No Moon');
  // The name stands 30 px below the middle of the disc.
  await page.mouse.click(moon.x + moon.width / 2, moon.y + moon.height / 2 - 30);
  await page.clock.runFor(100);
  await expect(page.locator('#card-title')).toHaveText('Chandra');
  await expect(page.locator('#card-verse')).toContainText('Surya Siddhanta i. 27');
  await expect(page.locator('#card-tour')).toBeHidden();
  await page.locator('#card-close').click();
  await expect(page.locator('#card')).toBeHidden();
});

test('the tour shows what is up after dark, one thing at a time', async ({ page }) => {
  // Without the glides, which take long to draw on a machine with no graphics card.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  // By day it goes on to the evening, and Back to now returns.
  await open(page, '2026-12-25T13:00:00+05:30');
  await expect(page.locator('#day-note')).toBeVisible();
  await page.locator('#tour').click();
  await page.clock.runFor(100);
  await expect(page.locator('#time')).toContainText(/^5:\d\d\spmFri 25 Dec/);
  const count = Number((await page.locator('#card-count').textContent())?.split(' of ')[1]);
  expect(count).toBeGreaterThanOrEqual(4);
  const seen = new Set<string>();
  for (let i = 0; i < count; i++) {
    seen.add((await page.locator('#card-title').textContent()) ?? '');
    await expect(page.locator('#card-text')).toContainText(/up in the|Almost overhead/);
    await expect(page.locator('.label.marker')).toBeVisible();
    await page.locator('#tour-next').click();
    await page.clock.runFor(100);
  }
  expect(seen.size).toBe(count);
  expect(seen).toContain('Shani');
  await expect(page.locator('#card')).toBeHidden();
  await page.locator('#now').click();
  await page.clock.runFor(100);
  await expect(page.locator('#time')).toContainText('1:00 pmFri 25 Dec');
});

test('the numbers in use can be switched', async ({ page }) => {
  await open(page);
  await page.locator('#about-button').click();
  await page.getByLabel('Plain Surya Siddhanta (no bija)').check();
  await page.locator('#about-dialog .close').click();
  await page.clock.runFor(100);
  await expect(page.locator('#tithi-end')).toHaveText('until 3:20 am');
  await page.locator('#table-button').click();
  await page.clock.runFor(100);
  await expect(page.locator('#table')).toContainText('Plain Surya Siddhanta (no bija)');
});

test('without WebGL there is a table instead', async ({ page }) => {
  await page.addInitScript(() => {
    const real = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
      return type.startsWith('webgl') ? null : (real as (...a: unknown[]) => unknown).call(this, type, ...rest);
    } as typeof real;
  });
  await open(page);
  const table = page.locator('#fallback-table');
  await expect(table.getByRole('row', { name: /^Chandra/ })).toContainText('Punarvasu');
  await expect(table.getByRole('row', { name: /^Surya/ })).toContainText('below');
  await expect(page.locator('#tithi')).toHaveText('Krishna Dvitiya');
});

test('draws only when something changes, and not at all while hidden', async ({ page }) => {
  await page.addInitScript(() => {
    const target = window as unknown as { draws: number };
    target.draws = 0;
    const real = WebGLRenderingContext.prototype.clear;
    WebGLRenderingContext.prototype.clear = function (mask) { target.draws++; real.call(this, mask); };
  });
  await open(page);
  const draws = () => page.evaluate(() => (window as unknown as { draws: number }).draws);
  await page.clock.runFor(1000);
  const before = await draws();
  await page.clock.runFor(60_000);
  // At rest it redraws only for the clock, every 10 seconds. A late font or picture may add a few. Drawing all the time would be thousands.
  expect(await draws() - before).toBeLessThanOrEqual(10);
  await page.evaluate(() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); });
  await page.clock.runFor(100);
  const hidden = await draws();
  await page.clock.runFor(60_000);
  expect(await draws()).toBe(hidden);
});

test('opens with a verse and the day of the Kali Yuga, which leave at a touch or by themselves', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-12-25T21:30:00+05:30') });
  await page.goto('/');
  const opening = page.locator('#opening');
  await expect(opening).toBeVisible();
  await expect(opening).toContainText('Time is the destroyer of the worlds');
  await expect(page.locator('#opening-day')).toHaveText('18,72,934');
  // Nothing is blocked while it shows, and the first line about location is there.
  await expect(page.locator('#place-button')).toContainText('Your location is not in use');
  await page.locator('#strip-button').click();
  await expect(page.locator('#tape')).toBeVisible();
  await page.clock.runFor(1000);
  await expect(opening).toBeHidden();
  await page.reload();
  await expect(opening).toBeVisible();
  await page.clock.runFor(10_500);
  await expect(opening).toBeHidden();
});

test('names only the stars of the text, and keeps them by day', async ({ page }) => {
  await open(page, '2026-12-25T10:00:00+05:30');
  await expect(page.locator('.label.star')).toHaveCount(36);
  await page.locator('#daylight').click();
  await page.clock.runFor(100);
  await expect(page.locator('.label.star:visible').first()).toBeVisible();
});

test('follows the device between a light and a dark leaf', async ({ page }) => {
  const paper = () => page.locator('#bar').evaluate((e) => getComputedStyle(e).backgroundColor);
  await page.emulateMedia({ colorScheme: 'light' });
  await open(page);
  expect(await paper()).toBe('rgb(236, 220, 182)');
  await page.emulateMedia({ colorScheme: 'dark' });
  expect(await paper()).toBe('rgb(30, 18, 12)');
});

test('fetches little before the sky shows, and the sunrise library only for the table', async ({ page }) => {
  const scripts: string[] = [];
  let bytes = 0;
  page.on('response', (r) => {
    if (!r.url().endsWith('.js')) return;
    scripts.push(r.url());
    void r.body().then((b) => { bytes += b.length; });
  });
  await open(page);
  expect(scripts.filter((s) => /\/(sunrise|find-town|bn)-/.test(s))).toEqual([]);
  // Uncompressed. The site was slow to load when this was over 700 KB.
  await expect.poll(() => bytes).toBeGreaterThan(0);
  expect(bytes).toBeLessThan(150_000);
  await page.locator('#table-button').click();
  // The library arrives in real time, and the redraw after it needs the page's own clock.
  await expect(async () => {
    await page.clock.runFor(100);
    await expect(page.locator('#table')).toContainText(/Sunrise \(modern\)\s*\d:\d\d/, { timeout: 200 });
  }).toPass({ timeout: 5000 });
});

test('respects reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page);
  await page.locator('#table-button').click();
  await page.clock.runFor(100);
  await page.locator('#table').getByRole('button', { name: 'Surya' }).click();
  await page.clock.runFor(50);
  await expect(page.locator('.label.body', { hasText: 'Surya' })).toBeVisible();
});
