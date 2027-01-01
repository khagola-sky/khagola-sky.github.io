import type { GrahaId } from '../engine/index.ts';
import * as engine from '../engine/index.ts';
import { bengali, named, t } from './text.ts';

const NAMES: Readonly<Record<GrahaId, readonly [english: string, sanskrit: string, devanagari: string]>> = {
  sun: ['Sun', 'Surya', 'सूर्य'],
  moon: ['Moon', 'Chandra', 'चन्द्र'],
  mars: ['Mars', 'Mangala', 'मङ्गल'],
  mercury: ['Mercury', 'Budha', 'बुध'],
  jupiter: ['Jupiter', 'Brihaspati', 'बृहस्पति'],
  venus: ['Venus', 'Shukra', 'शुक्र'],
  saturn: ['Saturn', 'Shani', 'शनि'],
  rahu: ['Rahu', 'Rahu', 'राहु'],
  ketu: ['Ketu', 'Ketu', 'केतु'],
};

export const englishName = (id: GrahaId) => t(NAMES[id][0]);
export const grahaName = (id: GrahaId) => t(NAMES[id][1]);
export const grahaDevanagari = (id: GrahaId) => (bengali ? '' : NAMES[id][2]);

const NAKSHATRAS = [
  'अश्विनी', 'भरणी', 'कृत्तिका', 'रोहिणी', 'मृगशिरा', 'आर्द्रा', 'पुनर्वसु', 'पुष्य', 'आश्लेषा', 'मघा',
  'पूर्वफल्गुनी', 'उत्तरफल्गुनी', 'हस्त', 'चित्रा', 'स्वाती', 'विशाखा', 'अनुराधा', 'ज्येष्ठा', 'मूल', 'पूर्वाषाढा',
  'उत्तराषाढा', 'श्रवण', 'धनिष्ठा', 'शतभिषा', 'पूर्वभाद्रपदा', 'उत्तरभाद्रपदा', 'रेवती',
];
/** The names in Devanagari stand beside the English ones. The Bengali page needs no second script. */
export const nakshatraDevanagari = (number: number) => (bengali ? '' : NAKSHATRAS[number - 1] ?? '');
export const nakshatraName = (number: number) => t(engine.nakshatraName(number));
export const karanaName = (number: number) => t(engine.karanaName(number));
export const rashiName = (number: number) => t(engine.rashiName(number));
export const yogaName = (number: number) => named('yoga', engine.yogaName(number));
export const tithiName = (number: number) => engine.tithiName(number).split(' ').map((word) => named('tithi', word)).join(' ');

const TITHIS = [
  'प्रतिपदा', 'द्वितीया', 'तृतीया', 'चतुर्थी', 'पञ्चमी', 'षष्ठी', 'सप्तमी', 'अष्टमी', 'नवमी', 'दशमी',
  'एकादशी', 'द्वादशी', 'त्रयोदशी', 'चतुर्दशी',
];
export function tithiDevanagari(number: number): string {
  if (bengali) return '';
  if (number === 15) return 'पूर्णिमा';
  if (number === 30) return 'अमावास्या';
  return `${number < 15 ? 'शुक्ल' : 'कृष्ण'} ${TITHIS[(number - 1) % 15] ?? ''}`;
}

/** The stars of chapter viii that belong to no nakshatra of the 27, and the pole star of xii. 43. */
const STARS: Readonly<Record<string, string>> = {
  Abhijit: 'अभिजित्', Agastya: 'अगस्त्य', Mrigavyadha: 'मृगव्याध', Agni: 'अग्नि', Brahmahridaya: 'ब्रह्महृदय',
  Prajapati: 'प्रजापति', Apamvatsa: 'अपांवत्स', Apas: 'आपः', Dhruva: 'ध्रुव',
};
export const starDevanagari = (name: string) => (bengali ? '' : STARS[name] ?? '');

/** What the sky writes beside a star: its name in an Indian script. */
export function starLabel(name: string, nakshatra: number | undefined): string {
  if (nakshatra) return bengali ? nakshatraName(nakshatra) : nakshatraDevanagari(nakshatra);
  return bengali ? t(name) : STARS[name] ?? name;
}

const POINTS = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'];
/** The nearest of the eight directions. */
export const pointName = (azimuth: number) => t(POINTS[Math.round(azimuth / 45) % 8] ?? '');

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
/** Counted from 0 for Sunday. */
export const weekdayName = (number: number) => t(WEEKDAYS[number] ?? '');
