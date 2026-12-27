import type { Locator, Page } from '@playwright/test';
import { expect, test } from '@playwright/test';

async function open(page: Page, path = '/', motion: 'reduce' | 'no-preference' = 'reduce'): Promise<void> {
  const start = new Date('2026-12-26T10:30:00+05:30').getTime();
  await page.emulateMedia({ reducedMotion: motion });
  await page.clock.install({ time: start - 60_000 });
  await page.goto(path);
  await page.clock.pauseAt(start);
  await page.clock.runFor(11_000);
  await page.locator('#coming-button').click();
  await expect(page.locator('#grahan-next')).not.toBeEmpty();
  await page.locator('#grahan-button').click();
  await expect(page.locator('#grahan-list button').first()).toBeVisible();
}

const rows = (page: Page) => page.locator('#grahan-list button');
const slide = (page: Page, to: number) => page.locator('#grahan-play input').evaluate((e, value) => {
  if (e instanceof HTMLInputElement) e.value = String(value);
  e.dispatchEvent(new Event('input', { bubbles: true }));
}, to);
/** The mean brightness of the middle of the picture, where the Sun or Moon stands. */
const brightness = (canvas: Locator) => canvas.evaluate((c) => {
  if (!(c instanceof HTMLCanvasElement)) return NaN;
  const size = Math.round(c.height * 0.5);
  const data = c.getContext('2d')?.getImageData((c.width - size) / 2, (c.height - size) / 2, size, size).data ?? [];
  let sum = 0;
  for (let i = 0; i < data.length; i += 4) sum += (data[i] ?? 0) + (data[i + 1] ?? 0) + (data[i + 2] ?? 0);
  return sum / (data.length / 4) / 3;
});

test('lists what either finds, with both times, and warns about the Sun and about vrata', async ({ page }) => {
  const problems: string[] = [];
  const asked: string[] = [];
  page.on('pageerror', (e) => problems.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') problems.push(m.text()); });
  page.on('request', (r) => { if (!r.url().startsWith('http://localhost:4173/')) asked.push(r.url()); });
  await open(page);
  await expect(page.locator('#coming-dialog')).toBeHidden();
  await expect(rows(page).nth(0)).toContainText('Only by the Surya Siddhanta');
  const sun = rows(page).nth(1);
  await expect(sun).toContainText('Eclipse of the Sun');
  await expect(sun).toContainText('2 Aug 2027');
  await expect(sun).toContainText(/Surya Siddhanta 5:32\spm, 66% covered/);
  await expect(sun).toContainText(/Real 4:43\spm, 5% covered/);
  await expect(sun).toContainText('Do not look at the Sun with bare eyes.');
  await expect(rows(page).nth(3)).toContainText('Real, but the Surya Siddhanta misses it');
  await expect(page.locator('#grahan-all')).toContainText('For vrata and puja, follow your own panjika.');
  await expect(page.locator('#grahan-all')).toContainText('Never look at the Sun with bare eyes');

  const ahead = await rows(page).count();
  await page.locator('#grahan-more').click();
  expect(await rows(page).count()).toBeGreaterThan(ahead + 10);
  await page.locator('#grahan-past').click();
  // The latest of those gone by, by the real sky too.
  await expect(rows(page).first()).toContainText('28 Aug 2026');
  await page.locator('#grahan-past').click();
  await expect(rows(page).first()).toContainText('21 Feb 2027');
  expect(await rows(page).count()).toBe(ahead);
  expect(problems).toEqual([]);
  expect(asked).toEqual([]);
});

test('shows an eclipse of the Moon: the shadow moves in, and leaves', async ({ page }) => {
  await open(page);
  const row = rows(page).filter({ hasText: '31 Dec 2028' });
  await row.click();
  await expect(page.locator('#grahan-one')).toContainText('It can be seen from here, from beginning to end.');
  const times = page.locator('#grahan-times');
  await expect(times).toContainText(/Greatest\s*10:39\spm\s*10:22\spm\s*17 min later/);
  // Still at the greatest, as this visitor wants little motion.
  await expect(page.locator('#grahan-moment')).toContainText('The greatest: 92% covered.');
  const picture = page.locator('#grahan-picture');
  const most = await brightness(picture);
  await slide(page, 0);
  await expect(page.locator('#grahan-moment')).toContainText('Not begun yet.');
  const before = await brightness(picture);
  await slide(page, 1000);
  await expect(page.locator('#grahan-moment')).toContainText('It is over.');
  const after = await brightness(picture);
  expect(before).toBeGreaterThan(most * 1.6);
  expect(after).toBeGreaterThan(most * 1.6);

  await page.locator('#grahan-sky').click();
  await page.clock.runFor(500);
  await expect(page.locator('#grahan-dialog')).toBeHidden();
  await expect(page.locator('#card-title')).toHaveText('Eclipse of the Moon');
  await expect(page.locator('#clock')).toHaveText('10:39 pm');
  await expect(page.locator('#tithi')).toHaveText(/Purnima|Krishna Pratipada/);
});

test('plays one of the Sun by itself, stops, and goes back to its place in the list', async ({ page }) => {
  await open(page, '/', 'no-preference');
  const row = rows(page).filter({ hasText: '2 Aug 2027' });
  await row.click();
  await expect(page.locator('#grahan-one')).toContainText('Never look at the Sun with bare eyes');
  await expect(page.locator('#grahan-one')).toContainText('To watch it, go by the real times.');
  const play = page.locator('#grahan-play button');
  const slider = page.locator('#grahan-play input');
  // Held sideways, a phone shows the picture further down, and it waits to be seen.
  await page.locator('#grahan-picture').scrollIntoViewIfNeeded();
  await expect(play).toHaveText('Pause');
  await page.clock.runFor(8000);
  const half = Number(await slider.inputValue());
  expect(half).toBeGreaterThan(150);
  await play.click();
  await expect(play).toHaveText('Play');
  const held = await slider.inputValue();
  await page.clock.runFor(1000);
  expect(await slider.inputValue()).toBe(held);
  await play.click();
  await page.clock.runFor(60_000);
  await expect(page.locator('#grahan-moment')).toContainText('It is over.');
  await expect(play).toHaveText('Play');
  await page.locator('#grahan-back').click();
  await expect(row).toBeFocused();
  await expect(row).toBeInViewport();
});

test('has nothing to play for one that the Surya Siddhanta misses', async ({ page }) => {
  await open(page);
  await rows(page).filter({ hasText: '12 Jan 2028' }).click();
  await expect(page.locator('#grahan-one')).toContainText('there is nothing to play');
  await expect(page.locator('#grahan-one')).toContainText('It cannot be seen from here. The Moon is below the horizon.');
  await expect(page.locator('#grahan-play')).toHaveCount(0);
  await expect(page.locator('#grahan-sky')).toHaveCount(0);
});

test('goes by the place already set, and leaves nothing of it behind', async ({ page }) => {
  await open(page);
  await page.locator('#grahan-dialog .close').click();
  await page.locator('#place-button').click();
  await page.locator('#cities').getByRole('button', { name: 'London' }).click();
  if (await page.locator('#place-dialog').isVisible()) await page.locator('#place-dialog .close').click();
  await page.clock.runFor(300);
  await page.locator('#coming-button').click();
  await page.locator('#grahan-button').click();
  const sun = rows(page).filter({ hasText: '2 Aug 2027' });
  // In London the real one is in the morning there, and covers more than in Bengal.
  await expect(sun).toContainText(/Real \d+:\d\d\s[ap]m, (3|4)\d% covered/);
  await page.evaluate(() => { window.dispatchEvent(new Event('pagehide')); });
  await expect(page.locator('#grahan-dialog')).toBeHidden();
  await expect(rows(page)).toHaveCount(0);
  expect(await page.evaluate(() => [localStorage.length, sessionStorage.length, document.cookie])).toEqual([0, 0, '']);
});

test('speaks Bengali, with the warnings', async ({ page }) => {
  await open(page, '/bn/');
  await expect(page.locator('#grahan-title')).toHaveText('গ্রহণ');
  await expect(rows(page).nth(1)).toContainText('সূর্যগ্রহণ');
  await rows(page).nth(1).click();
  await expect(page.locator('#grahan-one')).toContainText('খালি চোখে কখনও সূর্যের দিকে তাকাবেন না');
  await expect(page.locator('#grahan-one')).not.toContainText(/[A-Za-z0-9]/);
});
