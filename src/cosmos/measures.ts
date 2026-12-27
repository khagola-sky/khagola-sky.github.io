/**
 * The measures of the world in Srimad-Bhagavatam, Canto 5, in thousands of
 * yojanas. The verse for each is in docs/SOURCES.md, with the few that Canto 5
 * leaves out and the Vishnu Purana gives. Nothing here comes from the Surya
 * Siddhanta or from modern astronomy: it is a model of its own.
 */

/** Jambudvipa, "a lakh of yojanas wide" (5.16.5). Meru stands at its middle. */
export const JAMBUDVIPA = 50;

/** 5.16.7. The verse gives the height as the width of the island. 16 of that is taken to be the part under the ground, as Vishnu Purana ii. 2 has it. */
export const MERU = { top: 16, foot: 8, height: 84, root: 16 } as const;

/** 5.16.28. The city of Brahma on Meru, half its side. Each of the eight cities round it has a quarter of its measure (5.16.29). */
export const BRAHMA_CITY = 5;

export type Colour = readonly [number, number, number];
export type IslandId = 'plaksha' | 'shalmali' | 'kusha' | 'krauncha' | 'shaka' | 'pushkara';
export type SeaId = 'salt' | 'sugarcane' | 'wine' | 'ghee' | 'milk' | 'whey' | 'sweet';
export interface Ring { readonly id: 'jambu' | IslandId | SeaId; readonly sea: boolean; readonly inner: number; readonly outer: number }

/** Each island is twice as wide as the sea before it, and each sea as wide as its island (5.20.2, 7, 13, 18, 24, 29). */
export const RINGS: readonly Ring[] = (() => {
  const pairs = [['jambu', 'salt'], ['plaksha', 'sugarcane'], ['shalmali', 'wine'], ['kusha', 'ghee'], ['krauncha', 'milk'], ['shaka', 'whey'], ['pushkara', 'sweet']] as const;
  const rings: Ring[] = [];
  let [edge, width] = [0, JAMBUDVIPA * 2];
  for (const [land, sea] of pairs) {
    // Jambudvipa is a full round, so only half its width lies on each side of Meru.
    const shore = edge + (land === 'jambu' ? width / 2 : width);
    rings.push({ id: land, sea: false, inner: edge, outer: shore }, { id: sea, sea: true, inner: shore, outer: shore + width });
    edge = shore + width;
    width *= 2;
  }
  return rings;
})();

const ring = (id: Ring['id']): Ring => {
  const found = RINGS.find((r) => r.id === id);
  if (!found) throw new Error(`No ring ${id}`);
  return found;
};

/** The mountain in the middle of Pushkara, on which the Sun's wheel runs (5.20.30). Its height and width are 10. */
export const MANASOTTARA = (ring('pushkara').inner + ring('pushkara').outer) / 2;

/** The golden land is as wide as from Meru to Manasottara (5.20.35). */
export const GOLD = { inner: ring('sweet').outer, outer: ring('sweet').outer + MANASOTTARA } as const;

/**
 * Lokaloka is "a fourth part" of the 50 crore of the sphere (5.20.38). Vishvanatha's
 * commentary makes that its width and its height, and is followed here. Others make
 * it the distance from Meru. Its shape is not told: a plain ridge is drawn.
 */
export const LOKALOKA = { inner: GOLD.outer, outer: GOLD.outer + 125_000, height: 125_000 } as const;

/** From the middle to the shell of the egg, 25 crore (5.20.43). */
export const SHELL = 250_000;

/** The Sun's height is not in Canto 5. One lakh is from Vishnu Purana ii. 7. */
const SUN_HEIGHT = 100;

export type LightId = 'sun' | 'moon' | 'stars' | 'venus' | 'mercury' | 'mars' | 'jupiter' | 'saturn' | 'sages' | 'dhruva';
/** How far each stands above the one before (5.22.8-17, 5.23.1). */
const STEPS: readonly (readonly [LightId, number])[] = [
  ['sun', SUN_HEIGHT], ['moon', 100], ['stars', 200], ['venus', 200], ['mercury', 200], ['mars', 200], ['jupiter', 200], ['saturn', 200], ['sages', 1100], ['dhruva', 1300],
];
export const LIGHTS: readonly { readonly id: LightId; readonly height: number }[] = STEPS.map(([id], i) => ({
  id, height: STEPS.slice(0, i + 1).reduce((sum, [, step]) => sum + step, 0),
}));
export const heightOf = (id: LightId) => LIGHTS.find((l) => l.id === id)?.height ?? 0;

/**
 * The worlds above Dhruva, which the Bhagavatam names (2.5.38-39) without their heights. How far each
 * stands above the one before is from Vishnu Purana ii. 7: 1, 2, 8 and 12 crore. Satyaloka then comes
 * 1 crore 62 lakh below the shell.
 */
export const UPPER = ([['mahar', 10_000], ['jana', 20_000], ['tapas', 80_000], ['satya', 120_000]] as const).map(([id], i, all) => ({
  id, height: heightOf('dhruva') + all.slice(0, i + 1).reduce((sum, [, step]) => sum + step, 0),
}));

/**
 * How the open egg is drawn from far out. Every height is the true one. How wide the four highest worlds are is not
 * told: they are as wide as the lands that have light. Water lies under the earth (5.26.5), how deep is not told.
 */
export const GLOBE = { reach: GOLD.outer, water: 221_000 } as const;

export type WorldId = 'patala' | 'rasatala' | 'mahatala' | 'talatala' | 'sutala' | 'vitala' | 'atala' | 'bhur' | 'bhuvar' | 'svarga' | 'mahar' | 'jana' | 'tapas' | 'satya';

/**
 * The seven layers round the egg, "from earth on, each ten times more" (6.16.37), with their order from 10.14.11.
 * How thick the first is, the verses leave open. We follow the commentary on 3.11.41 and 3.29.43, which starts the
 * tenfold growth from the egg itself, 50 crore yojanas across. So earth is 500 crore thick, and the last a million times that.
 */
export type LayerId = 'earth' | 'water' | 'fire' | 'air' | 'space' | 'self' | 'great';
export const LAYERS: readonly { readonly id: LayerId; readonly thick: number; readonly outer: number }[] = (() => {
  let [thick, outer] = [SHELL * 2, SHELL];
  return (['earth', 'water', 'fire', 'air', 'space', 'self', 'great'] as const).map((id) => {
    thick *= 10;
    outer += thick;
    return { id, thick, outer };
  });
})();
/** Half the width of an egg with all its layers. */
export const EGG = LAYERS.at(-1)?.outer ?? 0;
/** From one egg to the next, about. The text gives no such measure: this one is ours. */
export const CELL = EGG * 6.8;

/** The second axle is a quarter of the first, and its top is fastened to Dhruva (5.21.14). So it leaves the first this far from Meru. */
export const SECOND_AXLE = Math.sqrt((MANASOTTARA / 4) ** 2 - (heightOf('dhruva') - SUN_HEIGHT) ** 2);

/** The seven lower worlds, one under another, 10 apart (5.24.7). */
export const LOWER = ['atala', 'vitala', 'sutala', 'talatala', 'mahatala', 'rasatala', 'patala'] as const;
export const LOWER_STEP = 10;
/** Ananta is 30 below the last of them (5.25.1). */
export const ANANTA_DEPTH = LOWER.length * LOWER_STEP + 30;

/** The mountains between the nine lands of Jambudvipa, 2 thick and 10 high (5.16.8-10): how far the middle of each is from Meru. */
export const RANGES = { near: 18, middle: 29, far: 40, height: 10, half: 1 } as const;

/**
 * Eight lower mountains round the foot of Meru, two on each side, 18 long, 2 thick and 2 high (5.16.27).
 * How far they stand from it is not told: they are set evenly in the 9 thousand of Ilavrita.
 */
export const GIRDLE = { near: 11, far: 14.5, length: 18, height: 2, half: 1 } as const;

/**
 * Where the Sun is on its round, in degrees clockwise from the north. It is noon in a
 * land when the Sun is on that land's side of Meru (5.21.7-9), and Bharata lies to the south.
 */
export const sunBearing = (hoursInBharata: number) => (((180 + (hoursInBharata - 12) * 15) % 360) + 360) % 360;

/** The hour by the Sun's mean round at a longitude, from 0 to 24. */
export const hoursAt = (instant: number, longitude: number) => (((instant / 3_600_000 + longitude / 15) % 24) + 24) % 24;

/** The fourteen worlds from the lowest up, at their true heights. Bhuvarloka is the space up to the Sun and Svarloka that from the Sun to Dhruva, so each is given its middle. */
export const FOURTEEN: readonly { readonly id: WorldId; readonly height: number }[] = [
  ...[...LOWER].reverse().map((id, i) => ({ id, height: (i - LOWER.length) * LOWER_STEP })),
  { id: 'bhur', height: 0 },
  { id: 'bhuvar', height: SUN_HEIGHT / 2 },
  { id: 'svarga', height: (SUN_HEIGHT + heightOf('dhruva')) / 2 },
  ...UPPER,
];
