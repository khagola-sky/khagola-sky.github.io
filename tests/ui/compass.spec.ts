import type { Page } from '@playwright/test';
import { expect, test } from '@playwright/test';

// The accuracy of the compass and the guide that sets the sky right, on the built site. The camera and the readings are made up.

test.skip(({ hasTouch }) => !hasTouch, 'Only things held in the hand have the button');

/** Kanchrapara at 7:30 in the morning. The Moon is high in the west. */
const NOW = '2027-01-01T07:30:00+05:30';

async function open(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const getUserMedia = () => {
      const canvas = Object.assign(document.createElement('canvas'), innerWidth < innerHeight ? { width: 720, height: 1280 } : { width: 1280, height: 720 });
      const brush = canvas.getContext('2d');
      setInterval(() => { brush?.fillRect(0, 0, 1280, 1280); }, 40);
      return Promise.resolve(canvas.captureStream());
    };
    Object.defineProperty(navigator, 'mediaDevices', { value: { getUserMedia } });
    Object.defineProperty(window, 'DeviceOrientationEvent', { value: class extends Event {} });
    Object.defineProperty(navigator, 'maxTouchPoints', { value: 5 });
    if ('ScreenOrientation' in window) Object.defineProperty(ScreenOrientation.prototype, 'angle', { value: 0 });
  });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.clock.setFixedTime(new Date(NOW));
  await page.goto('/');
  await page.locator('#clock').click();
  await page.locator('#strip-button').click();
}
const face = (page: Page, azimuth: number, altitude: number) => page.evaluate(([a, b]) => {
  window.dispatchEvent(Object.assign(new Event('deviceorientationabsolute'), { alpha: a, beta: b, gamma: 0, absolute: true }));
}, [(720 - azimuth) % 360, 90 + altitude] as const);
/** Where the middle of the view points, from the names on the sky. */
const height = async (page: Page, name: string) => {
  const box = await page.locator('.label.compass', { hasText: new RegExp(`^${name}$`) }).boundingBox({ timeout: 3000 });
  return box && { x: box.x + box.width / 2, y: box.y + box.height / 2 };
};
const compass = (page: Page) => page.locator('#compass-button');
/** The words of the lock take their place for some seconds first. */
const ready = (page: Page) => expect(compass(page)).toBeVisible({ timeout: 15_000 });
const step = (page: Page, number: number) => page.locator('#compass-steps button').nth(number - 1).click();
async function choosePlace(page: Page): Promise<void> {
  await page.locator('#place-button').click();
  await page.locator('#cities button', { hasText: 'Kanchrapara' }).click();
}
async function throughCamera(page: Page): Promise<void> {
  await page.locator('#camera-button').click();
  await page.locator('#camera-open').click();
  await face(page, 0, 0);
  await expect(page.locator('body')).toHaveClass(/through/);
}

test('a slow turn finds how far off the compass is', async ({ page }) => {
  await open(page);
  await page.locator('#motion-button').click();
  await face(page, 0, 0);
  await ready(page);
  await expect(compass(page)).toHaveText('Check compass');
  await compass(page).click();
  await expect(page.locator('#compass-state')).toHaveText('The compass is not checked yet.');
  await step(page, 1);
  await expect(page.locator('#eight')).toBeVisible();
  await page.locator('#compass-body').getByRole('button', { name: 'Next' }).click();
  // The phone's own turning, and a compass pulled up to 9 degrees aside.
  await page.evaluate(async () => {
    for (let turned = 0; turned <= 385; turned += 2) {
      const aside = 9 * Math.sin((turned * Math.PI) / 180);
      const say = (type: string, alpha: number) => window.dispatchEvent(Object.assign(new Event(type), { alpha: (alpha + 720) % 360, beta: 5, gamma: 0, absolute: type !== 'deviceorientation' }));
      say('deviceorientation', -turned);
      say('deviceorientationabsolute', -turned - aside);
      await new Promise((r) => { setTimeout(r, 40); });
    }
  });
  await expect(page.locator('#turn-said')).toContainText(/off by up to about (9|10)°/);
  await page.locator('#compass-dialog .close').click();
  await face(page, 0, 0);
  await expect(compass(page)).toHaveText(/Compass ±(9|10)°/);
});

test('says so where a browser gives nothing to compare', async ({ page }) => {
  await open(page);
  await page.locator('#motion-button').click();
  await face(page, 0, 0);
  await ready(page);
  await compass(page).click();
  await step(page, 2);
  await expect(page.locator('#turn-said')).toContainText('does not tell enough', { timeout: 8000 });
});

test('an iPhone’s own word on its compass shows, and a poor one is marked', async ({ page }) => {
  await open(page);
  await page.locator('#motion-button').click();
  const say = (accuracy: number, alpha: number) => page.evaluate(([sure, a]) => {
    window.dispatchEvent(Object.assign(new Event('deviceorientation'), { alpha: a, beta: 40, gamma: 0, webkitCompassHeading: 75, webkitCompassAccuracy: sure }));
  }, [accuracy, alpha] as const);
  await say(8, 200);
  await ready(page);
  await expect(compass(page)).toHaveText('Compass ±8°');
  await expect(compass(page)).not.toHaveClass(/poor/);
  await say(25, 205);
  await expect(compass(page)).toHaveText('Compass ±25°');
  await expect(compass(page)).toHaveClass(/poor/);
});

test('asks for the visitor’s place before it lines up with the Moon', async ({ page }) => {
  await open(page);
  await page.locator('#motion-button').click();
  await face(page, 0, 0);
  await ready(page);
  await compass(page).click();
  await step(page, 3);
  await page.getByRole('button', { name: 'Set my place' }).click();
  await expect(page.locator('#place-dialog')).toBeVisible();
  await expect(page.locator('#place-status')).toHaveText('Your location is not in use.');
});

test('the real Moon in the ring sets the sky right, and that stays after the cosmos', async ({ page }) => {
  await open(page);
  await choosePlace(page);
  await page.locator('#system button[value=drik]').click();
  await throughCamera(page);
  await compass(page).click();
  await step(page, 3);
  const moon = page.locator('#compass-targets button', { hasText: 'Chandra' });
  const words = await moon.textContent();
  const up = Number(/(\d+)°/.exec(words ?? '')?.[1]);
  await moon.click();
  await expect(page.locator('#aim-text')).toContainText('real Chandra is in the ring');
  // The drawn sky is out of the way, so that nobody takes the drawn Moon for the real one.
  await expect(page.locator('#view')).toHaveCSS('opacity', '0');
  await expect(page.locator('#panel')).toBeHidden();

  await face(page, 250, up - 30);
  await expect(async () => {
    await page.locator('#aim-done').click();
    await expect(page.locator('#aim-text')).toContainText('does not look like Chandra', { timeout: 500 });
  }).toPass();
  // A compass some degrees off, and a camera that looks 4 degrees lower than the phone says.
  await face(page, 250, up + 4);
  await page.waitForTimeout(1200);
  await page.locator('#aim-done').click();
  await expect(page.locator('#compass-dialog')).toContainText('The sky is lined up with Chandra.');
  await page.getByRole('button', { name: 'Finish' }).click();
  await expect(compass(page)).toHaveText('Lined up');
  const middle = async () => {
    const [box, sky] = [await page.locator('.label.body', { hasText: 'Chandra' }).boundingBox(), await page.locator('#sky').boundingBox()];
    return Math.abs((box?.x ?? 0) + (box?.width ?? 0) / 2 - (sky?.width ?? 0) / 2);
  };
  await expect.poll(middle).toBeLessThan(6);

  await page.locator('#cosmos-button').click();
  await expect(page.locator('#cosmos')).toBeVisible();
  await page.locator('#cosmos-back').click();
  await face(page, 250, up + 4);
  await expect(page.locator('body')).toHaveClass(/through/);
  await expect(compass(page)).toHaveText('Lined up');
  await expect.poll(middle).toBeLessThan(6);

  await compass(page).click();
  await page.locator('#compass-undo').click();
  await expect(page.locator('#compass-state')).toHaveText('The compass is not checked yet.');
  await expect(page.locator('#compass-undo')).toBeHidden();
});

test('the phone’s shadow sets the sky right by the Sun, with a warning first', async ({ page }) => {
  await open(page);
  await page.clock.setFixedTime(new Date('2027-01-01T09:30:00+05:30'));
  await choosePlace(page);
  await page.locator('#system button[value=drik]').click();
  await throughCamera(page);
  await compass(page).click();
  await step(page, 3);
  await page.locator('#compass-targets button', { hasText: 'Surya' }).click();
  await expect(page.locator('#sun-warning')).toContainText('Never look at the Sun');
  await page.getByRole('button', { name: 'My back is to the Sun' }).click();
  await expect(page.locator('#aim-text')).toContainText('Keep your back to the Sun');
  // The Sun is 34 degrees up in the south-east, at 143. Pointing at it is refused.
  await face(page, 143, 34);
  await expect(async () => {
    await page.locator('#aim-done').click();
    await expect(page.locator('#aim-text')).toContainText('cannot be the phone’s shadow', { timeout: 500 });
  }).toPass();
  // A compass 8 degrees off, looking down at the shadow in the north-west.
  await face(page, 331, -34);
  await page.waitForTimeout(1200);
  await page.locator('#aim-done').click();
  await expect(page.locator('#compass-dialog')).toContainText('The sky is lined up with Surya.');
  await page.getByRole('button', { name: 'Finish' }).click();
  await expect(compass(page)).toHaveText('Lined up');
  // What the phone calls 8 degrees is the real north.
  const sky = await page.locator('#sky').boundingBox();
  await face(page, 8, 0);
  await expect.poll(async () => Math.abs(((await height(page, 'N'))?.x ?? 0) - (sky?.width ?? 0) / 2)).toBeLessThan(12);
});

test('one far thing high and then low on the screen measures the camera', async ({ page, viewport }) => {
  await open(page);
  await throughCamera(page);
  const { width, height: tall } = viewport ?? { width: 0, height: 0 };
  await compass(page).click();
  await step(page, 4);
  await page.getByRole('button', { name: 'Measure' }).click();
  // The phone has not moved between the two.
  await page.locator('#aim-done').click();
  await expect(page.locator('#aim')).toHaveClass('low');
  await page.locator('#aim-done').click();
  await expect(page.locator('#aim-text')).toContainText('did not work out');
  // A camera of 54 degrees, held so that the thing at the horizon goes from one ring to the other.
  const [across, down] = width < tall ? [720, 1280] : [1280, 720];
  const focal = (640 / Math.tan((27 * Math.PI) / 180)) * Math.max(width / across, tall / down);
  const aside = (Math.atan((0.3 * tall) / focal) * 180) / Math.PI;
  await face(page, 0, -aside);
  await page.waitForTimeout(1200);
  await page.locator('#aim-done').click();
  await face(page, 0, aside);
  await page.waitForTimeout(1200);
  await page.locator('#aim-done').click();
  await expect(page.locator('#aim')).toBeHidden();
  await expect(page.locator('#motion-text')).toContainText('Your camera is measured');
  await face(page, 350, 0);
  const tenAside = width / 2 + focal * Math.tan((10 * Math.PI) / 180);
  await expect.poll(async () => Math.abs(((await height(page, 'N'))?.x ?? 0) - tenAside)).toBeLessThan(10);
});

test('over the camera a finger slides the sky up and down too', async ({ page, viewport }) => {
  await open(page);
  await throughCamera(page);
  const before = await height(page, 'N');
  const [x, y] = [(viewport?.width ?? 0) / 2 - 60, (viewport?.height ?? 0) / 2 - 60];
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x, y - 40, { steps: 4 });
  await page.mouse.up();
  await face(page, 0, 0.5);
  await expect.poll(async () => Math.abs(((await height(page, 'N'))?.y ?? 0) - (before?.y ?? 0) + 40)).toBeLessThan(15);
});
