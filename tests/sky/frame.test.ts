import { Body, DefineStar, Equator, Horizon, Observer, SiderealTime } from 'astronomy-engine';
import { describe, expect, it } from 'vitest';
import { DEFAULT_METHOD } from '../../src/engine/index.ts';
import { darkTime, stops } from '../../src/sky/tonight.ts';
import { sunTimes } from '../../src/modern/sunrise.ts';
import { direction, eclipticToEquatorial, frameAt, horizonRotation, nextCrossing, siderealTime, skyAt, starVector, toVector } from '../../src/sky/frame.ts';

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
      const ours = skyAt(t.getTime(), 23.18, 75.77, DEFAULT_METHOD).bodies.sun.vector;
      const angle = Math.acos(ours[0] * modern[0] + ours[1] * modern[1] + ours[2] * modern[2]) / RAD;
      expect(angle).toBeLessThan(3);
    }
  });
});

describe('stars', () => {
  it('stand where astronomy-engine puts them, with precession', () => {
    // Sirius and Vega, J2000. The star's own motion and aberration are left out here and there.
    for (const [ra, dec] of [[101.287, -16.716], [279.234, 38.784]] as const) {
      DefineStar(Body.Star1, ra / 15, dec, 1000);
      for (const t of TIMES) {
        for (const [latitude, longitude] of PLACES) {
          const observer = new Observer(latitude, longitude, 0);
          const now = Equator(Body.Star1, t, observer, true, false);
          const modern = toVector(Horizon(t, observer, now.ra, now.dec));
          const ours = starVector(ra, dec, frameAt(t.getTime(), latitude, longitude));
          expect(Math.hypot(...ours.map((x, i) => x - (modern[i] ?? 0))) / RAD).toBeLessThan(0.05);
        }
      }
    }
  });
});

describe('tonight', () => {
  const noon = Date.parse('2026-12-25T12:00+05:30');
  it('waits for dark by day, and starts at once by night', () => {
    const dark = darkTime(noon, 23.18, 75.77, DEFAULT_METHOD);
    expect(direction(skyAt(dark, 23.18, 75.77, DEFAULT_METHOD).bodies.sun.vector).altitude).toBeCloseTo(-10, 1);
    expect((dark - noon) / 3_600_000).toBeGreaterThan(5);
    expect((dark - noon) / 3_600_000).toBeLessThan(8);
    expect(darkTime(dark + 3_600_000, 23.18, 75.77, DEFAULT_METHOD)).toBe(dark + 3_600_000);
  });

  it('visits only what is above the horizon', () => {
    for (let day = 0; day < 365; day += 12) {
      const t = darkTime(noon + day * 86_400_000, 23.18, 75.77, DEFAULT_METHOD);
      const sky = skyAt(t, 23.18, 75.77, DEFAULT_METHOD);
      const found = stops(sky);
      expect(found.length).toBeGreaterThanOrEqual(3);
      for (const s of found) if (s.kind === 'graha') expect(sky.bodies[s.id].vector[1]).toBeGreaterThan(0);
    }
  });

  it('finds when a height next crosses a level', () => {
    const wave = (t: number) => Math.sin((t / 86_400_000) * 2 * Math.PI);
    expect(nextCrossing(wave, 3_600_000)?.rising).toBe(false);
    expect((nextCrossing(wave, 3_600_000)?.instant ?? 0) / 3_600_000).toBeCloseTo(12, 2);
    expect(nextCrossing(() => 1, 0)).toBeUndefined();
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
