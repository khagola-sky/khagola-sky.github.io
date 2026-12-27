/**
 * Eclipses by chapters iv and v of the Surya Siddhanta. The verses, and what
 * was read into them, are in "Eclipses" in docs/SOURCES.md.
 *
 * Sizes and distances are in minutes of arc, as the text has them, and times
 * in milliseconds since 1970 UTC.
 */
import { normalize, signed } from './angle.ts';
import { ayanamsha } from './ayanamsha.ts';
import { daysAt, realSun } from './clock.ts';
import {
  EARTH_DIAMETER, GREATEST_NATI, LAMBANA_NADIS, MAHAYUGA_CIVIL_DAYS, MOON_DIAMETER, RADIUS, SINE_OF_OBLIQUITY, SUN_DIAMETER, YOJANAS_PER_MINUTE,
} from './constants.ts';
import { grahas } from './grahas.ts';
import { longitudes } from './longitudes.ts';
import type { Method } from './method.ts';

const DAY = 86_400_000;
const NADI = DAY / 60;
const RAD = Math.PI / 180;
const sin = (degrees: number) => Math.sin(degrees * RAD);
const cos = (degrees: number) => Math.cos(degrees * RAD);
const angleOf = (y: number, x: number) => Math.atan2(y, x) / RAD;

/** From one new or full Moon to the next, in days, and how fast the Moon leaves the Sun. */
const MONTH = 29.530588;
const LEAD = 360 / MONTH;

export interface Eclipse {
  readonly of: 'moon' | 'sun';
  /** When it begins, is greatest and ends. */
  readonly first: number;
  readonly middle: number;
  readonly last: number;
  /** When the whole disc goes under and comes out, if it does. */
  readonly whole: readonly [from: number, to: number] | undefined;
  /** Widths of the Moon and of the Sun, or of the Earth's shadow where the Moon crosses it. */
  readonly moon: number;
  readonly other: number;
  /** The greatest part of the width covered. More than 1 when the shadow has room to spare. */
  readonly covered: number;
  /** The Moon's centre from that of the shadow or the Sun, eastward and northward along the Sun's path. */
  readonly offset: (instant: number) => readonly [east: number, north: number];
}

/** What the covering body does to the disc at one moment: the part of the width covered. */
export function coveredAt(eclipse: Eclipse, instant: number): number {
  const { of, moon, other, offset } = eclipse;
  return Math.max(0, ((moon + other) / 2 - Math.hypot(...offset(instant))) / (of === 'moon' ? moon : other));
}

/** The part of the face covered at one moment, 0 to 1: where the two circles overlap. */
export function areaCovered({ of, moon, other, offset }: Eclipse, instant: number): number {
  const [disc, over] = of === 'moon' ? [moon / 2, other / 2] : [other / 2, moon / 2];
  const apart = Math.hypot(...offset(instant));
  if (apart >= disc + over) return 0;
  if (apart <= Math.abs(disc - over)) return Math.min(1, (over / disc) ** 2);
  const slice = (r: number, s: number) => {
    const half = Math.acos((apart ** 2 + r ** 2 - s ** 2) / (2 * apart * r));
    return r ** 2 * (half - Math.sin(half) * Math.cos(half));
  };
  return (slice(disc, over) + slice(over, disc)) / (Math.PI * disc ** 2);
}

/** The moments when the Moon stands so many degrees ahead of the Sun. */
function* syzygies(lead: 0 | 180, from: number, to: number, method: Method): Generator<number> {
  const short = (instant: number) => {
    const { moon, sun } = longitudes(daysAt(instant, method), method);
    return lead - (moon - sun);
  };
  let near = from + (normalize(short(from)) / LEAD) * DAY;
  for (; near < to + DAY; near += MONTH * DAY) {
    let at = near;
    for (let i = 0; i < 25; i++) at += (signed(short(at)) / LEAD) * DAY;
    if (at >= from && at < to) yield at;
    near = at;
  }
}

/** True daily motions at a moment. */
function motions(instant: number, method: Method): { readonly sun: number; readonly moon: number } {
  const [a, b] = [-DAY / 8, DAY / 8].map((d) => longitudes(daysAt(instant + d, method), method));
  if (!a || !b) throw new Error('No longitudes');
  return { sun: signed(b.sun - a.sun) * 240, moon: signed(b.moon - a.moon) * 240 };
}

const meanMotion = (revolutions: number) => (revolutions * 21_600) / MAHAYUGA_CIVIL_DAYS;

const moonLatitude = (instant: number, method: Method) => grahas(daysAt(instant, method), method).moon.latitude * 60;

/** Long enough for either body to be clear of the other. */
const CLEAR = 5 * 3_600_000;

/** What both kinds share, once the sizes are known. `late` is by how much parallax brings a moment forward. */
function eclipse(of: 'moon' | 'sun', syzygy: number, middle: number, moon: number, other: number, speed: number, northAt: (instant: number) => number, late: (instant: number) => number): Eclipse | undefined {
  const north = Math.abs(northAt(middle));
  const covered = ((moon + other) / 2 - north) / (of === 'moon' ? moon : other);
  if (covered <= 0) return undefined;
  const offset: Eclipse['offset'] = (instant) => [(speed * (instant - syzygy + late(instant))) / DAY, northAt(instant)];
  // iv. 12-15, v. 13-17: the moment when the centres are so far apart, with the latitude and the parallax
  // of that moment itself. The text repeats its reckoning until it settles there.
  const contact = (distance: number, side: -1 | 1) => {
    let [near, far] = [middle, middle + side * CLEAR];
    while (Math.abs(far - near) > 1) {
      const between = (near + far) / 2;
      if (Math.hypot(...offset(between)) < distance) near = between;
      else far = between;
    }
    return near;
  };
  const [touch, room] = [(moon + other) / 2, (of === 'moon' ? other - moon : moon - other) / 2];
  return {
    of, first: contact(touch, -1), middle, last: contact(touch, 1), moon, other, covered, offset,
    whole: room > north ? [contact(room, -1), contact(room, 1)] : undefined,
  };
}

/** Eclipses of the Moon with their full Moon in a span of time. They are the same from everywhere. */
export function lunarEclipses(from: number, to: number, method: Method): Eclipse[] {
  const { sun: sunTurns, moon: moonTurns } = method.revolutions;
  const found: Eclipse[] = [];
  for (const full of syzygies(180, from, to, method)) {
    const speed = motions(full, method);
    // iv. 1-3: the discs grow with the true motion.
    const moon = (MOON_DIAMETER * speed.moon) / meanMotion(moonTurns) / YOJANAS_PER_MINUTE;
    const sun = (SUN_DIAMETER * speed.sun) / meanMotion(sunTurns);
    // iv. 4-5: the Earth's shadow where the Moon passes.
    const shadow = ((EARTH_DIAMETER * speed.moon) / meanMotion(moonTurns) - ((sun - EARTH_DIAMETER) * MOON_DIAMETER) / SUN_DIAMETER) / YOJANAS_PER_MINUTE;
    const one = eclipse('moon', full, full, moon, shadow, speed.moon - speed.sun, (t) => moonLatitude(t, method), () => 0);
    if (one) found.push(one);
  }
  return found;
}

export interface Parallax {
  /** v. 7-8: how much earlier the Moon seems to meet the Sun, in milliseconds. More than 0 while the Sun is in the east. */
  readonly lambana: number;
  /** v. 10-12: how far the Moon seems pushed northward, in minutes of arc. */
  readonly nati: number;
  /** Of the Sun, in degrees above the horizon. */
  readonly altitude: number;
}

/** Chapter v: how far the Moon seems shifted against the Sun for someone at a place. */
export function solarParallax(instant: number, latitude: number, longitude: number, method: Method): Parallax {
  const slope = SINE_OF_OBLIQUITY / RADIUS;
  const [sinE, cosE] = [slope, Math.sqrt(1 - slope ** 2)];
  const days = daysAt(instant, method);
  const sun = longitudes(days, method).sun + ayanamsha(days);
  const ascension = angleOf(sin(sun) * cosE, cos(sun));
  // The Sun's hour by its own clock at the place, which the text takes from the shadow of a gnomon.
  const real = realSun(instant);
  const hour = (instant / DAY) * 360 + 180 + longitude + real.level - angleOf(sin(real.longitude) * cos(23.44), cos(real.longitude));
  const middle = ascension + hour;
  // v. 3-6: the points of the ecliptic on the meridian and rising.
  const meridian = angleOf(sin(middle), cos(middle) * cosE);
  const rising = angleOf(cos(middle), -(sin(middle) * cosE + Math.tan(latitude * RAD) * sinE));
  const udaya = (sin(rising) * sinE) / cos(latitude);
  const south = latitude - Math.asin(sin(meridian) * sinE) / RAD;
  const madhya = sin(south);
  const drkkshepa = Math.sqrt(Math.max(0, madhya ** 2 - (madhya * udaya) ** 2));
  const drggati = Math.sqrt(1 - drkkshepa ** 2);
  const declination = Math.asin(sin(sun) * sinE);
  return {
    lambana: sin(signed(sun - meridian)) * LAMBANA_NADIS * drggati * NADI,
    nati: -Math.sign(south) * drkkshepa * GREATEST_NATI,
    altitude: Math.asin(sin(latitude) * Math.sin(declination) + cos(latitude) * Math.cos(declination) * cos(hour)) / RAD,
  };
}

/** Eclipses of the Sun with their new Moon in a span of time, for a place where the Sun is up in some part of them. */
export function solarEclipses(from: number, to: number, latitude: number, longitude: number, method: Method): Eclipse[] {
  const { sun: sunTurns, moon: moonTurns } = method.revolutions;
  const found: Eclipse[] = [];
  for (const meeting of syzygies(0, from, to, method)) {
    // Farther than this from the node, no place on Earth would do.
    if (Math.abs(moonLatitude(meeting, method)) > 110) continue;
    const parallax = (t: number) => solarParallax(t, latitude, longitude, method);
    const speed = motions(meeting, method);
    const moon = (MOON_DIAMETER * speed.moon) / meanMotion(moonTurns) / YOJANAS_PER_MINUTE;
    // iv. 2: the Sun as it would be at the distance of the Moon.
    const sun = (((SUN_DIAMETER * speed.sun) / meanMotion(sunTurns)) * sunTurns) / moonTurns / YOJANAS_PER_MINUTE;
    // v. 9: again and again, until it stays the same.
    let greatest = meeting;
    for (let i = 0; i < 40; i++) greatest = meeting - parallax(greatest).lambana;
    const one = eclipse('sun', meeting, greatest, moon, sun, speed.moon - speed.sun, (t) => moonLatitude(t, method) + parallax(t).nati, (t) => parallax(t).lambana);
    if (one && [one.first, greatest, one.last].some((t) => parallax(t).altitude > 0)) found.push(one);
  }
  return found;
}
