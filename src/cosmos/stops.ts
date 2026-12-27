/** The journey outwards, from Bharata to the shell of the egg, its seven layers, the eggs without number, and Vishnu and Shiva beyond them all. */
import type { Vector } from '../sky/frame.ts';
import type { CardId } from './cards.ts';
import { around } from './drawing.ts';
import type { Eye, Screen, Stand } from './eye.ts';
import { PAST, toFit } from './eye.ts';
import { ANANTA_DEPTH, CELL, GIRDLE, GLOBE, GOLD, heightOf, LAYERS, MANASOTTARA, MERU, RINGS, SHELL, UPPER } from './measures.ts';

export interface Stop { readonly card: CardId; readonly stand: (screen: Screen, sun: number) => Stand; /** Whether the Sun's round is worth watching from here. */ readonly sun?: boolean }

const MIDDLE: Vector = [0, 0, 0];
const flat = (card: CardId, radius: number, round: number, high: number, sun = false): Stop =>
  ({ card, sun, stand: (screen) => ({ at: MIDDLE, round, high, far: toFit(radius, screen) }) });
const past = (card: keyof typeof PAST): Stop => ({ card, stand: () => ({ at: MIDDLE, round: 205, high: 22, far: PAST[card] }) });
const edge = (id: string) => RINGS.find((r) => r.id === id)?.outer ?? 0;

export const STOPS: readonly Stop[] = [
  { card: 'bharata', stand: () => ({ at: [0, -36, 12], round: 187, high: 9, far: 62 }) },
  // From within Ilavrita, along the south side of Meru, where the higher walls do not hide it.
  { card: 'kailasa', stand: (screen) => ({ at: [-2, -(GIRDLE.near + 0.4), 3.4], round: 118, high: 17, far: screen.width < screen.height ? 11 : 9 }) },
  { card: 'meru', stand: (screen) => ({ at: [0, 0, 44], round: 160, high: 16, far: toFit(46, screen) }) },
  { card: 'svarga', stand: (screen) => ({ at: [0, 0, MERU.height + 1.5], round: 196, high: 27, far: toFit(16.5, screen) }) },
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
  // The upper half of the open egg, the whole of it, and then its layers, each ten times wider than the last.
  { card: 'above', stand: (screen) => ({ at: [0, 0, 104_000], round: 180, high: 13, far: Math.max(270_000, toFit(136_000, screen)) }) },
  { card: 'shell', stand: (screen) => ({ at: MIDDLE, round: 176, high: 13, far: Math.min(1_600_000, toFit(SHELL * 1.12, screen)) }) },
  ...LAYERS.map(({ id, outer }): Stop => ({ card: `layer-${id}`, stand: (screen) => ({ at: MIDDLE, round: 176, high: 13, far: toFit(outer * 1.04, screen) }) })),
  { card: 'eggs', stand: (screen) => ({ at: MIDDLE, round: 205, high: 22, far: Math.min(CELL * 3.5, toFit(CELL * 0.76, screen)) }) },
  past('vishnu'),
  past('vaikuntha'),
  // A step further back, so that both are in view, side by side: neither is higher.
  past('shivaloka'),
];

/** A closer look at one of the four highest worlds, which stand far apart, or undefined for the rest. */
export function closer(id: CardId, screen: Screen): Stand | undefined {
  const world = UPPER.find((one) => one.id === id);
  return world && { at: [0, 0, world.height], round: 180, high: 13, far: Math.max(270_000, toFit(GLOBE.reach * 1.5, screen)) };
}

/** The stop whose view is most like what the eye sees now. The one it was at stays unless another is clearly nearer. */
export function nearestStop(eye: Eye, sun: number, current: number): number {
  const under = eye.place[2] < 0;
  const unlike = STOPS.map(({ stand }) => {
    const { at, high, far } = stand(eye.screen, sun);
    const aside = Math.hypot(at[0] - eye.at[0], at[1] - eye.at[1], at[2] - eye.at[2]) / Math.min(far, eye.far);
    return Math.abs(Math.log(eye.far / far)) + 0.7 * aside + (under !== (at[2] + Math.sin((high * Math.PI) / 180) * far < 0) ? 1.5 : 0);
  });
  const best = unlike.indexOf(Math.min(...unlike));
  return (unlike[current] ?? Infinity) - (unlike[best] ?? 0) > 0.15 ? best : current;
}
