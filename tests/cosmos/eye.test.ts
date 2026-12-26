import { describe, expect, it } from 'vitest';
import { Eye } from '../../src/cosmos/eye.ts';
import { FOURTEEN, MERU } from '../../src/cosmos/measures.ts';
import { nearestStop, STOPS } from '../../src/cosmos/stops.ts';

const SCREEN = { width: 360, height: 800, top: 100, low: 300, left: 0 };
const stop = (card: string) => STOPS.findIndex((s) => s.card === card);
function at(card: string): Eye {
  const eye = new Eye();
  eye.screen = SCREEN;
  eye.go(STOPS[stop(card)]?.stand(SCREEN, 180) ?? { at: [0, 0, 0], round: 0, high: 0, far: 100 }, true, 0);
  return eye;
}
const drag = (eye: Eye, dy: number) => { for (let i = 0; i < 40; i++) eye.turn(0, dy / 40); };

describe('the eye, moved by hand', () => {
  it('meets every scene past the eggs, one after another, and stops at the last', () => {
    const eye = at('eggs');
    const met: number[] = [];
    let current = stop('eggs');
    for (let i = 0; i < 60; i++) {
      eye.zoom(1.15);
      current = nearestStop(eye, 180, current);
      if (met.at(-1) !== current) met.push(current);
    }
    expect(met.map((i) => STOPS[i]?.card)).toEqual(['eggs', 'vishnu', 'vaikuntha', 'shivaloka']);
    expect(eye.scenes).toMatchObject({ vishnu: 1, vaikuntha: 1, shivaloka: 1 });
  });

  it('comes back in the same way', () => {
    const eye = at('shivaloka');
    for (let i = 0; i < 60; i++) eye.zoom(1 / 1.15);
    expect(eye.scenes).toMatchObject({ vishnu: 0, vaikuntha: 0, shivaloka: 0 });
  });

  it('shows each stop with a scene of its own whole', () => {
    for (const card of ['above', 'kailasa', 'vishnu', 'vaikuntha', 'shivaloka'] as const) expect(at(card).scenes[card], card).toBe(1);
    for (const card of ['gold', 'lokaloka', 'eggs']) expect(at(card).scenes, card).toEqual({ above: 0, kailasa: 0, vishnu: 0, vaikuntha: 0, shivaloka: 0 });
  });

  it('turns from over to under the earth and back at every distance', () => {
    for (const { card } of STOPS) {
      const eye = at(card);
      drag(eye, -700);
      expect(eye.place[2], card).toBeLessThan(0);
      drag(eye, 700);
      expect(eye.place[2], card).toBeGreaterThan(0);
    }
  });

  it('cuts Lokaloka open in the globe, and elsewhere only when the eye would be in or behind it', () => {
    for (const { card } of STOPS.slice(0, stop('eggs'))) expect(at(card).cut, card).toBe(card === 'above' || card === 'shell' ? 1 : 0);
    const eye = at('gold');
    drag(eye, -140);
    expect(eye.high).toBeGreaterThan(0);
    expect(eye.cut).toBe(1);
  });

  it('keeps all fourteen worlds on the screen, each clear of the next, however the globe is tilted', () => {
    for (const tilt of [-100, 0, 70]) {
      const eye = at('shell');
      eye.screen = { ...SCREEN, low: 160 };
      drag(eye, tilt);
      const places = FOURTEEN.map(({ height }) => eye.project([0, 0, height])?.y ?? 0);
      expect(Math.min(...places)).toBeGreaterThan(SCREEN.top);
      expect(Math.max(...places)).toBeLessThan(SCREEN.height - SCREEN.low);
      // Names stand to the left and the right by turns, so two on one side are two steps apart.
      places.slice(2).forEach((y, i) => { expect((places[i] ?? 0) - y).toBeGreaterThan(20); });
    }
  });

  it('goes in from above to the cities on Meru, and never into the mountain', () => {
    const eye = at('jambu');
    for (let i = 0; i < 40; i++) eye.zoom(0.9);
    expect(eye.at[2]).toBeGreaterThan(MERU.height - 5);
    for (let i = 0; i < 100; i++) {
      eye.turn(9, -3);
      const [x, y, z] = eye.place;
      if (z > 0 && z < MERU.height) expect(Math.hypot(x, y)).toBeGreaterThan(MERU.foot);
    }
  });

  it('runs on after a swipe, slows to a stop, and is held by a finger', () => {
    const swipe = () => {
      const eye = at('shell');
      eye.fling(0.8, 0, 0, 0);
      return eye;
    };
    const eye = swipe();
    const [from, far] = [eye.round, eye.far];
    let [steps, last] = [0, from];
    const turns: number[] = [];
    for (let now = 11; eye.step(now) && steps < 500; now += 11, steps++) {
      turns.push(eye.round - last);
      last = eye.round;
    }
    expect(eye.drifting).toBe(false);
    expect(steps).toBeLessThan(150);
    expect(eye.round - from).toBeGreaterThan(20);
    expect(eye.far).toBe(far);
    for (const [i, turn] of turns.entries()) if (i > 1) expect(turn).toBeLessThanOrEqual((turns[i - 1] ?? 0) + 1e-9);
    const held = swipe();
    held.step(11);
    held.hold();
    const { round } = held;
    expect(held.step(22)).toBe(false);
    expect(held.round).toBe(round);
  });
});
