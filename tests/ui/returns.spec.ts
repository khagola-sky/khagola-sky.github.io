import type { Page } from '@playwright/test';
import { expect, test } from '@playwright/test';

async function open(page: Page, path = '/'): Promise<void> {
  const start = new Date('2026-12-27T19:30:00+05:30').getTime();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.clock.install({ time: start - 60_000 });
  await page.goto(path);
  await page.clock.pauseAt(start);
  await page.clock.runFor(11_000);
}

const rows = (page: Page) => page.locator('#returns-list button');
/** Lets the search go on, as its pauses wait for the page's clock, which stands still. */
const found = (page: Page) => expect(async () => {
  await page.clock.runFor(300);
  await expect(rows(page).first()).toBeVisible({ timeout: 200 });
}).toPass({ timeout: 15_000 });

async function ask(page: Page): Promise<void> {
  await page.locator('#strip-button').click();
  await page.locator('#returns-button').click();
  await found(page);
}

async function birth(page: Page, time: boolean): Promise<void> {
  await page.locator('#birth-button').click();
  await page.locator('#birth-day').fill('15');
  await page.locator('#birth-month').selectOption('8');
  await page.locator('#birth-year').fill('1990');
  if (time) {
    await page.locator('#birth-time-hour').selectOption('3');
    await page.locator('#birth-time-minute').selectOption('20');
    await page.locator('#birth-time-half').selectOption('12');
  } else await page.locator('#birth-time-unknown').check();
  await page.locator('#birth-place').fill('Kolkata');
  await page.locator('#birth-places').getByRole('button', { name: /Kolkata/ }).first().click();
  await page.locator('#birth-show').click();
  await page.clock.runFor(300);
}

test('tells when tonight’s sky was last here and will be again, and opens one', async ({ page }) => {
  const problems: string[] = [];
  page.on('pageerror', (e) => problems.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') problems.push(m.text()); });
  await open(page);
  await ask(page);
  const dialog = page.locator('#returns-dialog');
  await expect(dialog).toContainText('It is not a prediction.');
  await expect(dialog).toContainText('its grahas never all stand in the same rashis together again');
  await expect(rows(page).nth(0)).toContainText(/Dec 2086/);
  await expect(rows(page).nth(0)).toContainText('5 of 9 grahas in the same rashis · 60 years after');
  await expect(rows(page).nth(1)).toContainText(/Dec 1967/);
  await expect(rows(page).nth(1)).toContainText('Same rashi: Surya, Chandra, Budha, Brihaspati, Shukra, Shani');
  await expect(rows(page).nth(1)).toContainText(/Elsewhere: Mangala in \w+, Rahu in \w+, Ketu in \w+/);

  await rows(page).nth(1).click();
  await page.clock.runFor(500);
  await expect(dialog).toBeHidden();
  await expect(page.locator('#card-title')).toHaveText('A return of this sky');
  await expect(page.locator('#date')).toContainText('Dec 1967');
  // The same hour as was asked about.
  await expect(page.locator('#clock')).toHaveText('7:30 pm');
  await page.locator('#card-action').click();
  await expect(rows(page).first()).toBeVisible();
  await page.locator('#returns-back').click();
  await page.clock.runFor(300);
  await expect(page.locator('#date')).toHaveText('Sun 27 Dec');
  await expect(page.locator('#card')).toBeHidden();
  expect(problems).toEqual([]);
});

test('does not hold up the sky while it looks', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#coming-next')).not.toBeEmpty();
  await page.evaluate(() => {
    const seen = { longest: 0 };
    Object.assign(window, { seen });
    const real = window.setTimeout.bind(window);
    // The search goes on through timers of no wait. Each is timed.
    window.setTimeout = ((work: () => void, wait?: number, ...rest: unknown[]) => real(() => {
      const from = performance.now();
      work();
      if (wait === 0) seen.longest = Math.max(seen.longest, performance.now() - from);
    }, wait, ...rest)) as typeof window.setTimeout;
  });
  await page.locator('#strip-button').click();
  await page.locator('#returns-button').click();
  await expect(rows(page).first()).toBeVisible();
  const longest = await page.evaluate(() => (window as unknown as { seen: { longest: number } }).seen.longest);
  expect(longest).toBeGreaterThan(0);
  expect(longest).toBeLessThan(100);
});

test('asks from a birth, goes back to it, and leaves with the page', async ({ page }) => {
  await open(page);
  await birth(page, true);
  await expect(page.locator('#card-action')).toHaveText('When will this sky return?');
  await page.locator('#card-action').click();
  await found(page);
  await expect(page.locator('#returns-which')).toContainText('The sky at this birth');
  await expect(rows(page).first()).toContainText('of 9 grahas');
  await rows(page).first().click();
  await page.clock.runFor(500);
  await expect(page.locator('#card')).not.toContainText('1990');
  await page.locator('#card-action').click();
  await page.locator('#returns-back').click();
  await page.clock.runFor(500);
  await expect(page.locator('#card-title')).toHaveText('The sky at this birth');
  await expect(page.locator('#clock')).toHaveText('3:20 pm');
  await page.locator('#card-action').click();
  await found(page);
  await page.evaluate(() => { window.dispatchEvent(new Event('pagehide')); });
  await expect(page.locator('#returns-dialog')).toBeHidden();
  await expect(rows(page)).toHaveCount(0);
  await expect(page.locator('#returns-which')).toBeEmpty();
});

test('leaves out a graha that changed rashi on a day of birth without a time', async ({ page }) => {
  await open(page);
  await birth(page, false);
  await page.locator('#card-action').click();
  await found(page);
  const which = await page.locator('#returns-which').innerText();
  const left = /changed rashi that day/.test(which);
  await expect(rows(page).first()).toContainText(left ? /of [5-8] grahas/ : 'of 9 grahas');
});

test('speaks Bengali', async ({ page }) => {
  await open(page, '/bn/');
  await ask(page);
  await expect(page.locator('#returns-title')).toHaveText('এই আকাশ আবার কবে ফিরবে?');
  await expect(page.locator('#returns-dialog')).not.toContainText(/[A-Za-z0-9]/);
});
