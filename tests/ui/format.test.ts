import { describe, expect, it } from 'vitest';
import { clock, fromInput, fullDate, inZone, knowsZone, offsetAt, toInput, zone } from '../../src/ui/format.ts';

const at = Date.parse;

describe('times in a zone', () => {
  it('reads and writes the clock of a zone', () => {
    const instant = at('1990-07-04T13:00:00Z');
    expect(fromInput('1990-07-04T09:00', 'America/New_York')).toBe(instant);
    inZone('America/New_York', () => {
      expect([clock(instant), zone(instant), toInput(instant)]).toEqual(['09:00', 'GMT-4', '1990-07-04T09:00']);
      expect(fullDate(instant)).toMatch(/^Wed,? 4 Jul 1990$/);
    });
    inZone('Asia/Kolkata', () => { expect([clock(instant), zone(instant)]).toEqual(['18:30', 'GMT+5:30']); });
  });

  it('knows war time in India and the years before standard time', () => {
    expect(offsetAt(at('1943-06-01T00:00:00Z'), 'Asia/Kolkata')).toBe(6.5 * 3_600_000);
    expect(fromInput('1943-06-01T12:00', 'Asia/Kolkata')).toBe(at('1943-06-01T05:30:00Z'));
  });

  it('gives a time beside the gap when clocks went forward, and one of the two when they went back', () => {
    const gap = fromInput('2026-03-08T02:30', 'America/New_York');
    expect(Math.abs(gap - at('2026-03-08T07:00:00Z'))).toBeLessThanOrEqual(3_600_000);
    expect([at('2026-11-01T05:30:00Z'), at('2026-11-01T06:30:00Z')]).toContain(fromInput('2026-11-01T01:30', 'America/New_York'));
  });

  it('is not misled by words that are no time or zone', () => {
    expect(fromInput('')).toBeNaN();
    expect(knowsZone('Nowhere/Land')).toBe(false);
    expect(knowsZone('Asia/Kolkata')).toBe(true);
  });
});
