/** Compares the engine with published tithi end times. Run it with `npm run compare`. */
import { pathToFileURL } from 'node:url';
import { BURGESS_BIJA, DEFAULT_METHOD, PLAIN, tithiAt, tithiEnd } from '../../src/engine/index.ts';
import type { Method } from '../../src/engine/index.ts';
import { GUPTA_PRESS } from '../fixtures/gupta-press.ts';
import { OCTOBER } from '../fixtures/october-2026.ts';
import { DUBAI, LONDON } from '../fixtures/uttaradi-math.ts';
import type { PrintedTithi } from '../fixtures/uttaradi-math.ts';

export interface Published {
  readonly tithi: number;
  /** Milliseconds since 1970 UTC. */
  readonly end: number;
}

const HOUR = 3_600_000;

function fromGrid(rows: readonly PrintedTithi[], utcOffsetHours: number): Published[] {
  return rows.map(([tithi, date, time]) => {
    const [hours = NaN, minutes = NaN, seconds = 0] = time.split(':').map(Number);
    return { tithi, end: Date.parse(`${date}T00:00Z`) + (hours + minutes / 60 + seconds / 3600 - utcOffsetHours) * HOUR };
  });
}

export const dubai = fromGrid(DUBAI, 4);
export const london = fromGrid(LONDON, 0);
export const guptaPress = fromGrid(GUPTA_PRESS, 5.5);
export const october: Published[] = OCTOBER.map(([tithi, time]) => ({ tithi, end: Date.parse(`${time}+05:30`) }));

/** Published time minus calculated time, in minutes. */
export function difference({ tithi, end }: Published, method: Method): number {
  const during = end - 6 * HOUR;
  const found = tithiAt(during, method).number;
  if (found !== tithi) throw new Error(`Expected tithi ${String(tithi)}, but the engine has ${String(found)}.`);
  return (end - tithiEnd(during, method)) / 60_000;
}

function format(minutes: number): string {
  return (minutes < 0 ? '' : '+') + minutes.toFixed(1);
}

function table(title: string, data: readonly Published[]): string {
  const methods = [
    ...[PLAIN, BURGESS_BIJA].flatMap((revolutions) => [false, true].map((bhujantara) => ({ revolutions, bhujantara }))),
    DEFAULT_METHOD,
  ];
  const rows = data.map((entry) => {
    const ist = new Date(entry.end + 5.5 * HOUR).toISOString().slice(0, 16).replace('T', ' ');
    return `| ${[entry.tithi, ist, ...methods.map((m) => format(difference(entry, m)))].join(' | ')} |`;
  });
  return [
    `### ${title}`,
    '',
    '| Tithi | Published end (IST) | Plain | Plain, bhujantara | Bija | Bija, bhujantara | The site |',
    '|---|---|---|---|---|---|---|',
    ...rows,
  ].join('\n');
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  console.log(
    [table('Dubai edition', dubai), table('London edition', london), table('October 2026, news reports', october), table('Gupta Press, 1989-90', guptaPress)].join('\n\n'),
  );
}
