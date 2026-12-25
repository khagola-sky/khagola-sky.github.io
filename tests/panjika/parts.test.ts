import { describe, expect, it } from 'vitest';
import { DEFAULT_METHOD, karanaAt, karanaEnd, karanaName, moonRashiAt, nakshatraAt, PLAIN, rashiName, yogaAt, yogaEnd, yogaName } from '../../src/engine/index.ts';
import type { PartKind } from '../../src/panjika/parts.ts';
import { partsOfDay, weekdayOf } from '../../src/panjika/parts.ts';
import { spans } from '../../src/panjika/spans.ts';
import { PUBLISHED_DAYS, PUBLISHED_LIMBS } from '../fixtures/machinnamasta.ts';

const HOUR = 3_600_000;

describe('parts of the day', () => {
  it('fall in the same half-watches and muhurtas as a published panjika, on every weekday', () => {
    expect(PUBLISHED_DAYS.map((d) => d.weekday)).toEqual([0, 1, 2, 3, 4, 5, 6]);
    for (const day of PUBLISHED_DAYS) {
      expect(weekdayOf(day.sunrise, 88.36)).toBe(day.weekday);
      const parts = partsOfDay(day.weekday, day);
      for (const [kind, starts] of Object.entries(day.starts) as [PartKind, readonly number[]][]) {
        const ours = parts.filter((p) => p.kind === kind);
        expect(ours).toHaveLength(starts.length);
        // Its own sunset is known only to about a minute on some days.
        starts.forEach((start, i) => { expect(Math.abs((ours[i]?.start ?? 0) - start)).toBeLessThan(90_000); });
      }
    }
  });

  it('takes the weekday from the Sun at the place', () => {
    // Sunrise in Kanchrapara on Friday is still Thursday in Greenwich.
    const sunrise = Date.parse('2026-12-25T06:17:00+05:30');
    expect(new Date(sunrise - 6 * HOUR).getUTCDay()).toBe(4);
    expect(weekdayOf(Date.parse('2026-06-25T04:52:00+05:30'), 88.43)).toBe(4);
    expect(weekdayOf(Date.parse('2026-12-25T07:18:00-05:00'), -74.01)).toBe(5);
    expect(weekdayOf(Date.parse('2026-12-25T05:45:00+11:00'), 151.21)).toBe(5);
  });
});

describe('yoga, karana and rashi', () => {
  it('gives the yoga and karana that Burgess works out for 1 January 1860', () => {
    // p. 236-237: midnight at Washington, plain numbers without ii. 46. "The current one is the nineteenth, Parigha."
    const instant = Date.parse('1860-01-01T00:00:00Z') + (77.05 / 15) * HOUR;
    const plain = { revolutions: PLAIN, bhujantara: false };
    expect(yogaName(yogaAt(instant, plain).number)).toBe('Parigha');
    // It is to end 33 nadis 30 vinadis later.
    expect(Math.abs(yogaEnd(instant, plain) - instant - 33.5 * 24 * 60_000)).toBeLessThan(15 * 60_000);
  });

  it('names the karanas as the table on p. 237 numbers them', () => {
    expect([1, 2, 8, 9, 57, 58, 59, 60].map(karanaName)).toEqual(['Kinstughna', 'Bava', 'Vishti', 'Bava', 'Vishti', 'Shakuni', 'Naga', 'Chatushpada']);
    expect(() => karanaName(61)).toThrow(RangeError);
  });

  it('comes near a website’s own yoga and karana times', () => {
    for (const [kind, name, end] of PUBLISHED_LIMBS) {
      const inside = end - 2 * HOUR;
      const [found, ours] = kind === 'yoga'
        ? [yogaName(yogaAt(inside, DEFAULT_METHOD).number), yogaEnd(inside, DEFAULT_METHOD)]
        : [karanaName(karanaAt(inside, DEFAULT_METHOD).number), karanaEnd(inside, DEFAULT_METHOD)];
      expect(found).toBe(name);
      expect(Math.abs(end - ours)).toBeLessThan(25 * 60_000);
    }
  });

  it('runs through a year without a gap, a skip or a wrong rashi', () => {
    const start = Date.parse('2026-01-01T00:00:00Z');
    for (const [kind, count] of [['yoga', 27], ['karana', 60], ['rashi', 12]] as const) {
      const all = spans(kind, start, start + 366 * 24 * HOUR, DEFAULT_METHOD);
      all.forEach((s, i) => { const next = all[i + 1]; if (next) expect(next.number).toBe((s.number % count) + 1); });
    }
    for (let t = start; t < start + 28 * 24 * HOUR; t += 7 * HOUR) {
      const [n, r] = [nakshatraAt(t, DEFAULT_METHOD), moonRashiAt(t, DEFAULT_METHOD)];
      expect(r.number).toBe(Math.floor((((n.number - 1 + n.elapsed) * 360) / 27) / 30) + 1);
    }
    expect([1, 12].map(rashiName)).toEqual(['Mesha', 'Mina']);
  });
});
