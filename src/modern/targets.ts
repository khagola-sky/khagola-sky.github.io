/** What a visitor can line the sky up with: bright, easy to tell, and neither too low nor overhead. By modern astronomy, whatever the sky is drawn by. */
import { AngleFromSun, Body, Equator, Horizon, MakeTime, Observer } from 'astronomy-engine';

export type TargetId = 'moon' | 'venus' | 'jupiter';
export interface RealPlace { readonly id: TargetId; readonly altitude: number; readonly azimuth: number }

const BODIES = { moon: Body.Moon, venus: Body.Venus, jupiter: Body.Jupiter } as const;
const IDS = ['moon', 'venus', 'jupiter'] as const;
/** Lower, houses and trees hide it. Higher, turning round hardly moves it on the screen. */
const [LOWEST, HIGHEST] = [8, 65];
/** A thinner Moon is hard to see, and would have the visitor look near the Sun. */
const FROM_SUN = 35;
const DUSK = -3;

function seen(body: Body, instant: number, latitude: number, longitude: number) {
  const observer = new Observer(latitude, longitude, 0);
  const time = MakeTime(new Date(instant));
  const { ra, dec } = Equator(body, time, observer, true, true);
  return Horizon(time, observer, ra, dec, 'normal');
}

export function placeOf(id: TargetId, instant: number, latitude: number, longitude: number): RealPlace {
  const { altitude, azimuth } = seen(BODIES[id], instant, latitude, longitude);
  return { id, altitude, azimuth };
}

/** The easiest first. */
export function targets(instant: number, latitude: number, longitude: number): RealPlace[] {
  const dark = seen(Body.Sun, instant, latitude, longitude).altitude < DUSK;
  return IDS.filter((id) => (id === 'moon' ? AngleFromSun(Body.Moon, new Date(instant)) > FROM_SUN : dark))
    .map((id) => placeOf(id, instant, latitude, longitude))
    .filter(({ altitude }) => altitude >= LOWEST && altitude <= HIGHEST);
}
