/**
 * What two old books say of the nakshatras and tithis. Read on page images: see docs/SOURCES.md.
 * Spellings follow the rest of the site. Where a book gives nothing, there is nothing here.
 */
import { t } from '../ui/text.ts';

export interface Tradition {
  readonly deity: string;
  readonly figure: string;
  readonly name?: string;
  readonly source: string;
}

const burgess = (page: string) => t('From Burgess’s notes (1860), p. {0}, not from the verses.', page);

/** The dictionary explains the word Phalguni, but not why the nakshatra has it. */
const PHALGUNI_SOURCE = 'The name is from Monier-Williams’s dictionary (1899), p. 718. The rest is from Burgess’s notes (1860), p. 333-334.';
const PHALGUNI = 'The word means “reddish, red”. The books read do not say why these stars have it';

type Row = readonly [deity: string, figure: string, name: string, page: string];

const ROWS: readonly Row[] = [
  ['The Ashvins', 'A horse’s head', '“The two horsemen”', '327'],
  ['Yama, ruler of the world of departed spirits', 'The yoni', 'From bhar, “carry”. An older form means “bearer away”', '328'],
  ['Agni, god of fire', 'A razor, or a flame', 'Doubtful. Perhaps from kart, “cut”', '328'],
  ['Prajapati, lord of created beings', 'A wagon, or a temple', '“Ruddy”, from the colour of its chief star', '329'],
  ['Soma, the Moon', 'An antelope’s head', '“Antelope’s head”', '329'],
  ['Rudra, the storm-god', 'A gem', '“Moist”', '330'],
  ['Aditi, mother of the Adityas', 'A house', 'From punar, “again”, and vasu, “good, brilliant”', '330-331'],
  ['Brihaspati, priest and teacher of the gods', 'A crescent, or an arrow', 'From push, “nourish, thrive”', '331'],
  ['The serpents (sarpas)', 'A wheel', '“Entwiner, embracer”', '332'],
  ['The Fathers (pitris)', 'A house', '“Mighty”', '332'],
  ['Bhaga, one of the Adityas', 'A couch or bed', PHALGUNI, '333-334'],
  ['Aryaman, one of the Adityas', 'A couch or bed', PHALGUNI, '333-334'],
  ['Savitar, the Sun', 'A hand', '“Hand”', '334'],
  ['Tvashtar, the shaper', 'A pearl, or a lamp', '“Brilliant”', '334'],
  ['Vayu', 'A coral bead, gem or pearl', 'Said to mean “sword”', '335'],
  ['Indra and Agni', 'A decorated gateway (torana)', '“Having spreading branches”', '335-336'],
  ['Mitra, one of the Adityas', 'A row, perhaps of oblations', '“Success”', '336'],
  ['Indra, god of the clear sky', 'A ring, or an ear-ring', '“Oldest”', '336-337'],
  ['Nirriti, “calamity”', 'A lion’s tail', '“Root”', '337-338'],
  ['The waters (apas)', 'A bed or couch, or an elephant’s tusk', '“Former”, and “unsubdued”', '338-339'],
  ['The collective gods (vishve devas)', 'A bed or couch, or an elephant’s tusk', '“Latter”, and “unsubdued”', '338-339'],
  ['Vishnu', 'Three footsteps, for the three steps of Vishnu', '“Hearing, ear”', '340'],
  ['The Vasus', 'A drum', 'From dhanin, “wealthy”', '340'],
  ['Varuna, god of the waters', 'A circle', '“Having a hundred physicians”', '341'],
  ['Aja Ekapat, the “one-footed goat”', 'A couch or bed, or a two-faced figure', '“Former”, with bhadra, “beautiful, happy”, and pada, “foot”', '341-343'],
  ['Ahi Budhnya, the “bottom-snake”', 'Twins or a two-faced figure, or a couch or bed', '“Latter”, with bhadra, “beautiful, happy”, and pada, “foot”', '341-343'],
  ['Pushan, the prosperer', 'A drum', '“Wealthy, abundant”', '343'],
];

const tradition = ([deity, figure, name, page]: Row, source = burgess(page)): Tradition => ({ deity: t(deity), figure: t(figure), source: t(source), ...(name && { name: t(name) }) });

/** Where Burgess gives nothing, one part comes from another book. */
const SOURCES: Readonly<Record<number, string>> = {
  11: PHALGUNI_SOURCE,
  12: PHALGUNI_SOURCE,
  15: 'The deity is from the Taittiriya Sanhita iv. 4. 10, tr. Keith (1914), p. 349. The rest is from Burgess’s notes (1860), p. 335.',
};

export function nakshatraTradition(number: number): Tradition {
  const row = ROWS[number - 1];
  if (!row) throw new RangeError('A nakshatra number runs from 1 to 27.');
  return tradition(row, SOURCES[number]);
}

export const ABHIJIT: Tradition = tradition(['Brahma', 'A triangle', '“Conquering”', '339']);

const LORDS = [
  'Brahma', 'Vidhata', 'Hari', 'Yama', 'The Moon', 'Subrahmanya', 'Indra', 'The Vasus',
  'The serpents (sarpas)', 'Dharma', 'Shiva', 'Savitar', 'Manmatha', 'Kali', 'The Vishvedevas',
] as const;
const GROUPS = ['Nanda', 'Bhadra', 'Vijaya', 'Rikta', 'Purna'] as const;

export interface TithiTradition {
  readonly deity: string;
  readonly group: string;
  readonly source: string;
}

/** Tithis are numbered 1 to 30. The book numbers the days 1 to 15 and sets only the new-moon day apart. */
export function tithiTradition(number: number): TithiTradition {
  const day = (number - 1) % 15;
  const deity = number === 30 ? 'The Pitris' : LORDS[day];
  const group = GROUPS[day % 5];
  if (deity === undefined || group === undefined || number > 30) throw new RangeError('A tithi number runs from 1 to 30.');
  const halves = number > 15 && number < 30 ? ` ${t('Bhattotpala’s commentary says the dark half has the same lords (ed. Dvivedi, 1897, p. 1163).')}` : '';
  return { deity: t(deity), group: t(group), source: `${t('From the Brihat Samhita of Varahamihira, ch. 99, v. 1-2, tr. Chidambaram Iyer (1885), p. 232.')}${halves}` };
}
