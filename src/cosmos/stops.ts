/** The journey outwards, from Bharata to the shell of the egg. */
import type { Vector } from '../sky/frame.ts';
import type { CardId } from './cards.ts';
import { around } from './drawing.ts';
import type { Screen, Stand } from './eye.ts';
import { toFit } from './eye.ts';
import { ANANTA_DEPTH, GOLD, heightOf, MANASOTTARA, RINGS, SHELL } from './measures.ts';

export interface Stop { readonly card: CardId; readonly stand: (screen: Screen, sun: number) => Stand; /** Whether the Sun's round is worth watching from here. */ readonly sun?: boolean }

const MIDDLE: Vector = [0, 0, 0];
const flat = (card: CardId, radius: number, round: number, high: number, sun = false): Stop =>
  ({ card, sun, stand: (screen) => ({ at: MIDDLE, round, high, far: toFit(radius, screen) }) });
const edge = (id: string) => RINGS.find((r) => r.id === id)?.outer ?? 0;

export const STOPS: readonly Stop[] = [
  { card: 'bharata', stand: () => ({ at: [0, -36, 12], round: 187, high: 9, far: 62 }) },
  { card: 'meru', stand: (screen) => ({ at: [0, 0, 44], round: 160, high: 16, far: toFit(46, screen) }) },
  flat('jambu', 53, 180, 64),
  { card: 'under', stand: (screen) => ({ at: [0, 0, -ANANTA_DEPTH / 2], round: 172, high: -11, far: toFit(56, screen) }) },
  flat('doubling', 560, 184, 44),
  flat('islands', edge('sweet') * 1.02, 180, 46),
  flat('sun', MANASOTTARA * 1.15, 186, 30, true),
  {
    card: 'ladder',
    sun: true,
    // From outside the Sun's road, a little to one side, and from high enough that Dhruva, far behind, still looks the highest.
    stand: (screen, sun) => ({ at: around(sun - 4, MANASOTTARA, heightOf('sages') * 0.7), round: (sun + 14) % 360, high: 18, far: toFit(1780, { ...screen, width: Math.max(screen.width, 1600) }) }),
  },
  flat('gold', GOLD.outer * 0.98, 180, 48, true),
  // From within, over the lands, with the wall standing up behind them.
  { card: 'lokaloka', stand: (screen) => ({ at: [0, 20_000, 19_000], round: 180, high: 14, far: toFit(26_000, { ...screen, width: Math.max(screen.width, 700) }) }) },
  flat('shell', SHELL * 1.04, 176, 57),
];
