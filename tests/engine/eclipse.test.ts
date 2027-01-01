import { describe, expect, it } from 'vitest';
import type { Eclipse } from '../../src/engine/index.ts';
import { DEFAULT_METHOD, PLAIN, tithiAt } from '../../src/engine/index.ts';
import { areaCovered, coveredAt, lunarEclipses, solarEclipses, solarParallax } from '../../src/engine/eclipse.ts';

const MINUTE = 60_000;
const DAY = 86_400_000;
/** The numbers of Burgess's appendix. */
const BURGESS = { revolutions: PLAIN, bhujantara: false };
const only = (found: readonly Eclipse[]): Eclipse => {
  expect(found).toHaveLength(1);
  if (!found[0]) throw new Error('None');
  return found[0];
};
const apart = (e: Eclipse, at: number) => Math.hypot(...e.offset(at));

describe('the lunar eclipse of 6 February 1860, worked out by Burgess for Washington (p. 433-448)', () => {
  const e = only(lunarEclipses(Date.UTC(1860, 1, 6), Date.UTC(1860, 1, 9), BURGESS));

  it('has his sizes, latitude and amount covered', () => {
    expect(e.moon).toBeCloseTo(34 + 41 / 60, 1);
    expect(e.other).toBeCloseTo(90.5, 1);
    expect(Math.abs(e.offset(e.middle)[1] + 16 + 25 / 60)).toBeLessThan(0.1);
    expect(e.covered * e.moon).toBeCloseTo(46.2, 1);
    expect(e.covered).toBeGreaterThan(1);
  });

  it('is opposite at his time, 9:57:35 pm, within two minutes', () => {
    const washington = new Date(e.middle - 77.05 * 4 * MINUTE);
    expect(Math.abs(washington.getTime() - Date.UTC(1860, 1, 6, 21, 57, 35))).toBeLessThan(2 * MINUTE);
  });

  it('has his contacts, within a minute outside and three inside', () => {
    const nadis = (n: number, v: number, p: number) => (n + v / 60 + p / 360) * 24 * MINUTE;
    const middle = nadis(55, 3, 0);
    if (!e.whole) throw new Error('Not total');
    for (const [ours, his, within] of [
      [e.first, nadis(50, 23, 4), 1], [e.whole[0], nadis(53, 20, 3), 3], [e.whole[1], nadis(56, 32, 4), 3], [e.last, nadis(59, 29, 3), 1],
    ] as const) expect(Math.abs(ours - e.middle - (his - middle))).toBeLessThan(within * MINUTE);
  });
});

describe('eclipses of the Moon', () => {
  const found = lunarEclipses(Date.UTC(2020, 0, 1), Date.UTC(2040, 0, 1), DEFAULT_METHOD);

  it('are greatest at the end of Purnima', () => {
    expect(found.length).toBeGreaterThan(20);
    for (const { middle } of found) {
      expect(tithiAt(middle - MINUTE, DEFAULT_METHOD).number).toBe(15);
      expect(tithiAt(middle + MINUTE, DEFAULT_METHOD).number).toBe(16);
    }
  });

  it('begin and end as the discs touch, and are whole as one lies just inside the other', () => {
    for (const e of found) {
      for (const at of [e.first, e.last]) expect(apart(e, at)).toBeCloseTo((e.moon + e.other) / 2, 3);
      expect(coveredAt(e, e.middle)).toBeCloseTo(e.covered, 6);
      expect(Boolean(e.whole)).toBe(e.covered > 1);
      for (const at of e.whole ?? []) expect(areaCovered(e, at)).toBeCloseTo(1, 3);
      expect(areaCovered(e, e.first - MINUTE)).toBe(0);
    }
  });
});

describe('the shift of the Moon against the Sun', () => {
  it('is nothing with the Sun overhead, and brings the meeting forward in the morning', () => {
    // Noon at Ujjain on the summer solstice, close to overhead there.
    const noon = Date.UTC(2026, 5, 21, 12) - 75.77 * 4 * MINUTE;
    const over = solarParallax(noon, 23.4, 75.77, DEFAULT_METHOD);
    expect(over.altitude).toBeGreaterThan(88);
    expect(Math.abs(over.lambana)).toBeLessThan(3 * MINUTE);
    expect(Math.abs(over.nati)).toBeLessThan(1.5);
    expect(solarParallax(noon - DAY / 6, 23.4, 75.77, DEFAULT_METHOD).lambana).toBeGreaterThan(60 * MINUTE);
    expect(solarParallax(noon + DAY / 6, 23.4, 75.77, DEFAULT_METHOD).lambana).toBeLessThan(-60 * MINUTE);
  });

  it('is never more than 4 nadis or 49 minutes of arc, and is southward for the far north', () => {
    for (let at = Date.UTC(2026, 0, 1); at < Date.UTC(2027, 0, 1); at += 7.3 * DAY) {
      const { lambana, nati } = solarParallax(at, 60, 10, DEFAULT_METHOD);
      expect(Math.abs(lambana)).toBeLessThanOrEqual(96 * MINUTE);
      expect(nati).toBeLessThan(0);
      expect(nati).toBeGreaterThanOrEqual(-49);
    }
  });
});

describe('eclipses of the Sun', () => {
  it('comes near the one of 26 May 1854, which Burgess’s assistant worked out with errors (p. 448-466)', () => {
    const e = only(solarEclipses(Date.UTC(1854, 4, 25), Date.UTC(1854, 4, 28), 42.7142, -73.2, BURGESS));
    // He has the greatest at 3:40 pm and 19 minutes of arc covered.
    expect(Math.abs(e.middle - 73.2 * 4 * MINUTE - Date.UTC(1854, 4, 26, 15, 40))).toBeLessThan(30 * MINUTE);
    expect(Math.abs(e.covered * e.other - 19)).toBeLessThan(1);
  });

  it('are listed only where the Sun is up for some of it', () => {
    const [from, to] = [Date.UTC(2027, 7, 1), Date.UTC(2027, 7, 4)];
    const here = only(solarEclipses(from, to, 22.95, 88.43, DEFAULT_METHOD));
    expect(new Date(here.middle).toISOString().slice(0, 16)).toBe('2027-08-02T12:01');
    expect(solarEclipses(from, to, -33.9, 151.2, DEFAULT_METHOD)).toEqual([]);
  });
});
