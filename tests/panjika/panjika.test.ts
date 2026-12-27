import { describe, expect, it } from 'vitest';
import { BURGESS_BIJA, daysAt, DEFAULT_METHOD, grahas, PLAIN } from '../../src/engine/index.ts';
import { signed } from '../../src/engine/angle.ts';
import { GUPTA_PRESS_PLACES } from '../fixtures/gupta-press.ts';
import { difference, dubai, guptaPress, london, october } from './compare.ts';
import type { Published } from './compare.ts';

// These limits record what was measured in M2. docs/VERIFICATION.md explains
// them, including the differences that remain unexplained.

function range(data: readonly Published[], revolutions: typeof PLAIN, bhujantara: boolean) {
  const all = data.map((entry) => difference(entry, { revolutions, bhujantara }));
  return { min: Math.min(...all), max: Math.max(...all), spread: Math.max(...all) - Math.min(...all) };
}

describe('Uttaradi Math panchanga, plain mode without bhujantara', () => {
  it('has 30 tithis in a row in each edition', () => {
    for (const edition of [dubai, london]) {
      expect(edition.map(({ tithi }) => tithi)).toEqual(Array.from({ length: 30 }, (_, i) => i + 1));
    }
  });

  it.each(dubai.map((entry) => [entry.tithi, entry] as const))('ends tithi %i within 4 minutes of the Dubai edition', (_, entry) => {
    expect(Math.abs(difference(entry, { revolutions: PLAIN, bhujantara: false }))).toBeLessThan(4);
  });

  it('is within 5 minutes of the London edition, except where the two editions disagree', () => {
    const far = london.filter((entry) => Math.abs(difference(entry, { revolutions: PLAIN, bhujantara: false })) > 5);
    expect(far.map(({ tithi }) => tithi)).toEqual([4, 13]);
  });

  it('fits far better than bija mode', () => {
    expect(range(dubai, BURGESS_BIJA, false).spread).toBeGreaterThan(35);
  });
});

describe('October 2026 times from news reports, a rough comparison', () => {
  it('stand at a steady distance from bija mode, but not from plain mode', () => {
    expect(range(october, BURGESS_BIJA, false).spread).toBeLessThan(3);
    expect(range(october, PLAIN, false).spread).toBeGreaterThan(20);
  });

  it('come closer to bija mode with bhujantara', () => {
    const without = range(october, BURGESS_BIJA, false);
    const withIt = range(october, BURGESS_BIJA, true);
    expect(without.min).toBeGreaterThan(11);
    expect(withIt.min).toBeGreaterThan(3);
    expect(withIt.max).toBeLessThan(6);
  });
});

describe('Gupta Press panjika, 1989-90', () => {
  const gaps = (method: typeof DEFAULT_METHOD) => guptaPress.map((entry) => difference(entry, method));

  it('ends 56 tithis within 8 minutes of ours, in four seasons', () => {
    expect(guptaPress).toHaveLength(56);
    for (const gap of gaps(DEFAULT_METHOD)) expect(Math.abs(gap)).toBeLessThan(8);
  });

  it('is up to 22 minutes away if time is counted from midnight', () => {
    expect(Math.max(...gaps({ ...DEFAULT_METHOD, fromSunrise: false }))).toBeGreaterThan(20);
  });

  it.each(GUPTA_PRESS_PLACES)('has the grahas where ours are at sunrise, $sunrise', ({ sunrise, ...places }) => {
    const ours = grahas(daysAt(Date.parse(`${sunrise}+05:30`), DEFAULT_METHOD), DEFAULT_METHOD);
    for (const [id, [signs, degrees, minutes, seconds]] of Object.entries(places)) {
      const printed = signs * 30 + degrees + minutes / 60 + seconds / 3600;
      expect(Math.abs(signed(ours[id as keyof typeof places].longitude - printed)) * 60, id).toBeLessThan(2);
    }
  });
});
