import { ABHIJIT, nakshatraTradition } from '../data/traditions.ts';
import type { GrahaId, Method, TextStar } from '../engine/index.ts';
import { daysAt, DEFAULT_METHOD, grahas, TEXT_STARS, tithiAt } from '../engine/index.ts';
import { isDrik } from './system.ts';
import type { Sky, Vector } from '../sky/frame.ts';
import { direction, frameAt, nextCrossing, skyAt, STAR_NAMES, starVector } from '../sky/frame.ts';
import type { Target } from '../sky/scene.ts';
import type { Facts } from './facts.ts';
import { nakshatraFacts } from './facts.ts';
import { clockNear, degrees } from './format.ts';
import { englishName, grahaDevanagari, grahaName, nakshatraDevanagari, nakshatraName, starDevanagari, tithiName } from './names.ts';
import { bengali, t, verseNumber } from './text.ts';
import type { Verse } from './verses.ts';
import { EIGHT_MOTIONS, FORMS, POLE_STARS, RAHU, REVATI, REVOLUTIONS, SLOW, SWIFT, WIND } from './verses.ts';

export interface Card {
  readonly title: string;
  readonly devanagari: string;
  readonly kind: string;
  readonly lines: readonly string[];
  readonly facts?: Facts;
  readonly verse?: Verse;
  /** Something more to do from here. */
  readonly action?: { readonly label: string; readonly run: () => void };
  /** What a shared picture says instead of the time and the place. */
  readonly picture?: { readonly title: string; readonly lines: readonly string[] };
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
const years = (id: 'mars' | 'jupiter' | 'saturn') => (DEFAULT_METHOD.revolutions.sun / DEFAULT_METHOD.revolutions[id]).toFixed(id === 'mars' ? 1 : 0);

const ABOUT: Readonly<Record<Exclude<GrahaId, 'moon'>, string>> = {
  sun: t('The band across the sky is its path through the year.'),
  mercury: t('It never strays far from the Sun, so look for it just after sunset or before sunrise.'),
  venus: t('The brightest of the planets. It stays near the Sun, as an evening or a morning star.'),
  mars: t('The reddish one. It goes round the zodiac in about {0} years.', years('mars')),
  jupiter: t('It goes round the zodiac in about {0} years, so it spends about a year in each rashi.', years('jupiter')),
  saturn: t('The slowest of the five planets. It goes round the zodiac in about {0} years.', years('saturn')),
  rahu: t('Not a body you can see. It is the point where the Moon’s path crosses the Sun’s going north. Eclipses happen when the Sun and Moon are near it or Ketu.'),
  ketu: t('Not a body you can see. It is the point opposite Rahu, where the Moon’s path crosses the Sun’s going south. The Surya Siddhanta itself does not use the name Ketu.'),
};

const VERSES: Readonly<Partial<Record<GrahaId, Verse>>> = {
  sun: REVOLUTIONS, moon: SWIFT, mars: WIND, mercury: FORMS, jupiter: SLOW, venus: FORMS, saturn: SLOW, rahu: RAHU,
};

/** Where to look, and when that changes. */
function where(vector: Vector, heightAt: (instant: number) => number, now: number): string {
  const { altitude, azimuth } = direction(vector);
  const point = t(POINTS[Math.round(azimuth / 45) % 8] ?? '');
  const next = nextCrossing(heightAt, now);
  const change = next ? ` ${next.rising ? t('Rises at {0}.', clockNear(next.instant, now)) : t('Sets at {0}.', clockNear(next.instant, now))}` : '';
  if (altitude < 0) return `${t('Below the horizon now.')}${change}`;
  return `${altitude > 75 ? t('Almost overhead.') : t('{0}° up in the {1}.', Math.round(altitude), point)}${change}`;
}

function graha(id: GrahaId, m: Moment): Card {
  const { sky, instant, method } = m;
  const body = sky.bodies[id];
  const heightAt = (t: number) => skyAt(t, m.latitude, m.longitude, method).bodies[id].vector[1];
  const lines = [where(body.vector, heightAt, instant)];

  const inside = nakshatraName(Math.floor(body.longitude / ARC) + 1);
  let position = t('In {0} nakshatra.', inside);
  let verse = VERSES[id];
  if (id !== 'sun' && id !== 'moon' && id !== 'rahu' && id !== 'ketu') {
    const later = grahas(daysAt(instant + 43_200_000, method), method)[id].longitude;
    if (((later - body.longitude + 540) % 360) - 180 < 0) {
      position = t('In {0} nakshatra, moving backward against the stars (vakra).', inside);
      verse = EIGHT_MOTIONS;
    }
  }
  lines.push(position);

  if (id === 'moon') {
    const elongation = body.longitude - sky.bodies.sun.longitude;
    const lit = Math.round((50 * (1 - Math.cos((elongation * Math.PI) / 180))));
    lines.push(t('{0}% lit, in the tithi {1}. It crosses one nakshatra in about a day.', lit, tithiName(tithiAt(instant, method).number)));
  } else lines.push(ABOUT[id]);
  if (isDrik(method)) {
    const [x, y, z] = body.vector;
    const [a, b, c] = skyAt(instant, m.latitude, m.longitude, DEFAULT_METHOD).bodies[id].vector;
    const apart = Math.acos(Math.min(1, a * x + b * y + c * z)) * (180 / Math.PI);
    lines.push(t('The Surya Siddhanta puts it {0}° from here.', apart.toFixed(1)));
  }
  const node = id === 'rahu' || id === 'ketu';
  return { title: grahaName(id), devanagari: grahaDevanagari(id), kind: node ? t('Node of the Moon') : bengali ? '' : englishName(id), lines, ...(verse && { verse }) };
}

const degreesOf = (value: number) => degrees(Math.abs(value)).replace(/°(00|০০)′/, '°');

function placeInText({ longitude, latitude, verse }: TextStar): string {
  const [at, from, away] = [verseNumber(verse), degreesOf(longitude), degreesOf(latitude)];
  if (latitude === 0) return t('The Surya Siddhanta ({0}) places it at {1}, on the Sun’s path itself.', at, from);
  return latitude > 0
    ? t('The Surya Siddhanta ({0}) places it at {1}, {2} north of the Sun’s path.', at, from, away)
    : t('The Surya Siddhanta ({0}) places it at {1}, {2} south of the Sun’s path.', at, from, away);
}

function star(index: number, m: Moment): Card {
  const name = STAR_NAMES[index] ?? '';
  const title = t(name);
  const given = TEXT_STARS[index];
  const heightAt = (t: number) => starVector(index, m.sky, frameAt(t, m.latitude, m.longitude))[1];
  const up = where(starVector(index, m.sky, m.sky), heightAt, m.instant);
  const real = m.method.ephemeris?.starNames[index];
  if (!given) {
    return {
      title, devanagari: starDevanagari(name), kind: t('Pole star'),
      lines: [up, real ? t('Shown at the real star: {0}. The whole sky turns about a point beside it.', t(real)) : t('The whole sky turns about this point. The site puts it exactly at the pole, as the verse has it.')], verse: POLE_STARS,
    };
  }
  const { nakshatra } = given;
  const told = nakshatra ? nakshatraTradition(nakshatra) : name === 'Abhijit' ? ABHIJIT : undefined;
  return {
    title,
    devanagari: nakshatra ? nakshatraDevanagari(nakshatra) : starDevanagari(name),
    kind: nakshatra ? t('Junction star of the nakshatra') : t('Star'),
    lines: [up, ...(real ? [t('Shown at the real star: {0}. Burgess takes it to be the one meant by the text.', t(real))] : []), placeInText(given), ...(name === 'Abhijit' ? [t('A 28th nakshatra, outside the 27 equal parts.')] : [])],
    ...(told && { facts: nakshatraFacts(told) }),
    ...(name === 'Revati' && { verse: REVATI }),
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
    kind: t('Nakshatra {0} of 27', index + 1),
    lines: [
      t('From {0} to {1} on the Sun’s path.', degrees(index * ARC), index === 26 ? '360°00′' : degrees((index + 1) * ARC)),
      here.length > 0 ? t('In it now: {0}.', here.join(', ')) : t('None of the nine grahas is in it now.'),
    ],
    facts: nakshatraFacts(nakshatraTradition(index + 1)),
    ...(index === 26 && { verse: REVATI }),
  };
}
