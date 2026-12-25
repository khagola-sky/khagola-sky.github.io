import { describe, expect, it } from 'vitest';
import { Pace } from '../../src/ui/pace.ts';

/** Draws frames one after another, and tells how often the limit changed. */
function draw(pace: Pace, gap: number, frames: number, screen = 3, from = 1000): number {
  let changes = 0;
  for (let i = 0; i < frames; i++) if (pace.frame(from + i * gap, true, screen)) changes++;
  return changes;
}

describe('pace', () => {
  it('keeps the sharpest picture while frames come quickly', () => {
    const pace = new Pace();
    expect(draw(pace, 17, 200)).toBe(0);
    expect(pace.limit).toBe(2);
  });

  it('does not judge by the first frames, which are slow on every phone', () => {
    const pace = new Pace();
    draw(pace, 120, 20);
    draw(pace, 17, 200, 3, 5000);
    expect(pace.limit).toBe(2);
  });

  it('steps down on a slow phone, but never to half of its screen’s pixels or fewer', () => {
    for (const [screen, least] of [[1, 0.85], [2, 1.15], [2.625, 1.5], [3, 1.5]] as const) {
      const pace = new Pace();
      draw(pace, 70, 500, screen);
      expect(pace.limit).toBe(least);
    }
  });

  it('steps up again once the drawing is quick, and stops trying after a second failure', () => {
    const pace = new Pace();
    draw(pace, 70, 60);
    expect(pace.limit).toBe(1.5);
    draw(pace, 16, 100, 3, 10_000);
    expect(pace.limit).toBe(2);
    draw(pace, 70, 60, 3, 20_000);
    draw(pace, 16, 500, 3, 30_000);
    expect(pace.limit).toBe(1.5);
  });

  it('is sharpest whenever the picture stands still', () => {
    const pace = new Pace();
    expect(pace.settle()).toBe(false);
    draw(pace, 70, 60);
    pace.begin(9000);
    expect(pace.settle()).toBe(true);
    expect(pace.limit).toBe(2);
    // The sharp frame itself, and one ten seconds later, are not movement.
    expect(pace.begin(9400)).toBe(false);
    expect(pace.begin(19_400)).toBe(false);
    expect(pace.limit).toBe(2);
    expect(pace.begin(19_430)).toBe(true);
    expect(pace.limit).toBe(1.5);
  });

  it('does not take a pause, or one long frame, for slowness', () => {
    const pace = new Pace();
    for (let i = 0; i < 100; i++) pace.frame(i * 100, false, 3);
    for (let i = 0; i < 100; i++) pace.frame(20_000 + i * 17 + (i > 50 ? 300 : 0), true, 3);
    expect(pace.limit).toBe(2);
  });
});
