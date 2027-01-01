import type { Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { undrawn } from './undrawn.ts';

/** Width and height in CSS pixels: small and old phones, folded and unfolded ones, large ones and tablets. */
const SIZES = [
  [240, 320], [280, 653], [320, 480], [320, 568], [344, 882], [360, 640], [375, 667], [393, 852], [430, 932], [600, 1024], [768, 1024],
  [480, 320], [568, 320], [653, 280], [667, 375], [844, 390], [932, 430], [1180, 820],
] as const;

/** Everything on screen that is cut off, covered, or too small to tap. */
const faults = (page: Page) => page.evaluate(() => {
  const found: string[] = [];
  const shown = (e: Element) => {
    const { visibility, display } = getComputedStyle(e);
    return visibility !== 'hidden' && display !== 'none' && e.getClientRects().length > 0;
  };
  const one = (selector: string) => {
    const e = document.querySelector(selector);
    return e && shown(e) ? e.getBoundingClientRect() : undefined;
  };
  if (document.documentElement.scrollWidth > innerWidth) found.push('the page is wider than the screen');
  const dialog = document.querySelector('dialog[open]');
  for (const e of (dialog ?? document).querySelectorAll<HTMLElement>('button, summary, a#language, input:not([type=checkbox], [type=radio], #time-input), select')) {
    if (!shown(e) || (!dialog && e.closest('dialog'))) continue;
    const name = e.id || e.textContent.trim();
    const box = e.getBoundingClientRect();
    // Seven days of 44 px do not fit side by side below 308 px.
    const least = e.closest('#calendar-grid') ? Math.min(43.5, (innerWidth - 12) / 7 - 0.5) : 43.5;
    if (box.width < least || box.height < 43.5) found.push(`${name} is small`);
    if (box.left < -1 || box.right > innerWidth + 1) found.push(`${name} is off the side`);
    if (!dialog && !e.closest('#card') && (box.top < -1 || box.bottom > innerHeight + 1)) found.push(`${name} is off the screen`);
  }
  if (dialog) return found;
  const apart = (a: string, b: string) => {
    const [p, q] = [one(a), one(b)];
    if (!p || !q) return;
    const across = Math.min(p.right, q.right) - Math.max(p.left, q.left);
    const down = Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top);
    if (across > 1 && down > 1) found.push(`${a} covers ${b}`);
  };
  for (const top of ['#place-button', '#about-button', '#system']) for (const low of ['#strip', '#bar', '#opening .big', ...(top === '#system' ? [] : ['#card'])]) apart(top, low);
  for (const top of ['#place-button', '#about-button', '#system', '#card', '#card-close']) for (const low of ['#motion-button', '#camera-button', '#share-button', '#compass-button', '#motion-note']) apart(top, low);
  for (const [a, b] of [['#place-button', '#camera-close'], ['#camera-close', '#table-button'], ['#motion-note', '#motion-button'], ['#motion-note', '#camera-button'], ['#motion-button', '#camera-button'], ['#share-button', '#camera-button'], ['#motion-note', '#compass-button'], ['#compass-button', '#motion-button'], ['#compass-button', '#camera-button'], ['#card', '#bar'], ['#readings', '#menu'], ['#opening .kali', '#bar'], ['#opening .how', '#bar']] as const) apart(a, b);
  for (const [a, b] of [['#cosmos-back', '#cosmos-measures'], ['#cosmos-back', '#cosmos-card'], ['#cosmos-what', '#cosmos-card'], ['#cosmos-what', '#cosmos-day'], ['#cosmos-back', '#cosmos-day'], ['#cosmos-words', '#cosmos-steps']] as const) apart(a, b);
  const words = one('#cosmos-words');
  if (words && words.height < 40) found.push('no room for the words of the cosmos');
  const [card, next, notice] = [one('#card'), one('#tour-next'), one('#notice')];
  if (card && next && next.bottom > card.bottom + 1) found.push('Next is out of reach');
  if (!notice || notice.bottom > innerHeight + 1) found.push('the notice is cut off');
  return found;
});

/** Every size in English, and the narrowest, the commonest and a sideways one in Bengali, whose words are longer. */
const PAGES = [...SIZES.map((size) => ['/', ...size] as const), ...([[240, 320], [320, 568], [360, 640], [667, 375]] as const).map((size) => ['/bn/', ...size] as const)];
/** Turns the phone, as far as the page can tell. */
const hold = (page: Page, beta: number) => page.evaluate((b) => {
  window.dispatchEvent(Object.assign(new Event('deviceorientationabsolute'), { alpha: 0, beta: b, gamma: 0 }));
}, beta);

/** Locks or unlocks. The button moves as panels open and close, so a click in that very moment can miss it. */
const lock = (page: Page, on: boolean) => expect(async () => {
  const button = page.locator('#motion-button');
  if (await button.getAttribute('aria-pressed') !== String(on)) await button.click();
  await expect(button).toHaveAttribute('aria-pressed', String(on), { timeout: 300 });
}).toPass({ timeout: 10_000 });

for (const [path, width, height] of PAGES) {
  test(`fits a screen of ${String(width)}x${String(height)}${path === '/' ? '' : ' in Bengali'}`, async ({ page }) => {
    await undrawn(page);
    await page.setViewportSize({ width, height });
    // The test browsers on a computer have no sensors, and not all of them pretend to a touch screen.
    await page.addInitScript(() => {
      Object.defineProperty(window, 'DeviceOrientationEvent', { value: class extends Event {} });
      Object.defineProperty(navigator, 'maxTouchPoints', { value: 5 });
      Geolocation.prototype.watchPosition = (ok) => {
        ok({ coords: { latitude: 26.187654, longitude: 91.751234, accuracy: 412 } } as GeolocationPosition);
        return 1;
      };
    });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.clock.install({ time: new Date('2026-12-25T21:30:00+05:30') });
    await page.goto(path);
    await expect(page.locator('#clock')).toHaveText(path === '/' ? '9:30 pm' : 'রাত ৯:৩০');
    const check = async (state: string) => { await expect.poll(() => faults(page), { message: state }).toEqual([]); };
    await check('opening');
    await page.locator('#strip-button').click();
    await page.clock.runFor(1500);
    await check('time strip');
    await page.locator('#time-button').click();
    await expect(page.locator('#calendar-grid button').first()).toBeVisible();
    await check('calendar');
    await page.locator('#calendar-dialog .close').click();
    await page.locator('#strip-button').click();
    await page.locator('#tour').click();
    await page.clock.runFor(1500);
    await check('card');
    await page.locator('#card-share').click();
    await expect(page.locator('#share-save')).toBeEnabled();
    await check('share');
    await page.locator('#share-dialog .close').click();
    if (await page.locator('#motion-button').isVisible()) {
      await lock(page, true);
      await hold(page, 0);
      await check('card, locked to motion');
      await lock(page, false);
    }
    await page.locator('#card-close').click();
    // The very smallest screen has no room for it above the panel.
    if (height > 320 || width > 240) {
      await lock(page, true);
      await hold(page, 90);
      // If it is not there, the words say why.
      await expect.poll(async () => await page.locator('#motion-place').isVisible() || page.locator('#motion').innerText()).toBe(true);
      await check('locked to motion');
      // As with the camera open, with the words and the accuracy side by side.
      await page.evaluate(() => { document.body.classList.add('through'); });
      await check('locked, with the camera');
      await page.evaluate(() => { document.body.classList.remove('through'); });
      await page.clock.runFor(9500);
      await check('locked, with the accuracy');
      if (await page.locator('#compass-button').isVisible()) {
        await page.locator('#compass-button').click();
        await check('the compass');
        for (let step = 1; step <= 4; step++) {
          await page.locator('#compass-steps button').nth(step - 1).click();
          await check(`the compass, step ${String(step)}`);
          await page.locator('#compass-dialog .close').click();
          await page.locator('#compass-button').click();
        }
        await page.locator('#compass-dialog .close').click();
      }
      await lock(page, false);
      await page.locator('#camera-button').click();
      await expect(page.locator('#camera-dialog')).toBeVisible();
      await check('before the camera opens');
      await page.locator('#camera-cancel').click();
      // As it looks with the camera open, but for the picture.
      await page.evaluate(() => { document.body.classList.add('through'); });
      await check('with the camera');
      await page.evaluate(() => { document.body.classList.remove('through'); });
    }
    for (const [opener, name] of [['place-button', 'place'], ['table-button', 'table'], ['about-button', 'about'], ['panjika-button', 'panjika'], ['birth-button', 'birth'], ['coming-button', 'coming']] as const) {
      // The very smallest screen has no room for this one either.
      if (name === 'coming' && height <= 320 && width <= 240) continue;
      await page.locator(`#${opener}`).click();
      await expect(page.locator(`#${name}-dialog`)).toBeVisible();
      await check(name);
      if (name === 'place') {
        await page.locator('#live-location').click();
        await check('before live location');
        await expect(page.locator('#live-accept')).toBeInViewport({ ratio: 1 });
        await page.locator('#live-accept').click();
        await expect(page.locator('#place-now')).toContainText(path === '/' ? '26.18765' : '২৬.১৮৭৬৫');
        await check('live location');
        await page.locator(`#${name}-dialog .close`).click();
        await check('the sky with live location');
        await page.locator(`#${opener}`).click();
        await page.locator('#forget-location').click();
      }
      if (name === 'coming') {
        await page.locator('#grahan-button').click();
        await expect(page.locator('#grahan-list button').first()).toBeVisible();
        await check('eclipses');
        // One of the Sun that both have, with the widest table.
        await page.locator('#grahan-list button', { has: page.locator('svg.sun') }).first().click();
        await expect(page.locator('#grahan-times')).toBeVisible();
        await check('an eclipse');
        await page.locator('#grahan-dialog .close').click();
        continue;
      }
      await page.locator(`#${name}-dialog .close`).click();
    }
    // The very smallest screen has it on the card of a birth alone.
    if (height > 320 || width > 240) {
      await page.locator('#strip-button').click();
      await page.locator('#returns-button').click();
      // The search goes on through timers, which wait for this page's own clock.
      await expect(async () => {
        await page.clock.runFor(300);
        await expect(page.locator('#returns-list button').first()).toBeVisible({ timeout: 200 });
      }).toPass();
      await check('sky returns');
      await page.locator('#returns-list button').first().click();
      await page.clock.runFor(300);
      await check('the sky of a return');
      await page.locator('#card-close').click();
      await page.locator('#now').click();
    }
    await page.locator('#birth-button').click();
    await page.locator('#birth-calendar button[value=english]').click();
    await page.locator('#birth-day').fill('15');
    await page.locator('#birth-month').selectOption('8');
    await page.locator('#birth-year').fill('1990');
    // More than one tithi makes the longest page.
    await page.locator('#birth-time-unknown').check();
    await page.locator('#birth-place').fill('Kolkata');
    await page.locator('#birth-places button').first().click();
    await page.locator('#birth-show').click();
    await page.clock.runFor(300);
    await check('a birth');
    await page.locator('#birthday-button').click();
    await expect(page.locator('#birthday-list button').first()).toBeVisible();
    await check('tithi birthdays');
    await page.locator('#birthday-list button').first().click();
    await page.clock.runFor(300);
    await check('the sky of a tithi birthday');
    await page.locator('#card-close').click();
    await page.locator('#now').click();
    await page.locator('#cosmos-button').click();
    await expect(page.locator('#cosmos')).toBeVisible();
    await check('cosmos, the egg');
    await page.locator('#cosmos-all').click();
    await check('cosmos, all worlds');
    await page.locator('#cosmos-list-dialog [data-world=bharata]').click();
    // Those with a painting, the longest title, or, with the Sun, one more button.
    const looked: Record<number, string> = { 2: 'Kailasa', 5: 'Jambudvipa', 9: 'the Sun', 13: 'the worlds above', 14: 'the open egg', 15: 'the layer of earth', 21: 'the great principle', 22: 'the eggs', 23: 'Vishnu', 24: 'Vaikuntha', 25: 'Shivaloka' };
    for (let stop = 1; stop <= 25; stop++) {
      if (looked[stop]) await check(`cosmos, ${looked[stop]}`);
      if (stop < 25) await page.locator('#cosmos-further').click();
    }
    await page.locator('#cosmos-measures').click();
    await check('cosmos measures');
  });
}

/** The page's area on phones whose browser draws behind the system's buttons, with the height of those buttons. */
const BEHIND_BUTTONS = [[360, 641, 48], [360, 560, 48], [320, 568, 48], [412, 780, 24], [384, 700, 48], [740, 360, 24]] as const;

for (const path of ['/', '/bn/']) {
  test(`fits above the phone's own buttons${path === '/' ? '' : ' in Bengali'}`, async ({ page }, { project }) => {
    test.skip(project.use.browserName !== undefined && project.use.browserName !== 'chromium', 'Set through a Chrome feature');
    await undrawn(page);
    const chrome = await page.context().newCDPSession(page);
    for (const [width, height, bottom] of BEHIND_BUTTONS) {
      const state = `${String(width)}x${String(height)}`;
      await page.setViewportSize({ width, height });
      await chrome.send('Emulation.setSafeAreaInsetsOverride', { insets: { bottom } });
      await page.goto(path);
      await expect(page.locator('#coming-next')).not.toBeEmpty();
      expect(await page.locator('#panel').evaluate((e) => parseFloat(getComputedStyle(e).paddingBottom))).toBe(bottom + 8);
      await expect(page.locator('body')).toHaveClass(/opening/);
      expect(await faults(page), state).toEqual([]);
      // How to begin is told on every upright phone but the smallest.
      if (height > 600) await expect(page.locator('#opening .how')).toBeVisible();
      await page.locator('#tour').click();
      await expect.poll(() => faults(page), { message: `${state}, card` }).toEqual([]);
    }
  });
}

test('leaves no empty strip in Firefox, which reports buttons that do not cover the page', async ({ page }, { project }) => {
  await undrawn(page);
  // No engine here can be given Android's buttons in Firefox, so the height it would report is written into the styles.
  let reported = 0;
  await page.route('**/*.css', async (route) => {
    const response = await route.fetch();
    const body = (await response.text()).replaceAll('env(safe-area-inset-bottom)', () => { reported++; return '48px'; });
    await route.fulfill({ response, body });
  });
  await page.goto('/');
  await expect(page.locator('#coming-next')).not.toBeEmpty();
  expect(reported).toBeGreaterThan(0);
  const foot = await page.locator('#panel').evaluate((e) => parseFloat(getComputedStyle(e).paddingBottom));
  expect(foot).toBe(project.use.browserName === 'firefox' ? 8 : 56);
  expect(await faults(page)).toEqual([]);
});

test('fits when the visitor has made all text larger', async ({ page }, { project }) => {
  test.skip(project.use.browserName !== undefined && project.use.browserName !== 'chromium', 'Set through a Chrome feature');
  await page.addInitScript(() => {
    addEventListener('DOMContentLoaded', () => { document.documentElement.style.setProperty('text-size-adjust', '130%'); });
  });
  for (const [width, height] of [[320, 568], [360, 740], [740, 360]] as const) {
    await undrawn(page);
    await page.setViewportSize({ width, height });
    await page.goto('/');
    await expect.poll(() => faults(page)).toEqual([]);
    await page.locator('#tour').click();
    await expect.poll(() => faults(page)).toEqual([]);
  }
});
