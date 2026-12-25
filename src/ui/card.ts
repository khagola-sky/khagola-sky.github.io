import { CONSTELLATIONS } from '../data/constellations.ts';
import { NAMED_STARS } from '../data/stars.ts';
import type { GrahaId, Method } from '../engine/index.ts';
import { ahargana, BURGESS_BIJA, grahas, nakshatraName, tithiAt, tithiName } from '../engine/index.ts';
import { awayFromModern } from '../modern/places.ts';
import type { Sky, Vector } from '../sky/frame.ts';
import { direction, frameAt, nextCrossing, skyAt, starVector } from '../sky/frame.ts';
import type { Target } from '../sky/scene.ts';
import { clockNear, degrees } from './format.ts';
import { grahaName, sanskritName } from './names.ts';

export interface Card {
  readonly title: string;
  readonly kind: string;
  readonly lines: readonly string[];
}

export interface Moment {
  readonly instant: number;
  readonly sky: Sky;
  readonly method: Method;
  readonly latitude: number;
  readonly longitude: number;
}

const POINTS = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'];
const ARC = 360 / 27;

/** Years for one round of the zodiac, from the revolutions in a mahayuga of the text. */
const years = (id: 'mars' | 'jupiter' | 'saturn') => (BURGESS_BIJA.sun / BURGESS_BIJA[id]).toFixed(id === 'mars' ? 1 : 0);

const ABOUT: Readonly<Record<Exclude<GrahaId, 'moon'>, string>> = {
  sun: 'The band across the sky is its path through the year.',
  mercury: 'It never strays far from the Sun, so look for it just after sunset or before sunrise.',
  venus: 'The brightest of the planets. It stays near the Sun, as an evening or a morning star.',
  mars: `The reddish one. It goes round the zodiac in about ${years('mars')} years.`,
  jupiter: `It goes round the zodiac in about ${years('jupiter')} years, so it spends about a year in each rashi.`,
  saturn: `The slowest of the five planets. It goes round the zodiac in about ${years('saturn')} years.`,
  rahu: 'Not a body you can see. It is the point where the Moon’s path crosses the Sun’s going north. Eclipses happen when the Sun and Moon are near it or Ketu.',
  ketu: 'Not a body you can see. It is the point where the Moon’s path crosses the Sun’s going south, always opposite Rahu.',
};

/** Where to look, and when that changes. */
function where(vector: Vector, heightAt: (instant: number) => number, now: number): string {
  const { altitude, azimuth } = direction(vector);
  const point = POINTS[Math.round(azimuth / 45) % 8] ?? '';
  const next = nextCrossing(heightAt, now);
  const change = next ? ` ${next.rising ? 'Rises' : 'Sets'} at ${clockNear(next.instant, now)}.` : '';
  if (altitude < 0) return `Below the horizon now.${change}`;
  const height = altitude > 75 ? 'Almost overhead' : `${String(Math.round(altitude))}° up in the ${point}`;
  return `${height}.${change}`;
}

function graha(id: GrahaId, m: Moment): Card {
  const { sky, instant, method } = m;
  const body = sky.bodies[id];
  const heightAt = (t: number) => skyAt(t, m.latitude, m.longitude, method).bodies[id].vector[1];
  const lines = [where(body.vector, heightAt, instant)];

  let position = `In ${nakshatraName(Math.floor(body.longitude / ARC) + 1)} nakshatra`;
  if (id !== 'sun' && id !== 'moon' && id !== 'rahu' && id !== 'ketu') {
    const later = grahas(ahargana(instant + 43_200_000), method)[id].longitude;
    const back = ((later - body.longitude + 540) % 360) - 180 < 0;
    if (back) position += ', moving backward against the stars (vakri)';
  }
  lines.push(`${position}.`);

  if (id === 'moon') {
    const elongation = body.longitude - sky.bodies.sun.longitude;
    const lit = Math.round((50 * (1 - Math.cos((elongation * Math.PI) / 180))));
    lines.push(`${String(lit)}% lit, in the tithi ${tithiName(tithiAt(instant, method).number)}. It crosses one nakshatra in about a day.`);
  } else lines.push(ABOUT[id]);

  const away = awayFromModern(id, instant, body.longitude + sky.ayanamsha, body.latitude);
  if (away !== undefined) lines.push(`Placed by the Surya Siddhanta. Modern astronomy puts it ${away.toFixed(1)}° away.`);
  const sanskrit = sanskritName(id);
  return { title: grahaName(id), kind: sanskrit || 'Node of the Moon', lines };
}

/** The constellation whose figure passes through a named star. */
export function constellationOf(star: number): number {
  const [, ra = 0, dec = 0] = NAMED_STARS[star] ?? [];
  return CONSTELLATIONS.findIndex(([, , , lines]) =>
    lines.some((line) => line.some((value, i) => i % 2 === 0 && Math.abs(value - ra) < 0.3 && Math.abs((line[i + 1] ?? 99) - dec) < 0.3)));
}

function fixed(ra: number, dec: number, m: Moment): string {
  const heightAt = (t: number) => starVector(ra, dec, frameAt(t, m.latitude, m.longitude))[1];
  return where(starVector(ra, dec, m.sky), heightAt, m.instant);
}

/** What to say about something in the sky. */
export function describe(target: Target, m: Moment): Card {
  if (target.kind === 'graha') return graha(target.id, m);
  const { index } = target;
  if (target.kind === 'star') {
    const [name = '', ra = 0, dec = 0, magnitude = 0] = NAMED_STARS[index] ?? [];
    const figure = CONSTELLATIONS[constellationOf(index)]?.[0];
    return {
      title: name,
      kind: 'Star',
      lines: [
        fixed(ra, dec, m),
        `${figure ? `In the constellation ${figure}. ` : ''}Magnitude ${magnitude.toFixed(1).replace('-', '−')}; the lower the number, the brighter the star.`,
      ],
    };
  }
  if (target.kind === 'constellation') {
    const [name = '', ra = 0, dec = 0] = CONSTELLATIONS[index] ?? [];
    return { title: name, kind: 'Constellation', lines: [fixed(ra, dec, m), 'One of the 88 constellations of modern astronomy.'] };
  }
  const here = Object.entries(m.sky.bodies).filter(([, b]) => Math.floor(b.longitude / ARC) === index).map(([id]) => grahaName(id as GrahaId));
  return {
    title: nakshatraName(index + 1),
    kind: 'Nakshatra',
    lines: [
      `Number ${String(index + 1)} of 27, from ${degrees(index * ARC)} to ${index === 26 ? '360°00′' : degrees((index + 1) * ARC)} on the Sun’s path.`,
      here.length > 0 ? `In it now: ${here.join(', ')}.` : 'None of the nine grahas is in it now.',
    ],
  };
}
