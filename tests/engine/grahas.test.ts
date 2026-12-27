import { Body, Ecliptic, GeoVector } from 'astronomy-engine';
import { describe, expect, it } from 'vitest';
import { normalize, signed } from '../../src/engine/angle.ts';
import { ahargana, ayanamsha, BURGESS_BIJA, DEFAULT_METHOD, GRAHAS, grahas, longitudes, PLAIN } from '../../src/engine/index.ts';
import { motion } from '../../src/engine/longitudes.ts';
import { sighraCorrection } from '../../src/engine/sighra.ts';

const MODERN = {
  sun: Body.Sun, moon: Body.Moon, mars: Body.Mars, mercury: Body.Mercury,
  jupiter: Body.Jupiter, venus: Body.Venus, saturn: Body.Saturn,
} as const;
const plain = { revolutions: PLAIN, bhujantara: true };
const bija = { revolutions: BURGESS_BIJA, bhujantara: true };

describe('mean places on 1 January 1860, as Burgess prints them (p. 178)', () => {
  const at = (signs: number, d: number, m: number, s: number) => signs * 30 + d + m / 60 + s / 3600;
  const rows = [
    ['mercury', at(4, 15, 13, 8), at(4, 8, 36, 16)],
    ['venus', at(10, 21, 8, 59), at(10, 16, 11, 22)],
    ['mars', at(5, 24, 17, 36), at(5, 24, 17, 36)],
    ['jupiter', at(2, 26, 0, 7), at(2, 22, 41, 41)],
    ['saturn', at(3, 20, 11, 12), at(3, 25, 8, 50)],
  ] as const;
  it.each(rows)('%s', (id, inPlain, inBija) => {
    expect(Math.abs(signed(motion(PLAIN[id], 1_811_945) - inPlain)) * 3600).toBeLessThan(2);
    expect(Math.abs(signed(motion(BURGESS_BIJA[id], 1_811_945) - inBija)) * 3600).toBeLessThan(2);
  });
  it('the Moon’s node', () => {
    expect(Math.abs(signed(180 - motion(PLAIN.moonNode, 1_811_945) - at(9, 24, 26, 4))) * 3600).toBeLessThan(2);
    expect(Math.abs(signed(180 - motion(BURGESS_BIJA.moonNode, 1_811_945) - at(9, 22, 46, 51))) * 3600).toBeLessThan(2);
  });
});

describe('sighra correction', () => {
  it('is nothing at conjunction and opposition, where the hypotenuse is longest and shortest', () => {
    const venus = { even: 262, odd: 260 };
    expect(sighraCorrection(40, 40, venus).equation).toBeCloseTo(0, 9);
    expect(sighraCorrection(40, 220, venus).equation).toBeCloseTo(0, 9);
    expect(sighraCorrection(40, 40, venus).hypotenuse).toBeCloseTo(3438 * (1 + 262 / 360), 6);
    expect(sighraCorrection(40, 220, venus).hypotenuse).toBeCloseTo(3438 * (1 - 262 / 360), 6);
  });
});

describe('true places', () => {
  /** Largest difference from modern astronomy over ten years, in longitude and latitude. */
  function worst(year: number, method: typeof plain) {
    const result = Object.fromEntries(Object.keys(MODERN).map((id) => [id, { longitude: 0, latitude: 0 }]));
    for (let day = 0; day < 3650; day += 9) {
      const t = Date.UTC(year, 0, 1 + day);
      const days = ahargana(t);
      const ours = grahas(days, method);
      for (const id of Object.keys(MODERN) as (keyof typeof MODERN)[]) {
        const modern = Ecliptic(GeoVector(MODERN[id], new Date(t), true));
        const row = result[id];
        if (!row) continue;
        row.longitude = Math.max(row.longitude, Math.abs(signed(ours[id].longitude + ayanamsha(days) - modern.elon)));
        row.latitude = Math.max(row.latitude, Math.abs(ours[id].latitude - modern.elat));
      }
    }
    return result;
  }

  // The text's own numbers fit the sky best some way back, so that is where a
  // slip in the method would show. Measured first, then rounded up.
  it('are near the modern ones around the year 1000 with the plain numbers', () => {
    const found = worst(995, plain);
    const limits = { sun: 1, moon: 4, mars: 7.5, mercury: 12, jupiter: 1.5, venus: 4, saturn: 2.5 };
    for (const [id, limit] of Object.entries(limits)) {
      expect(found[id]?.longitude, id).toBeLessThan(limit);
      expect(found[id]?.latitude, id).toBeLessThan(3);
    }
  });

  it('are within the differences the site states for the 2020s, with bija', () => {
    const found = worst(2021, DEFAULT_METHOD);
    const limits = { sun: 2.5, moon: 5.5, mars: 7, mercury: 14, jupiter: 1.5, venus: 13.5, saturn: 5.5 };
    for (const [id, limit] of Object.entries(limits)) expect(found[id]?.longitude, id).toBeLessThan(limit);
  });

  it('leave the Sun and Moon as they are in longitudes(), and keep the nodes opposite', () => {
    const days = ahargana(Date.UTC(2026, 11, 25));
    const all = grahas(days, bija);
    expect(all.sun.longitude).toBe(longitudes(days, bija).sun);
    expect(all.moon.longitude).toBe(longitudes(days, bija).moon);
    expect(normalize(all.ketu.longitude - all.rahu.longitude)).toBeCloseTo(180, 9);
  });

  it('move without jumps, and the planets go backwards at times', () => {
    const backwards = new Set<string>();
    let before = grahas(ahargana(Date.UTC(2026, 0, 1)), bija);
    for (let day = 1; day < 800; day++) {
      const now = grahas(ahargana(Date.UTC(2026, 0, 1 + day)), bija);
      for (const id of GRAHAS) {
        const step = signed(now[id].longitude - before[id].longitude);
        expect(Math.abs(step), id).toBeLessThan(id === 'moon' ? 15.5 : 2.5);
        if (step < 0) backwards.add(id);
      }
      before = now;
    }
    expect([...backwards].sort()).toEqual(['jupiter', 'ketu', 'mars', 'mercury', 'rahu', 'saturn', 'venus']);
  });
});
