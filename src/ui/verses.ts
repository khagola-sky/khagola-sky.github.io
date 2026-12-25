/**
 * Verses of the Surya Siddhanta in Burgess's translation of 1860. The words
 * were read on page images and are listed, with pages, in docs/SOURCES.md.
 * Marks of italics and his accents on Sanskrit words are left out, and "…"
 * shows where part of a verse is not given.
 */
export interface Verse {
  readonly text: string;
  readonly source: string;
}

export const TIME: Verse = {
  text: 'Time is the destroyer of the worlds; another Time has for its nature to bring to pass.',
  source: 'Surya Siddhanta i. 10',
};
export const SWIFT: Verse = { text: 'One which moves swiftly passes through them in a short time…', source: 'i. 27' };
export const SLOW: Verse = { text: '…one which moves slowly, in a long time.', source: 'i. 27' };
export const REVOLUTIONS: Verse = { text: 'From the number of their revolutions is derived their daily motion…', source: 'i. 26' };
export const FORMS: Verse = {
  text: 'Forms of Time, of invisible shape, stationed in the zodiac (bhagana), called the conjunction (sighrocca), apsis (mandocca), and node (pata), are causes of the motion of the planets.',
  source: 'ii. 1',
};
export const WIND: Verse = {
  text: '…being drawn away forward and backward, they proceed by a varying motion.',
  source: 'ii. 3',
};
export const EIGHT_MOTIONS: Verse = {
  text: 'The motion of the planets is of eight kinds: retrograde (vakra), somewhat retrograde (anuvakra), transverse (kutila), slow (manda), very slow (mandatara), even (sama); also, very swift (sighratara), and swift (sighra).',
  source: 'ii. 12',
};
export const RAHU: Verse = {
  text: 'In like manner, also, the node, Rahu, by its proper force, causes the deviation in latitude (vikshepa) of the moon and the other planets, northward and southward, from their point of declination (apakrama).',
  source: 'ii. 6',
};
export const REVATI: Verse = {
  text: 'By their movement, the revolution is accounted complete at the end of the asterism Revati.',
  source: 'i. 27',
};
export const POLE_STARS: Verse = {
  text: 'In both directions from Meru are two pole-stars (dhruvatara), fixed in the midst of the sky…',
  source: 'xii. 43',
};
