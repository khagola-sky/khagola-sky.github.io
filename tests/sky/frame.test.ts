import { Body, Equator, Horizon, Observer, SiderealTime } from 'astronomy-engine';
import { describe, expect, it } from 'vitest';
import { DEFAULT_METHOD, TEXT_STARS } from '../../src/engine/index.ts';
import { DRIK } from '../../src/modern/drik.ts';
import { darkTime, stops } from '../../src/sky/tonight.ts';
import { sunTimes } from '../../src/modern/sunrise.ts';
import { direction, eclipticToEquatorial, horizonRotation, nextCrossing, siderealTime, skyAt, STAR_NAMES, starLines, starVector, toVector } from '../../src/sky/frame.ts';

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

describe('stars of the text', () => {
  it('stand within 7 degrees of the stars Burgess takes them for', () => {
    // J2000 right ascension and declination, in degrees.
    const stars = [
      ['Rohini', 68.98, 16.51], ['Magha', 152.09, 11.97], ['Chitra', 201.3, -11.16], ['Svati', 213.92, 19.18],
      ['Jyeshtha', 247.35, -26.43], ['Abhijit', 279.23, 38.78], ['Shravana', 297.7, 8.87], ['Agastya', 95.99, -52.7],
      ['Mrigavyadha', 101.29, -16.72], ['Brahmahridaya', 79.17, 46], ['Agni', 81.57, 28.61],
    ] as const;
    const t = Date.UTC(2000, 0, 1, 12);
    const sky = skyAt(t, 23.18, 75.77, DEFAULT_METHOD);
    for (const [name, ra, dec] of stars) {
      const [a, b, c] = starVector(STAR_NAMES.indexOf(name), sky, sky);
      const rows = sky.equatorialToWorld;
      const v = [Math.cos(dec * RAD) * Math.cos(ra * RAD), Math.cos(dec * RAD) * Math.sin(ra * RAD), Math.sin(dec * RAD)];
      const [x = 0, y = 0, z = 0] = rows.map((row) => row.reduce((sum, k, i) => sum + k * (v[i] ?? 0), 0));
      expect(Math.acos(a * x + b * y + c * z) / RAD, name).toBeLessThan(7);
    }
  });

  it('has the pole star at the pole, as high as the latitude', () => {
    const sky = skyAt(Date.UTC(2026, 11, 25), 23.18, 75.77, DEFAULT_METHOD);
    const { altitude, azimuth } = direction(starVector(STAR_NAMES.indexOf('Dhruva'), sky, sky));
    expect(altitude).toBeCloseTo(23.18, 6);
    expect(Math.cos(azimuth * RAD)).toBeCloseTo(1, 9);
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

describe('lines from the Sun\'s path to the stars', () => {
  const turned = (a: number, b: number) => Math.abs(((a - b + 540) % 360) - 180);

  it('leave the path at the longitude the text gives, or by Drik Siddhanta at that of the real star', () => {
    for (const method of [DEFAULT_METHOD, DRIK]) {
      const { stars } = skyAt(Date.UTC(2026, 11, 30), 22.95, 88.43, method);
      const lines = starLines(stars);
      expect(lines).toHaveLength(TEXT_STARS.length);
      lines.forEach(({ at, foot }, i) => {
        const along = Math.atan2(foot[1], foot[0]) / RAD;
        expect(foot[2]).toBe(0);
        expect(turned(along, (method === DRIK ? stars[i] : TEXT_STARS[i])?.longitude ?? NaN)).toBeLessThan(1e-9);
        expect(Math.asin(at[2]) / RAD).toBeCloseTo(stars[i]?.latitude ?? NaN, 9);
      });
    }
  });
});
