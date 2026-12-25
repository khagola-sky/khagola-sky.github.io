import { ABHIJIT, nakshatraTradition } from '../data/traditions.ts';
import type { GrahaId, Method, TextStar } from '../engine/index.ts';
import { ahargana, BURGESS_BIJA, grahas, nakshatraName, TEXT_STARS, tithiAt, tithiName } from '../engine/index.ts';
import type { Sky, Vector } from '../sky/frame.ts';
import { direction, frameAt, nextCrossing, skyAt, STAR_NAMES, starVector } from '../sky/frame.ts';
import type { Target } from '../sky/scene.ts';
import type { Facts } from './facts.ts';
import { nakshatraFacts } from './facts.ts';
import { clockNear, degrees } from './format.ts';
import { englishName, grahaDevanagari, grahaName, nakshatraDevanagari, STAR_DEVANAGARI } from './names.ts';
import type { Verse } from './verses.ts';
import { EIGHT_MOTIONS, FORMS, POLE_STARS, RAHU, REVATI, REVOLUTIONS, SLOW, SWIFT, WIND } from './verses.ts';

export interface Card {
  readonly title: string;
  readonly devanagari: string;
  readonly kind: string;
  readonly lines: readonly string[];
  readonly facts?: Facts;
  readonly verse?: Verse;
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
  ketu: 'Not a body you can see. It is the point opposite Rahu, where the Moon’s path crosses the Sun’s going south. The Surya Siddhanta itself does not use the name Ketu.',
};

const VERSES: Readonly<Partial<Record<GrahaId, Verse>>> = {
  sun: REVOLUTIONS, moon: SWIFT, mars: WIND, mercury: FORMS, jupiter: SLOW, venus: FORMS, saturn: SLOW, rahu: RAHU,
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
  let verse = VERSES[id];
  if (id !== 'sun' && id !== 'moon' && id !== 'rahu' && id !== 'ketu') {
    const later = grahas(ahargana(instant + 43_200_000), method)[id].longitude;
    if (((later - body.longitude + 540) % 360) - 180 < 0) {
      position += ', moving backward against the stars (vakra)';
      verse = EIGHT_MOTIONS;
    }
  }
  lines.push(`${position}.`);

  if (id === 'moon') {
    const elongation = body.longitude - sky.bodies.sun.longitude;
    const lit = Math.round((50 * (1 - Math.cos((elongation * Math.PI) / 180))));
    lines.push(`${String(lit)}% lit, in the tithi ${tithiName(tithiAt(instant, method).number)}. It crosses one nakshatra in about a day.`);
  } else lines.push(ABOUT[id]);
  const node = id === 'rahu' || id === 'ketu';
  return { title: grahaName(id), devanagari: grahaDevanagari(id), kind: node ? 'Node of the Moon' : englishName(id), lines, ...(verse && { verse }) };
}

const degreesOf = (value: number) => degrees(Math.abs(value)).replace('°00′', '°');

function placeInText({ longitude, latitude, verse }: TextStar): string {
  const side = latitude === 0 ? 'on the Sun’s path itself' : `${degreesOf(latitude)} ${latitude > 0 ? 'north' : 'south'} of the Sun’s path`;
  return `The Surya Siddhanta (${verse}) places it at ${degreesOf(longitude)}, ${side}.`;
}

function star(index: number, m: Moment): Card {
  const title = STAR_NAMES[index] ?? '';
  const given = TEXT_STARS[index];
  const { ayanamsha } = m.sky;
  const heightAt = (t: number) => starVector(index, ayanamsha, frameAt(t, m.latitude, m.longitude))[1];
  const up = where(starVector(index, ayanamsha, m.sky), heightAt, m.instant);
  if (!given) {
    return {
      title, devanagari: STAR_DEVANAGARI[title] ?? '', kind: 'Pole star',
      lines: [up, 'The whole sky turns about this point. The site puts it exactly at the pole, as the verse has it.'], verse: POLE_STARS,
    };
  }
  const { nakshatra } = given;
  const told = nakshatra ? nakshatraTradition(nakshatra) : title === 'Abhijit' ? ABHIJIT : undefined;
  return {
    title,
    devanagari: nakshatra ? nakshatraDevanagari(nakshatra) : STAR_DEVANAGARI[title] ?? '',
    kind: nakshatra ? 'Junction star of the nakshatra' : 'Star',
    lines: [up, placeInText(given), ...(title === 'Abhijit' ? ['A 28th nakshatra, outside the 27 equal parts.'] : [])],
    ...(told && { facts: nakshatraFacts(told) }),
    ...(title === 'Revati' && { verse: REVATI }),
  };
}

/** What to say about something in the sky. */
export function describe(target: Target, m: Moment): Card {
  if (target.kind === 'graha') return graha(target.id, m);
  const { index } = target;
  if (target.kind === 'star') return star(index, m);
  const here = Object.entries(m.sky.bodies).filter(([, b]) => Math.floor(b.longitude / ARC) === index).map(([id]) => grahaName(id as GrahaId));
  return {
    title: nakshatraName(index + 1),
    devanagari: nakshatraDevanagari(index + 1),
    kind: `Nakshatra ${String(index + 1)} of 27`,
    lines: [
      `From ${degrees(index * ARC)} to ${index === 26 ? '360°00′' : degrees((index + 1) * ARC)} on the Sun’s path.`,
      here.length > 0 ? `In it now: ${here.join(', ')}.` : 'None of the nine grahas is in it now.',
    ],
    facts: nakshatraFacts(nakshatraTradition(index + 1)),
    ...(index === 26 && { verse: REVATI }),
  };
}
