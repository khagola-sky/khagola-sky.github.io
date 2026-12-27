import type { Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { undrawn } from './undrawn.ts';

/** Opens the cosmos and goes to the first stop, or stays at the open egg with which it opens. */
async function open(page: Page, path = '/', drawn = false, first = 'bharata'): Promise<void> {
  if (!drawn) await undrawn(page);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  // 21:30 in India is 21:54 by the Sun's mean round at Kanchrapara.
  await page.clock.install({ time: new Date('2026-12-25T21:30:00+05:30') });
  await page.goto(path);
  await page.locator('#cosmos-button').click();
  await expect(page.locator('#cosmos')).toBeVisible();
  if (first) await go(page, first);
}

/** Goes to a world by the list of them all. */
async function go(page: Page, world: string): Promise<void> {
  await page.locator('#cosmos-all').click();
  await page.locator(`#cosmos-list-dialog [data-world=${world}]`).click();
  await expect(page.locator('#cosmos-list-dialog')).toBeHidden();
}

test('leaves the sky for the world of Canto 5 and comes back', async ({ page }) => {
  await open(page, '/', false, '');
  await expect(page.locator('#cosmos-what')).toContainText('Srimad Bhagavatam');
  await expect(page.locator('#cosmos-what')).toContainText('not the sky of the Surya Siddhanta');
  await expect(page.locator('#cosmos-title')).toHaveText('The egg, cut open');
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
  for (let i = 1; i <= 25; i++) {
    await expect(page.locator('#cosmos-count')).toHaveText(`${String(i)} of 25`);
    await expect(page.locator('#cosmos-verse')).toHaveText(/^Srimad Bhagavatam \d\.\d+\.\d+/);
    titles.add(await page.locator('#cosmos-title').innerText());
    if (i < 25) await page.locator('#cosmos-further').click();
  }
  expect(titles.size).toBe(25);
  await expect(page.locator('#cosmos-title')).toHaveText('Shivaloka, beside Vaikuntha');
  await expect(page.locator('#cosmos-further')).toBeDisabled();
  await page.locator('#cosmos-nearer').click();
  await expect(page.locator('#cosmos-title')).toHaveText('Vaikuntha, his own place');
  for (let i = 0; i < 11; i++) await page.locator('#cosmos-nearer').click();
  await expect(page.locator('#cosmos-title')).toHaveText('The worlds above');
  await expect(page.locator('#cosmos-verse')).toHaveText('Srimad Bhagavatam 2.5.36-39; Vishnu Purana 2.7');
});

test('draws the world, and tells of what is tapped', async ({ page }) => {
  await open(page, '/', true, 'islands');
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

test('every view really comes out of the graphics', async ({ page }) => {
  // Ten whole views at the size of a laptop, drawn without a graphics card. GitHub's slowest machines need more than the usual time.
  test.slow();
  // Some graphics take a shader, report nothing and draw nothing. Windows did so with the open globe.
  await page.addInitScript(() => {
    const seen = window as unknown as { drawn: number; blank: number };
    seen.drawn = seen.blank = 0;
    const { drawArrays } = WebGLRenderingContext.prototype;
    WebGLRenderingContext.prototype.drawArrays = function (...what) {
      drawArrays.apply(this, what);
      if ((this.canvas as HTMLCanvasElement).id !== 'cosmos-ground' || !this.getParameter(this.FRAMEBUFFER_BINDING)) return;
      const point = new Uint8Array(4);
      // The middle of what was drawn: the whole picture, or one strip of it.
      const [, low = 0, width = 0, height = 0] = this.getParameter(this.isEnabled(this.SCISSOR_TEST) ? this.SCISSOR_BOX : this.VIEWPORT) as Int32Array;
      this.readPixels(width >> 1, low + (height >> 1), 1, 1, this.RGBA, this.UNSIGNED_BYTE, point);
      if (this.getError() === 0 && point[3] === 255) seen.drawn++;
      else seen.blank++;
    };
  });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.locator('#cosmos-button').click();
  const drawn = () => page.evaluate(() => (window as unknown as { drawn: number }).drawn);
  await expect.poll(drawn, { timeout: 60_000 }).toBeGreaterThan(0);
  for (const world of ['bharata', 'meru', 'sun', 'lokaloka', 'mahar', 'patala', 'layer-water', 'eggs', 'vishnu', 'shell']) {
    const before = await drawn();
    await go(page, world);
    await expect.poll(drawn, { message: world, timeout: 60_000 }).toBeGreaterThan(before);
  }
  expect(await page.evaluate(() => (window as unknown as { blank: number }).blank)).toBe(0);
});

test('tells its story in words when the graphics draw nothing', async ({ page }) => {
  await page.addInitScript(() => {
    const { drawArrays } = WebGLRenderingContext.prototype;
    WebGLRenderingContext.prototype.drawArrays = function (...what) {
      if ((this.canvas as HTMLCanvasElement).id !== 'cosmos-ground') drawArrays.apply(this, what);
    };
  });
  await page.goto('/');
  await page.locator('#cosmos-button').click();
  await expect(page.locator('#cosmos-ground')).toBeHidden({ timeout: 30_000 });
  await expect(page.locator('#cosmos-words')).toBeVisible();
  await page.locator('#cosmos-further').click();
  await expect(page.locator('#cosmos-title')).toHaveText('The layer of earth');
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
  // How wide each picture is worked out, before it is laid on the screen.
  await page.addInitScript(() => {
    const shown = window as unknown as { worked: number };
    const { viewport } = WebGLRenderingContext.prototype;
    WebGLRenderingContext.prototype.viewport = function (x, y, width, height) {
      if ((this.canvas as HTMLCanvasElement).id === 'cosmos-ground' && this.getParameter(this.FRAMEBUFFER_BINDING)) shown.worked = width;
      viewport.call(this, x, y, width, height);
    };
  });
  await open(page, '/', true);
  await page.locator('#cosmos-further').click();
  // However slow the machine, a picture at rest is not left with fewer pixels than the screen has.
  await expect(async () => {
    await page.clock.runFor(500);
    const [worked, needed] = await page.locator('#cosmos-ground').evaluate((e: HTMLCanvasElement) => [(window as unknown as { worked: number }).worked, Math.floor(e.clientWidth * Math.min(devicePixelRatio, 2))]);
    expect(worked).toBeGreaterThanOrEqual(needed ?? Infinity);
  }).toPass({ timeout: 60_000 });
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
  expect(asked.filter((url) => /(shiva|vishnu|vaikuntha)-/.test(url))).toEqual([]);
  for (let i = 1; i < 24; i++) {
    await page.locator('#cosmos-further').click();
    await page.clock.runFor(500);
  }
  for (const name of ['shiva', 'brahma', 'vishnu', 'vaikuntha']) await expect.poll(() => asked.some((url) => url.includes(`/${name}-`)), name).toBe(true);
});

test('is in Bengali on the Bengali page', async ({ page }) => {
  await open(page, '/bn/');
  await expect(page.locator('#cosmos-what')).toContainText('শ্রীমদ্ভাগবত');
  await expect(page.locator('#cosmos-count')).toHaveText('২৫টির মধ্যে ১ নম্বর');
  await expect(page.locator('#cosmos-verse')).toHaveText('শ্রীমদ্ভাগবত ৫.১৬.৮-৯, ৫.১৭.১১');
});

test('a pinch goes on past the eggs to the last view, and back', async ({ page, isMobile, browserName }) => {
  test.skip(!isMobile || browserName !== 'chromium', 'Only Chrome lets a test put two fingers down');
  await open(page);
  for (let i = 1; i < 22; i++) await page.locator('#cosmos-further').click();
  await expect(page.locator('#cosmos-title')).toHaveText('Eggs without number');
  const touch = await page.context().newCDPSession(page);
  const { width = 0, height = 0 } = page.viewportSize() ?? {};
  const [x, y] = width > height ? [width * 0.7, height * 0.5] : [width / 2, height * 0.35];
  const pinch = async (from: number, to: number) => {
    const fingers = (apart: number) => [{ x: x - apart, y, id: 1 }, { x: x + apart, y, id: 2 }];
    await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: fingers(from) });
    for (let i = 1; i <= 8; i++) await touch.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: fingers(from + ((to - from) * i) / 8) });
    await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await page.clock.runFor(100);
  };
  const title = page.locator('#cosmos-title');
  const met: string[] = [];
  for (let i = 0; i < 9; i++) {
    await pinch(80, 53);
    const now = await title.innerText();
    if (met.at(-1) !== now) met.push(now);
  }
  expect(met.slice(-3)).toEqual(['Vishnu, past all the eggs', 'Vaikuntha, his own place', 'Shivaloka, beside Vaikuntha']);
  const back: string[] = [];
  for (let i = 0; i < 9; i++) {
    await pinch(53, 80);
    back.push(await title.innerText());
  }
  expect(back).toEqual(expect.arrayContaining(['Vaikuntha, his own place', 'Vishnu, past all the eggs', 'Eggs without number']));
});

test('opens on the egg, where a name of a lower world leads to it', async ({ page }) => {
  await open(page, '/', false, '');
  await page.clock.runFor(1000);
  await expect(page.locator('#cosmos-count')).toHaveText('14 of 25');
  const [box, top, low] = [await page.locator('#cosmos-names').boundingBox(), await page.locator('#cosmos-top').boundingBox(), await page.locator('#cosmos-low').boundingBox()];
  if (!box || !top || !low) throw new Error('Nothing on screen');
  // Sideways, the card stands at the left and the egg in the room beside it.
  const beside = low.width < box.width * 0.8 && box.height <= 520;
  const [bottom, middle] = beside ? [box.height, (box.width + low.width) / 2] : [low.y, box.width / 2];
  for (let y = (top.height + bottom) / 2 + 30; y < bottom - 6 && await page.locator('#cosmos-count').innerText() === '14 of 25'; y += 7) {
    await page.mouse.click(middle + 70, y);
    await page.clock.runFor(50);
  }
  await expect(page.locator('#cosmos-count')).toHaveText('6 of 25');
  await expect(page.locator('#cosmos-words')).toBeVisible();
});

test('the card can be closed, stays closed on the way, and gives way to a moving hand', async ({ page }) => {
  await open(page);
  const words = page.locator('#cosmos-words');
  await expect(words).toBeVisible();
  await page.locator('#cosmos-fold').click();
  await expect(words).toBeHidden();
  await page.locator('#cosmos-further').click();
  await expect(page.locator('#cosmos-title')).toHaveText('Kailasa, the home of Shiva');
  await expect(words).toBeHidden();
  await page.locator('#cosmos-title').click();
  await expect(words).toBeVisible();
  const box = await page.locator('#cosmos-names').boundingBox();
  if (!box) throw new Error('Nothing on screen');
  const [x, y] = [box.width * 0.75, box.height * 0.4];
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x - 40, y, { steps: 4 });
  await page.mouse.up();
  await expect(words).toBeHidden();
});

test('the list leads straight to every world', async ({ page }) => {
  await open(page);
  await page.locator('#cosmos-all').click();
  const ids = await page.locator('#cosmos-list-dialog [data-world]').evaluateAll((all) => all.map((e) => e.getAttribute('data-world') ?? ''));
  expect(ids).toHaveLength(35);
  await page.locator('#cosmos-list-dialog .close').click();
  const titles = new Set<string>();
  for (const id of ids) {
    await go(page, id);
    titles.add(await page.locator('#cosmos-title').innerText());
    await expect(page.locator('#cosmos-words')).toBeVisible();
  }
  expect(titles.size).toBe(ids.length);
});

test('any of the many eggs opens at a tap, and has its own worlds and layers', async ({ page }) => {
  await open(page, '/', false, 'eggs');
  await page.locator('#cosmos-fold').click();
  await page.clock.runFor(300);
  const box = await page.locator('#cosmos-names').boundingBox();
  if (!box) throw new Error('Nothing on screen');
  const count = page.locator('#cosmos-count');
  // Away from the middle, where the one that was open stands.
  for (let i = 0; i < 40 && await count.innerText() === '22 of 25'; i++) {
    await page.mouse.click(box.width * (0.9 - (i % 4) * 0.08), box.height * (0.2 + Math.floor(i / 4) * 0.05));
    await page.clock.runFor(50);
  }
  await expect(count).toHaveText('14 of 25');
  await expect(page.locator('#cosmos-title')).toHaveText('The egg, cut open');
  await page.locator('#cosmos-further').click();
  await expect(page.locator('#cosmos-title')).toHaveText('The layer of earth');
  for (const text of await page.locator('#cosmos').allInnerTexts()) expect(text).not.toMatch(/our (own|egg|universe)/i);
});

test('one moves freely among the eggs, and flies on through them until told to stop', async ({ page }) => {
  await open(page, '/', false, 'eggs');
  const button = page.locator('#cosmos-day');
  const picture = () => page.locator('#cosmos-names').evaluate((sheet: HTMLCanvasElement) => {
    // A short sum of all its pixels, which tells one picture from another.
    const { data } = sheet.getContext('2d')?.getImageData(0, 0, sheet.width, sheet.height) ?? { data: [] };
    let sum = 0;
    for (const v of data) sum = (Math.imul(sum, 31) + v) | 0;
    return sum;
  });
  await page.locator('#cosmos-fold').click();
  await page.clock.runFor(300);
  const box = await page.locator('#cosmos-names').boundingBox();
  if (!box) throw new Error('Nothing on screen');
  const drag = async () => {
    const before = await picture();
    await page.mouse.move(box.width * 0.85, box.height * 0.45);
    await page.mouse.down();
    await page.mouse.move(box.width * 0.55, box.height * 0.4, { steps: 5 });
    await page.mouse.up();
    await page.clock.runFor(100);
    expect(await picture()).not.toBe(before);
    await expect(page.locator('#cosmos-title')).toHaveText('Eggs without number');
  };
  for (let i = 0; i < 4; i++) await drag();
  await expect(button).toHaveText('Fly on through the eggs');
  await button.click();
  await expect(button).toHaveText('Stop here');
  const before = await picture();
  await page.clock.runFor(3000);
  expect(await picture()).not.toBe(before);
  // Steering does not stop it.
  await drag();
  await expect(button).toHaveText('Stop here');
  await button.click();
  await page.clock.runFor(1500);
  const still = await picture();
  await page.clock.runFor(2000);
  expect(await picture()).toBe(still);
  await button.click();
  await page.locator('#cosmos-further').click();
  await expect(page.locator('#cosmos-title')).toHaveText('Vishnu, past all the eggs');
  await expect(button).toBeHidden();
});

test('a zoom into a gap between the eggs goes on through it, and does not jump to an egg', async ({ page }) => {
  await open(page, '/', false, 'eggs');
  await page.locator('#cosmos-fold').click();
  await page.clock.runFor(300);
  const box = await page.locator('#cosmos-names').boundingBox();
  if (!box) throw new Error('Nothing on screen');
  const dark = (x: number, y: number) => page.locator('#cosmos-names').evaluate((sheet: HTMLCanvasElement, [u, v]) => {
    const size = 24;
    const { data } = sheet.getContext('2d')?.getImageData(u * sheet.width - size / 2, v * sheet.height - size / 2, size, size) ?? { data: [1] };
    return data.every((shade, i) => i % 4 === 3 || shade < 12);
  }, [x, y] as const);
  let zoomed = 0;
  // Where an egg comes to lie under the pointer, it looks for another gap.
  for (let i = 0; i < 120 && zoomed < 25; i++) {
    const [x, y] = [0.5 + ((i * 5) % 12) * 0.04, 0.22 + ((i * 7) % 10) * 0.045];
    while (zoomed < 25 && await dark(x, y)) {
      // Sent straight to the picture, because WebKit on a phone has no wheel for tests to turn.
      await page.locator('#cosmos-names').dispatchEvent('wheel', { deltaY: -100, clientX: box.width * x, clientY: box.height * y });
      await page.clock.runFor(50);
      zoomed++;
    }
  }
  await page.clock.runFor(500);
  expect(zoomed).toBe(25);
  await expect(page.locator('#cosmos-title')).toHaveText('Eggs without number');
});
