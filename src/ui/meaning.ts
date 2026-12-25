import { nakshatraTradition, tithiTradition } from '../data/traditions.ts';
import { nakshatraDevanagari, nakshatraName, tithiDevanagari, tithiName } from './names.ts';
import { t } from './text.ts';
import { clock, degrees, shortDate, toMinute } from './format.ts';
import type { Facts } from './facts.ts';
import { nakshatraFacts, tithiFacts } from './facts.ts';
import type { Segment } from './tape.ts';

export interface Meaning {
  readonly title: string;
  readonly devanagari: string;
  readonly from: string;
  readonly to: string;
  readonly length: string;
  /** What old books say of it. */
  readonly facts: Facts;
  /** What this one measures, then what the word means. */
  readonly text: readonly string[];
}

function when(instant: number): string {
  const at = toMinute(instant);
  return `${shortDate(at)}, ${clock(at)}`;
}

function length(ms: number): string {
  const minutes = Math.round(ms / 60_000);
  return t('{0} h {1} min', Math.floor(minutes / 60), minutes % 60);
}

/** What a part of the time strip signifies, as far as the calculation goes. */
export function meaning({ kind, number, start, end }: Segment): Meaning {
  const times = { from: when(start), to: when(end), length: length(toMinute(end) - toMinute(start)) };
  if (kind === 'tithi') {
    const half =
      number === 15 ? t('It ends at full moon.')
      : number === 30 ? t('It ends at new moon.')
      : number < 15 ? t('Shukla is the bright half of the month, while the Moon grows.')
      : t('Krishna is the dark half of the month, while the Moon shrinks.');
    return {
      ...times,
      title: tithiName(number),
      devanagari: tithiDevanagari(number),
      facts: tithiFacts(tithiTradition(number)),
      text: [
        `${t('Tithi {0} of the 30 in a lunar month. During it the Moon goes from {1}° to {2}° ahead of the Sun.', number, (number - 1) * 12, number * 12)} ${half}`,
        t('A tithi is the time the Moon takes to gain 12° on the Sun. The two do not move at a steady speed, so some tithis are longer than others, and one can begin at any hour.'),
      ],
    };
  }
  const arc = 360 / 27;
  return {
    ...times,
    title: nakshatraName(number),
    devanagari: nakshatraDevanagari(number),
    facts: nakshatraFacts(nakshatraTradition(number)),
    text: [
      t('Nakshatra {0} of 27. During it the Moon goes from {1} to {2} along the sidereal zodiac.', number, degrees((number - 1) * arc), number === 27 ? '360°00′' : degrees(number * arc)),
      t('The nakshatras are 27 equal parts of the Sun’s path, 13°20′ each. The strip shows which one the Moon is in. It crosses one in about a day.'),
    ],
  };
}
