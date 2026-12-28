import { describe, expect, it } from 'vitest';
import { DEFAULT_METHOD as M } from '../../src/engine/index.ts';
import { sunTimes } from '../../src/modern/sunrise.ts';
import { bengaliDate, dayOf, monthLength, monthStart } from '../../src/panjika/bengali-date.ts';
import { dayBySunrise } from '../../src/panjika/risen.ts';

const DAY = 86_400_000;
const on = (date: string) => Date.parse(date) / DAY;

/**
 * The first day of every Bengali month from January 2026 to December 2027, as
 * prokerala.com prints them for West Bengal. Read on 2026-12-25.
 */
const PUBLISHED = [
  '2026-01-15', '2026-02-14', '2026-03-16', '2026-04-15', '2026-05-16', '2026-06-16', '2026-07-18', '2026-08-19', '2026-09-19', '2026-10-19', '2026-11-18', '2026-12-17',
  '2027-01-16', '2027-02-14', '2027-03-16', '2027-04-15', '2027-05-16', '2027-06-17', '2027-07-18', '2027-08-19', '2027-09-19', '2027-10-19', '2027-11-18', '2027-12-18',
];

describe('Bengali dates', () => {
  it('begin every month of two years on the published day', () => {
    // January 2026 holds the start of Magh 1432, the tenth month.
    expect(PUBLISHED.map((_, i) => monthStart(1432, 10 + i, M))).toEqual(PUBLISHED.map(on));
  });

  it('agree with the example worked by Sewell and Dikshit, p. 88 and 95', () => {
    // 20 Phalguna of Saka 1776 expired, which is 1261 of the Bengali San, was 3 March 1855.
    expect(bengaliDate(on('1855-03-03'), M)).toEqual({ year: 1261, month: 11, day: 20 });
    expect(new Date(on('1855-03-03') * DAY).getUTCDay()).toBe(6);
  });

  it('run on without a gap, and back again, over eight centuries', () => {
    for (let year = 1007; year < 1807; year += 7) {
      for (let month = 1; month <= 12; month++) {
        const length = monthLength(year, month, M);
        expect(length).toBeGreaterThanOrEqual(29);
        expect(length).toBeLessThanOrEqual(32);
        const start = monthStart(year, month, M);
        expect(bengaliDate(start, M)).toEqual({ year, month, day: 1 });
        expect(bengaliDate(start + length - 1, M)).toEqual({ year, month, day: length });
        expect(dayOf({ year, month, day: length }, M)).toBe(start + length - 1);
        expect(dayOf({ year, month, day: length + 1 }, M)).toBeUndefined();
      }
    }
  });
});

describe('the day from sunrise', () => {
  it('turns within two minutes of the sunrise in the panjika', () => {
    for (const [latitude, longitude] of [[22.96, 88.43], [51.5, -0.13], [40.7, -74], [-33.9, 151.2]] as const) {
      for (const date of ['1996-08-14', '2026-03-20', '2026-06-21', '2026-12-25']) {
        const times = sunTimes(Date.parse(`${date}T12:00Z`), latitude, longitude);
        if (!times) throw new Error('No sunrise');
        const before = dayBySunrise(times.sunrise - 120_000, latitude, longitude);
        expect(dayBySunrise(times.sunrise + 120_000, latitude, longitude)).toBe(before + 1);
        expect(dayBySunrise(times.nextSunrise - 120_000, latitude, longitude)).toBe(before + 1);
      }
    }
  });
});
