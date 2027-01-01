import { describe, expect, it } from 'vitest';
import { DRIK } from '../../src/modern/drik.ts';
import { placeOf, shadowOf, targets } from '../../src/modern/targets.ts';
import { direction, lifted, skyAt, toVector } from '../../src/sky/frame.ts';

const HOME = [22.96, 88.43] as const;
const at = (time: string) => Date.parse(`${time}+05:30`);

describe('what to line the sky up with', () => {
  it('stands where Drik Siddhanta draws it, as lifted by the air', () => {
    for (const time of ['2026-12-31T07:26', '2027-01-20T20:00', '2027-06-14T20:00']) {
      const { bodies } = skyAt(at(time), ...HOME, DRIK);
      for (const id of ['sun', 'moon', 'venus', 'jupiter'] as const) {
        const real = placeOf(id, at(time), ...HOME);
        if (real.altitude < 3) continue;
        const drawn = direction(lifted(bodies[id].vector));
        expect(Math.abs(drawn.altitude - real.altitude), `${id} ${time}`).toBeLessThan(0.03);
        expect(Math.abs(drawn.azimuth - real.azimuth) * Math.cos(real.altitude * Math.PI / 180)).toBeLessThan(0.03);
      }
    }
  });

  it('has the phone’s shadow straight away from the Sun', () => {
    const sun = placeOf('sun', at('2027-01-01T09:00'), ...HOME);
    const [a, b] = [toVector(sun), toVector(shadowOf(sun))];
    a.forEach((x, i) => { expect(x + (b[i] ?? 0)).toBeCloseTo(0, 9); });
  });

  it('offers the Sun on any bright morning and afternoon', () => {
    for (let month = 1; month <= 12; month++) {
      for (const hour of ['09:00', '15:00']) expect(targets(at(`2027-${String(month).padStart(2, '0')}-15T${hour}`), ...HOME).map(({ id }) => id), `${month} ${hour}`).toContain('sun');
    }
  });

  it('is never low, overhead, a thin Moon, or a planet by day', () => {
    for (let hour = 0; hour < 24 * 40; hour++) {
      const time = at('2027-01-01T00:00') + hour * 3_600_000;
      const day = direction(skyAt(time, ...HOME, DRIK).bodies.sun.vector).altitude > 0;
      for (const { id, altitude } of targets(time, ...HOME)) {
        expect(altitude).toBeGreaterThan(7.9);
        expect(altitude).toBeLessThan(65.1);
        if (day) expect(['moon', 'sun']).toContain(id);
        if (id === 'sun') expect(altitude).toBeGreaterThan(14.9);
      }
    }
  });
});

describe('the air', () => {
  it('lifts what is low by about half a degree, and what is high hardly', () => {
    const by = (altitude: number) => direction(lifted(toVector({ altitude, azimuth: 100 }))).altitude - altitude;
    expect(by(0)).toBeCloseTo(0.48, 1);
    expect(by(13.3)).toBeCloseTo(0.068, 2);
    expect(Math.abs(by(85))).toBeLessThan(0.005);
    expect(by(-5)).toBeCloseTo(0, 9);
  });
});
