import type { Page } from '@playwright/test';
import { expect, test } from '@playwright/test';

declare global {
  interface Window { drawnWords: string[] }
}

async function open(page: Page, path = '/'): Promise<void> {
  const start = new Date('2026-12-27T19:30:00+05:30').getTime();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.clock.install({ time: start - 60_000 });
  await page.goto(path);
  await page.clock.pauseAt(start);
  await page.clock.runFor(11_000);
}

/** Swami Vivekananda's birth: Paush Krishna Saptami. */
async function birth(page: Page, time = true): Promise<void> {
  await page.locator('#birth-button').click();
  await page.locator('#birth-calendar button[value=english]').click();
  await page.locator('#birth-day').fill('12');
  await page.locator('#birth-month').selectOption('1');
  await page.locator('#birth-year').fill('1863');
  if (time) {
    await page.locator('#birth-time-hour').selectOption('6');
    await page.locator('#birth-time-minute').selectOption('33');
    await page.locator('#birth-time-half').selectOption('0');
  } else await page.locator('#birth-time-unknown').check();
  await page.locator('#birth-place').fill('Kolkata');
  await page.locator('#birth-places').getByRole('button').first().click();
  await page.locator('#birth-show').click();
  await page.clock.runFor(300);
}

const rows = (page: Page) => page.locator('#birthday-list .rows').first().locator('button');

test('gives the days of a birth tithi by both months, and opens one', async ({ page }) => {
  const problems: string[] = [];
  const sent: string[] = [];
  page.on('pageerror', (e) => problems.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') problems.push(m.text()); });
  page.on('request', (r) => sent.push(`${r.url()} ${r.postData() ?? ''}`));
  await open(page);
  await expect(page.locator('#birthday-button')).toBeHidden();
  await birth(page);
  await page.locator('#birthday-button').click();
  const dialog = page.locator('#birthday-dialog');
  await expect(dialog).toContainText('Krishna Saptami of the lunar month Poush');
  await expect(dialog).toContainText('Krishna Saptami in the Bengali month Poush');
  await expect(dialog).toContainText('For vrata and puja, follow your own panjika.');
  // The place in use, not the place of birth.
  await expect(page.locator('#birthday-where')).toContainText('At Kanchrapara.');
  await expect(rows(page).filter({ hasText: 'By the lunar month' }).first()).toContainText('Fri, 29 Jan 2027');
  await expect(rows(page).filter({ hasText: 'By the Bengali month' }).first()).toContainText('Dec 2026');
  await expect(dialog).not.toContainText('1863');

  const row = rows(page).filter({ hasText: 'By the lunar month' }).first();
  await row.click();
  await page.clock.runFor(500);
  await expect(dialog).toBeHidden();
  await expect(page.locator('#card-title')).toHaveText('Tithi birthday');
  await expect(page.locator('#card')).toContainText('Fri, 29 Jan 2027');
  await expect(page.locator('#card')).not.toContainText('1863');
  await expect(page.locator('#tithi')).toHaveText('Krishna Saptami');
  await expect(page.locator('#birthday-button')).toBeHidden();
  await page.locator('#card-action').click();
  await expect(dialog).toBeVisible();
  await page.locator('#birthday-back').click();
  await page.clock.runFor(500);
  await expect(page.locator('#card-title')).toHaveText('The sky at this birth');
  for (const text of sent) expect(text).not.toMatch(/1863|kolkata/i);
  expect(problems).toEqual([]);
});

test('its picture tells the tithi, the month and the day to come, and nothing of the birth', async ({ page }) => {
  await page.addInitScript(() => {
    window.drawnWords = [];
    const real = CanvasRenderingContext2D.prototype.fillText;
    CanvasRenderingContext2D.prototype.fillText = function (this: CanvasRenderingContext2D, ...given: Parameters<typeof real>) {
      window.drawnWords.push(given[0]);
      real.apply(this, given);
    };
  });
  await open(page);
  await birth(page);
  await page.locator('#birthday-button').click();
  await rows(page).filter({ hasText: 'By the lunar month' }).first().click();
  await page.clock.runFor(500);
  await page.evaluate(() => { window.drawnWords = []; });
  await page.locator('#card-share').click();
  await expect(page.locator('#share-save')).toBeEnabled();
  const words = (await page.evaluate(() => window.drawnWords)).join('\n');
  expect(words).toContain('Tithi birthday');
  expect(words).toContain('Krishna Saptami of the lunar month Poush');
  expect(words).toContain('Fri, 29 Jan 2027');
  expect(words).not.toMatch(/1863|1269|Kolkata|Kanchrapara|\d:\d\d|years/);
  await expect(page.locator('#share-picture')).not.toHaveAttribute('aria-label', /1863|Kolkata|Kanchrapara/);
});

test('leaves with the page', async ({ page }) => {
  await open(page);
  await birth(page);
  await page.locator('#birthday-button').click();
  await expect(rows(page).first()).toBeVisible();
  await page.evaluate(() => { window.dispatchEvent(new Event('pagehide')); });
  await expect(page.locator('#birthday-dialog')).toBeHidden();
  await expect(page.locator('#birthday-list')).toBeEmpty();
});

test('without a time, gives each tithi of the day', async ({ page }) => {
  await open(page);
  await birth(page, false);
  await page.locator('#birthday-button').click();
  await expect(page.locator('#birthday-dialog')).toContainText('The time of birth is not known');
  await expect(page.locator('#birthday-list .names')).toHaveCount(2);
  await expect(page.locator('#birthday-list')).toContainText('Krishna Ashtami of the lunar month Poush');
});

test('speaks Bengali, and nothing is wider than the screen', async ({ page }) => {
  await open(page, '/bn/');
  await birth(page);
  await page.locator('#birthday-button').click();
  const dialog = page.locator('#birthday-dialog');
  await expect(page.locator('#birthday-title')).toHaveText('তিথি মতে জন্মদিন');
  await dialog.locator('summary').click();
  expect((await dialog.innerText()).replaceAll('GMT', '')).not.toMatch(/[A-Za-z0-9]/);
  expect(await dialog.evaluate((d) => d.scrollWidth - d.clientWidth)).toBeLessThanOrEqual(0);
});
