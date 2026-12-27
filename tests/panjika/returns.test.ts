import { describe, expect, it } from 'vitest';
import type { Method } from '../../src/engine/index.ts';
import { daysAt, DEFAULT_METHOD, grahas } from '../../src/engine/index.ts';
import type { Counted, Return } from '../../src/panjika/returns.ts';
import { closest, FASTEST, findReturns, rashisAt, unsure } from '../../src/panjika/returns.ts';

const DAY = 86_400_000;
const FROM = Date.UTC(1600, 0, 2);
const TO = Date.UTC(2400, 11, 30);
const TONIGHT = Date.parse('2026-12-27T14:00Z');

function all(instant: number, method: Method = DEFAULT_METHOD, leftOut: readonly Counted[] = []): Return[] {
  const search = findReturns(instant, method, FROM, TO, leftOut);
  for (;;) {
    const step = search.next();
    if (step.done) return step.value;
  }
}
const dates = (found: readonly Return[]) => found.map(({ instant }) => new Date(instant).toISOString().slice(0, 10));

describe('the search', () => {
  const samples = [DEFAULT_METHOD].map((method) => {
    const days = Array.from({ length: Math.floor((TO - FROM) / DAY) }, (_, i) => grahas(daysAt(FROM + i * DAY, method), method));
    return { method, days };
  });

  it('never skips a day: Jupiter and Saturn are always slower than it reckons with', () => {
    for (const { days } of samples) {
      for (const id of ['jupiter', 'saturn'] as const) {
        let most = 0;
        for (let i = 1; i < days.length; i++) {
          const moved = Math.abs((((days[i]?.[id].longitude ?? 0) - (days[i - 1]?.[id].longitude ?? 0) + 540) % 360) - 180);
          if (moved > most) most = moved;
        }
        expect(most).toBeGreaterThan(FASTEST[id] / 2);
        expect(most).toBeLessThan(FASTEST[id]);
      }
    }
  }, 60_000);

  it('finds what a look at every single day finds', () => {
    for (const { method, days } of samples) {
      const rashis = days.map((d) => Object.fromEntries(Object.entries(d).map(([id, p]) => [id, Math.floor(p.longitude / 30) + 1])));
      for (const index of [15_000, 100_003, 155_931, 200_020, 280_000]) {
        const asked = rashis[index] ?? {};
        const matching = rashis.flatMap((r, i) => (r['jupiter'] === asked['jupiter'] && r['saturn'] === asked['saturn'] ? [i] : []));
        const most: number[] = [];
        let end = -Infinity;
        let holds = false;
        const groups: number[][] = [];
        for (const i of matching) {
          if (i - end > 400) groups.push([]);
          groups.at(-1)?.push(i);
          end = i;
        }
        for (const group of groups) {
          holds = (group[0] ?? 0) - 400 <= index && index <= (group.at(-1) ?? 0) + 400;
          if (!holds) most.push(Math.max(...group.map((i) => ['jupiter', 'saturn', 'rahu', 'mars', 'sun', 'venus', 'mercury', 'moon'].filter((id) => rashis[i]?.[id] === asked[id]).length)));
        }
        expect(all(FROM + index * DAY, method).map(({ same }) => same.length)).toEqual(most);
      }
    }
  }, 60_000);

  it('looks at a small part of the days', () => {
    let pauses = 0;
    for (const search = findReturns(TONIGHT, DEFAULT_METHOD, FROM, TO); !search.next().done;) pauses++;
    expect(pauses * 40).toBeLessThan(20_000);
  });
});

describe('the returns of the sky of 27 December 2026', () => {
  const found = all(TONIGHT);

  it('are about 60 years apart, and the best stand in 1967 and 2086', () => {
    expect(found.length).toBeGreaterThan(6);
    const [before, after] = [closest(found.filter((r) => r.instant < TONIGHT), TONIGHT), closest(found.filter((r) => r.instant > TONIGHT), TONIGHT)];
    if (!before || !after) throw new Error('None');
    expect(dates([before, after]).map((d) => d.slice(0, 7))).toEqual(['1967-12', '2086-12']);
    expect(before.same).toEqual(['jupiter', 'saturn', 'sun', 'venus', 'mercury', 'moon']);
  });

  it('say truly which grahas are in the same rashis', () => {
    const asked = rashisAt(TONIGHT, DEFAULT_METHOD);
    for (const { instant, same } of found) {
      const then = rashisAt(instant, DEFAULT_METHOD);
      for (const id of ['jupiter', 'saturn', 'rahu', 'mars', 'sun', 'venus', 'mercury', 'moon'] as const) expect(same.includes(id), id).toBe(then[id] === asked[id]);
      expect(then.ketu === asked.ketu).toBe(same.includes('rahu'));
    }
  });
});

describe('a birth without a time', () => {
  it('leaves out what may have changed its rashi that day', () => {
    // The Moon changes its rashi every two or three days.
    const noons = Array.from({ length: 30 }, (_, i) => Date.UTC(1990, 4, 1 + i, 6, 30));
    const moon = noons.filter((noon) => unsure(noon, DEFAULT_METHOD).includes('moon'));
    expect(moon.length).toBeGreaterThan(9);
    expect(moon.length).toBeLessThan(16);
    const noon = moon[0] ?? 0;
    for (const { same } of all(noon, DEFAULT_METHOD, unsure(noon, DEFAULT_METHOD))) expect(same).not.toContain('moon');
  });
});
