import { describe, expect, it } from 'vitest';
import { declination } from '../../src/modern/declination.ts';

/** At sea level, from the model's own file of test values, WMM2025_TEST_VALUES.txt. */
const PUBLISHED = [
  [2025, 80, 0, 1.28], [2025, 0, 120, -0.16], [2025, -80, 240, 68.78],
  [2027.5, 80, 0, 2.59], [2027.5, 0, 120, -0.24], [2027.5, -80, 240, 68.49],
] as const;

describe('declination', () => {
  it.each(PUBLISHED)('matches the published value of %d at %d, %d', (year, latitude, longitude, degrees) => {
    expect(declination((year - 1970) * 31_556_952_000, latitude, longitude)).toBeCloseTo(degrees, 1);
    expect(Math.abs(declination((year - 1970) * 31_556_952_000, latitude, longitude) - degrees)).toBeLessThan(0.011);
  });

  it('gives a number even at the poles', () => {
    for (const latitude of [90, -90]) expect(declination(Date.UTC(2026, 11, 25), latitude, 0)).not.toBeNaN();
  });
});
