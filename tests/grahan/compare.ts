/** Compares the Surya Siddhanta's eclipses with NASA's catalogue. Run it with `npm run eclipses`. */
import { pathToFileURL } from 'node:url';
import type { Eclipse, Method } from '../../src/engine/index.ts';
import { lunarEclipses, solarEclipses } from '../../src/engine/eclipse.ts';
import { DEFAULT_METHOD, METHODS } from '../../src/engine/index.ts';
import type { RealEclipse } from '../../src/modern/eclipse.ts';
import { realSolar } from '../../src/modern/eclipse.ts';
import { LUNAR, SOLAR } from '../fixtures/nasa-eclipses.ts';

const DAY = 86_400_000;
const MINUTE = 60_000;
export const FROM = Date.UTC(1950, 0, 1);
export const TO = Date.UTC(2050, 0, 1);
export const PLACE = [22.95, 88.43] as const;

const utc = (greatest: string, deltaT: number) => Date.parse(`${greatest}Z`) - deltaT * 1000;
export const nasaLunar = LUNAR.map(([greatest, deltaT, kind, umbral]) => ({ middle: utc(greatest, deltaT), kind, umbral }));
export const nasaSolar = SOLAR.map(([greatest, deltaT, kind]) => ({ middle: utc(greatest, deltaT), kind }));

const near = (a: { readonly middle: number }, b: { readonly middle: number }) => Math.abs(a.middle - b.middle) < DAY;

export interface Comparison<R> {
  readonly found: readonly (readonly [text: Eclipse, real: R])[];
  readonly missed: readonly R[];
  readonly extra: readonly Eclipse[];
}

export function compare<R extends { readonly middle: number }>(texts: readonly Eclipse[], reals: readonly R[]): Comparison<R> {
  const found: (readonly [Eclipse, R])[] = [];
  const missed: R[] = [];
  for (const real of reals) {
    const text = texts.find((t) => near(t, real));
    if (text) found.push([text, real]);
    else missed.push(real);
  }
  return { found, missed, extra: texts.filter((t) => !reals.some((r) => near(t, r))) };
}

export const compareLunar = (method: Method) => compare(lunarEclipses(FROM, TO, method), nasaLunar.filter((e) => e.kind !== 'N'));
/** The catalogue is for the whole Earth, so what one place sees comes from the site's own library. */
export const compareSolar = (method: Method) => compare<RealEclipse>(solarEclipses(FROM, TO, ...PLACE, method), realSolar(FROM, TO, ...PLACE));

/** The Surya Siddhanta's middle less the real one, in minutes. */
export const lateness = ([text, real]: readonly [Eclipse, { readonly middle: number }]) => (text.middle - real.middle) / MINUTE;

const day = (instant: number) => new Date(instant + 5.5 * 3_600_000).toISOString().slice(0, 16).replace('T', ' ');
const sign = (n: number) => (n < 0 ? '' : '+') + n.toFixed(0);
const row = (...cells: (string | number)[]) => `| ${cells.join(' | ')} |`;

function report(method: Method): string {
  const [moon, sun] = [compareLunar(method), compareSolar(method)];
  const spread = (pairs: readonly (readonly [Eclipse, { readonly middle: number }])[]) => {
    const all = pairs.map(lateness).sort((a, b) => a - b);
    return `${sign(all[0] ?? NaN)} to ${sign(all.at(-1) ?? NaN)}, half of them within ${[...all].map(Math.abs).sort((a, b) => a - b)[Math.floor(all.length / 2)]?.toFixed(0) ?? ''}`;
  };
  const wrong = moon.found.filter(([t, r]) => (t.covered >= 1) !== (r.kind === 'T'));
  return [
    `### ${method.revolutions.name}`,
    '',
    row('', 'Real', 'Found', 'Missed', 'Extra', 'Minutes late (+) or early'),
    '|---|---|---|---|---|---|',
    row('Moon', moon.found.length + moon.missed.length, moon.found.length, moon.missed.length, moon.extra.length, spread(moon.found)),
    row('Sun, from Kanchrapara', sun.found.length + sun.missed.length, sun.found.length, sun.missed.length, sun.extra.length, spread(sun.found)),
    '',
    `Moon, total: ${String(moon.found.filter(([, r]) => r.kind === 'T').length + moon.missed.filter((r) => r.kind === 'T').length)} real, ${String(moon.found.filter(([t, r]) => r.kind === 'T' && t.covered >= 1).length)} called total. ${String(wrong.filter(([, r]) => r.kind === 'P').length)} partial ones called total.`,
  ].join('\n');
}

function details(method: Method): string {
  const [moon, sun] = [compareLunar(method), compareSolar(method)];
  const NAMES: Readonly<Record<string, string>> = { T: 'total', P: 'partial', A: 'annular', H: 'hybrid' };
  return [
    '**Moon, found.** Times are Indian, at the greatest. The width covered is a part of the Moon’s.', '',
    row('Real', 'Kind', 'Real width', 'By the text', 'Its width', 'Minutes'), '|---|---|---|---|---|---|',
    ...moon.found.map(([t, r]) => row(day(r.middle), NAMES[r.kind] ?? r.kind, r.umbral.toFixed(2), day(t.middle), t.covered.toFixed(2), sign(lateness([t, r])))),
    '', '**Moon, missed.**', '',
    row('Real', 'Kind', 'Real width'), '|---|---|---|',
    ...moon.missed.map((r) => row(day(r.middle), NAMES[r.kind] ?? r.kind, r.umbral.toFixed(2))),
    '', '**Moon, by the text alone.**', '',
    row('By the text', 'Its width', 'The real Moon that day'), '|---|---|---|',
    ...moon.extra.map((t) => row(day(t.middle), t.covered.toFixed(2), nasaLunar.some((r) => near(t, r)) ? 'only the faint outer shadow' : 'no eclipse at all')),
    '', '**Sun from Kanchrapara, found.** The text gives the width covered, the real figure is the part of the disc.', '',
    row('Real', 'Real disc', 'By the text', 'Its width', 'Minutes'), '|---|---|---|---|---|',
    ...sun.found.map(([t, r]) => row(day(r.middle), r.area.toFixed(2), day(t.middle), t.covered.toFixed(2), sign(lateness([t, r])))),
    '', '**Sun, missed.**', '',
    row('Real', 'Real disc'), '|---|---|',
    ...sun.missed.map((r) => row(day(r.middle), r.area.toFixed(2))),
    '', '**Sun, by the text alone.**', '',
    row('By the text', 'Its width', 'The real Sun that day'), '|---|---|---|',
    ...sun.extra.map((t) => row(day(t.middle), t.covered.toFixed(2), nasaSolar.some((r) => near(t, r)) ? 'eclipsed, but not for Kanchrapara' : 'no eclipse at all')),
  ].join('\n');
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  console.log(METHODS.map(report).join('\n\n'));
  console.log(`\n### Every one, with the numbers the site uses\n`);
  console.log(details(DEFAULT_METHOD));
}
