import type { GrahaId } from '../engine/index.ts';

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

export const englishName = (id: GrahaId) => NAMES[id][0];
export const grahaName = (id: GrahaId) => NAMES[id][1];
export const grahaDevanagari = (id: GrahaId) => NAMES[id][2];

const NAKSHATRAS = [
  'अश्विनी', 'भरणी', 'कृत्तिका', 'रोहिणी', 'मृगशिरा', 'आर्द्रा', 'पुनर्वसु', 'पुष्य', 'आश्लेषा', 'मघा',
  'पूर्वफल्गुनी', 'उत्तरफल्गुनी', 'हस्त', 'चित्रा', 'स्वाती', 'विशाखा', 'अनुराधा', 'ज्येष्ठा', 'मूल', 'पूर्वाषाढा',
  'उत्तराषाढा', 'श्रवण', 'धनिष्ठा', 'शतभिषा', 'पूर्वभाद्रपदा', 'उत्तरभाद्रपदा', 'रेवती',
];
export const nakshatraDevanagari = (number: number) => NAKSHATRAS[number - 1] ?? '';

const TITHIS = [
  'प्रतिपदा', 'द्वितीया', 'तृतीया', 'चतुर्थी', 'पञ्चमी', 'षष्ठी', 'सप्तमी', 'अष्टमी', 'नवमी', 'दशमी',
  'एकादशी', 'द्वादशी', 'त्रयोदशी', 'चतुर्दशी',
];
export function tithiDevanagari(number: number): string {
  if (number === 15) return 'पूर्णिमा';
  if (number === 30) return 'अमावास्या';
  return `${number < 15 ? 'शुक्ल' : 'कृष्ण'} ${TITHIS[(number - 1) % 15] ?? ''}`;
}

/** The stars of chapter viii that belong to no nakshatra of the 27, and the pole star of xii. 43. */
export const STAR_DEVANAGARI: Readonly<Record<string, string>> = {
  Abhijit: 'अभिजित्', Agastya: 'अगस्त्य', Mrigavyadha: 'मृगव्याध', Agni: 'अग्नि', Brahmahridaya: 'ब्रह्महृदय',
  Prajapati: 'प्रजापति', Apamvatsa: 'अपांवत्स', Apas: 'आपः', Dhruva: 'ध्रुव',
};
