import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Facing } from '../../src/sky/motion.ts';
import { facing, Motion, pose } from '../../src/sky/motion.ts';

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

describe('listening', () => {
  let events: EventTarget;
  let listening: Record<string, number>;
  let moved: Facing[];
  const motionWith = (request?: () => Promise<string>) => new Motion({
    events, request, screen: () => 0, azimuth: () => 200, moved: (f) => { moved.push(f); }, changed: () => undefined,
  });
  const say = (type: string, reading: object) => { events.dispatchEvent(Object.assign(new Event(type), reading)); };
  const total = () => Object.values(listening).reduce((a, b) => a + b, 0);

  beforeEach(() => {
    vi.useFakeTimers();
    moved = [];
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
    near(moved.at(-1), { azimuth: 40, altitude: 10, roll: 0 });
    motion.nudge(-15);
    vi.advanceTimersByTime(1000);
    say('deviceorientationabsolute', { alpha: 240, beta: 100, gamma: 0 });
    near(moved.at(-1), { azimuth: 115, altitude: 10, roll: 0 });
    // The same phone's readings without north are left alone.
    const count = moved.length;
    say('deviceorientation', { alpha: 0, beta: 0, gamma: 0, absolute: false });
    expect(moved.length).toBe(count);
  });

  it('smooths a tremor, and does not draw when the phone lies still', () => {
    const motion = motionWith();
    motion.start();
    say('deviceorientationabsolute', { alpha: 0, beta: 90, gamma: 0 });
    vi.advanceTimersByTime(16);
    say('deviceorientationabsolute', { alpha: 359, beta: 90, gamma: 0 });
    expect(moved.at(-1)?.azimuth).toBeGreaterThan(0.02);
    expect(moved.at(-1)?.azimuth).toBeLessThan(0.3);
    vi.advanceTimersByTime(5000);
    say('deviceorientationabsolute', { alpha: 359, beta: 90, gamma: 0 });
    near(moved.at(-1), { azimuth: 1, altitude: 0, roll: 0 });
    const count = moved.length;
    for (let i = 0; i < 20; i++) {
      vi.advanceTimersByTime(16);
      say('deviceorientationabsolute', { alpha: 359.001, beta: 90, gamma: 0 });
    }
    expect(moved.length).toBe(count);
  });

  it('without a compass goes on from where the sky faced', () => {
    const motion = motionWith();
    motion.declination = 10;
    motion.start();
    say('deviceorientation', { alpha: 77, beta: 90, gamma: 0, absolute: false });
    expect(moved).toEqual([]);
    vi.advanceTimersByTime(1000);
    say('deviceorientation', { alpha: 77, beta: 90, gamma: 0, absolute: false });
    expect(motion.state).toBe('loose');
    near(moved.at(-1), { azimuth: 200, altitude: 0, roll: 0 });
    vi.advanceTimersByTime(5000);
    say('deviceorientation', { alpha: 47, beta: 90, gamma: 0, absolute: false });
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
    near(moved.at(-1), { azimuth: 75, altitude: -50, roll: 0 });
    vi.advanceTimersByTime(5000);
    // Held up past upright, the phone's own turning carries on.
    say('deviceorientation', { alpha: 190, beta: 120, gamma: 0, webkitCompassHeading: 265, webkitCompassAccuracy: 10 });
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
    vi.advanceTimersByTime(3000);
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
