import type { Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { undrawn } from './undrawn.ts';

async function open(page: Page, path = '/', drawn = false): Promise<void> {
  if (!drawn) await undrawn(page);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  // 21:30 in India is 21:54 by the Sun's mean round at Kanchrapara.
  await page.clock.install({ time: new Date('2026-12-25T21:30:00+05:30') });
  await page.goto(path);
  await page.locator('#cosmos-button').click();
  await expect(page.locator('#cosmos')).toBeVisible();
}

test('leaves the sky for the world of Canto 5 and comes back', async ({ page }) => {
  await open(page);
  await expect(page.locator('#cosmos-what')).toContainText('Srimad Bhagavatam');
  await expect(page.locator('#cosmos-what')).toContainText('not the sky of the Surya Siddhanta');
  await expect(page.locator('#cosmos-title')).toHaveText('Bharata, where we stand');
  await expect(page.locator('#cosmos-back')).toBeFocused();
  await page.locator('#cosmos-back').click();
  await page.clock.runFor(1000);
  await expect(page.locator('#cosmos')).toBeHidden();
  await page.locator('#tour').click();
  await expect(page.locator('#card')).toBeVisible();
});

test('travels out to Vishnu and Vaikuntha, past all the eggs, with a verse at every stop', async ({ page }) => {
  await open(page);
  await expect(page.locator('#cosmos-nearer')).toBeDisabled();
  const titles = new Set<string>();
  for (let i = 1; i <= 18; i++) {
    await expect(page.locator('#cosmos-count')).toHaveText(`${String(i)} of 18`);
    await expect(page.locator('#cosmos-verse')).toHaveText(/^Srimad Bhagavatam \d\.\d+\.\d+/);
    titles.add(await page.locator('#cosmos-title').innerText());
    if (i < 18) await page.locator('#cosmos-further').click();
  }
  expect(titles.size).toBe(18);
  await expect(page.locator('#cosmos-title')).toHaveText('Shivaloka, beside Vaikuntha');
  await expect(page.locator('#cosmos-further')).toBeDisabled();
  await page.locator('#cosmos-nearer').click();
  await expect(page.locator('#cosmos-title')).toHaveText('Vaikuntha, his own place');
  for (let i = 0; i < 4; i++) await page.locator('#cosmos-nearer').click();
  await expect(page.locator('#cosmos-title')).toHaveText('The worlds above');
  await expect(page.locator('#cosmos-verse')).toHaveText('Srimad Bhagavatam 2.5.36-39; Vishnu Purana 2.7');
});

test('draws the world, and tells of what is tapped', async ({ page }) => {
  await open(page, '/', true);
  for (let i = 1; i < 8; i++) await page.locator('#cosmos-further').click();
  await expect(page.locator('#cosmos-title')).toHaveText('Seven islands, seven seas');
  await page.clock.runFor(200);
  // The middle of the free part of the screen, then a little nearer the eye: Meru, then an island or a sea round it.
  const [box, top, card] = [await page.locator('#cosmos-names').boundingBox(), await page.locator('#cosmos-top').boundingBox(), await page.locator('#cosmos-low').boundingBox()];
  if (!box || !top || !card) throw new Error('Nothing on screen');
  const beside = card.y < top.y + top.height + 30;
  const x = beside ? (card.x + card.width + box.width) / 2 : box.width / 2;
  const [from, to] = [top.y + top.height, beside ? box.height : card.y];
  await page.mouse.click(x, from + (to - from) * 0.94);
  await expect(page.locator('#cosmos-title')).toHaveText(/The sea of sweet water|The golden land|Pushkara/);
  // Something is drawn there: neighbouring places differ in colour.
  const shot = await page.screenshot({ clip: { x: x - 60, y: from + 20, width: 120, height: Math.min(200, to - from - 30) } });
  expect(shot.length).toBeGreaterThan(8000);
});

test('lets a day pass, and brings the Sun back to its hour', async ({ page }) => {
  await open(page);
  await expect(page.locator('#cosmos-day')).toBeHidden();
  for (let i = 1; i < 9; i++) await page.locator('#cosmos-further').click();
  await page.locator('#cosmos-day').click();
  await expect(page.locator('#cosmos-day')).toHaveText('Stop the Sun');
  await page.clock.runFor(14_000);
  await expect(page.locator('#cosmos-day')).toHaveText('Let a day pass');
});

test('draws with all the pixels of the screen once it stands still', async ({ page }) => {
  await open(page, '/', true);
  await page.locator('#cosmos-further').click();
  await page.clock.runFor(1000);
  // However slow the machine, a picture at rest is not left with fewer pixels than the screen has.
  const [pixels, needed] = await page.locator('#cosmos-ground').evaluate((e: HTMLCanvasElement) => [e.width, Math.floor(e.clientWidth * Math.min(devicePixelRatio, 2))]);
  expect(pixels).toBeGreaterThanOrEqual(needed ?? Infinity);
});

test('lists every measure', async ({ page }) => {
  await open(page);
  await page.locator('#cosmos-measures').click();
  const dialog = page.locator('#cosmos-measures-dialog');
  await expect(dialog.getByRole('row', { name: 'Jambudvipa 1 lakh 50 thousand' })).toBeVisible();
  await expect(dialog.getByRole('row', { name: 'Sweet water 64 lakh 2.54 crore' })).toBeAttached();
  await expect(dialog.getByRole('row', { name: 'Dhruva 38 lakh' })).toBeAttached();
  await expect(dialog.getByRole('row', { name: 'Brahmaloka 23.38 crore' })).toBeAttached();
  await dialog.locator('.close').click();
  await expect(dialog).toBeHidden();
});

test('is fetched only when opened, and asks nothing of other sites', async ({ page }) => {
  const asked: string[] = [];
  const blocked: string[] = [];
  page.on('request', (r) => { asked.push(r.url()); });
  page.on('console', (m) => { if (/Content.Security.Policy/i.test(m.text())) blocked.push(m.text()); });
  await page.goto('/');
  await expect(page.locator('#clock')).not.toBeEmpty();
  expect(asked.filter((url) => /cosmos/.test(url))).toEqual([]);
  await page.locator('#cosmos-button').click();
  await expect(page.locator('#cosmos-title')).toBeVisible();
  expect(asked.some((url) => /cosmos/.test(url))).toBe(true);
  expect(asked.filter((url) => !url.startsWith('http://localhost:4173/'))).toEqual([]);
  expect(blocked).toEqual([]);
});

test('still tells its story without WebGL', async ({ page }) => {
  await page.addInitScript(() => {
    const real = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, kind: string, ...rest: unknown[]) {
      return kind.startsWith('webgl') ? null : (real as (...args: unknown[]) => unknown).call(this, kind, ...rest);
    } as typeof real;
  });
  await open(page);
  await page.locator('#cosmos-further').click();
  await expect(page.locator('#cosmos-title')).toHaveText('Kailasa, the home of Shiva');
});

test('fetches the old paintings only on the way to them', async ({ page }) => {
  const asked: string[] = [];
  page.on('response', (r) => { if (r.ok()) asked.push(r.url()); });
  await open(page);
  await page.clock.runFor(500);
  expect(asked.filter((url) => /(brahma|shiva|vishnu|vaikuntha)-/.test(url))).toEqual([]);
  for (let i = 1; i < 17; i++) {
    await page.locator('#cosmos-further').click();
    await page.clock.runFor(500);
  }
  for (const name of ['shiva', 'brahma', 'vishnu', 'vaikuntha']) await expect.poll(() => asked.some((url) => url.includes(`/${name}-`)), name).toBe(true);
});

test('is in Bengali on the Bengali page', async ({ page }) => {
  await open(page, '/bn/');
  await expect(page.locator('#cosmos-what')).toContainText('শ্রীমদ্ভাগবত');
  await expect(page.locator('#cosmos-count')).toHaveText('১৮টির মধ্যে ১ নম্বর');
  await expect(page.locator('#cosmos-verse')).toHaveText('শ্রীমদ্ভাগবত ৫.১৬.৮-৯, ৫.১৭.১১');
});
