import { Body, Equator, e_tilt, Horizon, MakeTime, Observer } from 'astronomy-engine';
import { describe, expect, it } from 'vitest';
import { REAL_STARS } from '../../src/data/real-stars.ts';
import { ahargana, DEFAULT_METHOD } from '../../src/engine/index.ts';
import { DRIK } from '../../src/modern/drik.ts';
import { monthStart } from '../../src/panjika/bengali-date.ts';
import { tithiNear } from '../../src/panjika/lunar-month.ts';
import { skyAt, STAR_NAMES, starVector, toVector } from '../../src/sky/frame.ts';
import { nasaLunar, nasaSolar } from '../grahan/compare.ts';

const RAD = Math.PI / 180;
const drik = DRIK.ephemeris;
if (!drik) throw new Error('No places');
const apart = (a: number, b: number) => Math.abs(((((a - b) % 360) + 540) % 360) - 180);

/** Longitude and latitude from the true equinox, by JPL Horizons, read on 2026-12-28. */
const TIMES = ['1950-03-01T18:00Z', '1990-08-15T10:00Z', '2026-12-28T06:00Z', '2027-08-02T10:00Z', '2099-06-21T02:30Z'];
const HORIZONS = {
  sun: [[340.59205, 0], [142.32529, 0], [276.49901, 0], [129.91388, 0], [90.11041, 0]],
  moon: [[125.3529, 4.63053], [75.63136, 4.132], [154.60557, -1.17959], [129.86209, 0.15075], [121.78652, 4.31227]],
  mercury: [[320.30607, -1.83175], [169.33664, -2.40197], [273.92443, -1.44577], [119.92647, 1.02295], [103.39509, -2.25471]],
  venus: [[304.62884, 6.24705], [121.82709, 0.4201], [229.79566, 3.34137], [127.26439, 1.02438], [81.38589, -0.21263]],
  mars: [[189.07328, 3.56649], [51.33713, -1.92352], [159.36582, 3.14521], [190.69208, 0.12932], [357.36547, -2.80142]],
  jupiter: [[320.55205, -0.66146], [119.3815, 0.28115], [146.64828, 0.91503], [151.49332, 0.90688], [165.84564, 1.21757]],
  saturn: [[166.4853, 2.21112], [289.86631, 0.02857], [8.20272, -2.47189], [27.83374, -2.55668], [187.5918, 2.4858]],
} as const;

describe('Drik Siddhanta', () => {
  it('has the Sun, Moon and planets where JPL has them, within a hundredth of a degree', () => {
    TIMES.forEach((time, i) => {
      const days = ahargana(Date.parse(time));
      const places = drik.grahas(days);
      // How much the Earth's turning will have slowed by 2099 is a guess, and the two guess otherwise by two minutes.
      const near = i === 4 ? 0.03 : 0.01;
      const swing = e_tilt(MakeTime(new Date(time))).dpsi / 3600;
      for (const id of ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn'] as const) {
        const [longitude, latitude] = HORIZONS[id][i] ?? [NaN, NaN];
        expect(apart(places[id].longitude + drik.ayanamsha(days) + swing, longitude), `${id} ${time}`).toBeLessThan(near);
        expect(Math.abs(places[id].latitude - latitude), `${id} ${time}`).toBeLessThan(near);
      }
    });
  });

  it('has new Moon and full Moon where NASA has eclipses', () => {
    // The greatest eclipse comes some minutes from the end of the tithi, since the Moon's path is aslant.
    for (const { middle } of nasaLunar) expect(apart(tithiAngle(middle), 180), new Date(middle).toISOString()).toBeLessThan(0.3);
    for (const { middle } of nasaSolar) expect(apart(tithiAngle(middle), 0), new Date(middle).toISOString()).toBeLessThan(0.3);
  });

  it('moves the ends of tithis, and never by more than the page says', () => {
    let most = 0;
    for (let i = 0; i < 400; i++) {
      const near = tithiNear((i % 30) + 1, Date.UTC(2026, 0, 1) + i * 86_400_000, DRIK);
      const same = tithiNear((i % 30) + 1, (near.start + near.end) / 2, DEFAULT_METHOD);
      most = Math.max(most, Math.abs(near.end - same.end) / 3_600_000);
    }
    expect(most).toBeGreaterThan(4);
    expect(most).toBeLessThan(6.5);
  });

  it('begins Bengali months on the same day or a day earlier', () => {
    const early = Array.from({ length: 360 }, (_, i) => monthStart(1420, i + 1, DEFAULT_METHOD) - monthStart(1420, i + 1, DRIK));
    expect(new Set(early)).toEqual(new Set([0, 1]));
  });

  it('draws the Moon where it is seen from the place', () => {
    for (const [latitude, longitude] of [[22.95, 88.43], [51.51, -0.13], [-33.87, 151.21]] as const) {
      for (const time of TIMES) {
        const t = new Date(time);
        const observer = new Observer(latitude, longitude, 0);
        for (const [id, body] of [['moon', Body.Moon], ['mars', Body.Mars]] as const) {
          const { ra, dec } = Equator(body, t, observer, true, true);
          const real = toVector(Horizon(t, observer, ra, dec));
          const [x, y, z] = skyAt(t.getTime(), latitude, longitude, DRIK).bodies[id].vector;
          expect(Math.hypot(x - real[0], y - real[1], z - real[2]) / RAD, `${id} ${time}`).toBeLessThan(0.05);
        }
      }
    }
  });

  it('has a real star for each named one, in the same order, and draws it there', () => {
    expect(REAL_STARS.map(([of]) => of)).toEqual(STAR_NAMES);
    const instant = Date.UTC(2000, 0, 1, 12);
    const sky = skyAt(instant, 22.95, 88.43, DRIK);
    REAL_STARS.forEach(([of, , ra, dec], i) => {
      const v = [Math.cos(dec * RAD) * Math.cos(ra * RAD), Math.cos(dec * RAD) * Math.sin(ra * RAD), Math.sin(dec * RAD)];
      const [x = 0, y = 0, z = 0] = sky.equatorialToWorld.map((row) => row.reduce((sum, k, j) => sum + k * (v[j] ?? 0), 0));
      const [a, b, c] = starVector(i, sky, sky);
      expect(Math.hypot(a - x, b - y, c - z) / RAD, of).toBeLessThan(0.05);
    });
  });
});

function tithiAngle(instant: number): number {
  const { sun, moon } = drik?.sunAndMoon(ahargana(instant)) ?? { sun: NaN, moon: NaN };
  return moon - sun;
}
