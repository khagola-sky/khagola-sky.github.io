/** The real eclipses, by modern astronomy. Only the eclipse page uses them. */
import {
  Body, Ecliptic, Equator, GeoVector, Horizon, KM_PER_AU, NextGlobalSolarEclipse, NextLocalSolarEclipse, NextLunarEclipse, Observer, SearchGlobalSolarEclipse, SearchLocalSolarEclipse, SearchLunarEclipse,
} from 'astronomy-engine';
import type { Eclipse } from '../engine/index.ts';

const MINUTE = 60_000;

export interface RealEclipse {
  readonly of: 'moon' | 'sun';
  /** Of the Moon, "faint" is one of the outer shadow alone, which the eye can hardly tell. */
  readonly kind: 'total' | 'annular' | 'partial' | 'faint';
  readonly first: number;
  readonly middle: number;
  readonly last: number;
  /** When the whole disc goes under and comes out, if it does. For the Sun, also when a ring is left. */
  readonly whole: readonly [from: number, to: number] | undefined;
  /** The part of the disc covered at the greatest, 0 to 1. */
  readonly area: number;
  /** How high it stands at the place at those three moments, in degrees. */
  readonly heights: readonly [number, number, number];
}

const time = (at: { readonly date: Date }) => at.date.getTime();

/** Those of the Moon that are greatest in a span of time. They are the same from everywhere, but for the Moon's height. */
export function realLunar(from: number, to: number, latitude: number, longitude: number): RealEclipse[] {
  const observer = new Observer(latitude, longitude, 0);
  const height = (instant: number) => {
    const at = new Date(instant);
    const { ra, dec } = Equator(Body.Moon, at, observer, true, true);
    return Horizon(at, observer, ra, dec, 'normal').altitude;
  };
  const found: RealEclipse[] = [];
  for (let e = SearchLunarEclipse(new Date(from)); time(e.peak) < to; e = NextLunarEclipse(e.peak)) {
    const middle = time(e.peak);
    const faint = e.kind === 'penumbral';
    const half = (faint ? e.sd_penum : e.sd_partial) * MINUTE;
    const [first, last] = [middle - half, middle + half];
    found.push({
      of: 'moon', kind: faint ? 'faint' : e.kind === 'total' ? 'total' : 'partial',
      first, middle, last, area: e.obscuration,
      whole: e.sd_total > 0 ? [middle - e.sd_total * MINUTE, middle + e.sd_total * MINUTE] : undefined,
      heights: [height(first), height(middle), height(last)],
    });
  }
  return found;
}

/** Those of the Sun that can be seen from a place, at least in part. */
export function realSolar(from: number, to: number, latitude: number, longitude: number): RealEclipse[] {
  const observer = new Observer(latitude, longitude, 0);
  const found: RealEclipse[] = [];
  for (let e = SearchLocalSolarEclipse(new Date(from), observer); time(e.peak.time) < to; e = NextLocalSolarEclipse(e.peak.time, observer)) {
    const { partial_begin: first, peak, partial_end: last } = e;
    found.push({
      of: 'sun', kind: e.kind === 'total' ? 'total' : e.kind === 'annular' ? 'annular' : 'partial',
      first: time(first.time), middle: time(peak.time), last: time(last.time), area: e.obscuration,
      whole: e.total_begin && e.total_end ? [time(e.total_begin.time), time(e.total_end.time)] : undefined,
      heights: [first.altitude, peak.altitude, last.altitude],
    });
  }
  return found;
}

/** When eclipses of the Sun are greatest for the Earth as a whole, wherever that is. */
export function realSolarAnywhere(from: number, to: number): number[] {
  const found: number[] = [];
  for (let e = SearchGlobalSolarEclipse(new Date(from)); time(e.peak) < to; e = NextGlobalSolarEclipse(e.peak)) found.push(time(e.peak));
  return found;
}

const RAD = Math.PI / 180;
const [MOON_KM, SUN_KM] = [1737.4, 695_700];
/** The Earth with its air, as wide as the library takes it for the Moon's eclipses. */
const EARTH_WITH_AIR_KM = 6459;
/** Width of a ball seen from so far, in minutes of arc. */
const width = (radius: number, distance: number) => (120 * Math.asin(radius / distance)) / RAD;

/** The same eclipse in the form of the text's, so that it can be drawn and watched. For the Sun, as it is seen from the place. */
export function asWatched({ of, first, middle, last, whole }: RealEclipse, latitude: number, longitude: number): Eclipse {
  const observer = new Observer(latitude, longitude, 0);
  /** Along and beside the ecliptic, and how far, in km. */
  const spot = (body: Body, instant: number) => {
    const at = new Date(instant);
    const { elon, elat, vec } = Ecliptic(of === 'moon' ? GeoVector(body, at, true) : Equator(body, at, observer, false, true).vec);
    return { elon, elat, far: vec.Length() * KM_PER_AU };
  };
  const offset = (instant: number): readonly [number, number] => {
    const [moon, sun] = [spot(Body.Moon, instant), spot(Body.Sun, instant)];
    // The shadow lies opposite the Sun.
    const [along, beside] = of === 'moon' ? [sun.elon + 180, -sun.elat] : [sun.elon, sun.elat];
    const east = ((((moon.elon - along) % 360) + 540) % 360) - 180;
    return [east * 60 * Math.cos(moon.elat * RAD), (moon.elat - beside) * 60];
  };
  const [moon, sun] = [spot(Body.Moon, middle), spot(Body.Sun, middle)];
  const moonWidth = width(MOON_KM, moon.far);
  const shadow = SUN_KM - (1 + moon.far / sun.far) * (SUN_KM - EARTH_WITH_AIR_KM);
  const other = of === 'moon' ? width(shadow, moon.far) : width(SUN_KM, sun.far);
  const covered = ((moonWidth + other) / 2 - Math.hypot(...offset(middle))) / (of === 'moon' ? moonWidth : other);
  return { of, first, middle, last, whole, moon: moonWidth, other, covered, offset };
}
