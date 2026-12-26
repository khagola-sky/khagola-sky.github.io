/** The short names, for the drawing and the table. */
import { t } from '../ui/text.ts';
import type { LOWER, RINGS, UPPER, WorldId } from './measures.ts';

export const RING_NAMES: Readonly<Record<(typeof RINGS)[number]['id'], string>> = {
  jambu: t('Jambudvipa'), salt: t('Salt sea'), plaksha: t('Plaksha'), sugarcane: t('Sugarcane juice'), shalmali: t('Shalmali'), wine: t('Wine'), kusha: t('Kusha'),
  ghee: t('Ghee'), krauncha: t('Krauncha'), milk: t('Milk'), shaka: t('Shaka'), whey: t('Whey'), pushkara: t('Pushkara'), sweet: t('Sweet water'),
};
export const LIGHT_NAMES = {
  sun: t('Sun'), moon: t('Moon'), stars: t('Nakshatras'), venus: t('Venus'), mercury: t('Mercury'), mars: t('Mars'), jupiter: t('Jupiter'), saturn: t('Saturn'), sages: t('Seven sages'), dhruva: t('Dhruva'),
} as const;
export const UPPER_NAMES: Readonly<Record<(typeof UPPER)[number]['id'], string>> = {
  mahar: t('Maharloka'), jana: t('Janaloka'), tapas: t('Tapoloka'), satya: t('Brahmaloka'),
};
export const LOWER_NAMES: Readonly<Record<(typeof LOWER)[number], string>> = {
  atala: t('Atala'), vitala: t('Vitala'), sutala: t('Sutala'), talatala: t('Talatala'), mahatala: t('Mahatala'), rasatala: t('Rasatala'), patala: t('Patala'),
};
export const WORLD_NAMES: Readonly<Record<WorldId, string>> = { ...LOWER_NAMES, bhur: t('Bhurloka'), bhuvar: t('Bhuvarloka'), svarga: t('Svarga'), ...UPPER_NAMES };
