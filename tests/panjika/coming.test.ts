import { describe, expect, it } from 'vitest';
import { DEFAULT_METHOD, PLAIN, tithiAt } from '../../src/engine/index.ts';
import { bengaliDate } from '../../src/panjika/bengali-date.ts';
import type { Coming } from '../../src/panjika/coming.ts';
import { comingUp } from '../../src/panjika/coming.ts';
import { dayBySunrise } from '../../src/panjika/risen.ts';
import { bestTime } from '../../src/sky/best-time.ts';
import { direction, skyAt } from '../../src/sky/frame.ts';
import { DUBAI } from '../fixtures/uttaradi-math.ts';

const DAY = 86_400_000;
const [LAT, LON] = [22.96, 88.43];
const at = (text: string) => Date.parse(`${text}+05:30`);
const date = (day: number) => new Date(day * DAY).toISOString().slice(0, 10);
const year = comingUp(at('2026-04-01T09:00'), at('2027-04-01T00:00'), LAT, LON, DEFAULT_METHOD);
const what = (c: Coming) => (c.kind === 'tithi' ? c.number : `rashi ${String(c.rashi)}`);

describe('what is coming up', () => {
  it('lists the next ones in order of their days', () => {
    const next = comingUp(at('2026-12-26T10:00'), at('2027-01-25T00:00'), LAT, LON, DEFAULT_METHOD);
    expect(next.map((c) => [what(c), date(c.day)])).toEqual([
      [26, '2027-01-03'], [30, '2027-01-07'], ['rashi 10', '2027-01-15'], [11, '2027-01-18'], [15, '2027-01-22'],
    ]);
  });

  it('misses none in a year', () => {
    const tithis = year.filter((c) => c.kind === 'tithi').map((c) => c.number);
    expect(tithis.length).toBeGreaterThanOrEqual(48);
    tithis.forEach((n, i) => { if (i > 0) expect([11, 15, 26, 30].indexOf(n)).toBe(([11, 15, 26, 30].indexOf(tithis[i - 1] ?? 0) + 1) % 4); });
    expect(year.filter((c) => c.kind === 'sankranti').map((c) => c.rashi)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
  });

  it('sets a tithi against the day at whose sunrise it runs, or two such days, or the day it begins in', () => {
    // Fifteen years, so that the rare cases are among them.
    const many = comingUp(at('2020-01-01T09:00'), at('2035-01-01T00:00'), LAT, LON, DEFAULT_METHOD).filter((c) => c.kind === 'tithi');
    let [twice, never] = [0, 0];
    for (const c of many) {
      // Every five minutes, to find by another way at which sunrises it runs.
      const sunrises = new Set<number>();
      for (let t = c.start; t < c.end; t += 60_000 * 5) {
        const [before, after] = [dayBySunrise(t, LAT, LON), dayBySunrise(Math.min(c.end - 1, t + 60_000 * 5), LAT, LON)];
        if (after > before) sunrises.add(after);
      }
      if (sunrises.size === 0) {
        never++;
        expect(c.day).toBe(dayBySunrise(c.start, LAT, LON));
      } else expect(c.day).toBe(Math.min(...sunrises));
      expect(c.twice).toBe(sunrises.size === 2);
      if (c.twice) twice++;
    }
    expect(twice).toBeGreaterThan(0);
    expect(never).toBeGreaterThan(0);
  });

  it('sets a sankranti against the last day of a Bengali month', () => {
    for (const c of year) if (c.kind === 'sankranti') expect(bengaliDate(c.day + 1, DEFAULT_METHOD)).toMatchObject({ month: c.rashi, day: 1 });
  });

  it('keeps today’s until the day is over, though its tithi has ended', () => {
    // Purnima ended at 7:46 in the morning of 24 December.
    const first = (time: string) => { const c = comingUp(at(time), at('2027-01-25T00:00'), LAT, LON, DEFAULT_METHOD)[0]; return c && what(c); };
    expect(first('2026-12-24T15:00')).toBe(15);
    expect(first('2026-12-25T09:00')).toBe(26);
  });

  it('ends them within 4 minutes of a printed panchanga, in plain mode without bhujantara', () => {
    const found = comingUp(at('2026-12-10T00:00'), at('2027-01-08T00:00'), 25.2, 55.27, { revolutions: PLAIN, bhujantara: false }).filter((c) => c.kind === 'tithi');
    expect(found.map((c) => c.number)).toEqual([11, 15, 26, 30]);
    for (const c of found) {
      const [, printed = '', time = ''] = DUBAI.find(([tithi]) => tithi === c.number) ?? [];
      const [hours = 0, minutes = 0] = time.split(':').map(Number);
      expect(Math.abs(c.end - (Date.parse(`${printed}T00:00+04:00`) + (hours * 60 + minutes) * 60_000))).toBeLessThan(4 * 60_000);
    }
  });
});

describe('the time at which a coming day is shown', () => {
  it.each(year.map((c) => [`${String(what(c))} on ${date(c.day)}`, c] as const))('%s has its light in the sky', (_, c) => {
    const shown = bestTime(c, LAT, LON, DEFAULT_METHOD);
    const { sun, moon } = skyAt(shown, LAT, LON, DEFAULT_METHOD).bodies;
    const [sunUp, moonUp] = [direction(sun.vector).altitude, direction(moon.vector).altitude];
    if (c.kind === 'tithi') expect(tithiAt(shown, DEFAULT_METHOD).number).toBe(c.number);
    if (c.kind === 'sankranti' || c.number === 30) expect(sunUp).toBeGreaterThan(20);
    else {
      expect(sunUp).toBeLessThan(-10);
      expect(moonUp).toBeGreaterThan(20);
    }
  });

  it('finds one where the Sun never sets', () => {
    for (const c of comingUp(at('2026-06-10T00:00'), at('2026-07-10T00:00'), 78.2, 15.6, DEFAULT_METHOD)) {
      const shown = bestTime(c, 78.2, 15.6, DEFAULT_METHOD);
      if (c.kind === 'tithi') expect(tithiAt(shown, DEFAULT_METHOD).number).toBe(c.number);
    }
  });
});
