import { describe, expect, it } from 'vitest';
import { Pace } from '../../src/ui/pace.ts';

function draw(pace: Pace, gap: number, frames: number, screen = 3): number {
  let changes = 0;
  for (let i = 0; i < frames; i++) if (pace.frame(1000 + i * gap, true, screen)) changes++;
  return changes;
}

describe('pace', () => {
  it('keeps the sharpest picture while frames come quickly', () => {
    const pace = new Pace();
    expect(draw(pace, 17, 200)).toBe(0);
    expect(pace.limit).toBe(2);
  });

  it('steps down on a slow phone, and stops at the last step', () => {
    const pace = new Pace();
    expect(draw(pace, 70, 13)).toBe(1);
    expect(pace.limit).toBe(1.5);
    draw(pace, 70, 500);
    expect(pace.limit).toBe(0.85);
  });

  it('skips steps that the screen could not show anyway', () => {
    const pace = new Pace();
    draw(pace, 70, 13, 1);
    expect(pace.limit).toBe(0.85);
  });

  it('does not take a pause, or one long frame, for slowness', () => {
    const pace = new Pace();
    for (let i = 0; i < 100; i++) pace.frame(i * 100, false, 3);
    for (let i = 0; i < 100; i++) pace.frame(20_000 + i * 17 + (i > 50 ? 300 : 0), true, 3);
    expect(pace.limit).toBe(2);
  });
});
