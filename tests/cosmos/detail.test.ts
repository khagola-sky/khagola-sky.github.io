import { describe, expect, it } from 'vitest';
import { Detail } from '../../src/cosmos/detail.ts';

const run = (detail: Detail, gap: number, frames: number, screen = 2) => { for (let i = 0; i < frames; i++) detail.took(gap, screen); };

describe('how finely the moving cosmos is drawn', () => {
  it('gives way within a few slow frames, but not to a coarse picture', () => {
    const detail = new Detail();
    const before = detail.of(2);
    run(detail, 60, 4);
    expect(detail.of(2)).toBeLessThan(before);
    run(detail, 200, 40);
    expect(detail.of(2)).toBeGreaterThanOrEqual(0.8);
  });

  it('is not put off by one hiccup', () => {
    const detail = new Detail();
    const before = detail.of(2);
    for (const gap of [11, 11, 300, 11]) detail.took(gap, 2);
    expect(detail.of(2)).toBe(before);
  });

  it('takes all the pixels of the screen, and no more, where frames come quickly', () => {
    const detail = new Detail();
    run(detail, 11, 2000);
    expect(detail.of(2)).toBe(2);
    expect(detail.of(1)).toBe(1);
  });

  it('does not keep trying what was too much', () => {
    const detail = new Detail();
    let slow = 0;
    // A phone that can draw 1.2 points to a pixel in time.
    for (let i = 0; i < 1000; i++) {
      const gap = detail.of(2) > 1.2 ? 30 : 12;
      if (gap > 22) slow++;
      detail.took(gap, 2);
    }
    expect(slow).toBeLessThan(40);
  });
});
