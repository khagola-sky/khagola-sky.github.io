const TITHIS = [
  'Pratipada', 'Dvitiya', 'Tritiya', 'Chaturthi', 'Panchami', 'Shashthi', 'Saptami',
  'Ashtami', 'Navami', 'Dashami', 'Ekadashi', 'Dvadashi', 'Trayodashi', 'Chaturdashi',
];

const NAKSHATRAS = [
  'Ashvini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra', 'Punarvasu',
  'Pushya', 'Ashlesha', 'Magha', 'Purva Phalguni', 'Uttara Phalguni', 'Hasta', 'Chitra',
  'Svati', 'Vishakha', 'Anuradha', 'Jyeshtha', 'Mula', 'Purva Ashadha', 'Uttara Ashadha',
  'Shravana', 'Dhanishta', 'Shatabhisha', 'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati',
];

/** Name of a tithi numbered 1 to 30 from Shukla Pratipada. */
export function tithiName(number: number): string {
  if (number === 15) return 'Purnima';
  if (number === 30) return 'Amavasya';
  const name = TITHIS[(number - 1) % 15];
  if (name === undefined || number > 30) throw new RangeError('A tithi number runs from 1 to 30.');
  return `${number < 15 ? 'Shukla' : 'Krishna'} ${name}`;
}

/** Name of a nakshatra numbered 1 to 27 from Ashvini. */
export function nakshatraName(number: number): string {
  const name = NAKSHATRAS[number - 1];
  if (name === undefined) throw new RangeError('A nakshatra number runs from 1 to 27.');
  return name;
}

const YOGAS = [
  'Vishkambha', 'Priti', 'Ayushman', 'Saubhagya', 'Shobhana', 'Atiganda', 'Sukarma', 'Dhriti', 'Shula',
  'Ganda', 'Vriddhi', 'Dhruva', 'Vyaghata', 'Harshana', 'Vajra', 'Siddhi', 'Vyatipata', 'Variyan',
  'Parigha', 'Shiva', 'Siddha', 'Sadhya', 'Shubha', 'Shukla', 'Brahma', 'Indra', 'Vaidhriti',
];
/** The seven that take turns, from the second half of the first tithi. */
const MOVABLE = ['Bava', 'Balava', 'Kaulava', 'Taitila', 'Gara', 'Vanija', 'Vishti'];
/** The order of ii. 67. Panjikas in use put Chatushpada before Naga. */
const FIXED: Readonly<Record<number, string>> = { 1: 'Kinstughna', 58: 'Shakuni', 59: 'Naga', 60: 'Chatushpada' };
const RASHIS = [
  'Mesha', 'Vrisha', 'Mithuna', 'Karkata', 'Simha', 'Kanya', 'Tula', 'Vrishchika', 'Dhanu', 'Makara', 'Kumbha', 'Mina',
];

/** Name of a yoga numbered 1 to 27 from Vishkambha. */
export function yogaName(number: number): string {
  const name = YOGAS[number - 1];
  if (name === undefined) throw new RangeError('A yoga number runs from 1 to 27.');
  return name;
}

/** Name of a karana numbered 1 to 60 through the lunar month. */
export function karanaName(number: number): string {
  const name = FIXED[number] ?? MOVABLE[(number - 2) % 7];
  if (name === undefined || number > 60) throw new RangeError('A karana number runs from 1 to 60.');
  return name;
}

/** Name of a rashi numbered 1 to 12 from Mesha. */
export function rashiName(number: number): string {
  const name = RASHIS[number - 1];
  if (name === undefined) throw new RangeError('A rashi number runs from 1 to 12.');
  return name;
}
