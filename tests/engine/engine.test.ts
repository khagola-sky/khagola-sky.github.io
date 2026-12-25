import { describe, expect, it } from 'vitest';
import {
  ahargana,
  ayanamsha,
  BURGESS_BIJA,
  longitudes,
  nakshatraAt,
  nakshatraEnd,
  nakshatraName,
  PLAIN,
  REVOLUTION_SETS,
  tithiAt,
  tithiEnd,
  tithiName,
} from '../../src/engine/index.ts';
import type { Method } from '../../src/engine/index.ts';
import { normalize, signed } from '../../src/engine/angle.ts';
import {
  MAHAYUGA_CIVIL_DAYS,
  MOON_MANDA_EPICYCLE,
  RADIUS,
  SUN_MANDA_EPICYCLE,
  YEARS_FROM_CREATION_TO_KALI,
} from '../../src/engine/constants.ts';
import { mandaCorrection } from '../../src/engine/manda.ts';
import { arcOfJya, jya } from '../../src/engine/sine.ts';

const plain: Method = { revolutions: PLAIN, bhujantara: false };
const bija: Method = { revolutions: BURGESS_BIJA, bhujantara: false };

const DAY = 86_400_000;
const START = Date.parse('2026-01-01T00:00Z');

describe('angles', () => {
  it('reduces to one turn', () => {
    expect(normalize(-30)).toBe(330);
    expect(normalize(720)).toBe(0);
    expect(normalize(-1e-20)).toBe(0);
    expect(signed(350)).toBe(-10);
  });
});

describe('ahargana', () => {
  it('starts at midnight at Ujjain on 18 February 3102 BCE (Julian)', () => {
    // The same day in the Gregorian calendar is 23 January -3101.
    const midnightUjjain = Date.parse('-003101-01-23T00:00Z') - (75.77 / 360) * DAY;
    expect(ahargana(midnightUjjain + 1)).toBeCloseTo(0, 6);
  });

  it('gives the right weekday, counting from a Friday', () => {
    // 25 December 2026 and 1 January 2027 are Fridays.
    expect(Math.floor(ahargana(Date.parse('2026-12-25T12:00+05:30'))) % 7).toBe(0);
    expect(Math.floor(ahargana(Date.parse('2027-01-02T12:00+05:30'))) % 7).toBe(1);
  });

  it('refuses invalid times and times before the epoch', () => {
    expect(() => ahargana(NaN)).toThrow(RangeError);
    expect(() => ahargana(Date.parse('-004000-01-01T00:00Z'))).toThrow(RangeError);
  });
});

describe('sine table', () => {
  it('stays within 1 minute of the true sine at the table steps, and within 4 between them', () => {
    for (let d = 0; d <= 360; d += 0.25) {
      const error = Math.abs(jya(d) - RADIUS * Math.sin((d * Math.PI) / 180));
      expect(error).toBeLessThan(d % 3.75 === 0 ? 1 : 4);
    }
  });

  it('is undone by the arc', () => {
    for (let d = -90; d <= 90; d += 0.5) expect(arcOfJya(jya(d))).toBeCloseTo(d, 9);
    expect(() => arcOfJya(RADIUS + 1)).toThrow(RangeError);
  });
});

describe('manda correction', () => {
  it('has the largest value the odd epicycle allows', () => {
    // By hand: 3438 x 13°40′ / 360 = 130.52′, and 3438 x 31°40′ / 360 = 302.42′ of sine,
    // whose arc in the table is 225′ + 225 x 77.42 / 224 = 302.76′.
    expect(mandaCorrection(0, 90, SUN_MANDA_EPICYCLE) * 60).toBeCloseTo(130.52, 2);
    expect(mandaCorrection(0, 90, MOON_MANDA_EPICYCLE) * 60).toBeCloseTo(302.76, 1);
  });

  it('vanishes at the apogee and perigee, and pulls towards the apogee', () => {
    expect(mandaCorrection(50, 50, MOON_MANDA_EPICYCLE)).toBe(0);
    expect(mandaCorrection(230, 50, MOON_MANDA_EPICYCLE)).toBeCloseTo(0, 12);
    expect(mandaCorrection(0, 40, MOON_MANDA_EPICYCLE)).toBeGreaterThan(0);
    expect(mandaCorrection(80, 40, MOON_MANDA_EPICYCLE)).toBeLessThan(0);
  });
});

describe('longitudes', () => {
  it('starts the Sun and Moon at 0° and the Moon\'s apogee at 90°, in every set', () => {
    for (const set of REVOLUTION_SETS) {
      const start = longitudes(0, { revolutions: set, bhujantara: false });
      expect(start.meanSun).toBe(0);
      expect(start.meanMoon).toBe(0);
      expect(start.moonApogee).toBe(90);
      // The same starting places must follow from the count of years since creation.
      const turns = (revolutions: number) => ((YEARS_FROM_CREATION_TO_KALI * revolutions) / 4_320_000) % 1;
      expect(turns(set.sun)).toBe(0);
      expect(turns(set.moon)).toBe(0);
      expect(turns(set.moonApogee)).toBe(0.25);
    }
  });

  it('returns the mean bodies to their start after a mahayuga', () => {
    const end = longitudes(MAHAYUGA_CIVIL_DAYS, bija);
    expect(signed(end.meanSun)).toBeCloseTo(0, 4);
    expect(signed(end.meanMoon)).toBeCloseTo(0, 4);
  });

  it('puts the Sun\'s apogee near 77°18′ in 2026', () => {
    expect(longitudes(ahargana(START), plain).sunApogee).toBeCloseTo(77.295, 2);
  });
});

describe("Burgess's worked examples for 1 January 1860", () => {
  // docs/SOURCES.md, "Worked examples to test against". Independent of the prototype.
  const days = 1_811_945;
  const dms = (signs: number, d: number, m: number, s = 0) => signs * 30 + d + m / 60 + s / 3600;
  const arcseconds = (a: number, b: number) => Math.abs(signed(a - b)) * 3600;

  it('counts the same days from the Kali epoch', () => {
    const midnightUjjain = Date.parse('1860-01-01T00:00Z') - (75.77 / 360) * DAY;
    expect(ahargana(midnightUjjain)).toBeCloseTo(days, 6);
  });

  it('gives his mean places at Ujjain midnight within 2 seconds of arc', () => {
    for (const [method, apogee] of [[plain, dms(10, 9, 42, 26)], [bija, dms(10, 8, 3, 13)]] as const) {
      const place = longitudes(days, method);
      expect(arcseconds(place.meanSun, dms(8, 17, 48, 7))).toBeLessThan(2);
      expect(arcseconds(place.meanMoon, dms(11, 15, 23, 24))).toBeLessThan(2);
      expect(arcseconds(place.moonApogee, apogee)).toBeLessThan(2);
    }
  });

  it('gives his true places at Washington midnight within 1 minute of arc', () => {
    const place = longitudes(days + (10 * 3600 + 11 * 60 + 19) / 86_400, plain);
    expect(arcseconds(place.sunApogee, dms(2, 17, 17, 24))).toBeLessThan(2);
    expect(arcseconds(place.sun, dms(8, 18, 15))).toBeLessThan(60);
    expect(arcseconds(place.moon, dms(11, 17, 39))).toBeLessThan(60);
  });
});

describe('ayanamsha', () => {
  const at = (date: string) => ayanamsha(ahargana(Date.parse(date)));

  it('matches the value the Uttaradi Math panchanga prints for mid-December 2026', () => {
    // 22°54′55″, docs/SOURCES.md, "Visible sky".
    expect(Math.abs(at('2026-12-16T00:00Z') - (22 + 54 / 60 + 55 / 3600)) * 3600).toBeLessThan(5);
  });

  it('is zero in 499 CE, grows by 54″ a year, and never passes 27°', () => {
    expect(at('0499-03-21T00:00Z')).toBeCloseTo(0, 1);
    expect((at('2026-01-01T00:00Z') - at('1926-01-01T00:00Z')) * 36).toBeCloseTo(54, 1);
    for (let year = 0; year < 7200; year += 50) {
      expect(Math.abs(ayanamsha(year * 365.2587565))).toBeLessThanOrEqual(27);
    }
    expect(ayanamsha(1800 * 365.2587565)).toBeCloseTo(-27, 3);
  });
});

describe('bhujantara', () => {
  const on: Method = { revolutions: PLAIN, bhujantara: true };

  it('moves the Moon by its daily motion in the time the Sun takes to turn through its equation', () => {
    // 1 October: the Sun's equation is close to its greatest, -2°10′, and the Moon moves 12° to 15° a day.
    const days = ahargana(Date.parse('2026-10-01T00:00Z'));
    const without = longitudes(days, plain);
    const withIt = longitudes(days, on);
    const equation = signed(without.sun - without.meanSun);
    expect(equation).toBeLessThan(-2);
    const moonShift = signed(withIt.moon - without.moon);
    expect(moonShift / (equation / 360)).toBeGreaterThan(11.5);
    expect(moonShift / (equation / 360)).toBeLessThan(15);
    expect(signed(withIt.sun - without.sun) / (equation / 360)).toBeCloseTo(1, 1);
  });

  it('leaves the mean places alone', () => {
    const days = ahargana(START);
    const { meanSun, meanMoon, sunApogee, moonApogee } = longitudes(days, plain);
    expect(longitudes(days, on)).toMatchObject({ meanSun, meanMoon, sunApogee, moonApogee });
  });
});

describe('tithi and nakshatra', () => {
  // docs/PLAN.md, M1: output of an independent rough prototype, IST. A sanity check, not truth.
  it.each([
    [16, '2026-12-25T05:23', '2026-12-25T05:40'],
    [17, '2026-12-26T03:02', '2026-12-26T03:18'],
    [18, '2026-12-27T00:46', '2026-12-27T01:01'],
    [19, '2026-12-27T22:40', '2026-12-27T22:53'],
    [20, '2026-12-28T20:47', '2026-12-28T20:59'],
  ])('ends tithi %i within 2 minutes of the prototype', (number, bijaTime, plainTime) => {
    for (const [method, text] of [[bija, bijaTime], [plain, plainTime]] as const) {
      const expected = Date.parse(`${text}+05:30`);
      const during = expected - 6 * 3_600_000;
      expect(tithiAt(during, method).number).toBe(number);
      expect(Math.abs(tithiEnd(during, method) - expected)).toBeLessThan(2 * 60_000);
    }
  });

  it.each(
    REVOLUTION_SETS.flatMap((revolutions) =>
      [false, true].map((bhujantara) => [revolutions.id, bhujantara, { revolutions, bhujantara }] as const),
    ),
  )(
    'runs through every tithi and nakshatra in order for a year (%s, bhujantara %s)',
    (_id, _bhujantara, method) => {
      for (const [at, end, count] of [[tithiAt, tithiEnd, 30], [nakshatraAt, nakshatraEnd, 27]] as const) {
        let t = START;
        while (t < START + 366 * DAY) {
          const now = at(t, method);
          const next = end(t, method);
          expect(next).toBeGreaterThan(t);
          expect((next - t) / 3_600_000).toBeLessThan(28);
          expect(at(next - 1, method).number).toBe(now.number);
          expect(at(next, method).number).toBe((now.number % count) + 1);
          t = next;
        }
      }
    },
  );

  it('averages the synodic month that the revolutions imply', () => {
    let t = tithiEnd(START, plain);
    const first = t;
    for (let i = 0; i < 30 * 235; i++) t = tithiEnd(t, plain);
    // 235 months is close to 19 years, so the Sun's correction cancels but the Moon's does not quite.
    const month = (t - first) / DAY / 235;
    expect(Math.abs(month - MAHAYUGA_CIVIL_DAYS / (PLAIN.moon - PLAIN.sun))).toBeLessThan(1 / 235);
  });

  it('names them', () => {
    expect([1, 15, 16, 26, 30].map(tithiName)).toEqual([
      'Shukla Pratipada', 'Purnima', 'Krishna Pratipada', 'Krishna Ekadashi', 'Amavasya',
    ]);
    expect([nakshatraName(1), nakshatraName(27)]).toEqual(['Ashvini', 'Revati']);
    for (const bad of [0, 31]) expect(() => tithiName(bad)).toThrow(RangeError);
    for (const bad of [0, 28]) expect(() => nakshatraName(bad)).toThrow(RangeError);
  });
});
