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

/** Lets what is fetched in real time reach a page whose clock stands still. */
const settle = (page: Page, check: () => Promise<void>) => expect(async () => {
  await page.clock.runFor(300);
  await check();
}).toPass({ timeout: 10_000 });

async function fill(page: Page, [day, month, year]: readonly [string, string, string], time: string | undefined, typed: string, town: string | RegExp): Promise<void> {
  await page.locator('#birth-button').click();
  await page.locator('#birth-day').fill(day);
  await page.locator('#birth-month').selectOption(month);
  await page.locator('#birth-year').fill(year);
  if (time === undefined) await page.locator('#birth-time-unknown').check();
  else await page.locator('#birth-time').fill(time);
  await page.locator('#birth-place').fill(typed);
  await page.locator('#birth-places').getByRole('button', { name: town }).first().click();
  await page.locator('#birth-show').click();
  await page.clock.runFor(300);
}

const row = (page: Page, name: string) => page.locator('#panjika').getByRole('row', { name: new RegExp(`^${name}`) });

test('the panjika lists the day from sunrise to sunrise, with the parts that the weekday decides', async ({ page }) => {
  await open(page);
  await page.locator('#panjika-button').click();
  await settle(page, () => expect(page.locator('#panjika-day')).toHaveText('Friday, 25 Dec 2026', { timeout: 200 }));
  await expect(row(page, 'Tithi')).toContainText('Krishna Dvitiya until 03:04, 26 Dec');
  await expect(row(page, 'Yoga')).toContainText('Brahma until 11:52');
  await expect(row(page, 'Karana')).toContainText('Taitila until 16:14');
  // The third and fourth of eight parts of a Friday.
  await expect(row(page, 'Barbela')).toContainText('08:55 to 10:16');
  await expect(row(page, 'Kalbela')).toContainText('10:16 to 11:36');
  await expect(page.locator('#panjika-dialog')).toContainText('Not verified against a printed panjika. Do not use for vrata or parana.');
  await page.locator('#panjika-forward').click();
  await settle(page, () => expect(page.locator('#panjika-day')).toHaveText('Saturday, 26 Dec 2026', { timeout: 200 }));
  await expect(row(page, 'Kalbela').locator('div')).toHaveCount(2);
  await page.locator('#panjika-date').fill('2027-04-15');
  await settle(page, () => expect(page.locator('#panjika-day')).toHaveText('Thursday, 15 Apr 2027', { timeout: 200 }));
});

test.describe('far from the place chosen', () => {
  test.use({ timezoneId: 'America/New_York' });

  test('the panjika goes by the clocks of the place, not of the device', async ({ page }) => {
    await open(page);
    await expect(page.locator('#clock')).toHaveText('11:00');
    await page.locator('#panjika-button').click();
    await settle(page, () => expect(page.locator('#panjika-day')).toHaveText('Friday, 25 Dec 2026', { timeout: 200 }));
    await expect(row(page, 'Barbela')).toContainText('08:55 to 10:16');
    await expect(page.locator('#panjika')).toContainText('GMT+5:30');
  });
});

test('shows the sky at a birth by the clocks of that place, and goes back to now', async ({ page }) => {
  await open(page);
  // Summer time was in force: 9:00 in New York was 13:00 UTC and 18:30 in India.
  await fill(page, ['4', '7', '1990'], '09:00', 'new york', /^New York/);
  await expect(page.locator('#card-title')).toHaveText('The sky at this birth');
  await expect(page.locator('#card-text')).toContainText(/Wed,? 4 Jul 1990, 09:00 \(GMT-4\)/);
  await expect(page.locator('#clock')).toHaveText('09:00');
  await expect(page.locator('#place-name')).toHaveText(/^New York/);
  await settle(page, () => expect(page.locator('#card-facts')).toContainText('WeekdayWednesday', { timeout: 200 }));
  await expect(page.locator('#card-facts')).toContainText(/TithiShukla \w+Nakshatra\w+Moon’s rashi\w+/);
  await page.locator('#now').click();
  await page.clock.runFor(300);
  await expect(page.locator('#clock')).toHaveText('21:30');
  await expect(page.locator('#place-name')).toHaveText('Kanchrapara');
  await expect(page.locator('#card')).toBeHidden();
});

test('a birth before sunrise keeps the weekday of the day before, and choosing another place ends the birth’s clocks', async ({ page }) => {
  await open(page);
  await fill(page, ['14', '8', '1996'], '03:20', 'kanchra', /^Kanchrapara/);
  await settle(page, () => expect(page.locator('#card-facts')).toContainText('WeekdayTuesday', { timeout: 200 }));
  await page.locator('#place-button').click();
  await page.locator('#cities').getByRole('button', { name: 'London' }).click();
  await page.clock.runFor(300);
  await expect(page.locator('#card')).toBeHidden();
  await expect(page.locator('#place-name')).toHaveText('London');
  await expect(page.locator('#clock')).toHaveText('03:20');
});

test('without a time, tells what changed during the day', async ({ page }) => {
  await open(page);
  await fill(page, ['২৫', '12', '২০২৬'], undefined, 'কলকাতা', /^Kolkata/);
  await expect(page.locator('#card-text')).toContainText('time not known');
  await expect(page.locator('#card-facts')).toContainText('Krishna Pratipada until 05:25, Krishna Dvitiya');
  await expect(page.locator('#card-facts')).not.toContainText('Weekday');
});

test('says what is missing, and takes coordinates with a zone', async ({ page }) => {
  await open(page);
  await page.locator('#birth-button').click();
  const problem = page.locator('#birth-problem');
  const show = async () => {
    await page.locator('#birth-show').click();
    await page.clock.runFor(100);
  };
  await show();
  await expect(problem).toContainText('day of the month');
  await page.locator('#birth-day').fill('31');
  await page.locator('#birth-month').selectOption('2');
  await page.locator('#birth-year').fill('1940');
  await show();
  await expect(problem).toContainText('no such day');
  await page.locator('#birth-day').fill('3');
  await show();
  await expect(problem).toContainText('Type the time');
  await page.locator('#birth-time').fill('10:00');
  await show();
  await expect(problem).toContainText('Type the town');
  await page.locator('#birth-typed summary').click();
  await expect(page.locator('#birth-zone')).toHaveValue('Asia/Kolkata');
  await expect(page.locator('#birth-old')).toBeVisible();
  await page.locator('#birth-latitude').fill('24.1');
  await page.locator('#birth-longitude').fill('88.25');
  await show();
  await expect(page.locator('#place-name')).toHaveText('Typed coordinates');
  await expect(page.locator('#clock')).toHaveText('10:00');
});

test('keeps nothing of a birth, sends nothing, and drops it on leaving', async ({ page }) => {
  const sent: string[] = [];
  page.on('request', (r) => sent.push(`${r.url()} ${r.postData() ?? ''} ${JSON.stringify(r.headers())}`));
  page.on('console', (m) => sent.push(m.text()));
  await open(page);
  await fill(page, ['14', '8', '1996'], '03:20', 'kanchip', /^Kanchipuram/);
  await expect(page.locator('#card-title')).toHaveText('The sky at this birth');
  const kept = await page.evaluate(async () => JSON.stringify([
    { ...localStorage }, { ...sessionStorage }, document.cookie, location.href, history.state, 'databases' in indexedDB ? await indexedDB.databases() : [],
  ]));
  expect(kept).toMatch(/^\[\{\},\{\},"","http:\/\/localhost:4173\/",null,\[\]\]$/);
  for (const text of sent) expect(text).not.toMatch(/1996|kanchip|03:20|12\.8/i);
  await page.evaluate(() => window.dispatchEvent(new PageTransitionEvent('pagehide', { persisted: true })));
  await page.clock.runFor(300);
  await expect(page.locator('#card')).toBeHidden();
  await expect(page.locator('#clock')).toHaveText('21:30');
  await expect(page.locator('#place-name')).toHaveText('Kanchrapara');
  await expect(page.locator('#birth-year')).toHaveValue('');
  await expect(page.locator('#birth-place')).toHaveValue('');
});

test('the Bengali page is in Bengali throughout', async ({ page }) => {
  const problems: string[] = [];
  page.on('pageerror', (e) => problems.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') problems.push(m.text()); });
  await open(page);
  await page.locator('#language').click();
  await expect(page).toHaveURL(/\/bn\/$/);
  await page.clock.runFor(11_000);
  await expect(page.locator('html')).toHaveAttribute('lang', 'bn');
  await expect(page.locator('#tithi')).toHaveText('কৃষ্ণা দ্বিতীয়া');
  await expect(page.locator('#tithi-end')).toHaveText('০৩:০৪ পর্যন্ত');
  await expect(page.locator('#notice')).toContainText('ছাপা পঞ্জিকার সঙ্গে মেলানো হয়নি');
  /** Words left in Latin letters, apart from names that have no other form. */
  const latin = async (selector: string) => {
    const text = await page.locator(selector).innerText();
    return (text.match(/[A-Za-z]{2,}/g) ?? []).filter((w) => !['GMT', 'English', 'GitHub', 'IP', 'Allow', 'this', 'time'].includes(w));
  };
  expect(await latin('body')).toEqual([]);
  for (const name of ['place', 'table', 'about', 'panjika', 'birth']) {
    await page.locator(`#${name}-button`).click();
    if (name === 'panjika') {
      await settle(page, () => expect(page.locator('#panjika-day')).toHaveText('শুক্রবার, ২৫ ডিসে ২০২৬', { timeout: 200 }));
      await page.locator('#panjika-dialog summary').click();
    } else await page.clock.runFor(500);
    expect(await latin(`#${name}-dialog`), name).toEqual([]);
    await page.locator(`#${name}-dialog .close`).click();
  }
  await page.locator('#tour').click();
  for (let i = 0; i < 8 && await page.locator('#card').isVisible(); i++) {
    await page.clock.runFor(200);
    expect(await latin('#card'), 'card').toEqual([]);
    await page.locator('#tour-next').click();
    await page.clock.runFor(200);
  }
  await fill(page, ['১৪', '8', '১৯৯৬'], '03:20', 'কলকাতা', /^কলকাতা/);
  await page.clock.runFor(300);
  expect(await latin('#card')).toEqual([]);
  await expect(page.locator('#card-title')).toHaveText('এই জন্মের আকাশ');
  await page.locator('#card-close').click();
  await page.locator('#language').click();
  await expect(page).toHaveURL(/4173\/$/);
  expect(problems).toEqual([]);
});
