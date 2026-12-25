/**
 * Verses of the Surya Siddhanta in Burgess's translation of 1860. The words
 * were read on page images and are listed, with pages, in docs/SOURCES.md.
 * Marks of italics and his accents on Sanskrit words are left out, and "…"
 * shows where part of a verse is not given.
 */
import { t } from './text.ts';

export interface Verse {
  readonly text: string;
  readonly source: string;
}

// The verse of the opening, i. 10, is in index.html, so that it shows before any code has loaded.
export const SWIFT: Verse = { text: t('One which moves swiftly passes through them in a short time…'), source: 'i. 27' };
export const SLOW: Verse = { text: t('…one which moves slowly, in a long time.'), source: 'i. 27' };
export const REVOLUTIONS: Verse = { text: t('From the number of their revolutions is derived their daily motion…'), source: 'i. 26' };
export const FORMS: Verse = {
  text: t('Forms of Time, of invisible shape, stationed in the zodiac (bhagana), called the conjunction (sighrocca), apsis (mandocca), and node (pata), are causes of the motion of the planets.'),
  source: 'ii. 1',
};
export const WIND: Verse = {
  text: t('…being drawn away forward and backward, they proceed by a varying motion.'),
  source: 'ii. 3',
};
export const EIGHT_MOTIONS: Verse = {
  text: t('The motion of the planets is of eight kinds: retrograde (vakra), somewhat retrograde (anuvakra), transverse (kutila), slow (manda), very slow (mandatara), even (sama); also, very swift (sighratara), and swift (sighra).'),
  source: 'ii. 12',
};
export const RAHU: Verse = {
  text: t('In like manner, also, the node, Rahu, by its proper force, causes the deviation in latitude (vikshepa) of the moon and the other planets, northward and southward, from their point of declination (apakrama).'),
  source: 'ii. 6',
};
export const REVATI: Verse = {
  text: t('By their movement, the revolution is accounted complete at the end of the asterism Revati.'),
  source: 'i. 27',
};
export const POLE_STARS: Verse = {
  text: t('In both directions from Meru are two pole-stars (dhruvatara), fixed in the midst of the sky…'),
  source: 'xii. 43',
};
