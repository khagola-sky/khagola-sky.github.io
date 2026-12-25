/** A named set of revolutions in a mahayuga, before or after bija correction. */
export interface RevolutionSet {
  readonly id: string;
  /** Name to show to people. Any output must say which set is in use. */
  readonly name: string;
  readonly sun: number;
  readonly moon: number;
  readonly moonApogee: number;
}

/** The Surya Siddhanta's own numbers. */
export const PLAIN: RevolutionSet = {
  id: 'plain',
  name: 'Plain Surya Siddhanta (no bija)',
  sun: 4_320_000,
  moon: 57_753_336,
  moonApogee: 488_203,
};

/** For the Sun and Moon, this set changes only the Moon's apogee. */
export const BURGESS_BIJA: RevolutionSet = {
  ...PLAIN,
  id: 'burgess',
  name: 'Bija from Burgess (1860), after Bentley',
  moonApogee: 488_199,
};

export const REVOLUTION_SETS: readonly RevolutionSet[] = [BURGESS_BIJA, PLAIN];
