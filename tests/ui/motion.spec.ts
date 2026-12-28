import type { Page } from '@playwright/test';
import { expect, test } from '@playwright/test';

// These prove the rules under "Motion" in CLAUDE.md, on the built site. The readings are made up: a computer has no sensors.

declare global {
  interface Window { listening: number; asked: number }
}

test.skip(({ hasTouch }) => !hasTouch, 'Only things held in the hand have the button');

/** Counts who listens to the sensors. With an answer, the browser asks first, as an iPhone does. */
async function open(page: Page, answer?: string): Promise<void> {
  await page.addInitScript((given) => {
    window.listening = window.asked = 0;
    const heard = new Set<string>();
    const sensors = (type: string) => type.startsWith('device');
    const { addEventListener: add, removeEventListener: remove } = window;
    window.addEventListener = function (this: Window, ...args: Parameters<typeof add>) {
      if (sensors(args[0])) heard.add(args[0]);
      window.listening = heard.size;
      add.apply(this, args);
    } as typeof add;
    window.removeEventListener = function (this: Window, ...args: Parameters<typeof remove>) {
      if (sensors(args[0])) heard.delete(args[0]);
      window.listening = heard.size;
      remove.apply(this, args);
    } as typeof remove;
    class Fake extends Event {
      static requestPermission = given === undefined ? undefined : () => {
        window.asked++;
        return Promise.resolve(given);
      };
    }
    Object.defineProperty(window, 'DeviceOrientationEvent', { value: Fake });
    // Safari's and Firefox's engines on a computer do not pretend to have a touch screen.
    Object.defineProperty(navigator, 'maxTouchPoints', { value: 5 });
    // As if the page did not turn with the phone, so that the readings below mean the same in both shapes.
    if ('ScreenOrientation' in window) Object.defineProperty(ScreenOrientation.prototype, 'angle', { value: 0 });
  }, answer);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.clock.install({ time: new Date('2026-12-25T21:30:00+05:30') });
  await page.goto('/');
  await expect(page.locator('#clock')).toHaveText('9:30 pm');
  await page.clock.runFor(6000);
}
const counts = (page: Page) => page.evaluate(() => [window.listening, window.asked]);
/** Holds the phone so that its back faces a direction. */
async function face(page: Page, azimuth: number, altitude: number): Promise<void> {
  await page.evaluate(([a, b]) => {
    window.dispatchEvent(Object.assign(new Event('deviceorientationabsolute'), { alpha: a, beta: b, gamma: 0, absolute: true }));
  }, [360 - azimuth, 90 + altitude] as const);
  await page.clock.runFor(1500);
}
/** Where on the screen a name stands, if it shows. */
const place = async (page: Page, name: string) => {
  const box = await page.locator('.label.compass', { hasText: new RegExp(`^${name}$`) }).boundingBox({ timeout: 3000 });
  return box && { x: box.x + box.width / 2, y: box.y + box.height / 2 };
};

test('the sensors are left alone until the button is tapped, and after unlocking', async ({ page }) => {
  await open(page, 'granted');
  await page.locator('#tour').click();
  await page.locator('#card-close').click();
  await page.clock.runFor('10:00');
  expect(await counts(page)).toEqual([0, 0]);
  const button = page.getByRole('button', { name: 'Lock to motion' });
  await button.click();
  await expect.poll(() => counts(page)).toEqual([2, 1]);
  // Without a reading it would unlock by itself, which a slow machine leaves time for.
  await face(page, 0, 0);
  await page.getByRole('button', { name: 'Unlock' }).click();
  await expect(button).toBeVisible();
  expect(await counts(page)).toEqual([0, 1]);
});

test('leaving the page unlocks it, and the cosmos only for the while', async ({ page }) => {
  await open(page);
  const button = page.locator('#motion-button');
  await button.click();
  await face(page, 0, 0);
  await page.evaluate(() => window.dispatchEvent(new PageTransitionEvent('pagehide', { persisted: true })));
  await expect(button).toHaveText('Lock to motion');
  expect(await counts(page)).toEqual([0, 0]);
  await button.click();
  await face(page, 0, 0);
  await page.locator('#cosmos-button').click();
  await expect(page.locator('#cosmos')).toBeVisible();
  expect(await counts(page)).toEqual([0, 0]);
  // The sky comes back as it was left.
  await page.locator('#cosmos-back').click();
  await expect(button).toHaveText('Unlock');
  expect(await counts(page)).toEqual([2, 0]);
});

test('the sky follows the phone, and a finger only slides it sideways', async ({ page, viewport }) => {
  await open(page);
  await page.locator('#motion-button').click();
  await expect(page.locator('#motion-text')).toHaveText('Looking for the phone’s motion sensors.');
  await face(page, 0, 0);
  await expect(page.locator('#motion-text')).toContainText('Point your phone at the sky');
  // Kanchrapara's compass is a third of a degree from true.
  const middle = (viewport?.width ?? 0) / 2;
  const north = await place(page, 'N');
  expect(Math.abs((north?.x ?? 0) - middle)).toBeLessThan(8);
  await face(page, 20, 0);
  expect((await place(page, 'N'))?.x).toBeLessThan(middle - 40);
  await face(page, 0, 0);

  // On an upright phone the switch between the reckonings is above this.
  const from = (viewport?.width ?? 0) < 700 ? 200 : 110;
  await page.mouse.move(middle, from);
  await page.mouse.down();
  await page.mouse.move(middle + 50, from + 40, { steps: 4 });
  await page.mouse.up();
  await page.clock.runFor(1000);
  await face(page, 0, 0.5);
  const slid = await place(page, 'N');
  expect(Math.abs((slid?.x ?? 0) - (north?.x ?? 0) - 50)).toBeLessThan(12);
  expect(Math.abs((slid?.y ?? 0) - (north?.y ?? 0))).toBeLessThan(15);
});

test('an arrow leads to what the visitor looks for', async ({ page }) => {
  await open(page);
  await page.locator('#motion-button').click();
  await face(page, 0, -30);
  await page.locator('#table-button').click();
  await page.locator('#table').getByRole('button', { name: 'Moon' }).click();
  await page.clock.runFor(1000);
  await expect(page.locator('#motion-arrow')).toBeVisible();
  await expect(page.locator('#motion-text')).toHaveText('Chandra');
});

test('it leads to the panel that explains the location, and reads nothing by itself', async ({ page }) => {
  await open(page);
  await page.locator('#motion-button').click();
  await face(page, 0, 0);
  await page.locator('#motion-place').click();
  await expect(page.locator('#consent')).toBeVisible();
  await expect(page.locator('#place-status')).toHaveText('Your location is not in use.');
});

test('says so when there are no sensors', async ({ page }) => {
  await open(page);
  await page.locator('#motion-button').click();
  await page.clock.runFor(4500);
  await expect(page.locator('#motion-text')).toContainText('does not tell the browser how it moves');
  await expect(page.locator('#motion-button')).toHaveText('Lock to motion');
  expect(await counts(page)).toEqual([0, 0]);
});

test('says so when the sensors are refused', async ({ page }) => {
  await open(page, 'denied');
  await page.locator('#motion-button').click();
  await expect(page.locator('#motion-text')).toContainText('did not allow the motion sensors');
  // Once with the compass, and once without.
  expect(await counts(page)).toEqual([0, 2]);
});

test('works with Chrome’s own events and permission', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'Only Chrome lets a test hold the phone');
  await page.context().grantPermissions(['accelerometer', 'gyroscope', 'magnetometer']);
  await page.goto('/');
  const chrome = await page.context().newCDPSession(page);
  const hold = (alpha: number) => chrome.send('DeviceOrientation.setDeviceOrientationOverride', { alpha, beta: 90, gamma: 0 });
  await hold(0);
  await page.locator('#motion-button').click();
  // The made-up phone has no compass. It starts from where the sky faces, and turns with the phone.
  await expect.poll(async () => {
    await hold(Math.random());
    return page.locator('#motion-text').textContent();
  }).toContain('gives no compass');
  await expect(page.locator('#motion-button')).toHaveText('Unlock');
});
