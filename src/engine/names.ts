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
