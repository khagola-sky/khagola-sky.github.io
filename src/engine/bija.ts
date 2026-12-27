/** A named set of revolutions in a mahayuga, before or after bija correction. */
export interface RevolutionSet {
  readonly id: string;
  /** Name to show to people. Any output must say which set is in use. */
  readonly name: string;
  readonly sun: number;
  readonly moon: number;
  readonly moonApogee: number;
  /** The Moon's ascending node, Rahu. It moves backwards. */
  readonly moonNode: number;
  /** For Mercury and Venus, the revolutions of the sighra; their mean place is the Sun's. */
  readonly mercury: number;
  readonly venus: number;
  readonly mars: number;
  readonly jupiter: number;
  readonly saturn: number;
}

/** The Surya Siddhanta's own numbers. */
export const PLAIN: RevolutionSet = {
  id: 'plain',
  name: 'Plain Surya Siddhanta (no bija)',
  sun: 4_320_000,
  moon: 57_753_336,
  moonApogee: 488_203,
  moonNode: 232_238,
  mercury: 17_937_060,
  venus: 7_022_376,
  mars: 2_296_832,
  jupiter: 364_220,
  saturn: 146_568,
};

/** What Bengal's Gupta Press panjika uses. The site goes by it. */
export const GUPTA_PRESS_BIJA: RevolutionSet = {
  ...PLAIN,
  id: 'gupta-press',
  name: 'With bija, as in the Gupta Press panjika',
  moonApogee: 488_199,
  moonNode: 232_242,
  mercury: 17_937_076,
  venus: 7_022_364,
  jupiter: 364_212,
  saturn: 146_580,
};

/** The same but for Mercury, which Burgess moves the other way. */
export const BURGESS_BIJA: RevolutionSet = {
  ...GUPTA_PRESS_BIJA,
  id: 'burgess',
  name: 'Bija from Burgess (1860), after Bentley',
  mercury: 17_937_044,
};

export const REVOLUTION_SETS: readonly RevolutionSet[] = [GUPTA_PRESS_BIJA, BURGESS_BIJA, PLAIN];
