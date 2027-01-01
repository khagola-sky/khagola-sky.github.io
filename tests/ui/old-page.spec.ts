import { expect, test } from '@playwright/test';

// A page that was open while the site was updated asks for parts that are no longer there. On 2027-01-01 its buttons just did nothing.

test('says so when a part of the site cannot be fetched, and offers to load the page again', async ({ page, hasTouch }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'DeviceOrientationEvent', { value: class extends Event {} });
    Object.defineProperty(navigator, 'maxTouchPoints', { value: 5 });
    Object.defineProperty(navigator, 'mediaDevices', { value: { getUserMedia: () => Promise.reject(new Error()) } });
  });
  await page.goto('/');
  await expect(page.locator('#coming-next')).not.toBeEmpty();
  let gone = true;
  await page.route('**/assets/*.js', (route) => (gone ? route.fulfill({ status: 404, body: '' }) : route.continue()));
  const note = page.locator('#unfetched');
  for (const button of ['#system button[value=drik]', ...(hasTouch ? ['#camera-button'] : []), '#table-button']) {
    await page.locator(button).click();
    await expect(note).toBeVisible();
    await expect(note).toContainText('could not be loaded');
    await note.getByRole('button', { name: 'Close' }).click();
    await expect(note).toBeHidden();
  }
  await page.locator('#table-dialog .close').click();
  await page.locator('#system button[value=drik]').click();
  await expect(page.locator('body')).not.toHaveClass(/drik/);
  gone = false;
  await note.getByRole('button', { name: 'Reload' }).click();
  await expect(note).toBeHidden();
  await page.locator('#system button[value=drik]').click();
  await expect(page.locator('body')).toHaveClass(/drik/);
});
