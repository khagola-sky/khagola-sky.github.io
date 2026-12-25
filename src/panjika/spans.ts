import type { Division, Method } from '../engine/index.ts';
import {
  karanaAt, karanaEnd, moonRashiAt, moonRashiEnd, nakshatraAt, nakshatraEnd, tithiAt, tithiEnd, yogaAt, yogaEnd,
} from '../engine/index.ts';

export type LimbKind = 'tithi' | 'nakshatra' | 'yoga' | 'karana' | 'rashi';

const LIMBS: Readonly<Record<LimbKind, readonly [at: (t: number, m: Method) => Division, end: (t: number, m: Method) => number]>> = {
  tithi: [tithiAt, tithiEnd],
  nakshatra: [nakshatraAt, nakshatraEnd],
  yoga: [yogaAt, yogaEnd],
  karana: [karanaAt, karanaEnd],
  rashi: [moonRashiAt, moonRashiEnd],
};

export interface Span {
  readonly number: number;
  readonly end: number;
}

/** Each tithi, nakshatra and so on that runs between two instants, in order, with its end. */
export function spans(kind: LimbKind, from: number, to: number, method: Method): Span[] {
  const [at, end] = LIMBS[kind];
  const found: Span[] = [];
  for (let t = from; t < to;) {
    const next = end(t, method);
    found.push({ number: at(t, method).number, end: next });
    t = next;
  }
  return found;
}
