import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Facing } from '../../src/sky/motion.ts';
import { facing, Motion, pose, yawBetween } from '../../src/sky/motion.ts';
import { TurnCheck } from '../../src/sky/turn-check.ts';

const at = (alpha: number, beta: number, gamma: number, screen = 0) => facing(pose(alpha, beta, gamma, screen));
const near = (found: Facing | undefined, wanted: Facing) => {
  for (const key of ['azimuth', 'altitude', 'roll'] as const) {
    const off = ((((found?.[key] ?? NaN) - wanted[key]) % 360) + 540) % 360 - 180;
    expect(Math.abs(off), `${key} is ${String(found?.[key])}`).toBeLessThan(0.01);
  }
};

describe('where the phone points', () => {
  it('held up straight, its back faces the horizon', () => {
    near(at(0, 90, 0), { azimuth: 0, altitude: 0, roll: 0 });
    // Alpha counts the other way round from a compass.
    near(at(270, 90, 0), { azimuth: 90, altitude: 0, roll: 0 });
  });

  it('tipped back, it looks up at the sky, and past the top', () => {
    near(at(0, 130, 0), { azimuth: 0, altitude: 40, roll: 0 });
    near(at(0, 50, 0), { azimuth: 0, altitude: -40, roll: 0 });
  });

  it('on its side with the page turned, the view stays level', () => {
    // Standing on its left edge: the browser turns the page by 90 degrees.
    near(at(0, 0, -90, 90), { azimuth: 90, altitude: 0, roll: 0 });
    // Standing on its right edge.
    near(at(0, 0, 90, 270), { azimuth: 270, altitude: 0, roll: 0 });
  });

  it('tipped clockwise with the page unturned, the view tips with it', () => {
    // Standing on its right edge, which is a quarter turn clockwise.
    near(at(0, 0, 90, 0), { azimuth: 270, altitude: 0, roll: 90 });
  });
});

describe('the turn between two poses', () => {
  it('is found upright, flat and overhead', () => {
    for (const beta of [0, 90, 180, 130]) expect(yawBetween(pose(50, beta, 20, 0), pose(20, beta, 20, 0))).toBeCloseTo(30, 6);
  });
});

describe('listening', () => {
  let events: EventTarget;
  let listening: Record<string, number>;
  let moved: Facing[];
  let current: Motion;
  let woken: number;
  const motionWith = (request?: () => Promise<string>) => {
    current = new Motion({
      events, request, screen: () => 0, azimuth: () => 200,
      moved: (f) => { moved.push(f); }, wake: () => { woken++; }, changed: () => undefined,
    });
    return current;
  };
  /** Draws frames for a while, as the page does. */
  const run = (ms: number) => {
    for (let t = 0; t < ms; t += 16) {
      vi.advanceTimersByTime(16);
      current.step(performance.now());
    }
  };
  const say = (type: string, reading: object) => { events.dispatchEvent(Object.assign(new Event(type), reading)); };
  const total = () => Object.values(listening).reduce((a, b) => a + b, 0);

  beforeEach(() => {
    vi.useFakeTimers();
    moved = [];
    woken = 0;
    listening = {};
    events = new EventTarget();
    const [add, remove] = [events.addEventListener.bind(events), events.removeEventListener.bind(events)];
    events.addEventListener = (type: string, f: EventListener) => { listening[type] = (listening[type] ?? 0) + 1; add(type, f); };
    events.removeEventListener = (type: string, f: EventListener) => { listening[type] = Math.max(0, (listening[type] ?? 0) - 1); remove(type, f); };
  });
  afterEach(() => { vi.useRealTimers(); });

  it('starts only when told, and ends when unlocked or hidden', () => {
    const motion = motionWith();
    expect(total()).toBe(0);
    motion.start();
    expect(total()).toBe(2);
    motion.pause(true);
    expect(total()).toBe(0);
    vi.advanceTimersByTime(60_000);
    expect(motion.on).toBe(true);
    motion.pause(false);
    expect(total()).toBe(2);
    motion.stop();
    expect(total()).toBe(0);
    motion.pause(true);
    motion.pause(false);
    expect(total()).toBe(0);
  });

  it('follows the compass, set right for true north and by hand', () => {
    const motion = motionWith();
    motion.declination = 10;
    motion.start();
    say('deviceorientationabsolute', { alpha: 330, beta: 100, gamma: 0 });
    expect(motion.state).toBe('north');
    run(16);
    near(moved.at(-1), { azimuth: 40, altitude: 10, roll: 0 });
    motion.nudge(-15);
    say('deviceorientationabsolute', { alpha: 240, beta: 100, gamma: 0 });
    run(2000);
    near(moved.at(-1), { azimuth: 115, altitude: 10, roll: 0 });
  });

  it('is lined up with something known, sideways and in height, and keeps that after unlocking', () => {
    const motion = motionWith();
    motion.start();
    say('deviceorientationabsolute', { alpha: 330, beta: 110, gamma: 3 });
    run(500);
    motion.lineUp('Moon', { azimuth: 42, altitude: 23 });
    run(500);
    expect(moved.at(-1)?.azimuth).toBeCloseTo(42, 1);
    expect(moved.at(-1)?.altitude).toBeCloseTo(23, 1);
    expect([motion.lined, motion.corrected]).toEqual(['Moon', true]);
    motion.stop();
    motion.start();
    say('deviceorientationabsolute', { alpha: 330, beta: 110, gamma: 3 });
    run(16);
    expect(moved.at(-1)?.azimuth).toBeCloseTo(42, 1);
    motion.nudge(1, 1);
    expect(motion.lined).toBe('Moon');
    motion.nudge(5);
    expect(motion.lined).toBeUndefined();
    motion.straighten();
    run(500);
    expect(motion.corrected).toBe(false);
    expect(moved.at(-1)?.altitude).toBeCloseTo(20, 0);
  });

  it('lets a correction of the height rest while the phone lies on its side, and turns it over upside down', () => {
    let turned = 0;
    const motion = new Motion({ events, request: undefined, screen: () => turned, azimuth: () => 0, moved: (f) => { moved.push(f); }, wake: () => undefined, changed: () => undefined });
    current = motion;
    motion.start();
    motion.nudge(0, 4);
    say('deviceorientationabsolute', { alpha: 0, beta: 90, gamma: 0 });
    run(16);
    near(moved.at(-1), { azimuth: 0, altitude: 4, roll: 0 });
    turned = 90;
    say('deviceorientationabsolute', { alpha: 0, beta: 0, gamma: -90 });
    run(3000);
    near(moved.at(-1), { azimuth: 90, altitude: 0, roll: 0 });
  });

  it('tells an iPhone’s own word on its compass, and compares where a phone gives both readings', () => {
    const motion = motionWith();
    motion.start();
    const heard: number[] = [];
    motion.compared = ({ offset, level }) => { if (level) heard.push(offset); };
    say('deviceorientation', { alpha: 200, beta: 10, gamma: 0, absolute: false });
    say('deviceorientationabsolute', { alpha: 180, beta: 10, gamma: 0 });
    expect(heard[0]).toBeCloseTo(20, 6);
    expect(motion.given).toBeUndefined();
    say('deviceorientation', { alpha: 200, beta: 40, gamma: 0, webkitCompassHeading: 75, webkitCompassAccuracy: 15 });
    expect(motion.given).toBe(15);
  });

  it('wakes the drawing for a real turn, and lets it rest when the phone lies still', () => {
    const motion = motionWith();
    motion.start();
    say('deviceorientationabsolute', { alpha: 0, beta: 90, gamma: 0 });
    run(500);
    expect(motion.step(performance.now())).toBe(false);
    const [frames, times] = [moved.length, woken];
    for (let i = 0; i < 20; i++) {
      say('deviceorientationabsolute', { alpha: i % 2 ? 0.02 : 359.98, beta: 90, gamma: 0 });
      run(16);
    }
    expect([moved.length, woken]).toEqual([frames, times]);
    say('deviceorientationabsolute', { alpha: 359, beta: 90, gamma: 0 });
    expect(woken).toBe(times + 1);
    run(2000);
    near(moved.at(-1), { azimuth: 1, altitude: 0, roll: 0 });
  });

  it('turns evenly, though readings come at odd times and the compass trembles', () => {
    const motion = motionWith();
    motion.start();
    // 40 degrees a second, read every 30 to 70 ms to a tenth of a degree, with a compass up to 4 degrees out.
    const speed = 0.04;
    let next = 0;
    for (let t = 0; t < 4000; t += 16) {
      if (t >= next) {
        const turned = Math.round(t * speed * 10) / 10;
        const error = 4 * Math.sin(t * 1.7);
        say('deviceorientation', { alpha: (720 - turned) % 360, beta: 120, gamma: 0, absolute: false });
        say('deviceorientationabsolute', { alpha: (720 - 90 - turned + error) % 360, beta: 120 + error / 4, gamma: 0 });
        next = t + 30 + ((t * 7) % 41);
      }
      run(16);
    }
    const steps = moved.slice(-150).map((f, i, all) => ((f.azimuth - (all[i - 1] ?? f).azimuth + 540) % 360) - 180).slice(1);
    expect(Math.min(...steps)).toBeGreaterThan(16 * speed * 0.6);
    expect(Math.max(...steps)).toBeLessThan(16 * speed * 1.4);
    // Close behind the phone, and close to north.
    const behind = ((90 + 4000 * speed - (moved.at(-1)?.azimuth ?? NaN) + 540) % 360) - 180;
    expect(Math.abs(behind)).toBeLessThan(6);
  });

  it('goes on facing the same way when the phone’s own turning takes over from the compass', () => {
    const motion = motionWith();
    motion.start();
    say('deviceorientationabsolute', { alpha: 300, beta: 90, gamma: 0 });
    run(32);
    say('deviceorientation', { alpha: 12, beta: 90, gamma: 0, absolute: false });
    run(200);
    near(moved.at(-1), { azimuth: 60, altitude: 0, roll: 0 });
    expect(motion.state).toBe('north');
  });

  it('without a compass goes on from where the sky faced', () => {
    const motion = motionWith();
    motion.declination = 10;
    motion.start();
    say('deviceorientation', { alpha: 77, beta: 90, gamma: 0, absolute: false });
    run(1000);
    expect(moved).toEqual([]);
    say('deviceorientation', { alpha: 77, beta: 90, gamma: 0, absolute: false });
    expect(motion.state).toBe('loose');
    run(16);
    near(moved.at(-1), { azimuth: 200, altitude: 0, roll: 0 });
    say('deviceorientation', { alpha: 47, beta: 90, gamma: 0, absolute: false });
    run(2000);
    near(moved.at(-1), { azimuth: 230, altitude: 0, roll: 0 });
  });

  it('on an iPhone asks first, then takes north from its heading', async () => {
    const motion = motionWith(() => Promise.resolve('granted'));
    motion.start();
    expect(total()).toBe(0);
    await vi.advanceTimersByTimeAsync(0);
    expect(total()).toBe(2);
    say('deviceorientation', { alpha: 200, beta: 40, gamma: 0, webkitCompassHeading: 75, webkitCompassAccuracy: 10 });
    expect(motion.state).toBe('north');
    run(16);
    near(moved.at(-1), { azimuth: 75, altitude: -50, roll: 0 });
    // Held up past upright, the phone's own turning carries on.
    say('deviceorientation', { alpha: 190, beta: 120, gamma: 0, webkitCompassHeading: 265, webkitCompassAccuracy: 10 });
    run(2000);
    near(moved.at(-1), { azimuth: 85, altitude: 30, roll: 0 });
  });

  it('says when it is refused, or when nothing is heard', async () => {
    for (const answer of [() => Promise.resolve('denied'), () => Promise.reject(new Error('no tap'))]) {
      const refused = motionWith(answer);
      refused.start();
      await vi.advanceTimersByTimeAsync(0);
      expect([refused.state, refused.problem, total()]).toEqual(['off', 'refused', 0]);
    }
    const silent = motionWith();
    silent.start();
    say('deviceorientation', { alpha: null, beta: null, gamma: null });
    vi.advanceTimersByTime(4500);
    expect([silent.state, silent.problem, total()]).toEqual(['off', 'silent', 0]);
  });

  it('ignores an answer that comes after unlocking', async () => {
    const motion = motionWith(() => Promise.resolve('granted'));
    motion.start();
    motion.stop();
    await vi.advanceTimersByTimeAsync(0);
    expect([motion.on, total()]).toEqual([false, 0]);
  });
});

describe('a full turn to check the compass', () => {
  /** Turns slowly, with a compass pulled aside by metal in the phone and a sense of turning that drifts. */
  const check = ({ pull = 0, drift = 0, steady = 0, speed = 30, tip = () => true }: { pull?: number; drift?: number; steady?: number; speed?: number; tip?: (at: number) => boolean }) => {
    const turn = new TurnCheck();
    for (let at = 0; at < 60_000 && turn.result === undefined; at += 50) {
      const bearing = (at * speed) / 1000;
      const real = bearing + 77;
      const offset = 77 + steady + pull * Math.sin(real * Math.PI / 180) - (drift * bearing) / 360 + 0.4 * Math.sin(at);
      turn.add({ bearing: bearing % 360, offset: ((offset + 180) % 360) - 180, level: tip(at), at });
    }
    return turn;
  };

  it('finds how far the compass is pulled aside, and not the drift', () => {
    expect(check({}).result).toBeLessThan(1);
    for (const pull of [4, 10, 25]) expect(Math.abs((check({ pull }).result ?? 0) - pull)).toBeLessThan(1);
    expect(Math.abs((check({ pull: 8, drift: 6 }).result ?? 0) - 8)).toBeLessThan(1);
    expect(Math.abs((check({ pull: 8, speed: -30 }).result ?? 0) - 8)).toBeLessThan(1);
  });

  it('does not see an error that is the same all round', () => {
    expect(check({ steady: 20 }).result).toBeLessThan(1);
  });

  it('asks for a flat and slow phone, and goes round again for what it missed', () => {
    expect(check({ speed: 200 })).toMatchObject({ result: undefined, hint: 'slow' });
    expect(check({ tip: () => false })).toMatchObject({ result: undefined, hint: 'level' });
    expect(Math.abs((check({ pull: 8, tip: (at) => at < 4000 || at > 8000 }).result ?? 0) - 8)).toBeLessThan(1.2);
  });
});
