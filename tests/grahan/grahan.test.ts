import { describe, expect, it } from 'vitest';
import { areaCovered } from '../../src/engine/eclipse.ts';
import { DEFAULT_METHOD, METHODS } from '../../src/engine/index.ts';
import { agreement, grahans } from '../../src/modern/both.ts';
import { asWatched, realLunar, realSolar } from '../../src/modern/eclipse.ts';
import { frameAt } from '../../src/sky/frame.ts';
import { compassAt, shadowColour } from '../../src/sky/shadow.ts';
import { compareLunar, compareSolar, FROM, lateness, nasaLunar, nasaSolar, PLACE, TO } from './compare.ts';

const MINUTE = 60_000;

describe('the real eclipses', () => {
  it('are those of NASA’s catalogue, within two minutes', () => {
    const real = realLunar(FROM, TO, ...PLACE);
    for (const nasa of nasaLunar) {
      const found = real.find((r) => Math.abs(r.middle - nasa.middle) < 2 * MINUTE);
      // Two of the very slightest are partial in the one and faint in the other.
      if (nasa.kind !== 'N' || nasa.umbral < -0.02) expect(found?.kind, new Date(nasa.middle).toISOString()).toBe({ T: 'total', P: 'partial', N: 'faint' }[nasa.kind]);
    }
    // Whatever a place sees is in the list for the whole Earth, some hours before or after.
    for (const r of realSolar(FROM, TO, ...PLACE)) expect(nasaSolar.some((n) => Math.abs(n.middle - r.middle) < 4 * 3_600_000)).toBe(true);
  });
});

describe('a real eclipse to watch', () => {
  it('covers as much, and touches at the same moments, as the library says', () => {
    for (const real of [...realLunar(FROM, TO, ...PLACE).filter((r) => r.kind !== 'faint'), ...realSolar(FROM, TO, ...PLACE)]) {
      const e = asWatched(real, ...PLACE);
      const name = new Date(real.middle).toISOString();
      expect(Math.abs(areaCovered(e, e.middle) - real.area), name).toBeLessThan(0.002);
      for (const contact of [e.first, e.last]) expect(Math.abs(Math.hypot(...e.offset(contact)) - (e.moon + e.other) / 2), name).toBeLessThan(0.2);
    }
  });
});

describe('the Surya Siddhanta against the real eclipses of 1950 to 2049', () => {
  // The page says these numbers. If they change, so must its words and docs/VERIFICATION.md.
  it('finds and misses as many as the page says', () => {
    const counts = ({ found, missed, extra }: ReturnType<typeof compareLunar> | ReturnType<typeof compareSolar>) => {
      const late = found.map(lateness);
      return [found.length, missed.length, extra.length, Math.round(Math.min(...late)), Math.round(Math.max(...late))];
    };
    const [site, plain] = METHODS;
    if (!site || !plain) throw new Error('No methods');
    expect(site).toBe(DEFAULT_METHOD);
    expect(counts(compareLunar(site))).toEqual([129, 14, 38, -80, 52]);
    expect(counts(compareSolar(site))).toEqual([36, 6, 9, -124, 53]);
    expect(Math.max(...compareLunar(site).missed.map((m) => m.umbral))).toBeLessThanOrEqual(0.25);
    expect(counts(compareLunar(plain)).slice(0, 3)).toEqual([122, 21, 43]);
    expect(counts(compareSolar(plain)).slice(0, 3)).toEqual([24, 18, 14]);
  });

  it('adds none on a day without a real one of some kind', () => {
    const near = (a: number) => (b: { readonly middle: number }) => Math.abs(a - b.middle) < 86_400_000;
    for (const e of compareLunar(DEFAULT_METHOD).extra) expect(nasaLunar.some(near(e.middle))).toBe(true);
    for (const e of compareSolar(DEFAULT_METHOD).extra) expect(nasaSolar.some(near(e.middle))).toBe(true);
  });
});

describe('the list', () => {
  const list = grahans(Date.UTC(2027, 0, 1), Date.UTC(2029, 0, 1), ...PLACE, DEFAULT_METHOD);

  it('has every eclipse that either finds, once, in order, and says who finds it', () => {
    expect(list.map((g) => [g.of, new Date(g.text?.middle ?? g.real?.middle ?? 0).toISOString().slice(0, 10), agreement(g)])).toEqual([
      ['moon', '2027-02-20', 'text'], ['sun', '2027-08-02', 'both'], ['moon', '2027-08-17', 'text'], ['moon', '2028-01-12', 'real'],
      ['moon', '2028-07-06', 'both'], ['sun', '2028-07-22', 'text'], ['moon', '2028-12-31', 'both'],
    ]);
  });

  it('knows whether it can be seen from the place', () => {
    const missed = list.find((g) => !g.text);
    expect(missed?.real?.heights.every((h) => h < 0)).toBe(true);
    expect(list.at(-1)?.real?.heights.every((h) => h > 0)).toBe(true);
    expect(list.find((g) => g.of === 'sun' && !g.real)?.elsewhere).toBe(true);
  });

  it('is not cut in two where one time is inside the span and the other outside', () => {
    const last = list.at(-1);
    if (!last?.text || !last.real) throw new Error('Not both');
    const between = (last.text.middle + last.real.middle) / 2;
    const day = 86_400_000;
    expect(grahans(between - day, between, ...PLACE, DEFAULT_METHOD)).toHaveLength(0);
    expect(grahans(between, between + day, ...PLACE, DEFAULT_METHOD)).toHaveLength(1);
  });
});

describe('the picture', () => {
  it('has the top overhead: in the east what rises later is lower, and north is on the left', () => {
    // The equinox due east on the horizon of the equator.
    const at = Date.UTC(2026, 2, 21);
    for (let hour = 0; hour < 24; hour += 0.05) {
      const frame = frameAt(at + hour * 3_600_000, 0, 0);
      const [x, y] = [frame.equatorialToWorld[0][0], frame.equatorialToWorld[1][0]];
      if (x < 0.9999 || Math.abs(y) > 0.02) continue;
      const { north, east } = compassAt(0, 0, 0, frame);
      expect(north[0]).toBeLessThan(-0.9);
      expect(east[1]).toBeLessThan(-0.9);
      return;
    }
    throw new Error('It never rose');
  });

  it('takes the colours of vi. 23 in turn', () => {
    const total = grahans(Date.UTC(2029, 11, 1), Date.UTC(2030, 0, 1), ...PLACE, DEFAULT_METHOD)[0]?.text;
    if (!total?.whole) throw new Error('Not total');
    const red = (at: number) => { const [r, , b] = shadowColour(total, at); return r - b; };
    const [from, to] = total.whole;
    const [dusky, black, tawny, copper] = [total.first + MINUTE, from - 8 * MINUTE, (from + to) / 2, to + 10 * MINUTE].map(red);
    expect(tawny).toBeGreaterThan(100);
    expect(copper).toBeGreaterThan(50);
    expect(dusky).toBeLessThan(20);
    expect(black).toBeLessThan(5);
  });
});
