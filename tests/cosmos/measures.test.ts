import { describe, expect, it } from 'vitest';
import { ANANTA_DEPTH, FOURTEEN, GOLD, heightOf, hoursAt, LIGHTS, LOKALOKA, MANASOTTARA, RANGES, MERU, JAMBUDVIPA, RINGS, SECOND_AXLE, SHELL, sunBearing, UPPER, GLOBE } from '../../src/cosmos/measures.ts';

/** Lakhs of yojanas. */
const lakh = (n: number) => n * 100;

describe('the measures of Canto 5', () => {
  it('has seven islands and seven seas in the order of the text, each touching the next', () => {
    expect(RINGS.map((r) => r.id)).toEqual(['jambu', 'salt', 'plaksha', 'sugarcane', 'shalmali', 'wine', 'kusha', 'ghee', 'krauncha', 'milk', 'shaka', 'whey', 'pushkara', 'sweet']);
    RINGS.forEach((r, i) => { expect(r.inner).toBe(RINGS[i - 1]?.outer ?? 0); });
  });

  it('gives Shaka the 32 lakhs that verse 5.20.24 states outright', () => {
    const shaka = RINGS.find((r) => r.id === 'shaka');
    expect((shaka?.outer ?? 0) - (shaka?.inner ?? 0)).toBe(lakh(32));
  });

  it('agrees with the sums in Vishvanatha’s commentary on 5.20.38', () => {
    expect(MANASOTTARA).toBe(lakh(157.5));
    expect((RINGS.at(-1)?.outer ?? 0) - MANASOTTARA).toBe(lakh(96));
    expect(GOLD.outer - GOLD.inner).toBe(lakh(157.5));
    expect(GOLD.outer).toBe(lakh(411));
    expect(LOKALOKA.outer - LOKALOKA.inner).toBe(lakh(1250));
    // As much lies outside as lies inside from side to side, and 17 lakhs are left before the shell.
    expect(SHELL - (LOKALOKA.outer + 2 * GOLD.outer)).toBe(lakh(17));
  });

  it('is within 1% of the quarter round that 5.21.10 gives the Sun, with pi as 3', () => {
    const quarter = lakh(225 + 12.5);
    expect(Math.abs((2 * 3 * MANASOTTARA) / 4 / quarter - 1)).toBeLessThan(0.01);
  });

  it('stacks the lights in the order of the text, up to Dhruva', () => {
    expect(LIGHTS.map((l) => l.id)).toEqual(['sun', 'moon', 'stars', 'venus', 'mercury', 'mars', 'jupiter', 'saturn', 'sages', 'dhruva']);
    expect(heightOf('dhruva') - heightOf('sun')).toBe(lakh(37));
  });

  it('hides Dhruva’s light behind Lokaloka, as 5.20.37 says', () => {
    expect(LOKALOKA.height).toBeGreaterThan(heightOf('dhruva'));
  });

  it('stands the upper worlds 1, 2, 8 and 12 crore apart, all inside the shell', () => {
    const heights = [heightOf('dhruva'), ...UPPER.map((u) => u.height)];
    expect(UPPER.map((u) => u.id)).toEqual(['mahar', 'jana', 'tapas', 'satya']);
    expect(heights.slice(1).map((h, i) => h - (heights[i] ?? 0))).toEqual([1, 2, 8, 12].map((crore) => lakh(100 * crore)));
    expect(Math.hypot(heights.at(-1) ?? 0, GLOBE.reach)).toBeLessThan(SHELL);
  });

  it('lets the second axle reach Dhruva from the first', () => {
    expect(SECOND_AXLE).toBeGreaterThan(0);
    expect(SECOND_AXLE).toBeLessThan(MANASOTTARA);
  });

  it('leaves the nine lands of Jambudvipa 9 thousand wide, from north to south', () => {
    const { near, middle, far, half } = RANGES;
    expect([near - half - MERU.foot, middle - near - 2 * half, far - middle - 2 * half, JAMBUDVIPA - far - half]).toEqual([9, 9, 9, 9]);
    expect(ANANTA_DEPTH).toBe(100);
  });

  it('brings the Sun over the four cities in turn', () => {
    // East at dawn, south at noon, west at dusk, north at midnight, for Bharata in the south.
    expect([6, 12, 18, 0].map(sunBearing)).toEqual([90, 180, 270, 0]);
    expect(hoursAt(Date.UTC(2026, 11, 25, 6), 90)).toBe(12);
    expect(hoursAt(Date.UTC(2026, 11, 25, 6), -150)).toBe(20);
  });

  it('sets seven worlds from the earth up and seven beneath it inside the open globe', () => {
    expect(FOURTEEN).toHaveLength(14);
    expect(FOURTEEN[7]).toEqual({ id: 'bhur', height: 0 });
    for (const { height } of FOURTEEN) expect(Math.hypot(height, GLOBE.reach)).toBeLessThan(SHELL);
    expect(GLOBE.ananta).toBeGreaterThan(7 * GLOBE.down);
    expect(GLOBE.water).toBeLessThan(SHELL);
  });
});
