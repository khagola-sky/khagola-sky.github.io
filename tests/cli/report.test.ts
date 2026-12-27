import { describe, expect, it } from 'vitest';
import { report } from '../../src/cli/report.ts';

const NOW = Date.parse('2026-12-25T06:00+05:30');

describe('command-line report', () => {
  it('names the active set and carries the notice', () => {
    expect(report([], NOW)).toContain('With bija, as in the Gupta Press panjika');
    expect(report(['--bija', 'plain'], NOW)).toContain('Plain Surya Siddhanta (no bija)');
    expect(report([], NOW)).toContain('within 8 minutes of a printed Gupta Press panjika (1989-90).\nFor vrata and puja, follow your own panjika.');
    expect(report(['--bija', 'plain'], NOW)).not.toContain('within 8 minutes');
  });

  it('says whether bhujantara is applied', () => {
    expect(report([], NOW)).toMatch(/Bhujantara +applied/);
    expect(report(['--no-bhujantara'], NOW)).toMatch(/Bhujantara +not applied/);
  });

  it('reads --at with its zone and lists the tithis asked for', () => {
    const text = report(['--at', '2026-12-25T00:30Z', '--tithis', '3'], 0);
    expect(text).toContain('2026-12-25 06:00 IST');
    expect(text.match(/^ {2}\d\d {2}2026-/gm)).toHaveLength(3);
  });

  it('refuses a time without a zone, an unknown set and a bad count', () => {
    expect(() => report(['--at', '2026-12-25T06:00'], NOW)).toThrow('Give a zone');
    expect(() => report(['--bija', 'other'], NOW)).toThrow('Unknown bija set');
    expect(() => report(['--tithis', '0'], NOW)).toThrow('whole number');
  });
});
