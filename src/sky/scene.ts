import milkyWayUrl from '../assets/milky-way.webp';
import type { GrahaId, Place } from '../engine/index.ts';
import { GRAHAS, TEXT_STARS, textStarPlace } from '../engine/index.ts';
import { grahaName, nakshatraName, starLabel } from '../ui/names.ts';
import { t } from '../ui/text.ts';
import type { Sky, Vector } from './frame.ts';
import { STAR_NAMES, starVector, toVector } from './frame.ts';
import type { Drawing, Shape, Turn, Uniform } from './gl.ts';
import { aboutX, aboutZ, after, apply, Camera, inverse, Painter, scale, unit } from './gl.ts';
import * as shaders from './shaders.ts';

const RAD = Math.PI / 180;
const NAKSHATRA_ARC = 360 / 27;
/** True angular radius of the Sun and Moon, degrees. */
const TRUE_RADIUS = 0.26;
/** Lesser names are shown once the view is finer than this, in degrees per pixel. */
const NAMES_FROM = 0.085;
/** They are never drawn smaller than this, so they are larger than life until you zoom in. */
const MIN_RADIUS_PX = 15;
const IVORY: Vector = [0.96, 0.89, 0.74];
/** The planets and nodes. Sizes are pixels at a field of view of 60°. */
const PLANETS: readonly (readonly [id: GrahaId, size: number, tint: Vector, bands: number, ring: number, empty: number])[] = [
  ['mercury', 5, [0.78, 0.74, 0.68], 0, 0, 0],
  ['venus', 7, [1, 0.96, 0.82], 0, 0, 0],
  ['mars', 6, [0.98, 0.48, 0.28], 0, 0, 0],
  ['jupiter', 8, [0.96, 0.84, 0.66], 1, 0, 0],
  ['saturn', 6.5, [0.94, 0.82, 0.54], 0.4, 1, 0],
  ['rahu', 8, [0.80, 0.52, 0.78], 0, 0, 1],
  ['ketu', 8, [0.52, 0.70, 0.78], 0, 0, 1],
];
const VERMILION: Vector = [0.93, 0.36, 0.22];
/** Where the bodies are drawn. Everything is so far off that only directions matter. */
const FAR = 60;

/** Unit vector on the sphere: longitude and latitude in degrees, z to the pole. */
function onSphere(longitude: number, latitude: number): Vector {
  const c = Math.cos(latitude * RAD);
  return [c * Math.cos(longitude * RAD), c * Math.sin(longitude * RAD), Math.sin(latitude * RAD)];
}

const numbers = (size: number, values: Iterable<number>) => [size, new Float32Array(values)] as const;
const placed = (vectors: readonly Vector[], radius: number) => numbers(3, vectors.flatMap((v) => scale(v, radius)));

/** A strip all the way round the ecliptic between two latitudes. */
function ribbon(from: number, to: number, radius: number): Shape {
  const positions: number[] = [];
  const places: number[] = [];
  const index: number[] = [];
  for (let i = 0; i <= 360; i++) {
    for (const latitude of [from, to]) {
      positions.push(...scale(onSphere(i, latitude), radius));
      places.push(i, latitude);
    }
    if (i < 360) index.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 1, 2 * i + 3, 2 * i + 2);
  }
  return { kind: 'triangles', corners: { position: numbers(3, positions), aPlace: numbers(2, places) }, order: new Uint16Array(index) };
}

/** Half a sphere, above (1) or below (-1) the horizon, with its rings closest at the horizon, where colours change most. */
function dome(side: 1 | -1, radius: number): Shape {
  const [around, up] = [96, 40];
  const positions: number[] = [];
  const index: number[] = [];
  for (let j = 0; j <= up; j++) {
    const altitude = side * (Math.PI / 2) * (j / up) ** 2;
    for (let i = 0; i <= around; i++) {
      const azimuth = (i / around) * 2 * Math.PI;
      positions.push(
        radius * Math.cos(altitude) * Math.sin(azimuth), radius * Math.sin(altitude), radius * Math.cos(altitude) * Math.cos(azimuth),
      );
      const a = j * (around + 1) + i;
      if (j < up && i < around) index.push(a, a + 1, a + around + 1, a + 1, a + around + 2, a + around + 1);
    }
  }
  return { kind: 'triangles', corners: { position: numbers(3, positions) }, order: new Uint16Array(index) };
}

/** A whole sphere, seen from inside, with the place of each corner on a map of it. */
function sphere(radius: number): Shape {
  const [around, up] = [96, 48];
  const positions: number[] = [];
  const places: number[] = [];
  const index: number[] = [];
  for (let j = 0; j <= up; j++) {
    for (let i = 0; i <= around; i++) {
      positions.push(...scale(onSphere((i / around) * 360 - 180, (j / up) * 180 - 90), radius));
      places.push(i / around, j / up);
      const a = j * (around + 1) + i;
      if (j < up && i < around) index.push(a, a + 1, a + around + 1, a + 1, a + around + 2, a + around + 1);
    }
  }
  return { kind: 'triangles', corners: { position: numbers(3, positions), uv: numbers(2, places) }, order: new Uint16Array(index) };
}

/** The faint stars, a quiet background to those the text names. */
function faintStars(base64: string): Shape {
  const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
  const data = new DataView(bytes.buffer);
  const count = bytes.length / 6;
  const positions = new Float32Array(count * 3);
  const magnitudes = new Float32Array(count);
  const colors = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const ra = (data.getUint16(i * 6, true) / 65_536) * 360;
    const dec = (data.getInt16(i * 6 + 2, true) / 32_767) * 90;
    positions.set(scale(onSphere(ra, dec), 80), i * 3);
    magnitudes[i] = data.getUint8(i * 6 + 4) / 30 - 2;
    colors[i] = data.getUint8(i * 6 + 5) / 80 - 0.5;
  }
  return { kind: 'points', corners: { position: [3, positions], aMagnitude: [1, magnitudes], aColor: [1, colors] } };
}

/** Stars bright enough to know the sky by, in the same form as the faint ones. */
function brightStars(rows: readonly number[]): Shape {
  const count = rows.length / 3;
  const column = (at: number) => Array.from({ length: count }, (_, i) => rows[i * 3 + at] ?? 0);
  const [declinations, ascensions] = [column(2), column(1)];
  return {
    kind: 'points',
    corners: {
      position: numbers(3, ascensions.flatMap((ra, i) => scale(onSphere(ra, declinations[i] ?? 0), 80))),
      aMagnitude: numbers(1, column(0)), aColor: numbers(1, column(0).fill(0.4)),
    },
  };
}

/** Named stars, by their places in STAR_NAMES. */
const named = (places: readonly Vector[], first = 0): Shape =>
  ({ kind: 'points', corners: { position: placed(places, 69), aStar: numbers(1, places.map((_, i) => first + i)) } });

const NO_STARS: Shape = { kind: 'points', corners: { position: numbers(3, []), aMagnitude: numbers(1, []), aColor: numbers(1, []) } };
const NO_NAMED = named([]);
/** A square facing the eye, for discs. */
const SQUARE: Shape = {
  kind: 'triangles',
  corners: { position: numbers(3, [-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), uv: numbers(2, [0, 0, 1, 0, 1, 1, 0, 1]) },
  order: new Uint16Array([0, 1, 2, 0, 2, 3]),
};

/** Anything in the sky that can be chosen. A star is a place in STAR_NAMES, and a nakshatra counts from 0. */
export type Target =
  | { readonly kind: 'graha'; readonly id: GrahaId }
  | { readonly kind: 'star' | 'nakshatra'; readonly index: number };

/** The text's stars, with where the circle that places each one meets the ecliptic. */
const TEXT_PLACES = TEXT_STARS.map((star) => {
  const { longitude, latitude } = textStarPlace(star);
  return { at: onSphere(longitude, latitude), foot: onSphere(star.longitude, 0) };
});

interface Label {
  readonly element: HTMLElement;
  /** Where it belongs in the world, updated with the sky. */
  at: Vector;
  readonly offsetY: number;
  shown: boolean;
  /** Where it was last placed, in CSS pixels. */
  spot: { readonly x: number; readonly y: number };
}

/** The sky drawn for a picture, and the names that stand on it, in CSS pixels. */
export interface Snapshot {
  readonly names: readonly { readonly element: HTMLElement; readonly x: number; readonly y: number }[];
}

export interface View {
  readonly azimuth: number;
  readonly altitude: number;
  /** Vertical field of view, degrees. */
  readonly fov: number;
  /** How far it is tipped clockwise, degrees. */
  readonly roll: number;
}

/** Black laid over a camera's picture, so that names can be read on a bright sky. */
const VEIL = 0.22;

/** Height of the row of buttons at the top, in CSS pixels. Names would be unreadable behind it. */
const TOP_ROW = 64;

interface Disc { middle: Vector; size: number }
const WORLD: Turn = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];

export class SkyScene {
  private readonly painter: Painter;
  private readonly drawings: readonly Drawing[];
  /** What is drawn over a camera's picture: no sky, ground or background stars, for the picture has the real ones. */
  private readonly overlay: readonly Drawing[];
  private through = false;
  /** Whether the stars stand at their real places. */
  private real = false;
  /** Puts the named stars where a sky has them. */
  private showStars: (stars: readonly Place[]) => void = () => undefined;
  /** Height at the top where no names are written. */
  private topRow = TOP_ROW;
  private readonly camera = new Camera();
  /** Turnings from each set of axes to the world. */
  private turns: Readonly<Record<'world' | 'equatorial' | 'sidereal' | 'tithi' | 'j2000', Turn>> = { world: WORLD, equatorial: WORLD, sidereal: WORLD, tithi: WORLD, j2000: WORLD };
  private readonly shared = { uSun: { value: [0, 1, 0] } as Uniform, uMoonlight: { value: 0 }, uDaylight: { value: 0 }, uExposure: { value: 1 } };
  private readonly uniforms = {
    milkyWay: { value: 0 },
    starLimit: { value: 6 },
    starScale: { value: 1 },
    nakshatra: { value: 0 },
    elongation: { value: 0 },
    sunLow: { value: 0 },
    moonLight: { value: [0, 0, 1] } as Uniform,
    night: { value: 1 },
    threads: { value: 1 },
    star: { value: -1 },
    moonStar: { value: -1 },
    seen: { value: 1 },
    fade: { value: 1 },
  };
  /** Where each body is, and how large its square is drawn. */
  private readonly discs = Object.fromEntries(GRAHAS.map((id): [string, Disc] => [id, { middle: [0, -FAR, 0], size: 1 }])) as Record<GrahaId, Disc>;
  private readonly marker: Label;
  private chosen: Target | undefined;
  private daylight = false;
  private readonly labels: {
    bodies: Record<GrahaId, Label>;
    compass: Label[];
    nakshatras: Label[];
    stars: Label[];
  };
  private width = 1;
  private height = 1;
  private covered = 0;
  private coveredLeft = 0;
  private starLimit = 0;
  private sharpness = 2;
  private sunlight: Vector = [0, 1, 0];
  private ratio = 1;

  /** Throws if WebGL is not available. */
  constructor(private readonly canvas: HTMLCanvasElement, labelLayer: HTMLElement, onReady: () => void) {
    // Screens this fine need no smoothing of edges, and phones draw faster without it.
    this.painter = new Painter(canvas, window.devicePixelRatio < 2);
    const { shared, uniforms } = this;
    const on = (axes: keyof SkyScene['turns']) => () => this.turns[axes];

    const textStars = named(TEXT_PLACES.map(({ at }) => at));
    const pole = named([[0, 0, 1]], TEXT_PLACES.length);
    let realStars: Shape | undefined;
    let brightShape = NO_STARS;

    const map: Uniform = { value: null };
    this.painter.picture(milkyWayUrl, map, onReady);
    const faint: Drawing = {
      shape: NO_STARS, glows: true, place: on('j2000'),
      uniforms: { uLimit: uniforms.starLimit, uScale: uniforms.starScale },
      vertex: shaders.STAR_VERTEX, fragment: shaders.STAR_FRAGMENT,
    };
    // The sky is there without them, so they come after it.
    void import('../data/stars.ts').then(({ STARS_BASE64 }) => {
      faint.shape = faintStars(STARS_BASE64);
      onReady();
    });

    const starsOf = (axes: 'sidereal' | 'equatorial', shape: Shape): Drawing => ({
      shape, place: on(axes),
      uniforms: { uScale: uniforms.starScale, uSeen: uniforms.seen, uCurrent: uniforms.moonStar },
      vertex: shaders.TEXT_STAR_VERTEX, fragment: shaders.TEXT_STAR_FRAGMENT,
    });
    const disc = (id: GrahaId, fragment: string, uniforms: Drawing['uniforms']): Drawing => ({
      shape: SQUARE, place: () => this.discs[id], uniforms, vertex: shaders.DISC_VERTEX, fragment,
    });
    const planets = (empty: number) => PLANETS.filter((p) => p[5] === empty).map(([id, , tint, bands, ring]) => disc(id, shaders.PLANET_FRAGMENT, {
      uTint: { value: tint }, uBands: { value: bands }, uRing: { value: ring }, uEmpty: { value: empty }, uSeen: uniforms.seen,
    }));

    const namedStars = [starsOf('sidereal', textStars), starsOf('equatorial', pole)] as const;
    const bright: Drawing = { ...faint, shape: NO_STARS };
    this.showStars = (stars) => {
      const real = stars.length > TEXT_PLACES.length;
      this.real = real;
      // With its own place, the pole star is among the others.
      namedStars[0].shape = real ? realStars ??= named(stars.map((s) => onSphere(s.longitude, s.latitude))) : textStars;
      namedStars[1].shape = real ? NO_NAMED : pole;
      bright.shape = real ? brightShape : NO_STARS;
      if (!real || brightShape !== NO_STARS) return;
      void import('../data/bright-stars.ts').then(({ BRIGHT_STARS }) => {
        brightShape = brightStars(BRIGHT_STARS);
        if (this.real) bright.shape = brightShape;
        onReady();
      }).catch(() => undefined);
    };

    // From the back to the front.
    const background: Drawing[] = [
      { shape: dome(1, 100), place: on('world'), uniforms: { ...shared }, vertex: shaders.SKY_VERTEX, fragment: shaders.DOME_FRAGMENT },
      {
        shape: sphere(90), glows: true, place: on('j2000'), uniforms: { uMap: map, uStrength: uniforms.milkyWay },
        vertex: shaders.MILKY_WAY_VERTEX, fragment: shaders.MILKY_WAY_FRAGMENT,
      },
      faint, bright,
    ];
    const figures: Drawing[] = [
      {
        // A thread from each star of the text to its place on the ecliptic.
        shape: {
          kind: 'lines',
          corners: {
            position: placed(TEXT_PLACES.flatMap(({ at, foot }) => {
              const middle = unit([at[0] + foot[0], at[1] + foot[1], at[2] + foot[2]]);
              return [foot, middle, middle, at];
            }), 69),
            aStar: numbers(1, TEXT_PLACES.flatMap((_, i) => [i, i, i, i])),
          },
        },
        place: on('sidereal'), uniforms: { uStrength: uniforms.threads, uChosen: uniforms.star, uCurrent: uniforms.moonStar },
        vertex: shaders.THREAD_VERTEX, fragment: shaders.THREAD_FRAGMENT,
      },
      {
        shape: ribbon(-1.7, 1.7, 70), place: on('sidereal'), uniforms: { uCurrent: uniforms.nakshatra, uInk: { value: IVORY }, uFade: uniforms.fade },
        vertex: shaders.RIBBON_VERTEX, fragment: shaders.NAKSHATRA_FRAGMENT,
      },
      ...namedStars,
      {
        shape: ribbon(-3.2, -2.85, 70), place: on('tithi'),
        uniforms: { uElongation: uniforms.elongation, uDone: { value: IVORY }, uNow: { value: VERMILION }, uFade: uniforms.fade },
        vertex: shaders.RIBBON_VERTEX, fragment: shaders.TITHI_FRAGMENT,
      },
      disc('sun', shaders.SUN_FRAGMENT, { uLow: uniforms.sunLow, uDay: shared.uDaylight }),
      ...planets(1),
      disc('moon', shaders.MOON_FRAGMENT, { uLight: uniforms.moonLight, uNight: uniforms.night }),
      ...planets(0),
    ];
    const below = dome(-1, 10);
    this.overlay = [
      ...figures,
      { shape: below, place: on('world'), uniforms: {}, vertex: shaders.SHADE_VERTEX, fragment: shaders.SHADE_FRAGMENT },
    ];
    this.drawings = [
      ...background,
      ...figures,
      // The ground is see-through, so what has set can still be found below the horizon.
      { shape: below, place: on('world'), uniforms: { ...shared }, vertex: shaders.GROUND_VERTEX, fragment: shaders.GROUND_FRAGMENT },
    ];

    const label = (text: string, kind: string, offsetY = 0): Label => {
      const element = document.createElement('span');
      element.className = `label ${kind}`;
      element.textContent = text;
      element.hidden = true;
      labelLayer.append(element);
      return { element, at: [0, -1, 0], offsetY, shown: false, spot: { x: 0, y: 0 } };
    };
    this.marker = label('', 'marker');
    this.labels = {
      bodies: Object.fromEntries(GRAHAS.map((id) => {
        const big = id === 'sun' || id === 'moon';
        return [id, label(grahaName(id), big ? 'body' : 'body planet', big ? 30 : 21)];
      })) as Record<GrahaId, Label>,
      compass: ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'].map((name, i) => {
        const point = label(t(name), i % 2 ? 'compass minor' : 'compass');
        point.at = toVector({ altitude: -1.6, azimuth: i * 45 });
        return point;
      }),
      nakshatras: Array.from({ length: 27 }, (_, i) => label(nakshatraName(i + 1), 'nakshatra')),
      stars: STAR_NAMES.map((name, i) => label(starLabel(name, TEXT_STARS[i]?.nakshatra), 'star', 17)),
    };
  }

  /** With daylight off, the sky is dark even while the Sun is up. */
  setDaylight(on: boolean): void {
    this.daylight = on;
  }

  /** Draws over a camera's picture, which fills the canvas from behind. Takes effect with the next setSky. */
  setThrough(on: boolean): void {
    this.through = on;
  }

  /** Marks one thing in the sky. */
  choose(target: Target | undefined): void {
    this.chosen = target;
    this.uniforms.star.value = target?.kind === 'star' ? target.index : -1;
  }

  private labelOf(target: Target): Label | undefined {
    if (target.kind === 'graha') return this.labels.bodies[target.id];
    return this.labels[target.kind === 'star' ? 'stars' : 'nakshatras'][target.index];
  }

  /** Where something is now, as a direction from the visitor. */
  vectorOf(target: Target): Vector {
    return this.labelOf(target)?.at ?? [0, 0, -1];
  }

  /** What is at a point on the screen, if anything. */
  pick(x: number, y: number): Target | undefined {
    const near = (l: Label | undefined, reach: number) => {
      const p = l && this.project(l.at);
      const distance = p ? Math.hypot(p.x - x, p.y - y) : Infinity;
      return distance < reach ? distance : Infinity;
    };
    const closest = (found: { target: Target; distance: number }[]) =>
      found.filter((f) => f.distance < Infinity).sort((a, b) => a.distance - b.distance)[0]?.target;

    const body = closest(GRAHAS.map((id) => ({ target: { kind: 'graha', id }, distance: near(this.labels.bodies[id], 30) })));
    if (body) return body;
    const star = closest(STAR_NAMES.map((_, index) => ({ target: { kind: 'star', index }, distance: near(this.labels.stars[index], 24) })));
    if (star) return star;

    const ray = this.camera.through((x / this.width) * 2 - 1, 1 - (y / this.height) * 2);
    const onBand = apply(inverse(this.turns.sidereal), ray);
    if (Math.abs(Math.asin(onBand[2]) / RAD) < 2.4) {
      const longitude = (Math.atan2(onBand[1], onBand[0]) / RAD + 360) % 360;
      return { kind: 'nakshatra', index: Math.min(26, Math.floor(longitude / NAKSHATRA_ARC)) };
    }
    return undefined;
  }

  /** Pixels at the bottom and left that are hidden. The view is centred on the rest. */
  cover(below: number, left: number): void {
    this.covered = below;
    this.coveredLeft = left;
  }

  resize(width: number, height: number): void {
    this.width = width;
    this.height = height;
    this.ratio = Math.min(window.devicePixelRatio, this.sharpness);
    this.painter.resize(width * this.ratio, height * this.ratio);
  }

  /** Sets the most device pixels to draw for each CSS pixel. */
  setSharpness(limit: number): void {
    this.sharpness = limit;
    this.resize(this.width, this.height);
  }

  setSky(sky: Sky, nakshatra: number): void {
    if (sky.stars.length > TEXT_PLACES.length !== this.real) this.showStars(sky.stars);
    const equatorial = sky.equatorialToWorld;
    const ecliptic = after(equatorial, aboutX(sky.obliquity));
    const { sun, moon } = sky.bodies;
    // The picture has its own daylight, and what is drawn on it must stand out.
    const daylight = this.daylight && !this.through;
    this.turns = {
      world: WORLD,
      equatorial,
      sidereal: after(ecliptic, aboutZ(sky.ayanamsha)),
      tithi: after(ecliptic, aboutZ(sun.longitude + sky.ayanamsha)),
      j2000: after(ecliptic, after(aboutZ(sky.precession), aboutX(-sky.obliquity))),
    };

    const elongation = (((moon.longitude - sun.longitude) % 360) + 360) % 360;
    const illuminated = (1 - Math.cos(elongation * RAD)) / 2;
    // Height of the Sun as far as the light goes.
    const sunUp = daylight ? sun.vector[1] : -1;
    const dark = Math.max(0, Math.min(1, (-sunUp - 0.02) / 0.28));
    const moonlight = illuminated * Math.max(0, Math.min(1, moon.vector[1] * 3)) * dark * (daylight ? 1 : 0.4);

    this.shared.uDaylight.value = daylight ? 1 : 0;
    // The eye opens up as the light goes.
    this.shared.uExposure.value = 20 + 40 * Math.max(0, Math.min(1, (0.12 - sunUp) / 0.3)) ** 2;
    this.shared.uSun.value = daylight ? sun.vector : [0, -1, 0];
    this.shared.uMoonlight.value = moonlight;
    this.uniforms.nakshatra.value = nakshatra - 1;
    this.uniforms.elongation.value = elongation;
    this.sunlight = sun.vector;
    for (const id of GRAHAS) this.discs[id].middle = scale(sky.bodies[id].vector, FAR);
    this.uniforms.seen.value = dark;
    this.uniforms.fade.value = 0.55 + 0.45 * dark;
    // The threads belong to the way the text places its stars.
    this.uniforms.threads.value = this.real ? 0 : dark;
    this.uniforms.moonStar.value = TEXT_STARS.findIndex((s) => s.nakshatra === nakshatra);
    this.uniforms.sunLow.value = Math.max(0, 1 - Math.abs(sun.vector[1]) / 0.25);
    this.uniforms.night.value = dark;
    // Faintest star seen: none by day, magnitude 6 once the Sun is 18° down, fewer in moonlight.
    this.starLimit = sunUp > -0.03 ? -3 : -3 + 9.5 * Math.sqrt(dark) - 1.2 * moonlight;
    this.uniforms.starLimit.value = this.starLimit;
    this.uniforms.milkyWay.value = 0.8 * dark ** 3 * (1 - 0.8 * moonlight);

    const { labels } = this;
    for (const id of GRAHAS) labels.bodies[id].at = sky.bodies[id].vector;
    labels.nakshatras.forEach((l, i) => {
      l.at = apply(this.turns.sidereal, onSphere((i + 0.5) * NAKSHATRA_ARC, 3.6));
      l.element.classList.toggle('current', i === nakshatra - 1);
    });
    labels.stars.forEach((l, i) => {
      l.at = starVector(i, sky, sky);
      l.element.classList.toggle('current', i === this.uniforms.moonStar.value);
    });
    for (const l of [...Object.values(labels.bodies), ...labels.nakshatras, ...labels.stars]) {
      l.element.classList.toggle('below', l.at[1] < 0);
    }
  }

  render(view: View): void {
    const { camera, width, height } = this;
    // Centre the view on the part of the canvas that the panel leaves free. A camera's picture has its middle in the middle.
    const [aside, up] = this.through ? [0, 0] : [-this.coveredLeft / 2, this.covered / 2];
    camera.aim(toVector(view), view.fov, width, height, aside, up, view.roll);

    const perPixel = view.fov / height;
    this.uniforms.starScale.value =
      this.ratio * Math.max(1, Math.min(1.7, Math.sqrt(60 / view.fov)));
    const radius = Math.max(TRUE_RADIUS, MIN_RADIUS_PX * perPixel) * RAD * FAR;
    // The Sun's disc is a quarter of its square, and the Moon's leaves a thin margin.
    this.discs.sun.size = radius * 4;
    this.discs.moon.size = radius * 1.1;
    for (const [id, size] of PLANETS) {
      // The planets grow as you zoom in, though never to scale.
      this.discs[id].size = size * (60 / view.fov) ** 0.7 * perPixel * RAD * FAR * shaders.PLANET_REACH;
    }
    // The Sun is so far off that its light falls on the Moon along the Sun's own direction.
    this.uniforms.moonLight.value = apply(camera.turn, this.sunlight);

    if (this.through) this.painter.paint(this.overlay, camera, VEIL);
    else this.painter.paint(this.drawings, camera);
    this.placeLabels(view);
  }

  /**
   * Draws the sky at another size onto a picture, with nothing marked as chosen. Afterwards the
   * canvas is empty, so the caller must render again before the page is shown.
   */
  snapshot(onto: CanvasRenderingContext2D, view: View, width: number, height: number, covered: number): Snapshot {
    const before = { width: this.width, height: this.height, sharpness: this.sharpness, covered: this.covered, left: this.coveredLeft, chosen: this.chosen };
    this.choose(undefined);
    this.cover(covered, 0);
    this.topRow = 12;
    this.width = width;
    this.height = height;
    this.ratio = onto.canvas.width / width;
    this.painter.resize(onto.canvas.width, height * this.ratio);
    this.render(view);
    // The browser empties the canvas once the page is shown, so it is copied at once.
    onto.drawImage(this.canvas, 0, 0);
    const { bodies, compass, nakshatras, stars } = this.labels;
    const names = [...compass, ...nakshatras, ...stars, ...Object.values(bodies)]
      .filter((l) => l.shown).map(({ element, spot }) => ({ element, ...spot }));
    this.topRow = TOP_ROW;
    this.choose(before.chosen);
    this.cover(before.covered, before.left);
    this.sharpness = before.sharpness;
    this.resize(before.width, before.height);
    return { names };
  }

  /** Where a direction falls on the screen, or undefined if it is behind the viewer. */
  private project(at: Vector): { x: number; y: number } | undefined {
    const p = this.camera.project(at);
    return p && { x: (p.x * 0.5 + 0.5) * this.width, y: (0.5 - p.y * 0.5) * this.height };
  }

  /** Which way to turn to see a target, in degrees clockwise from the top of the screen, or undefined while it is in sight. */
  bearingTo(target: Target): number | undefined {
    const at = this.vectorOf(target);
    const p = this.project(at);
    if (p && p.x > this.coveredLeft && p.x < this.width && p.y > TOP_ROW && p.y < this.height - this.covered) return undefined;
    const [x, y] = apply(this.camera.turn, at);
    return Math.atan2(x, y) / RAD;
  }

  private placeLabels(view: View): void {
    const { labels, height, covered } = this;
    const free = height - covered;
    const taken: { x: number; y: number }[] = [];
    const place = (l: Label, wanted: boolean, offsetY = l.offsetY, margin = 8) => {
      const p = wanted ? this.project(l.at) : undefined;
      let show = false;
      if (p) {
        const y = p.y + offsetY;
        show = p.x > -60 && p.x < this.width + 60 && y > this.topRow && y < free - margin;
        if (show) l.spot = { x: p.x, y };
        if (show) l.element.style.transform = `translate(${p.x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%)`;
      }
      if (show !== l.shown) {
        l.shown = show;
        l.element.hidden = !show;
      }
      return p;
    };
    for (const id of GRAHAS) {
      const l = labels.bodies[id];
      // Where two are close together, the second name goes above its body.
      const p = this.project(l.at);
      const crowded = p && taken.some((t) => Math.abs(t.x - p.x) < 62 && Math.abs(t.y - p.y - l.offsetY) < 18);
      const offset = crowded ? -l.offsetY : l.offsetY;
      place(l, true, offset);
      // Both the name and the disc itself.
      if (p) taken.push({ x: p.x, y: p.y + offset }, { x: p.x, y: p.y });
    }
    const close = view.fov / height < NAMES_FROM;
    const { chosen } = this;
    const isChosen = (kind: Target['kind'], i: number) => chosen?.kind === kind && 'index' in chosen && chosen.index === i;
    labels.compass.forEach((l, i) => { place(l, close || i % 2 === 0); });
    labels.nakshatras.forEach((l, i) => {
      place(l, close || i === this.uniforms.nakshatra.value || isChosen('nakshatra', i));
    });
    labels.stars.forEach((l, i) => {
      // A star keeps its place when its name would run into another, and is named above or not at all.
      const p = this.project(l.at);
      const room = (offset: number) => !p || !taken.some((t) => Math.abs(t.x - p.x) < 58 && Math.abs(t.y - p.y - offset) < 17);
      const offset = [l.offsetY, -l.offsetY].find(room);
      place(l, isChosen('star', i) || (l.at[1] > 0 && offset !== undefined), offset);
      if (p && l.shown) taken.push({ x: p.x, y: p.y + (offset ?? l.offsetY) });
    });
    const marked = chosen && chosen.kind !== 'nakshatra' ? this.labelOf(chosen) : undefined;
    if (marked) this.marker.at = marked.at;
    place(this.marker, marked !== undefined);
  }
}
