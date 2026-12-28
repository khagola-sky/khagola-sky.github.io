import { describe, expect, it } from 'vitest';
import { DEFAULT_METHOD, nakshatraAt } from '../../src/engine/index.ts';
import { monthStart } from '../../src/panjika/bengali-date.ts';
import { tithiRuns } from '../../src/panjika/lunar-month.ts';
import { dayBySunrise } from '../../src/panjika/risen.ts';
import { birthdayOf, birthdaysFrom, birthTithis, dayOfTithi } from '../../src/panjika/tithi-birthday.ts';

const DAY = 86_400_000;
const M = DEFAULT_METHOD;
const KAMARPUKUR = { latitude: 22.91, longitude: 87.65 };
const KOLKATA = { latitude: 22.57, longitude: 88.36 };
const iso = (day: number | undefined) => (day === undefined ? undefined : new Date(day * DAY).toISOString().slice(0, 10));
const birth = (at: string, where = KOLKATA) => {
  const instant = Date.parse(at);
  return birthTithis(instant, instant, dayBySunrise(instant, where.latitude, where.longitude), M);
};

/**
 * Birth tithis as Ramakrishna Math, Kamarpukur keeps them, from its lists of
 * celebrations for 2026-27 and 2025-26. They go by the Vishuddha Siddhanta
 * panjika, which uses modern places, so a day may differ now and then.
 */
const KEPT = `
1 5 2026-04-21 2025-05-02, 1 15 2026-05-01 2025-05-12, 3 15 2026-07-29 2025-07-10, 3 28 2026-08-10 2025-07-22,
4 15 2026-08-28 2025-08-09, 4 29 2026-09-10 2025-08-22, 5 24 2026-10-04 2025-09-15, 5 30 2026-10-10 2025-09-21,
7 12 2026-11-21 2025-11-02, 7 14 2026-11-23 2025-11-04, 8 9 2026-12-18 2025-11-29, 8 22 2026-12-30 2025-12-11,
8 26 2027-01-03 2025-12-15, 9 6 2027-01-14 2025-12-26, 9 14 2027-01-21 2026-01-02, 9 22 2027-01-28 2026-01-10,
10 2 2027-02-08 2026-01-20, 10 4 2027-02-10 2026-01-22, 10 15 2027-02-20 2026-02-01, 11 2 2027-03-10 2026-02-19,
11 15 2027-03-22 2026-03-03, 11 19 2027-03-26 2026-03-07`.trim().split(/,\s*/).map((s) => s.split(' '));

describe('tithi birthdays', () => {
  it('knows the tithis of well-known births', () => {
    // Sri Ramakrishna, Swami Vivekananda and Sri Sarada Devi, whose tithis are in the lists above.
    expect(birth('1836-02-17T23:20:00Z', KAMARPUKUR)).toMatchObject([{ number: 2, lunar: { month: 11, adhika: false } }]);
    expect(birth('1863-01-12T00:40:00Z')).toMatchObject([{ number: 22, lunar: { month: 9, adhika: false } }]);
    expect(birth('1853-12-22T14:00:00Z')).toMatchObject([{ number: 22, lunar: { month: 8, adhika: false } }]);
  });

  it('gives the days that Ramakrishna Math keeps, but for two of 44', () => {
    const missed: unknown[] = [];
    for (const [month, number, ...days] of KEPT) {
      for (const [i, day] of days.entries()) {
        const { lunar } = birthdayOf({ number: Number(number), nakshatra: undefined, lunar: { month: Number(month), adhika: false }, bengali: 1 }, 1433 - i, KAMARPUKUR, M);
        if (iso(lunar.day) !== day) missed.push([day, iso(lunar.day)]);
      }
    }
    expect(missed).toEqual([['2026-04-21', '2026-04-22'], ['2027-01-28', '2027-01-29']]);
  });

  it('takes the day at whose sunrise the tithi runs, over ten years of one tithi', () => {
    let [none, one, two, others] = [0, 0, 0, 0];
    for (const number of [2, 9, 22, 28]) {
      for (const run of tithiRuns(number, Date.UTC(2020, 0, 1), Date.UTC(2030, 0, 1), M)) {
        const { day, sunrises, other } = dayOfTithi(run, 5, KOLKATA, M);
        const at = (instant: number) => dayBySunrise(instant, KOLKATA.latitude, KOLKATA.longitude);
        // Running at a day's sunrise is to have begun the day before and to end on it or later.
        if (sunrises > 0) expect(at(run.start) < day && at(run.end - 1) >= day).toBe(true);
        else expect([day, other]).toEqual([at(run.start), undefined]);
        if (sunrises === 0) none++;
        else if (sunrises === 1) one++;
        else two++;
        if (other !== undefined) {
          others++;
          expect(other).toBe(day - 1);
        }
      }
    }
    expect(one).toBeGreaterThan(400);
    expect(Math.min(none, two, others)).toBeGreaterThan(5);
  });

  it('follows the nakshatra of birth by the Dharmasindhu, and otherwise the 96 minutes', () => {
    const at = (instant: number) => dayBySunrise(instant, KOLKATA.latitude, KOLKATA.longitude);
    let [short, followed] = [0, 0];
    for (const run of tithiRuns(9, Date.UTC(2020, 0, 1), Date.UTC(2030, 0, 1), M)) {
      const plain = dayOfTithi(run, undefined, KOLKATA, M);
      if (plain.sunrises !== 1) continue;
      const brief = at(run.end - 1 - 96 * 60_000) < plain.day;
      expect(plain.other).toBe(brief ? plain.day - 1 : undefined);
      if (brief) short++;
      // The nakshatra as the tithi begins, if it is over before the sunrise, is met on the first day alone.
      const first = nakshatraAt(run.start, M).number;
      let change = run.start;
      while (change < run.end && nakshatraAt(change, M).number === first) change += 60_000;
      if (change < run.end && at(change) < plain.day) {
        followed++;
        expect(dayOfTithi(run, first, KOLKATA, M).other).toBe(plain.day - 1);
      }
    }
    expect(short).toBeGreaterThan(2);
    expect(followed).toBeGreaterThan(20);
  });

  it('gives a Bengali month one day, or two, or none', () => {
    const counts = [0, 0, 0];
    const [of] = birth('1990-08-15T10:00:00Z');
    if (!of) throw new Error('No tithi');
    for (let year = 1400; year < 1500; year++) {
      const { bengali } = birthdayOf(of, year, KOLKATA, M);
      counts[bengali.length] = (counts[bengali.length] ?? 0) + 1;
      for (const { day } of bengali) expect(day >= monthStart(year, of.bengali, M) && day < monthStart(year, of.bengali + 1, M)).toBe(true);
    }
    expect(counts[1]).toBeGreaterThan(80);
    expect(counts[2]).toBeGreaterThan(0);
    expect(counts).toHaveLength(3);
  });

  it('lists the years to come in order, with the last that has passed', () => {
    const [of] = birth('1996-08-14T03:20:00+05:30');
    if (!of) throw new Error('No tithi');
    const today = Date.UTC(2026, 11, 27) / DAY;
    const { past, coming } = birthdaysFrom(of, today, 10, KOLKATA, M);
    expect(coming).toHaveLength(10);
    expect(past?.year).toBe((coming[0]?.year ?? 0) - 1);
    for (const [i, { lunar }] of coming.entries()) if (i > 0) expect(lunar.day).toBeGreaterThan((coming[i - 1]?.lunar.day ?? 0) + 340);
  });

  it('gives each tithi of a day without a time, and its nakshatra only if there was one', () => {
    const from = Date.parse('1990-08-15T00:00:00+05:30');
    const all = birthTithis(from, from + DAY, Date.UTC(1990, 7, 15) / DAY, M);
    expect(all.length).toBe(2);
    expect((all[0]?.number ?? 0) % 30 + 1).toBe(all[1]?.number);
    for (const { nakshatra } of all) expect(nakshatra === undefined || (nakshatra >= 1 && nakshatra <= 27)).toBe(true);
  });
});
