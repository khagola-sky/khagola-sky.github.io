import { describe, expect, it } from 'vitest';
import type { Vector } from '../../src/sky/frame.ts';
import { aboutX, aboutZ, after, apply, Camera, inverse, unit } from '../../src/sky/gl.ts';

const close = (a: Vector, b: Vector) => { a.forEach((x, i) => { expect(x).toBeCloseTo(b[i] ?? NaN, 12); }); };

describe('turnings', () => {
  it('join in the right order, and undo themselves', () => {
    const v: Vector = [0.3, -0.5, 0.8];
    const both = after(aboutX(23), aboutZ(70));
    close(apply(both, v), apply(aboutX(23), apply(aboutZ(70), v)));
    close(apply(inverse(both), apply(both, v)), v);
    close(apply(aboutZ(90), [1, 0, 0]), [0, 1, 0]);
    close(apply(aboutX(90), [0, 1, 0]), [0, 0, 1]);
  });
});

describe('camera', () => {
  it('puts what it looks at in the middle, moved by the pixels asked for', () => {
    const camera = new Camera();
    const ahead: Vector = [0.4, 0.3, -0.7];
    camera.aim(ahead, 60, 400, 800, 0, 0);
    const middle = camera.project(ahead);
    expect(middle?.x).toBeCloseTo(0, 12);
    expect(middle?.y).toBeCloseTo(0, 12);
    camera.aim(ahead, 60, 400, 800, -50, 100);
    expect(camera.project(ahead)?.x).toBeCloseTo(0.25, 12);
    expect(camera.project(ahead)?.y).toBeCloseTo(0.25, 12);
    expect(camera.project([-0.4, -0.3, 0.7])).toBeUndefined();
  });

  it('tips clockwise, so that what was up leans to the left', () => {
    const camera = new Camera();
    camera.aim([0, 0, -1], 60, 400, 400, 0, 0, 90);
    const p = camera.project(unit([0, 0.2, -1]));
    expect(p?.x).toBeLessThan(-0.1);
    expect(p?.y).toBeCloseTo(0, 12);
  });

  it('finds the direction behind a place on the screen', () => {
    const camera = new Camera();
    camera.aim([0.4, 0.3, -0.7], 75, 400, 800, -30, 90);
    const v = unit([0.6, 0.2, -0.7]);
    const p = camera.project(v);
    close(camera.through(p?.x ?? 0, p?.y ?? 0), v);
  });

  it('shows the field asked for from top to bottom', () => {
    const camera = new Camera();
    camera.aim([0, 0, -1], 60, 400, 800, 0, 0);
    expect(camera.project([0, Math.tan(Math.PI / 6), -1])?.y).toBeCloseTo(1, 12);
  });
});
