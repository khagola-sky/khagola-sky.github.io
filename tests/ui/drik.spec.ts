import type { Page } from '@playwright/test';
import { expect, test } from '@playwright/test';

async function open(page: Page, path = '/'): Promise<void> {
  const start = new Date('2026-12-25T21:30:00+05:30').getTime();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.clock.install({ time: start - 60_000 });
  await page.goto(path);
  await page.clock.pauseAt(start);
  await page.clock.runFor(11_000);
}

const NOTICE = 'For vrata and puja, follow your own panjika.';
const button = (page: Page, value: 'text' | 'drik') => page.locator(`#system button[value=${value}]`);

/** By the switch where it shows, and otherwise in About. */
async function choose(page: Page, value: 'text' | 'drik'): Promise<void> {
  if (await button(page, value).isVisible()) await button(page, value).click();
  else {
    await page.locator('#about-button').click();
    await page.getByLabel(value === 'drik' ? 'Drik Siddhanta (modern positions)' : 'With bija, as in the Gupta Press panjika').check();
    await page.locator('#about-dialog .close').click();
  }
  await expect(button(page, value)).toHaveAttribute('aria-pressed', 'true');
  await page.clock.runFor(500);
}

test('starts by the Surya Siddhanta, and goes over to Drik Siddhanta and back', async ({ page }) => {
  const problems: string[] = [];
  page.on('pageerror', (e) => problems.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') problems.push(m.text()); });
  page.on('request', (r) => { if (!r.url().startsWith('http://localhost:4173/')) problems.push(r.url()); });
  await open(page);
  await expect(button(page, 'text')).toHaveAttribute('aria-pressed', 'true');
  const notice = page.locator('#notice');
  await expect(notice).toContainText('Calculated by the Surya Siddhanta.', { useInnerText: true });
  const before = await page.locator('#tithi-end').innerText();

  await choose(page, 'drik');
  await expect(page.locator('#tithi-end')).not.toHaveText(before);
  await expect(notice).toContainText('Calculated by Drik Siddhanta.', { useInnerText: true });
  await expect(notice).not.toContainText('Gupta Press', { useInnerText: true });
  await expect(notice.getByText(NOTICE)).toBeVisible();
  await page.locator('#table-button').click();
  await page.clock.runFor(100);
  await expect(page.locator('#table-dialog')).toContainText('Drik Siddhanta (modern positions)');
  await expect(page.locator('#table-dialog')).toContainText('(Lahiri)');
  await page.locator('#table-dialog .close').click();
  await page.locator('#about-button').click();
  await expect(page.getByLabel('Drik Siddhanta (modern positions)')).toBeChecked();
  await page.locator('#about-dialog .close').click();

  await choose(page, 'text');
  await expect(page.locator('#tithi-end')).toHaveText(before);
  await expect(notice).toContainText('Gupta Press', { useInnerText: true });
  expect(problems).toEqual([]);
});

test('keeps the choice in memory only', async ({ page, context }) => {
  await open(page);
  await choose(page, 'drik');
  expect(await page.evaluate(() => [localStorage.length, sessionStorage.length, location.search + location.hash])).toEqual([0, 0, '']);
  expect(await context.cookies()).toEqual([]);
  await page.reload();
  await expect(button(page, 'text')).toHaveAttribute('aria-pressed', 'true');
});

test('lists only the real eclipses, and plays them', async ({ page }) => {
  await open(page);
  await choose(page, 'drik');
  await page.locator('#coming-button').click();
  await expect(page.locator('#grahan-next')).toContainText('2 Aug 2027');
  await page.locator('#grahan-button').click();
  const rows = page.locator('#grahan-list button');
  await expect(rows.first()).toContainText(/Real 4:43\spm, 5% covered/);
  await expect(page.locator('#grahan-list')).not.toContainText('Only by the Surya Siddhanta');
  // The text misses this one, and still it can be watched.
  await rows.filter({ hasText: 'the Surya Siddhanta misses it' }).first().click();
  await expect(page.locator('#grahan-play')).toBeVisible();
  await expect(page.locator('#grahan-one')).not.toContainText('nothing to play');
});

test('speaks Bengali', async ({ page }) => {
  await open(page, '/bn/');
  await expect(button(page, 'drik')).toHaveText('দৃকসিদ্ধান্ত');
  await button(page, 'drik').dispatchEvent('click');
  await expect(page.locator('#notice')).toContainText('দৃকসিদ্ধান্ত মতে হিসেব করা', { useInnerText: true });
});
