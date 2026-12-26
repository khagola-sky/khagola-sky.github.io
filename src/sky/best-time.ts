import type { Method } from '../engine/index.ts';
import type { Coming } from '../panjika/coming.ts';
import { direction, skyAt } from './frame.ts';

const DAY = 86_400_000;
const STEP = 15 * 60_000;

/**
 * When to show the sky of a day that is coming. Ekadashi and Purnima are shown
 * after dark with the Moon well up, Amavasya and a sankranti with the Sun up.
 * A tithi is shown only while it runs, on its own day if that can be.
 */
export function bestTime(coming: Coming, latitude: number, longitude: number, method: Method): number {
  const morning = coming.day * DAY - longitude * 240_000 + DAY / 4;
  const bySun = coming.kind === 'sankranti' || coming.number === 30;
  const look = (instant: number) => {
    const { sun, moon } = skyAt(instant, latitude, longitude, method).bodies;
    const [s, m] = [direction(sun.vector).altitude, direction(moon.vector).altitude];
    return { instant, height: bySun ? s : m, good: bySun ? s > 20 : s < -10 && m > 20 };
  };
  const between = (from: number, to: number) =>
    Array.from({ length: Math.max(1, Math.ceil((to - from) / STEP)) }, (_, i) => look(from + i * STEP));

  if (coming.kind === 'sankranti') {
    const day = between(morning, morning + DAY);
    const near = day.filter((s) => s.good).sort((a, b) => Math.abs(a.instant - coming.start) - Math.abs(b.instant - coming.start));
    return (near[0] ?? highest(day)).instant;
  }
  const whole = between(Math.ceil(coming.start), coming.end);
  const good = whole.filter((s) => s.good);
  const own = good.filter((s) => s.instant >= morning && s.instant < morning + DAY);
  const found = own.length > 0 ? own : good;
  // The Sun and Moon are closest together as Amavasya ends.
  return (found[bySun ? found.length - 1 : 0] ?? highest(whole)).instant;
}

function highest<T extends { readonly height: number }>(samples: readonly T[]): T {
  return samples.reduce((a, b) => (b.height > a.height ? b : a));
}
