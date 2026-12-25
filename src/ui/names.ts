import type { GrahaId } from '../engine/index.ts';

const NAMES: Readonly<Record<GrahaId, readonly [english: string, sanskrit: string]>> = {
  sun: ['Sun', 'Surya'],
  moon: ['Moon', 'Chandra'],
  mars: ['Mars', 'Mangala'],
  mercury: ['Mercury', 'Budha'],
  jupiter: ['Jupiter', 'Brihaspati'],
  venus: ['Venus', 'Shukra'],
  saturn: ['Saturn', 'Shani'],
  rahu: ['Rahu', ''],
  ketu: ['Ketu', ''],
};

export const grahaName = (id: GrahaId) => NAMES[id][0];
export const sanskritName = (id: GrahaId) => NAMES[id][1];
