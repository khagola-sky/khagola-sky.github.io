import { describe, expect, it } from 'vitest';
import { BURGESS_BIJA, PLAIN } from '../../src/engine/index.ts';
import { difference, dubai, london, october } from './compare.ts';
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
