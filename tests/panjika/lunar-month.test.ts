import { describe, expect, it } from 'vitest';
import { DEFAULT_METHOD } from '../../src/engine/index.ts';
import { lunarMonth, monthOfBirth, naturalMonth, tithiOf, tithiRuns } from '../../src/panjika/lunar-month.ts';

const DAY = 86_400_000;
const M = DEFAULT_METHOD;

/**
 * The true added months of 1806 to 1900 in Table I of Sewell and Dikshit, The
 * Indian Calendar (1896), pp. xcvi, xcviii and c, read on page images. They are
 * reckoned there by the Surya Siddhanta. Months are counted here from 1 for Vaisakha.
 */
const ADDED = `
1806 4, 1809 3, 1812 1, 1814 5, 1817 4, 1820 2, 1822 6, 1823 12, 1825 4, 1828 3, 1831 1, 1833 5, 1836 3,
1839 2, 1841 6, 1844 4, 1847 2, 1850 1, 1852 5, 1855 3, 1858 2, 1860 6, 1863 4, 1866 2,
1869 1, 1871 5, 1874 3, 1877 2, 1879 6, 1882 4, 1885 2, 1888 12, 1890 5, 1893 3, 1896 2, 1898 6`.trim().split(/,\s*/).map((s) => s.split(' ').map(Number));

function* months(from: number, to: number) {
  for (let at = from; at < to;) {
    const month = lunarMonth(at, M);
    yield month;
    at = month.end + DAY;
  }
}

const added = [...months(Date.UTC(1806, 3, 25), Date.UTC(1900, 11, 1))];

describe('lunar months', () => {
  it('has the same extra months as the table of The Indian Calendar', () => {
    const found = added.filter((m) => m.adhika);
    expect(found.map((m) => [new Date(m.start).getUTCFullYear(), m.month])).toEqual(ADDED);
  });

  it('loses Pausha in the winter of 1822, as that table does', () => {
    const lost = added.filter((m) => m.kshaya);
    expect(lost.map((m) => [new Date(m.start).getUTCFullYear(), m.month])).toEqual([[1822, 8]]);
    // It stands for Agrahayana and Pausha alike.
    const [merged] = lost;
    expect(naturalMonth(1229, 9, M)).toMatchObject({ start: merged?.start, shared: true });
    expect(naturalMonth(1229, 8, M)).toMatchObject({ start: merged?.start, shared: false });
  });

  it('gives the first half of a tithi in a kshaya month to the first month, and the second half to the next', () => {
    const { start, end } = tithiOf(10, lunarMonth(Date.UTC(1822, 11, 25), M), M);
    expect(monthOfBirth(start + (end - start) * 0.3, M)).toMatchObject({ year: 1229, month: 8 });
    expect(monthOfBirth(start + (end - start) * 0.7, M)).toMatchObject({ year: 1229, month: 9 });
  });

  it('takes the natural month, the second of two', () => {
    const { start, twice, shared } = naturalMonth(1433, 2, M);
    expect([twice, shared]).toEqual([true, false]);
    const extra = lunarMonth(start - DAY, M);
    expect(extra).toMatchObject({ adhika: true, month: 2, year: 1433, end: start });
    expect(lunarMonth(start + DAY, M)).toMatchObject({ adhika: false, month: 2, year: 1433 });
  });

  it('names each year the same by either way, and leaves no gap', () => {
    let last = NaN;
    for (const m of months(Date.UTC(2009, 0, 1), Date.UTC(2032, 0, 1))) {
      if (!Number.isNaN(last)) expect(m.start).toBe(last);
      last = m.end;
      if (!m.adhika) expect(naturalMonth(m.year, m.month, M).start).toBe(m.start);
    }
  });

  it('says when the count hangs on some hours', () => {
    const doubtful = Array.from({ length: 480 }, (_, i) => naturalMonth(1400 + Math.floor(i / 12), (i % 12) + 1, M)).filter((m) => m.doubtful).length;
    expect(doubtful).toBeGreaterThan(5);
    expect(doubtful).toBeLessThan(50);
  });

  it('finds every run of a tithi once', () => {
    const runs = tithiRuns(17, Date.UTC(2026, 0, 1), Date.UTC(2027, 0, 1), M);
    expect(runs.length).toBeGreaterThanOrEqual(12);
    for (const [i, { start, end }] of runs.entries()) {
      expect(end - start).toBeGreaterThan(0.8 * DAY);
      expect(end - start).toBeLessThan(1.2 * DAY);
      if (i > 0) expect(start - (runs[i - 1]?.start ?? 0)).toBeGreaterThan(28 * DAY);
    }
  });
});
