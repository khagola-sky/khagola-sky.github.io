import { describe, expect, it } from 'vitest';
import { Eye } from '../../src/cosmos/eye.ts';
import { Eggs } from '../../src/cosmos/eggs.ts';
import { CELL, EGG, LAYERS, MERU, SHELL } from '../../src/cosmos/measures.ts';
import { closer, nearestStop, STOPS } from '../../src/cosmos/stops.ts';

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

  it('cuts Lokaloka open in the open egg, and elsewhere only when the eye would be in or behind it', () => {
    for (const { card } of STOPS.slice(0, stop('layer-earth'))) expect(at(card).cut, card).toBe(card === 'above' || card === 'shell' ? 1 : 0);
    const eye = at('gold');
    drag(eye, -140);
    expect(eye.high).toBeGreaterThan(0);
    expect(eye.cut).toBe(1);
  });

  it('meets every layer on the way out from the open egg, each filling the screen in its turn', () => {
    const eye = at('shell');
    const met: string[] = [];
    let current = stop('shell');
    while (eye.scenes.vishnu < 1) {
      eye.zoom(1.15);
      current = nearestStop(eye, 180, current);
      const card = STOPS[current]?.card ?? '';
      if (met.at(-1) !== card) met.push(card);
    }
    expect(met).toEqual(['shell', ...LAYERS.map(({ id }) => `layer-${id}`), 'eggs', 'vishnu']);
    for (const { id, outer } of LAYERS) {
      const seen = at(`layer-${id}`);
      const across = (2 * outer) / seen.far / seen.pixel;
      expect(across, id).toBeGreaterThan(SCREEN.width * 0.85);
      expect(across, id).toBeLessThan(SCREEN.width);
    }
  });

  it('goes close to each of the four highest worlds, at its own height', () => {
    expect(closer('satya', SCREEN)?.at).toEqual([0, 0, 233_800]);
    expect(closer('patala', SCREEN)).toBeUndefined();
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

describe('the eggs without number', () => {
  it('shows many, all of one true size, and none on top of another', () => {
    const [eye, eggs] = [at('eggs'), new Eggs()];
    const seen = eggs.seen(eye);
    expect(seen.length).toBeGreaterThan(15);
    for (const { size, far } of seen) {
      expect(size).toBeCloseTo(EGG / far / eye.pixel, 6);
    }
    for (const a of seen) for (const b of seen) if (a !== b) expect(Math.hypot(a.at[0] - b.at[0], a.at[1] - b.at[1], a.at[2] - b.at[2])).toBeGreaterThan(EGG * 2);
    expect(at('shell').far).toBeLessThan(SHELL * 10);
    expect(eggs.seen(at('shell'))).toEqual([]);
  });

  it('lets any of them be entered, without a jump, and has as many round that one', () => {
    for (let i = 0; i < 12; i++) {
      const [eye, eggs] = [at('eggs'), new Eggs()];
      const open = eye.project([0, 0, 0]);
      const seen = eggs.seen(eye).filter(({ alpha, x, y }) => alpha > 0.5 && Math.hypot(x - (open?.x ?? 0), y - (open?.y ?? 0)) > 60);
      const egg = seen[(i * 7) % seen.length];
      if (!egg) throw new Error('No egg');
      expect(eggs.nearest(eye, egg.x, egg.y, 24)).toBeDefined();
      eggs.enter(eye, egg);
      const middle = eye.project([0, 0, 0]);
      expect(middle?.x).toBeCloseTo(egg.x, 3);
      expect(middle?.y).toBeCloseTo(egg.y, 3);
      expect(eggs.home).toEqual(egg.cell);
      // The one just left is now one among the others.
      expect(eggs.seen(eye).some(({ cell }) => cell[1] === 0 && cell[2] === 0)).toBe(true);
      // Going in leads to its middle, as it did with the first.
      while (eye.far > SHELL * 6) eye.zoom(0.8);
      expect(Math.hypot(...eye.at)).toBeLessThan(SHELL * 0.02);
      const flown = at('eggs');
      eggs.enter(flown, egg);
      const stand = STOPS[stop('shell')]?.stand(SCREEN, 180);
      if (!stand) throw new Error('No stop');
      flown.go(stand, false, 0);
      let now = 0;
      while (flown.step(now += 16)) { /* until it is there */ }
      expect(flown.at).toEqual([0, 0, 0]);
      expect(now).toBeLessThan(5400);
    }
  });

  it('goes on without an edge in every direction, and never looks empty', () => {
    for (const [round, high] of [[0, 0], [90, 0], [205, 22], [310, -40], [20, 85]] as const) {
      const [eye, eggs] = [at('eggs'), new Eggs()];
      Object.assign(eye, { round, high });
      let [few, many] = [Infinity, 0];
      for (let i = 0; i < 300; i++) {
        eye.forward(CELL * 0.8);
        eggs.settle(eye);
        const { length } = eggs.seen(eye).filter(({ alpha }) => alpha > 0.3);
        [few, many] = [Math.min(few, length), Math.max(many, length)];
      }
      // The one that would open stays close to the middle of the view.
      expect(Math.hypot(...eye.at)).toBeLessThan(CELL * 4);
      expect(Math.hypot(...eggs.home)).toBeGreaterThan(200);
      expect(few).toBeGreaterThan(5);
      // They lie in heaps, with gaps between.
      expect(many).toBeGreaterThan(few * 2);
    }
  });

  it('keeps every egg in its place, however far one has gone and come back', () => {
    const [eye, eggs] = [at('eggs'), new Eggs()];
    const picture = () => eggs.seen(eye).map(({ cell, x, y }) => `${cell.join()} ${x.toFixed(1)} ${y.toFixed(1)}`).sort();
    const before = picture();
    for (const way of [1, -1]) for (let i = 0; i < 200; i++) {
      eye.slide(way * 60, way * 25);
      eggs.settle(eye);
    }
    // Which egg would open may differ on the way back, but not where any of them stands.
    expect(picture()).toEqual(before);
    // Billions of places out it still holds, with every egg where the one before says it is.
    eggs.enter(eye, { cell: [2_000_000_000, -1_500_000_000, 7] });
    eye.at = [0, 0, 0];
    eggs.settle(eye);
    const [one] = eggs.seen(eye).filter(({ open }) => !open);
    if (!one) throw new Error('No egg out there');
    eggs.enter(eye, one);
    expect(eye.project([0, 0, 0])?.x).toBeCloseTo(one.x, 3);
  });

  it('moves with the finger, turns the head in flight, and goes out from where it is', () => {
    const eye = at('eggs');
    const mark = eye.project([0, 0, 0]);
    eye.slide(40, -25);
    const moved = eye.project([0, 0, 0]);
    expect((moved?.x ?? 0) - (mark?.x ?? 0)).toBeCloseTo(40, 6);
    expect((moved?.y ?? 0) - (mark?.y ?? 0)).toBeCloseTo(-25, 6);
    const [from, { round }] = [eye.place, eye];
    eye.look(50, 10);
    expect(eye.round).not.toBe(round);
    eye.place.forEach((v, i) => { expect(Math.abs(v - (from[i] ?? 0))).toBeLessThan(EGG * 1e-6); });
    const { at: middle } = eye;
    eye.zoom(1.3);
    expect(eye.at).toEqual(middle);
  });

  it('zooms into a gap for as long as one likes, and never into an egg beside it', () => {
    const wander = (i: number) => [(i * 97) % SCREEN.width, SCREEN.top + ((i * 61) % (SCREEN.height - SCREEN.top - SCREEN.low))] as const;
    let gaps = 0;
    for (let i = 0; i < 30; i++) {
      const [eye, eggs] = [at('eggs'), new Eggs()];
      eggs.roaming = true;
      const [x, y] = wander(i);
      let through = 0;
      for (let step = 0; step < 60; step++) {
        const under = eggs.nearest(eye, x, y, 0);
        // Where an egg comes to lie under the fingers, that egg is what they point at.
        if (under) break;
        const others = eggs.seen(eye).filter(({ alpha, open }) => alpha > 0.5 && !open);
        eggs.zoom(eye, x, y, 0.9);
        through++;
        expect(eggs.many(eye)).toBe(1);
        expect(STOPS[nearestStop(eye, 180, stop('eggs'))]?.card).toBe('eggs');
        expect(others.length).toBeGreaterThan(3);
        // All of them move away from the fingers, as they do when one goes on towards that place.
        const after = new Map(eggs.seen(eye).map((egg) => [egg.cell.join(), egg]));
        for (const egg of others) {
          const now = after.get(egg.cell.join());
          if (now) expect(Math.hypot(now.x - x, now.y - y)).toBeGreaterThan(Math.hypot(egg.x - x, egg.y - y));
        }
      }
      if (through > 12) gaps++;
    }
    expect(gaps).toBeGreaterThan(5);
  });

  it('zooms into the egg under the fingers, which stays under them until it fills the view', () => {
    for (let i = 0; i < 10; i++) {
      const [eye, eggs] = [at('eggs'), new Eggs()];
      const seen = eggs.seen(eye).filter(({ alpha, size, x, y }) => alpha > 0.6 && eggs.nearest(eye, x + size * 0.5, y, 0)?.x === x);
      const egg = seen[(i * 3) % seen.length];
      if (!egg) throw new Error('No egg');
      const [x, y] = [egg.x + egg.size * 0.5, egg.y];
      let size = egg.size;
      while (eggs.free(eye, x, y)) {
        eggs.zoom(eye, x, y, 0.9);
        const now = eggs.seen(eye).find(({ cell }) => cell.join() === egg.cell.join());
        if (!now) throw new Error('It is gone');
        expect(now.size / size).toBeCloseTo(1 / 0.9, 6);
        size = now.size;
        expect(now.x + size * 0.5).toBeCloseTo(x, 4);
        expect(now.y).toBeCloseTo(y, 4);
      }
      expect(eggs.home).toEqual(egg.cell);
      while (eye.far > SHELL * 6) eye.zoom(0.9);
      expect(Math.hypot(...eye.at)).toBeLessThan(SHELL * 0.05);
    }
  });

  it('zooms out about the fingers, on to Vishnu', () => {
    const [eye, eggs] = [at('eggs'), new Eggs()];
    eye.slide(300, 200);
    const before = eggs.seen(eye).find(({ alpha, open }) => alpha > 0.7 && !open);
    if (!before) throw new Error('No egg');
    eggs.zoom(eye, before.x, before.y, 1.05);
    const after = eggs.seen(eye).find(({ cell }) => cell.join() === before.cell.join());
    expect(Math.hypot((after?.x ?? 0) - before.x, (after?.y ?? 0) - before.y)).toBeLessThan(3);
    for (let i = 0; i < 40 && eggs.free(eye, 180, 300); i++) eggs.zoom(eye, 180, 300, 1.1);
    expect(eye.scenes.vishnu).toBeGreaterThanOrEqual(0.5);
  });
});
