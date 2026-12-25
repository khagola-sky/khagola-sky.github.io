import { Body, Equator, Horizon, Observer, SiderealTime } from 'astronomy-engine';
import { describe, expect, it } from 'vitest';
import { DEFAULT_METHOD } from '../../src/engine/index.ts';
import { sunTimes } from '../../src/modern/sunrise.ts';
import { direction, eclipticToEquatorial, horizonRotation, siderealTime, skyAt, toVector } from '../../src/sky/frame.ts';

const RAD = Math.PI / 180;
const TIMES = ['2026-12-25T10:00Z', '2026-06-21T02:30Z', '1950-03-01T18:00Z', '2100-09-09T00:00Z'].map((t) => new Date(t));
const PLACES = [[23.18, 75.77], [51.51, -0.13], [-33.87, 151.21]] as const;

describe('sky frame, checked against astronomy-engine', () => {
  it('has the right sidereal time', () => {
    for (const t of TIMES) {
      const error = ((siderealTime(t.getTime()) / 15 - SiderealTime(t) + 36) % 24) - 12;
      expect(Math.abs(error) * 3600).toBeLessThan(3);
    }
  });

  it('puts a body with given equatorial coordinates in the right part of the sky', () => {
    for (const t of TIMES) {
      for (const [latitude, longitude] of PLACES) {
        const observer = new Observer(latitude, longitude, 0);
        const { ra, dec } = Equator(Body.Jupiter, t, observer, true, false);
        const expected = Horizon(t, observer, ra, dec);
        const rows = horizonRotation(siderealTime(t.getTime()) + longitude, latitude);
        const v = [Math.cos(dec * RAD) * Math.cos(ra * 15 * RAD), Math.cos(dec * RAD) * Math.sin(ra * 15 * RAD), Math.sin(dec * RAD)];
        const [x, y, z] = rows.map((row) => row.reduce((sum, a, i) => sum + a * (v[i] ?? 0), 0));
        const found = direction([x ?? 0, y ?? 0, z ?? 0]);
        const [a, b] = [toVector(found), toVector(expected)];
        expect(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) / RAD).toBeLessThan(0.05);
      }
    }
  });

  it('puts the solstice at the obliquity', () => {
    expect(Math.asin(eclipticToEquatorial(90, 0, 23.44)[2]) / RAD).toBeCloseTo(23.44, 6);
  });

  it('draws the Surya Siddhanta Sun within 3° of the modern Sun in 2026', () => {
    for (let day = 0; day < 365; day += 5) {
      const t = new Date(Date.UTC(2026, 0, 1 + day, 6));
      const observer = new Observer(23.18, 75.77, 0);
      const { ra, dec } = Equator(Body.Sun, t, observer, true, false);
      const modern = toVector(Horizon(t, observer, ra, dec));
      const ours = skyAt(t.getTime(), 23.18, 75.77, DEFAULT_METHOD).sunVector;
      const angle = Math.acos(ours[0] * modern[0] + ours[1] * modern[1] + ours[2] * modern[2]) / RAD;
      expect(angle).toBeLessThan(3);
    }
  });
});

describe('sunrise', () => {
  it('gives the sunrise before a moment and the next one after it', () => {
    for (const hour of [0, 1, 2, 12, 23]) {
      const t = Date.UTC(2026, 11, 25, hour);
      const times = sunTimes(t, 23.18, 75.77);
      if (!times) throw new Error('No sunrise');
      expect(times.sunrise).toBeLessThanOrEqual(t);
      expect(times.nextSunrise).toBeGreaterThan(t);
      expect(times.sunset).toBeGreaterThan(times.sunrise);
      expect((times.nextSunrise - times.sunrise) / 3_600_000).toBeCloseTo(24, 1);
    }
  });

  it('has none in the polar night', () => {
    expect(sunTimes(Date.UTC(2026, 11, 25), 80, 0)).toBeUndefined();
  });
});
