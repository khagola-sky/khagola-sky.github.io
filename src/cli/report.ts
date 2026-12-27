import { parseArgs } from 'node:util';
import {
  ahargana,
  daysAt,
  DEFAULT_METHOD,
  longitudes,
  nakshatraAt,
  nakshatraEnd,
  nakshatraName,
  REVOLUTION_SETS,
  tithiAt,
  tithiEnd,
  tithiName,
} from '../engine/index.ts';

const USAGE = `Usage: npm run sky -- [options]
  --at <time>      ISO time with a zone, such as 2026-12-25T06:00+05:30 (default: now)
  --bija <set>     ${REVOLUTION_SETS.map((s) => s.id).join(' or ')} (default: ${DEFAULT_METHOD.revolutions.id})
  --no-bhujantara  leave out the correction in verse ii. 46
  --tithis <n>     how many tithi end times to list, 1 to 60 (default: 5)
  --help           show this text`;

const IST_MS = 5.5 * 3_600_000;

function ist(instant: number): string {
  const rounded = Math.round(instant / 60_000) * 60_000;
  return new Date(rounded + IST_MS).toISOString().slice(0, 16).replace('T', ' ');
}

function angle(degrees: number): string {
  const minutes = Math.round(degrees * 60) % 21_600;
  return `${String(Math.floor(minutes / 60)).padStart(3)}°${String(minutes % 60).padStart(2, '0')}′`;
}

function parseTime(text: string): number {
  const iso = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2})$/;
  const instant = iso.test(text) ? Date.parse(text) : NaN;
  if (Number.isNaN(instant)) {
    throw new Error(`Cannot read the time "${text}". Give a zone, such as 2026-12-25T06:00+05:30.`);
  }
  return instant;
}

/** Text of the command-line report. Throws an Error with a readable message on bad input. */
export function report(args: string[], now: number): string {
  const { values } = parseArgs({
    args,
    allowNegative: true,
    options: {
      at: { type: 'string' },
      bija: { type: 'string', default: DEFAULT_METHOD.revolutions.id },
      bhujantara: { type: 'boolean', default: DEFAULT_METHOD.bhujantara },
      tithis: { type: 'string', default: '5' },
      help: { type: 'boolean', default: false },
    },
  });
  if (values.help) return USAGE;

  const set = REVOLUTION_SETS.find((s) => s.id === values.bija);
  if (!set) throw new Error(`Unknown bija set "${values.bija}".\n${USAGE}`);
  const fromSunrise = set === DEFAULT_METHOD.revolutions;
  const method = { revolutions: set, bhujantara: values.bhujantara, fromSunrise };
  const count = Number(values.tithis);
  if (!Number.isInteger(count) || count < 1 || count > 60) {
    throw new Error('--tithis must be a whole number from 1 to 60.');
  }
  const instant = values.at === undefined ? now : parseTime(values.at);

  const days = ahargana(instant);
  const place = longitudes(daysAt(instant, method), method);
  const tithi = tithiAt(instant, method);
  const nakshatra = nakshatraAt(instant, method);

  const lines = [
    `Time            ${ist(instant)} IST`,
    `Revolutions     ${set.name}`,
    `Bhujantara      ${method.bhujantara ? 'applied' : 'not applied'}`,
    `Counted from    ${fromSunrise ? 'sunrise at Kolkata, as the Gupta Press panjika does' : 'midnight at Ujjain'}`,
    `Ahargana        ${String(Math.floor(days))} days since the Kali epoch`,
    '',
    'Sidereal longitude   mean      true',
    `  Sun             ${angle(place.meanSun)}   ${angle(place.sun)}`,
    `  Moon            ${angle(place.meanMoon)}   ${angle(place.moon)}`,
    '',
    `Tithi           ${String(tithi.number)} ${tithiName(tithi.number)}, ends ${ist(tithiEnd(instant, method))} IST`,
    `Nakshatra       ${String(nakshatra.number)} ${nakshatraName(nakshatra.number)}, ends ${ist(nakshatraEnd(instant, method))} IST`,
    '',
    'Tithi end times (IST)',
  ];
  let t = instant;
  for (let i = 0; i < count; i++) {
    const { number } = tithiAt(t, method);
    t = tithiEnd(t, method);
    lines.push(`  ${String(number).padStart(2)}  ${ist(t)}  ${tithiName(number)}`);
  }
  lines.push('', 'Calculated by the Surya Siddhanta.');
  if (fromSunrise) lines.push('Tithi times were within 8 minutes of a printed Gupta Press panjika (1989-90).');
  lines.push('For vrata and puja, follow your own panjika.');
  return lines.join('\n');
}
