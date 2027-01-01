/**
 * Draws an eclipse close up, at its true proportions, on a plain canvas. Every
 * place and size comes from the reckoning in src/engine/eclipse.ts, and the
 * picture has its top overhead, as seen from the place.
 */
import type { Eclipse, Method } from '../engine/index.ts';
import { areaCovered, coveredAt } from '../engine/eclipse.ts';
import type { Frame, Vector } from './frame.ts';
import { apply, direction, eclipticToEquatorial, skyAt } from './frame.ts';

type Colour = readonly [red: number, green: number, blue: number, strength: number];

/** vi. 23: dusky under half, black over half, dark copper as it comes out, tawny when wholly covered. */
const DUSKY: Colour = [58, 50, 46, 0.8];
const BLACK: Colour = [9, 8, 9, 0.93];
const COPPER: Colour = [84, 34, 17, 0.87];
const TAWNY: Colour = [152, 82, 34, 0.74];

const between = (from: number, to: number, at: number) => {
  const x = Math.max(0, Math.min(1, (at - from) / (to - from)));
  return x * x * (3 - 2 * x);
};
const mix = (a: Colour, b: Colour, share: number): Colour => [0, 1, 2, 3].map((i) => (a[i] ?? 0) + ((b[i] ?? 0) - (a[i] ?? 0)) * share) as unknown as Colour;
const css = ([r, g, b, a]: Colour, strength = 1) => `rgba(${[r, g, b].map(Math.round).join(',')},${String(a * strength)})`;

/** The verse names four colours. Here each passes into the next over a short while. */
export function shadowColour(eclipse: Eclipse, instant: number): Colour {
  const covered = coveredAt(eclipse, instant);
  const [from, to] = eclipse.whole ?? [eclipse.middle, eclipse.middle];
  const ease = (eclipse.last - eclipse.first) / 40;
  const leaving = between(to - ease, to + ease, instant);
  const partly = mix(mix(DUSKY, BLACK, between(0.42, 0.58, covered)), COPPER, leaving);
  return eclipse.whole ? mix(partly, TAWNY, between(from - ease, from + ease, instant) * (1 - leaving)) : partly;
}

/** The dark plains of the Moon: across, up, and half their width, as parts of its radius. */
const PLAINS = [
  [-0.28, 0.5, 0.33], [0.27, 0.42, 0.25], [0.45, 0.12, 0.25], [0.78, 0.3, 0.13], [0.74, -0.08, 0.2], [0.52, -0.22, 0.13],
  [-0.62, 0.18, 0.34], [-0.48, -0.08, 0.3], [-0.2, -0.36, 0.23], [-0.62, -0.42, 0.13], [0.02, 0.8, 0.12], [-0.35, 0.8, 0.13],
] as const;

function disc(on: CanvasRenderingContext2D, x: number, y: number, radius: number, fill: string | CanvasGradient): void {
  on.beginPath();
  on.arc(x, y, radius, 0, 2 * Math.PI);
  on.fillStyle = fill;
  on.fill();
}

function drawMoon(on: CanvasRenderingContext2D, radius: number): void {
  const face = on.createRadialGradient(0, 0, 0, 0, 0, radius);
  face.addColorStop(0, '#efe6d2');
  face.addColorStop(0.75, '#e2d7c0');
  face.addColorStop(1, '#bfb298');
  disc(on, 0, 0, radius, face);
  for (const [x, y, size] of PLAINS) {
    const plain = on.createRadialGradient(x * radius, -y * radius, 0, x * radius, -y * radius, size * radius * 1.15);
    plain.addColorStop(0, 'rgba(112,102,90,.5)');
    plain.addColorStop(0.6, 'rgba(112,102,90,.34)');
    plain.addColorStop(1, 'rgba(112,102,90,0)');
    disc(on, x * radius, -y * radius, size * radius * 1.15, plain);
  }
}

/** Which way north and east lie on a picture of the sky whose top is overhead, beside a point of the ecliptic. The first number runs to the right, the second up. */
export function compassAt(longitude: number, latitude: number, shift: number, { equatorialToWorld, obliquity }: Frame): { readonly north: readonly [number, number]; readonly east: readonly [number, number] } {
  const at = (l: number, b: number) => apply(equatorialToWorld, eclipticToEquatorial(l + shift, b, obliquity));
  const [x, y, z] = at(longitude, latitude);
  const level = Math.hypot(x, z) || 1;
  const way = ([a, b, c]: Vector): readonly [number, number] => {
    const [dx, dy, dz] = [a - x, b - y, c - z];
    const [right, up] = [(dz * x - dx * z) / level, dy * level - (y * (dx * x + dz * z)) / level];
    const length = Math.hypot(right, up) || 1;
    return [right / length, up / length];
  };
  return { north: way(at(longitude, latitude + 0.01)), east: way(at(longitude + 0.01, latitude)) };
}

export interface Seen {
  /** Of the Sun or Moon, in degrees above the horizon. */
  readonly altitude: number;
  /** The part of the width and of the face covered. */
  readonly width: number;
  readonly area: number;
}

/** How the eclipse stands at a moment for a place. */
export function seenAt(eclipse: Eclipse, instant: number, latitude: number, longitude: number, method: Method): Seen {
  const sky = skyAt(instant, latitude, longitude, method);
  return { altitude: direction(sky.bodies[eclipse.of].vector).altitude, width: Math.min(1, coveredAt(eclipse, instant)), area: areaCovered(eclipse, instant) };
}

/** Draws one moment into a canvas of some CSS pixels. */
export function drawEclipse(on: CanvasRenderingContext2D, wide: number, high: number, eclipse: Eclipse, instant: number, latitude: number, longitude: number, method: Method): void {
  const sky = skyAt(instant, latitude, longitude, method);
  const body = sky.bodies[eclipse.of];
  const { north, east } = compassAt(body.longitude, body.latitude, sky.ayanamsha, sky);
  const [eastward, northward] = eclipse.offset(instant);
  // Pixels to a minute of arc. The disc that is eclipsed stays in the middle.
  const [centred, moving] = eclipse.of === 'moon' ? [eclipse.moon, eclipse.other] : [eclipse.other, eclipse.moon];
  const scale = (Math.min(wide, high) * 0.7) / centred;
  const side = eclipse.of === 'moon' ? -scale : scale;
  const x = side * (eastward * east[0] + northward * north[0]);
  const y = -side * (eastward * east[1] + northward * north[1]);
  const [radius, other] = [(centred / 2) * scale, (moving / 2) * scale];
  const area = areaCovered(eclipse, instant);

  on.save();
  on.clearRect(0, 0, wide, high);
  if (eclipse.of === 'moon') {
    on.fillStyle = '#070a16';
    on.fillRect(0, 0, wide, high);
    on.translate(wide / 2, high / 2);
    const glow = on.createRadialGradient(0, 0, radius, 0, 0, radius * 1.7);
    glow.addColorStop(0, `rgba(214,206,186,${String(0.2 * (1 - area))})`);
    glow.addColorStop(1, 'rgba(214,206,186,0)');
    disc(on, 0, 0, radius * 1.7, glow);
    // The shadow cannot be seen beside the Moon. A thin line shows how wide it is.
    on.setLineDash([3, 6]);
    on.strokeStyle = 'rgba(214,190,150,.4)';
    on.beginPath();
    on.arc(x, y, other, 0, 2 * Math.PI);
    on.stroke();
    on.setLineDash([]);
    on.save();
    // The Moon's own north is close to that of the Sun's path.
    on.rotate(Math.atan2(north[0], north[1]));
    drawMoon(on, radius);
    on.restore();
    on.beginPath();
    on.arc(0, 0, radius + 0.5, 0, 2 * Math.PI);
    on.clip();
    const colour = shadowColour(eclipse, instant);
    const edge = on.createRadialGradient(x, y, 0, x, y, other);
    edge.addColorStop(0, css(colour));
    edge.addColorStop(1 - 1.2 / moving, css(colour));
    edge.addColorStop(1, css(colour, 0));
    disc(on, x, y, other, edge);
  } else {
    // The day darkens with what is covered.
    const light = Math.max(0.05, Math.sqrt(1 - Math.min(1, area)));
    const day = [[26, 60, 104], [78, 122, 168]].map((c) => css([...c.map((v) => v * light), 1] as unknown as Colour));
    const air = on.createLinearGradient(0, 0, 0, high);
    day.forEach((c, i) => { air.addColorStop(i, c); });
    on.fillStyle = air;
    on.fillRect(0, 0, wide, high);
    on.translate(wide / 2, high / 2);
    const glow = on.createRadialGradient(0, 0, radius * 0.9, 0, 0, radius * 2.1);
    glow.addColorStop(0, `rgba(255,232,170,${String(0.75 * light)})`);
    glow.addColorStop(1, 'rgba(255,232,170,0)');
    disc(on, 0, 0, radius * 2.1, glow);
    const face = on.createRadialGradient(0, 0, 0, 0, 0, radius);
    face.addColorStop(0, '#fffbe6');
    face.addColorStop(0.7, '#ffefb0');
    face.addColorStop(1, '#f7c65c');
    disc(on, 0, 0, radius, face);
    // Beside the Sun the Moon cannot be seen. It is drawn faintly, so that it can be watched coming.
    disc(on, x, y, other, 'rgba(10,14,24,.3)');
    on.beginPath();
    on.arc(0, 0, radius + 0.5, 0, 2 * Math.PI);
    on.clip();
    disc(on, x, y, other, '#0a0e18');
  }
  on.restore();
}
