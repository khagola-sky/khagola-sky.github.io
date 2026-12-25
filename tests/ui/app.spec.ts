import type { Page } from '@playwright/test';
import { expect, test } from '@playwright/test';

const NOTICE = 'Not verified against a printed panjika. Do not use for vrata or parana.';

async function open(page: Page, time = '2026-12-25T21:30:00+05:30'): Promise<void> {
  // Stop the clock once the page is up, so that only runFor moves it, however slow the machine.
  const start = new Date(time).getTime();
  await page.clock.install({ time: start - 60_000 });
  await page.goto('/');
  await page.clock.pauseAt(start);
  await page.clock.runFor(11_000);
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
  await expect(page.locator('#tithi-end')).toContainText('ends 03:04, 26 Dec');
  await expect(page.locator('#nakshatra')).toHaveText('Punarvasu');
  await expect(page.locator('#nakshatra-end')).toContainText('ends 02:44, 26 Dec');
  await expect(page.locator('#notice').getByText(NOTICE)).toBeVisible();
  // Clearing the controls keeps the notice, and a second tap brings them back.
  const time = page.locator('#time-button');
  for (const cleared of [true, false]) {
    await page.locator('#view').click({ position: { x: 40, y: 120 } });
    await expect(time).toBeVisible({ visible: !cleared });
    await expect(page.locator('#notice').getByText(NOTICE)).toBeVisible();
  }
});

test('fits the screen, with targets of at least 44 px', async ({ page }) => {
  await open(page);
  const check = async () => {
    const found = await page.evaluate(() => {
      const root = document.documentElement;
      const small = [...document.querySelectorAll<HTMLElement>('button, select, input:not([type=radio], #time-input), fieldset label')]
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
  for (const [name, opener] of [['place', 'place-button'], ['table', 'table-button'], ['about', 'about-button']]) {
    if (opener === 'table-button' && !(await page.locator('#table-button').isVisible())) {
      await page.locator('#about-button').click();
      await page.locator('#about-table').click();
    } else await page.locator(`#${opener}`).click();
    await check();
    await page.locator(`#${name}-dialog .close`).click();
  }
  // Nothing in the panel may be cut off or overlap the top bar.
  const top = await page.locator('#top').boundingBox();
  const finders = await page.locator('#finders').boundingBox();
  expect((top?.y ?? 0) + (top?.height ?? 0)).toBeLessThanOrEqual(finders?.y ?? 0);
});

test('the tape, buttons and keys move time', async ({ page }) => {
  await open(page);
  await dragBy(page, '#tape', -90);
  await expect(page.locator('#time')).toContainText('Sat 26 Dec, 03:30');
  await expect(page.locator('#tithi')).toHaveText('Krishna Tritiya');
  // Phones have no day buttons. The tape and the date picker do that.
  await page.locator('#tape').focus();
  if (await page.locator('#day-forward').isVisible()) await page.locator('#day-forward').click();
  else await page.keyboard.press('PageUp');
  await page.clock.runFor(100);
  await expect(page.locator('#time')).toContainText('Sun 27 Dec, 03:30');
  await page.locator('#tape').focus();
  await page.keyboard.press('ArrowLeft');
  await page.clock.runFor(100);
  await expect(page.locator('#time')).toContainText('Sun 27 Dec, 03:20');
  await page.locator('#now').click();
  await page.clock.runFor(100);
  await expect(page.locator('#time')).toContainText('Fri 25 Dec, 21:30');
});

test('counts every move of a drag, even several between two frames', async ({ page }) => {
  await open(page);
  await page.locator('#tape').evaluate((tape) => {
    const fire = (type: string, clientX: number) => tape.dispatchEvent(new PointerEvent(type, { pointerId: 1, clientX }));
    tape.setPointerCapture = () => undefined;
    fire('pointerdown', 200);
    for (const x of [170, 140, 110]) fire('pointermove', x);
    fire('pointercancel', 110);
  });
  await page.clock.runFor(100);
  await expect(page.locator('#time')).toContainText('Sat 26 Dec, 03:30');
});

test('tapping the strip explains a tithi or nakshatra, without moving the time', async ({ page }) => {
  await open(page);
  const box = await page.locator('#tape').boundingBox();
  if (!box) throw new Error('No tape');
  const lanes = [
    ['Krishna Dvitiya', 0.5, 'Fri 25 Dec, 05:25', 'Sat 26 Dec, 03:04', 'from 192° to 204° ahead of the Sun'],
    ['Punarvasu', 0.8, 'Fri 25 Dec, 04:', 'Sat 26 Dec, 02:44', 'from 80°00′ to 93°20′'],
  ] as const;
  for (const [title, down, from, to, text] of lanes) {
    await page.mouse.click(box.x + box.width / 2 + 20, box.y + box.height * down);
    const dialog = page.locator('#meaning-dialog');
    await expect(dialog.getByRole('heading')).toHaveText(title);
    await expect(page.locator('#meaning-from')).toContainText(from);
    await expect(page.locator('#meaning-to')).toHaveText(to);
    await expect(dialog).toContainText(text);
    await expect(dialog).toContainText(NOTICE);
    await dialog.getByRole('button', { name: 'Close' }).click();
  }
  await expect(page.locator('#time')).toContainText('Fri 25 Dec, 21:30');
});

test('play runs time forward, and pausing stops it', async ({ page }) => {
  await open(page);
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

test('dragging the sky turns it, and the Moon button brings the Moon back', async ({ page }) => {
  await open(page);
  const moon = page.locator('.label.body', { hasText: 'Moon' });
  await expect(moon).toBeVisible();
  const before = await moon.boundingBox();
  await dragBy(page, '#view', 60);
  const after = await moon.boundingBox();
  expect((after?.x ?? 0) - (before?.x ?? 0)).toBeGreaterThan(40);
  // Turn far enough for the Moon to leave the view, where its button always shows.
  for (let i = 0; i < 6; i++) await dragBy(page, '#view', (page.viewportSize()?.width ?? 0) * 0.45);
  await expect(moon).toBeHidden();
  await page.locator('#find-moon').click();
  await page.clock.runFor(1500);
  const found = await moon.boundingBox();
  const width = page.viewportSize()?.width ?? 0;
  expect(Math.abs((found?.x ?? 0) + (found?.width ?? 0) / 2 - width / 2)).toBeLessThan(6);
});

test('the numbers in use can be switched', async ({ page }) => {
  await open(page);
  await page.locator('#about-button').click();
  await page.getByLabel('Plain Surya Siddhanta (no bija)').check();
  await page.locator('#about-dialog .close').click();
  await page.clock.runFor(100);
  await expect(page.locator('#tithi-end')).toContainText('ends 03:20, 26 Dec');
  await expect(page.locator('#method-line')).toHaveText('Sun and Moon: Plain Surya Siddhanta (no bija)');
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
  await expect(table.getByRole('row', { name: /^Moon/ })).toContainText('Punarvasu');
  await expect(table.getByRole('row', { name: /^Sun / })).toContainText('below');
  await expect(page.locator('#tithi')).toHaveText('Krishna Dvitiya');
});

test('draws only when something changes, and not at all while hidden', async ({ page }) => {
  await page.addInitScript(() => {
    const target = window as unknown as { draws: number };
    target.draws = 0;
    const real = WebGL2RenderingContext.prototype.clear;
    WebGL2RenderingContext.prototype.clear = function (mask) { target.draws++; real.call(this, mask); };
  });
  await open(page);
  const draws = () => page.evaluate(() => (window as unknown as { draws: number }).draws);
  await page.clock.runFor(1000);
  const before = await draws();
  await page.clock.runFor(60_000);
  // At rest it redraws only for the clock, every 10 seconds.
  expect(await draws() - before).toBeLessThanOrEqual(7);
  await page.evaluate(() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); });
  await page.clock.runFor(100);
  const hidden = await draws();
  await page.clock.runFor(60_000);
  expect(await draws()).toBe(hidden);
});

test('respects reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page);
  await page.locator('#find-sun').click();
  await page.clock.runFor(50);
  await expect(page.locator('.label.body', { hasText: 'Sun' })).toBeVisible();
});
