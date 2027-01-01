/** Sets the eclipses of the Surya Siddhanta beside the real ones. */
import type { Eclipse, Method } from '../engine/index.ts';
import { lunarEclipses, solarEclipses } from '../engine/eclipse.ts';
import type { RealEclipse } from '../modern/eclipse.ts';
import { realLunar, realSolar, realSolarAnywhere } from '../modern/eclipse.ts';

const DAY = 86_400_000;

/** At least one of the two is there. */
export interface Grahan {
  readonly of: 'moon' | 'sun';
  readonly text: Eclipse | undefined;
  readonly real: RealEclipse | undefined;
  /** Whether the real Sun is eclipsed that day for somewhere else on Earth. */
  readonly elsewhere: boolean;
}

/** The moment to go by: the Surya Siddhanta's, or else the real one. */
export const middleOf = ({ text, real }: Grahan): number => text?.middle ?? real?.middle ?? NaN;

/** Whether the two agree that there is an eclipse. The faint outer shadow does not count as one. */
export type Agreement = 'both' | 'text' | 'real';
export const agreement = ({ text, real }: Grahan): Agreement => (!text ? 'real' : real && real.kind !== 'faint' ? 'both' : 'text');

/** Every eclipse that either finds in a span of time, in order. Those of the Sun are for one place. */
export function grahans(from: number, to: number, latitude: number, longitude: number, method: Method): Grahan[] {
  // One that falls just inside for the one and just outside for the other must not be cut in two.
  const [early, late] = [from - DAY, to + DAY];
  const anywhere = realSolarAnywhere(early, late);
  const pair = (of: 'moon' | 'sun', texts: readonly Eclipse[], reals: readonly RealEclipse[]): Grahan[] => {
    const near = (a: number, b: number) => Math.abs(a - b) < DAY;
    return [
      ...texts.map((text): Grahan => ({
        of, text, real: reals.find((r) => near(r.middle, text.middle)),
        elsewhere: of === 'sun' && anywhere.some((at) => near(at, text.middle)),
      })),
      ...reals.filter((r) => r.kind !== 'faint' && !texts.some((x) => near(x.middle, r.middle)))
        .map((real): Grahan => ({ of, text: undefined, real, elsewhere: of === 'sun' })),
    ];
  };
  return [
    ...pair('moon', lunarEclipses(early, late, method), realLunar(early, late, latitude, longitude)),
    ...pair('sun', solarEclipses(early, late, latitude, longitude, method), realSolar(early, late, latitude, longitude)),
  ].filter((g) => middleOf(g) >= from && middleOf(g) < to).sort((a, b) => middleOf(a) - middleOf(b));
}
