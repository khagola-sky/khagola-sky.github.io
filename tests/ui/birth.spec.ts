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

/** Picks a time such as 15:20 from the lists of the 12-hour clock. */
async function pickTime(page: Page, time: string): Promise<void> {
  const [hour = 0, minute = 0] = time.split(':').map(Number);
  await page.locator('#birth-time-hour').selectOption(String(hour % 12));
  await page.locator('#birth-time-minute').selectOption(String(minute));
  await page.locator('#birth-time-half').selectOption(hour < 12 ? '0' : '12');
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
  else await pickTime(page, time);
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
  await expect(row(page, 'Tithi')).toContainText('Krishna Dvitiya until 3:14 am, 26 Dec');
  await expect(row(page, 'Yoga')).toContainText('Brahma until 12:02 pm');
  await expect(row(page, 'Karana')).toContainText('Taitila until 4:24 pm');
  // The third and fourth of eight parts of a Friday.
  await expect(row(page, 'Barbela')).toContainText('8:55 am to 10:16 am');
  await expect(row(page, 'Kalbela')).toContainText('10:16 am to 11:36 am');
  await expect(page.locator('#panjika-dialog')).toContainText('Calculated by the Surya Siddhanta. Tithi times were within 8 minutes of a printed Gupta Press panjika (1989-90). For vrata and puja, follow your own panjika.', { useInnerText: true });
  await page.locator('#panjika-forward').click();
  await settle(page, () => expect(page.locator('#panjika-day')).toHaveText('Saturday, 26 Dec 2026', { timeout: 200 }));
  await expect(row(page, 'Kalbela').locator('div')).toHaveCount(2);
  await expect(row(page, 'Bengali date')).toContainText('10 Poush 1433');
  await expect(row(page, 'Bengali date')).toContainText('Shakabda 1948');
  // A day is picked from the same calendar, by its month in either reckoning.
  await page.locator('#panjika-date').click();
  await page.locator('#calendar-lead').getByRole('button', { name: 'Bengali months' }).click();
  await expect(page.locator('#calendar-month')).toHaveValue('9');
  await page.locator('#calendar-year').fill('1434');
  await page.locator('#calendar-month').selectOption('1');
  await expect(page.locator('#calendar-span')).toHaveText('Small figures: April 2027 and May 2027');
  await page.locator('#calendar-grid').getByRole('button', { name: /15 Apr 2027, 1 Baisakh 1434$/ }).click();
  await expect(page.locator('#calendar-dialog')).toBeHidden();
  await settle(page, () => expect(page.locator('#panjika-day')).toHaveText('Thursday, 15 Apr 2027', { timeout: 200 }));
});

test.describe('far from the place chosen', () => {
  test.use({ timezoneId: 'America/New_York' });

  test('the panjika goes by the clocks of the place, not of the device', async ({ page }) => {
    await open(page);
    await expect(page.locator('#clock')).toHaveText('11:00 am');
    await page.locator('#panjika-button').click();
    await settle(page, () => expect(page.locator('#panjika-day')).toHaveText('Friday, 25 Dec 2026', { timeout: 200 }));
    await expect(row(page, 'Barbela')).toContainText('8:55 am to 10:16 am');
    await expect(page.locator('#panjika')).toContainText('GMT+5:30');
  });
});

test('shows the sky at a birth by the clocks of that place, and goes back to now', async ({ page }) => {
  await open(page);
  // Summer time was in force: 9:00 in New York was 13:00 UTC and 18:30 in India.
  await fill(page, ['4', '7', '1990'], '09:00', 'new york', /^New York/);
  await expect(page.locator('#card-title')).toHaveText('The sky at this birth');
  await expect(page.locator('#card-text')).toContainText(/Wed,? 4 Jul 1990, 9:00\sam \(GMT-4\)/);
  await expect(page.locator('#clock')).toHaveText('9:00 am');
  await expect(page.locator('#place-name')).toHaveText(/^New York/);
  await settle(page, () => expect(page.locator('#card-facts')).toContainText('WeekdayWednesday', { timeout: 200 }));
  await expect(page.locator('#card-facts')).toContainText(/TithiShukla \w+Nakshatra\w+Moon’s rashi\w+/);
  await page.locator('#now').click();
  await page.clock.runFor(300);
  await expect(page.locator('#clock')).toHaveText('9:30 pm');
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
  await expect(page.locator('#clock')).toHaveText('3:20 am');
});

test('takes a birth by either calendar, and says it in the other', async ({ page }) => {
  await open(page);
  await page.locator('#birth-button').click();
  await page.locator('#birth-day').fill('14');
  await page.locator('#birth-month').selectOption('8');
  await page.locator('#birth-year').fill('1996');
  await expect(page.locator('#birth-same')).toHaveText('The same as 29 Shraban 1403.');
  await pickTime(page, '03:20');
  await expect(page.locator('#birth-same')).toHaveText('The same as 28 Shraban 1403.');
  await page.locator('#birth-calendar').getByRole('button', { name: 'Bengali date' }).click();
  await page.locator('#birth-day').fill('28');
  await expect(page.locator('#birth-month')).toHaveValue('4');
  await expect(page.locator('#birth-same')).toHaveText(/The same as Wed,? 14 Aug 1996\./);
});

test('one calendar picks a day by English or Bengali months, and a time on a clock of 12 or 24 hours', async ({ page }) => {
  await open(page);
  await expect(page.locator('#time')).toContainText('9:30 pmFri 25 Dec9 Poush 1433');
  await page.locator('#strip-button').click();
  await page.locator('#time-button').click();
  const grid = page.locator('#calendar-grid');
  await expect(page.locator('#calendar-chosen')).toContainText('9 Poush 1433');
  await expect(grid.locator('[aria-pressed="true"]')).toHaveText('259');
  await grid.getByRole('button', { name: /17 Dec 2026, 1 Poush 1433/ }).click();
  await page.locator('#calendar-time-hour').selectOption('3');
  await page.locator('#calendar-time-half').selectOption('0');
  // At 3:30 in the morning the Bengali day before still runs.
  await expect(page.locator('#calendar-chosen')).toContainText('29 Agrahayan 1433');
  await page.locator('#calendar-clock').getByRole('button', { name: '24-hour' }).click();
  await expect(page.locator('#calendar-time-half')).toBeHidden();
  await page.locator('#calendar-time-hour').selectOption('15');
  await page.locator('#calendar-show').click();
  await page.clock.runFor(300);
  await expect(page.locator('#time')).toContainText('15:30Thu 17 Dec1 Poush 1433');
  await expect(page.locator('#tithi-end')).not.toContainText(/am|pm/);
});

test('without a time, tells what changed during the day', async ({ page }) => {
  await open(page);
  await fill(page, ['২৫', '12', '২০২৬'], undefined, 'কলকাতা', /^Kolkata/);
  await expect(page.locator('#card-text')).toContainText('time not known');
  await expect(page.locator('#card-facts')).toContainText('Krishna Pratipada until 5:35 am, Krishna Dvitiya');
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
  await expect(problem).toContainText('Pick the time');
  await pickTime(page, '10:00');
  await show();
  await expect(problem).toContainText('Type the town');
  await page.locator('#birth-typed summary').click();
  await expect(page.locator('#birth-zone')).toHaveValue('Asia/Kolkata');
  await expect(page.locator('#birth-old')).toBeVisible();
  await page.locator('#birth-latitude').fill('24.1');
  await page.locator('#birth-longitude').fill('88.25');
  await show();
  await expect(page.locator('#place-name')).toHaveText('Typed coordinates');
  await expect(page.locator('#clock')).toHaveText('10:00 am');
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
  await expect(page.locator('#clock')).toHaveText('9:30 pm');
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
  await expect(page.locator('#tithi-end')).toHaveText('রাত ৩:১৪ পর্যন্ত');
  await expect(page.locator('#notice')).toContainText('ব্রত আর পুজোর জন্য নিজের পঞ্জিকা মেনে চলুন।');
  /** Words left in Latin letters, apart from names that have no other form, and credits that must be given as their owners write them. */
  const latin = async (selector: string) => {
    const text = await page.locator(selector).innerText();
    return (text.match(/[A-Za-z]{2,}/g) ?? []).filter((w) => !['AM', 'PM', 'GMT', 'English', 'GitHub', 'IP', 'Allow', 'this', 'time', 'ESA', 'ESO', 'Brunier'].includes(w));
  };
  expect(await latin('body')).toEqual([]);
  for (const name of ['place', 'table', 'about', 'panjika', 'birth', 'coming', 'share']) {
    await page.locator(`#${name}-button`).click();
    await expect(page.locator(`#${name}-dialog`)).toBeVisible();
    if (name === 'panjika') {
      await settle(page, () => expect(page.locator('#panjika-day')).toHaveText('শুক্রবার, ২৫ ডিসেম্বর ২০২৬', { timeout: 200 }));
      await expect(row(page, 'তিথি')).toContainText('কৃষ্ণা দ্বিতীয়া ২৬ ডিসেম্বর রাত ৩:১৪ পর্যন্ত');
      await page.locator('#panjika-dialog summary').click();
    } else await page.clock.runFor(500);
    expect(await latin(`#${name}-dialog`), name).toEqual([]);
    await page.locator(`#${name}-dialog .close`).click();
  }
  await page.locator('#strip-button').click();
  await page.locator('#time-button').click();
  await expect(page.locator('#calendar-chosen')).toContainText('৯ পৌষ ১৪৩৩');
  await page.locator('#calendar-dialog summary').click();
  expect((await latin('#calendar-dialog')).filter((w) => !['The', 'Indian', 'Calendar'].includes(w))).toEqual([]);
  await page.locator('#calendar-dialog .close').click();
  await page.locator('#strip-button').click();
  await page.locator('#tour').click();
  for (let i = 0; i < 8 && await page.locator('#card').isVisible(); i++) {
    await page.clock.runFor(200);
    expect(await latin('#card'), 'card').toEqual([]);
    await page.locator('#tour-next').click();
    await page.clock.runFor(200);
  }
  await fill(page, ['২৮', '4', '১৪০৩'], '03:20', 'কলকাতা', /^কলকাতা/);
  await page.clock.runFor(300);
  expect(await latin('#card')).toEqual([]);
  await expect(page.locator('#card-title')).toHaveText('জন্মক্ষণের আকাশ');
  // In the small hours of 14 August the Bengali day was still that of the 13th.
  await expect(page.locator('#card-text')).toContainText('১৪ আগস্ট ১৯৯৬, রাত ৩:২০');
  await expect(page.locator('#card-facts')).toContainText('২৮ শ্রাবণ ১৪০৩');
  await page.locator('#card-close').click();
  await page.locator('#language').click();
  await expect(page).toHaveURL(/4173\/$/);
  expect(problems).toEqual([]);
});
