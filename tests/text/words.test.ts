import { globSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ABHIJIT, nakshatraTradition, tithiTradition } from '../../src/data/traditions.ts';
import { CITIES } from '../../src/data/cities.ts';
import { REAL_STARS } from '../../src/data/real-stars.ts';
import { DRIK } from '../../src/modern/drik.ts';
import { GRAHAS, karanaName, nakshatraName, rashiName, REVOLUTION_SETS, tithiName, yogaName } from '../../src/engine/index.ts';
import { STAR_NAMES } from '../../src/sky/frame.ts';
import { bengaliPage, textsOf } from '../../src/text/page.ts';
import { BENGALI_MONTHS, ENGLISH_MONTHS } from '../../src/ui/format.ts';
import { WORDS } from '../../src/text/words-bn.ts';

const upTo = (count: number) => Array.from({ length: count }, (_, i) => i + 1);
const missing = (keys: readonly string[]) => [...new Set(keys)].filter((key) => WORDS[key] === undefined);

describe('the Bengali word list', () => {
  it('has everything the code says', () => {
    const said = globSync('src/{ui,data,sky,cosmos}/*.ts').concat('src/main.ts').flatMap((file) =>
      [...readFileSync(file, 'utf8').matchAll(/(?<![\w.])t\('((?:[^'\\]|\\.)*)'/g)].map((m) => (m[1] ?? '').replace(/\\'/g, "'")));
    expect(said.length).toBeGreaterThan(100);
    expect(missing(said)).toEqual([]);
  });

  it('has everything in index.html, and makes a page of it', () => {
    const html = readFileSync('index.html', 'utf8');
    expect(missing(textsOf(html))).toEqual([]);
    const page = bengaliPage(html, '/assets/bn.js');
    expect(page).toContain('<html lang="bn">');
    expect(page.indexOf('/assets/bn.js')).toBeLessThan(page.indexOf('/src/main.ts'));
    expect(page).toContain('<a id="language" href="/" lang="en" hreflang="en">English</a>');
    // The rules of the page stay as they were.
    const policy = /<meta http-equiv="Content-Security-Policy"[^>]*>/;
    expect(policy.exec(page)?.[0]).toBe(policy.exec(html)?.[0]);
  });

  it('has every name', () => {
    expect(missing([
      DRIK.ephemeris?.name ?? '',
      ...REAL_STARS.map(([, name]) => name).filter((name) => name.includes(',')),
      ...upTo(30).flatMap((n) => tithiName(n).split(' ').map((w) => `tithi: ${w}`)),
      ...upTo(27).flatMap((n) => [nakshatraName(n), `yoga: ${yogaName(n)}`]),
      ...upTo(12).flatMap((n) => [`month: ${BENGALI_MONTHS[n - 1] ?? ''}`, ENGLISH_MONTHS[n - 1] ?? '']),
      ...upTo(60).map(karanaName), ...upTo(12).map(rashiName), ...STAR_NAMES, ...REVOLUTION_SETS.map((s) => s.name), ...CITIES.map(([name]) => name),
    ])).toEqual([]);
    expect(GRAHAS).toHaveLength(9);
  });

  it('has the names of the nine lands of Jambudvipa', () => {
    expect(missing(['Kimpurusha', 'Hari', 'Ilavrita', 'Ramyaka', 'Hiranmaya', 'Kuru', 'Ketumala', 'Bhadrashva'])).toEqual([]);
  });

  it('has everything the old books say', () => {
    const told = [...upTo(27).map(nakshatraTradition), ABHIJIT];
    expect(missing([
      ...told.flatMap(({ deity, figure, name }) => [deity, figure, ...(name ? [name] : [])]),
      ...told.map(({ source }) => source).filter((s) => !s.startsWith('From Burgess')),
      ...upTo(30).map(tithiTradition).flatMap(({ deity, group }) => [deity, group]),
    ])).toEqual([]);
  });

  it('keeps every place to fill in, and writes no Latin digits', () => {
    for (const [english, bengali] of Object.entries(WORDS)) {
      const slots = (text: string) => (text.match(/\{\d\}/g) ?? []).sort();
      expect(slots(bengali), english).toEqual(slots(english));
      expect(bengali.replace(/\{\d\}/g, ''), english).not.toMatch(/\d/);
    }
  });
});
