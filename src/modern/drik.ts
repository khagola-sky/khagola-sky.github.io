/**
 * Drik Siddhanta: the places that are really seen, by modern astronomy, among
 * the same 27 nakshatras. The start of the zodiac is that of the Government of
 * India's Rashtriya Panchang (Lahiri). See "Drik Siddhanta" in docs/SOURCES.md.
 *
 * The library takes too long to ask for every frame. So places are worked out
 * at steady steps and joined by a cubic curve, which is within 1″ of them.
 */
import { Body, e_tilt, Ecliptic, GeoVector, KM_PER_AU, MakeTime } from 'astronomy-engine';
import { REAL_STARS } from '../data/real-stars.ts';
import type { Ephemeris, GrahaId, Method, Place } from '../engine/index.ts';
import { ahargana, DEFAULT_METHOD } from '../engine/index.ts';

const RAD = Math.PI / 180;
const DAY = 86_400_000;
const EARTH_RADIUS_KM = 6378.137;
const turn = (degrees: number) => ((degrees % 360) + 360) % 360;
const signed = (degrees: number) => turn(degrees + 180) - 180;

/** The ahargana of 1 January 1970. It grows evenly, so this turns days back into moments. */
const AT_1970 = ahargana(0);
const centuries = (days: number) => (days - AT_1970 - 10_957.5) / 36_525;

/** General precession in longitude since J2000, in degrees (IAU 2006). */
const precession = (t: number) => (5028.796195 * t + 1.1054348 * t * t) / 3600;
/**
 * The zodiac starts 23°15′0.658″ from the true equinox at the beginning of 21 March 1956. Without
 * the 16.77″ that the equinox then swung from its mean place, that is this.
 */
const START_1956 = 23.245524743;
const IN_1956 = (Date.UTC(1956, 2, 21) - Date.UTC(2000, 0, 1, 12)) / DAY / 36_525;
const ayanamshaAt = (t: number) => START_1956 + precession(t) - precession(IN_1956);

/** Mean ascending node of the Moon, from the mean equinox (Meeus, Astronomical Algorithms, 47.7). */
const nodeAt = (t: number) => 125.0445479 - 1934.1362891 * t + 0.0020754 * t * t + (t * t * t) / 467_441;

const BODIES = { sun: Body.Sun, moon: Body.Moon, mercury: Body.Mercury, venus: Body.Venus, mars: Body.Mars, jupiter: Body.Jupiter, saturn: Body.Saturn } as const;
type Moving = keyof typeof BODIES;

type Spot = readonly [longitude: number, latitude: number, distance: number];

/** As seen from the middle of the Earth, with light's own delay. */
function exact(id: Moving, days: number): Spot {
  const time = MakeTime(new Date((days - AT_1970) * DAY));
  const { elon, elat, vec } = Ecliptic(GeoVector(BODIES[id], time, true));
  // The swing of the equinox (nutation) moves the zero of both, so it is taken out.
  return [turn(elon - e_tilt(time).dpsi / 3600 - ayanamshaAt(centuries(days))), elat, (vec.Length() * KM_PER_AU) / EARTH_RADIUS_KM];
}

/** Parts of a day between the places worked out. The Moon turns quickest. */
const STEPS: Readonly<Record<Moving, number>> = { sun: 1, moon: 8, mercury: 1, venus: 1, mars: 1, jupiter: 1, saturn: 1 };
/** More than any one view needs. Then it starts afresh. */
const MOST = 20_000;

function curve(id: Moving): (days: number) => Spot {
  const known = new Map<number, Spot>();
  const at = (step: number) => {
    let spot = known.get(step);
    if (!spot) {
      if (known.size >= MOST) known.clear();
      known.set(step, spot = exact(id, step / STEPS[id]));
    }
    return spot;
  };
  return (days) => {
    const place = days * STEPS[id];
    const first = Math.floor(place);
    const x = place - first;
    const near = at(first);
    const around = [at(first - 1), near, at(first + 1), at(first + 2)];
    const weights = [(-x * (x - 1) * (x - 2)) / 6, ((x + 1) * (x - 1) * (x - 2)) / 2, (-(x + 1) * x * (x - 2)) / 2, ((x + 1) * x * (x - 1)) / 6];
    let [longitude, latitude, distance] = [near[0], 0, 0];
    around.forEach((spot, i) => {
      const weight = weights[i] ?? 0;
      longitude += weight * signed(spot[0] - near[0]);
      latitude += weight * spot[1];
      distance += weight * spot[2];
    });
    return [turn(longitude), latitude, distance];
  };
}

const CURVES = Object.fromEntries((Object.keys(BODIES) as Moving[]).map((id) => [id, curve(id)])) as Record<Moving, (days: number) => Spot>;

function grahas(days: number): Record<GrahaId, Place> {
  const t = centuries(days);
  const node = turn(nodeAt(t) - ayanamshaAt(t));
  const place = (id: Moving): Place => {
    const [longitude, latitude, distance] = CURVES[id](days);
    return id === 'moon' ? { longitude, latitude, distance } : { longitude, latitude };
  };
  return {
    sun: place('sun'), moon: place('moon'), mars: place('mars'), mercury: place('mercury'),
    jupiter: place('jupiter'), venus: place('venus'), saturn: place('saturn'),
    rahu: { longitude: node, latitude: 0 }, ketu: { longitude: turn(node + 180), latitude: 0 },
  };
}

/** Stars keep their places among the nakshatras, but for their own slow motions, which are left out. */
const stars = REAL_STARS.map(([, , ra, dec]): Place => {
  const obliquity = 23.4392911 * RAD;
  const [x, y, z] = [Math.cos(dec * RAD) * Math.cos(ra * RAD), Math.cos(dec * RAD) * Math.sin(ra * RAD), Math.sin(dec * RAD)];
  return {
    longitude: turn(Math.atan2(y * Math.cos(obliquity) + z * Math.sin(obliquity), x) / RAD - ayanamshaAt(0)),
    latitude: Math.asin(z * Math.cos(obliquity) - y * Math.sin(obliquity)) / RAD,
  };
});

const EPHEMERIS: Ephemeris = {
  name: 'Drik Siddhanta (modern positions)',
  sunAndMoon: (days) => ({ sun: CURVES.sun(days)[0], moon: CURVES.moon(days)[0] }),
  grahas,
  ayanamsha: (days) => ayanamshaAt(centuries(days)),
  stars,
  starNames: REAL_STARS.map(([, name]) => name),
};

export const DRIK: Method = { ...DEFAULT_METHOD, ephemeris: EPHEMERIS };
