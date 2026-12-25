import {
  AdditiveBlending,
  BackSide,
  BufferAttribute,
  BufferGeometry,
  Color,
  DoubleSide,
  Group,
  LineSegments,
  LinearFilter,
  Mesh,
  PerspectiveCamera,
  PlaneGeometry,
  Points,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  TextureLoader,
  Vector3,
  WebGLRenderer,
} from 'three';
import milkyWayUrl from '../assets/milky-way.webp';
import { STARS_BASE64 } from '../data/stars.ts';
import { GRAHAS, nakshatraName, TEXT_STARS, textStarPlace } from '../engine/index.ts';
import type { GrahaId } from '../engine/index.ts';
import { grahaName, nakshatraDevanagari, STAR_DEVANAGARI } from '../ui/names.ts';
import type { Sky, Vector } from './frame.ts';
import { STAR_NAMES, starVector, toVector } from './frame.ts';
import * as shaders from './shaders.ts';

const RAD = Math.PI / 180;
const NAKSHATRA_ARC = 360 / 27;
/** True angular radius of the Sun and Moon, degrees. */
const TRUE_RADIUS = 0.26;
/** Lesser names are shown once the view is finer than this, in degrees per pixel. */
const NAMES_FROM = 0.085;
/** They are never drawn smaller than this, so they are larger than life until you zoom in. */
const MIN_RADIUS_PX = 15;
const IVORY = new Color().setRGB(0.96, 0.89, 0.74);
/** The planets and nodes. Sizes are pixels at a field of view of 60°. */
const PLANETS: readonly (readonly [id: GrahaId, size: number, tint: readonly [number, number, number], bands: number, ring: number, empty: number])[] = [
  ['mercury', 5, [0.78, 0.74, 0.68], 0, 0, 0],
  ['venus', 7, [1, 0.96, 0.82], 0, 0, 0],
  ['mars', 6, [0.98, 0.48, 0.28], 0, 0, 0],
  ['jupiter', 8, [0.96, 0.84, 0.66], 1, 0, 0],
  ['saturn', 6.5, [0.94, 0.82, 0.54], 0.4, 1, 0],
  ['rahu', 8, [0.80, 0.52, 0.78], 0, 0, 1],
  ['ketu', 8, [0.52, 0.70, 0.78], 0, 0, 1],
];
const VERMILION = new Color().setRGB(0.93, 0.36, 0.22);

/** Unit vector on the sphere: longitude and latitude in degrees, z to the pole. */
function onSphere(longitude: number, latitude: number): Vector3 {
  const c = Math.cos(latitude * RAD);
  return new Vector3(c * Math.cos(longitude * RAD), c * Math.sin(longitude * RAD), Math.sin(latitude * RAD));
}

/** A strip all the way round the ecliptic between two latitudes. */
function ribbon(from: number, to: number, radius: number): BufferGeometry {
  const positions: number[] = [];
  const places: number[] = [];
  const index: number[] = [];
  for (let i = 0; i <= 360; i++) {
    for (const latitude of [from, to]) {
      positions.push(...onSphere(i, latitude).multiplyScalar(radius).toArray());
      places.push(i, latitude);
    }
    if (i < 360) index.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 1, 2 * i + 3, 2 * i + 2);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(positions), 3));
  geometry.setAttribute('aPlace', new BufferAttribute(new Float32Array(places), 2));
  geometry.setIndex(index);
  return geometry;
}

/** Half a sphere, above (1) or below (-1) the horizon, with its rings closest at the horizon, where colours change most. */
function dome(side: 1 | -1, radius: number): BufferGeometry {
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
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(positions), 3));
  geometry.setIndex(index);
  return geometry;
}

/** The faint stars, a quiet background to those the text names. */
function starGeometry(): BufferGeometry {
  const bytes = Uint8Array.from(atob(STARS_BASE64), (c) => c.charCodeAt(0));
  const data = new DataView(bytes.buffer);
  const count = bytes.length / 6;
  const positions = new Float32Array(count * 3);
  const magnitudes = new Float32Array(count);
  const colors = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const ra = (data.getUint16(i * 6, true) / 65_536) * 360;
    const dec = (data.getInt16(i * 6 + 2, true) / 32_767) * 90;
    onSphere(ra, dec).multiplyScalar(80).toArray(positions, i * 3);
    magnitudes[i] = data.getUint8(i * 6 + 4) / 30 - 2;
    colors[i] = data.getUint8(i * 6 + 5) / 80 - 0.5;
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(positions, 3));
  geometry.setAttribute('aMagnitude', new BufferAttribute(magnitudes, 1));
  geometry.setAttribute('aColor', new BufferAttribute(colors, 1));
  return geometry;
}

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
  readonly at: Vector3;
  readonly offsetY: number;
  shown: boolean;
}

export interface View {
  readonly azimuth: number;
  readonly altitude: number;
  /** Vertical field of view, degrees. */
  readonly fov: number;
}

/** Height of the row of buttons at the top, in CSS pixels. Names would be unreadable behind it. */
const TOP_ROW = 64;

export class SkyScene {
  private readonly renderer: WebGLRenderer;
  private readonly scene = new Scene();
  private readonly camera = new PerspectiveCamera(70, 1, 0.1, 200);
  private readonly equatorial = new Group();
  private readonly ecliptic = new Group();
  private readonly sidereal = new Group();
  private readonly tithi = new Group();
  private readonly precession = new Group();
  private readonly j2000 = new Group();
  private readonly sun: Mesh<PlaneGeometry, ShaderMaterial>;
  private readonly moon: Mesh<PlaneGeometry, ShaderMaterial>;
  private readonly shared = { uSun: { value: new Vector3(0, 1, 0) }, uMoonlight: { value: 0 }, uDaylight: { value: 0 }, uExposure: { value: 1 } };
  private readonly uniforms = {
    milkyWay: { value: 0 },
    starLimit: { value: 6 },
    starScale: { value: 1 },
    nakshatra: { value: 0 },
    elongation: { value: 0 },
    sunLow: { value: 0 },
    moonLight: { value: new Vector3() },
    night: { value: 1 },
    threads: { value: 1 },
    star: { value: -1 },
    moonStar: { value: -1 },
    seen: { value: 1 },
    fade: { value: 1 },
  };
  private readonly planets: { id: GrahaId; size: number; mesh: Mesh<PlaneGeometry, ShaderMaterial> }[];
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
  private readonly sunlight = new Vector3();

  /** Throws if WebGL is not available. */
  constructor(canvas: HTMLCanvasElement, labelLayer: HTMLElement, onReady: () => void) {
    // Screens this fine need no smoothing of edges, and phones draw faster without it.
    this.renderer = new WebGLRenderer({ canvas, antialias: window.devicePixelRatio < 2, powerPreference: 'low-power' });
    this.renderer.sortObjects = true;

    const add = (parent: Group | Scene, geometry: BufferGeometry, material: ShaderMaterial, order: number) => {
      const mesh = new Mesh(geometry, material);
      mesh.renderOrder = order;
      mesh.frustumCulled = false;
      parent.add(mesh);
      return mesh;
    };
    const flat = { depthTest: false, depthWrite: false } as const;

    add(this.scene, dome(1, 100), new ShaderMaterial({
      ...flat, side: DoubleSide, uniforms: this.shared,
      vertexShader: shaders.SKY_VERTEX, fragmentShader: shaders.DOME_FRAGMENT,
    }), 0);

    this.equatorial.matrixAutoUpdate = false;
    this.scene.add(this.equatorial);
    this.equatorial.add(this.ecliptic);
    this.ecliptic.add(this.sidereal, this.precession, this.tithi);
    this.precession.add(this.j2000);

    const texture = new TextureLoader().load(milkyWayUrl, onReady);
    texture.minFilter = LinearFilter;
    texture.generateMipmaps = false;
    const { uniforms } = this;
    const milkyWay = new ShaderMaterial({
      ...flat, side: BackSide, transparent: true, blending: AdditiveBlending,
      uniforms: { uMap: { value: texture }, uStrength: uniforms.milkyWay },
      vertexShader: shaders.DOME_VERTEX, fragmentShader: shaders.MILKY_WAY_FRAGMENT,
    });
    add(this.j2000, new SphereGeometry(90, 48, 32), milkyWay, 1);

    const stars = new ShaderMaterial({
      ...flat, transparent: true, blending: AdditiveBlending,
      uniforms: { uLimit: uniforms.starLimit, uScale: uniforms.starScale },
      vertexShader: shaders.STAR_VERTEX, fragmentShader: shaders.STAR_FRAGMENT,
    });
    const points = new Points(starGeometry(), stars);
    points.renderOrder = 2;
    points.frustumCulled = false;
    this.j2000.add(points);

    // A thread from each star of the text to its place on the ecliptic.
    const ends = TEXT_PLACES.flatMap(({ at, foot }) => {
      const [start, middle, end] = [foot, foot.clone().add(at).normalize(), at];
      return [start, middle, middle, end].map((v) => v.clone().multiplyScalar(69));
    });
    const threads = new BufferGeometry().setFromPoints(ends);
    threads.setAttribute('aStar', new BufferAttribute(new Float32Array(TEXT_PLACES.flatMap((_, i) => [i, i, i, i])), 1));
    const lines = new LineSegments(threads, new ShaderMaterial({
      ...flat, transparent: true, uniforms: { uStrength: uniforms.threads, uChosen: uniforms.star, uCurrent: uniforms.moonStar },
      vertexShader: shaders.THREAD_VERTEX, fragmentShader: shaders.THREAD_FRAGMENT,
    }));
    lines.renderOrder = 3;
    lines.frustumCulled = false;
    this.sidereal.add(lines);

    const starry = new ShaderMaterial({
      ...flat, transparent: true, uniforms: { uScale: uniforms.starScale, uSeen: uniforms.seen, uCurrent: uniforms.moonStar },
      vertexShader: shaders.TEXT_STAR_VERTEX, fragmentShader: shaders.TEXT_STAR_FRAGMENT,
    });
    const starsOf = (parent: Group, places: readonly Vector3[], first: number) => {
      const geometry = new BufferGeometry().setFromPoints(places.map((v) => v.clone().multiplyScalar(69)));
      geometry.setAttribute('aStar', new BufferAttribute(new Float32Array(places.map((_, i) => first + i)), 1));
      const mesh = new Points(geometry, starry);
      mesh.renderOrder = 4;
      mesh.frustumCulled = false;
      parent.add(mesh);
    };
    starsOf(this.sidereal, TEXT_PLACES.map(({ at }) => at), 0);
    starsOf(this.equatorial, [new Vector3(0, 0, 1)], TEXT_PLACES.length);

    const nakshatras = new ShaderMaterial({
      ...flat, side: DoubleSide, transparent: true,
      uniforms: { uCurrent: uniforms.nakshatra, uInk: { value: IVORY }, uFade: uniforms.fade },
      vertexShader: shaders.RIBBON_VERTEX, fragmentShader: shaders.NAKSHATRA_FRAGMENT,
    });
    add(this.sidereal, ribbon(-1.7, 1.7, 70), nakshatras, 3);

    const arc = new ShaderMaterial({
      ...flat, side: DoubleSide, transparent: true,
      uniforms: { uElongation: uniforms.elongation, uDone: { value: IVORY }, uNow: { value: VERMILION }, uFade: uniforms.fade },
      vertexShader: shaders.RIBBON_VERTEX, fragmentShader: shaders.TITHI_FRAGMENT,
    });
    add(this.tithi, ribbon(-3.2, -2.85, 70), arc, 4);

    const disc = (fragmentShader: string, uniforms: ShaderMaterial['uniforms'], order: number) => {
      const mesh = new Mesh(
        new PlaneGeometry(2, 2),
        new ShaderMaterial({ ...flat, transparent: true, uniforms, vertexShader: shaders.DISC_VERTEX, fragmentShader }),
      );
      mesh.renderOrder = order;
      mesh.frustumCulled = false;
      this.scene.add(mesh);
      return mesh;
    };
    this.sun = disc(shaders.SUN_FRAGMENT, { uLow: uniforms.sunLow, uDay: this.shared.uDaylight }, 5);
    this.moon = disc(shaders.MOON_FRAGMENT, { uLight: uniforms.moonLight, uNight: uniforms.night }, 6);

    this.planets = PLANETS.map(([id, size, tint, bands, ring, empty]) => ({
      id, size,
      mesh: disc(shaders.PLANET_FRAGMENT, {
        uTint: { value: new Vector3(...tint) }, uBands: { value: bands }, uRing: { value: ring },
        uEmpty: { value: empty }, uSeen: uniforms.seen,
      }, empty ? 5 : 6),
    }));

    // The ground is see-through, so what has set can still be found below the horizon.
    add(this.scene, dome(-1, 10), new ShaderMaterial({
      ...flat, side: DoubleSide, transparent: true, uniforms: this.shared,
      vertexShader: shaders.GROUND_VERTEX, fragmentShader: shaders.GROUND_FRAGMENT,
    }), 7);

    const label = (text: string, kind: string, offsetY = 0): Label => {
      const element = document.createElement('span');
      element.className = `label ${kind}`;
      element.textContent = text;
      element.hidden = true;
      labelLayer.append(element);
      return { element, at: new Vector3(), offsetY, shown: false };
    };
    this.marker = label('', 'marker');
    this.labels = {
      bodies: Object.fromEntries(GRAHAS.map((id) => {
        const big = id === 'sun' || id === 'moon';
        return [id, label(grahaName(id), big ? 'body' : 'body planet', big ? 30 : 21)];
      })) as Record<GrahaId, Label>,
      compass: ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'].map((name, i) => {
        const point = label(name, i % 2 ? 'compass minor' : 'compass');
        point.at.set(...toVector({ altitude: -1.6, azimuth: i * 45 }));
        return point;
      }),
      nakshatras: Array.from({ length: 27 }, (_, i) => label(nakshatraName(i + 1), 'nakshatra')),
      stars: STAR_NAMES.map((name, i) => {
        const number = TEXT_STARS[i]?.nakshatra;
        return label(number ? nakshatraDevanagari(number) : STAR_DEVANAGARI[name] ?? name, 'star', 17);
      }),
    };
  }

  /** With daylight off, the sky is dark even while the Sun is up. */
  setDaylight(on: boolean): void {
    this.daylight = on;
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
    const at = this.labelOf(target)?.at ?? new Vector3(0, 0, -1);
    return [at.x, at.y, at.z];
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

    const ray = new Vector3((x / this.width) * 2 - 1, 1 - (y / this.height) * 2, 0.5).unproject(this.camera).normalize();
    const onBand = this.sidereal.worldToLocal(ray.clone());
    if (Math.abs(Math.asin(onBand.z) / RAD) < 2.4) {
      const longitude = (Math.atan2(onBand.y, onBand.x) / RAD + 360) % 360;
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
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, this.sharpness));
    this.renderer.setSize(width, height, false);
  }

  /** Sets the most device pixels to draw for each CSS pixel. */
  setSharpness(limit: number): void {
    this.sharpness = limit;
    this.resize(this.width, this.height);
  }

  setSky(sky: Sky, nakshatra: number): void {
    const [e, u, s] = sky.equatorialToWorld;
    this.equatorial.matrix.set(...e, 0, ...u, 0, ...s, 0, 0, 0, 0, 1);
    this.ecliptic.rotation.x = sky.obliquity * RAD;
    this.sidereal.rotation.z = sky.ayanamsha * RAD;
    const { sun, moon } = sky.bodies;
    this.tithi.rotation.z = (sun.longitude + sky.ayanamsha) * RAD;
    this.precession.rotation.z = sky.precession * RAD;
    this.j2000.rotation.x = -sky.obliquity * RAD;
    this.scene.updateMatrixWorld(true);

    const elongation = (((moon.longitude - sun.longitude) % 360) + 360) % 360;
    const illuminated = (1 - Math.cos(elongation * RAD)) / 2;
    // Height of the Sun as far as the light goes.
    const sunUp = this.daylight ? sun.vector[1] : -1;
    const dark = Math.max(0, Math.min(1, (-sunUp - 0.02) / 0.28));
    const moonlight = illuminated * Math.max(0, Math.min(1, moon.vector[1] * 3)) * dark * (this.daylight ? 1 : 0.4);

    this.shared.uDaylight.value = this.daylight ? 1 : 0;
    // The eye opens up as the light goes.
    this.shared.uExposure.value = 20 + 40 * Math.max(0, Math.min(1, (0.12 - sunUp) / 0.3)) ** 2;
    if (this.daylight) this.shared.uSun.value.set(...sun.vector);
    else this.shared.uSun.value.set(0, -1, 0);
    this.shared.uMoonlight.value = moonlight;
    this.uniforms.nakshatra.value = nakshatra - 1;
    this.uniforms.elongation.value = elongation;
    this.sunlight.set(...sun.vector);
    this.sun.position.set(...sun.vector).multiplyScalar(60);
    this.moon.position.set(...moon.vector).multiplyScalar(60);
    for (const { id, mesh } of this.planets) mesh.position.set(...sky.bodies[id].vector).multiplyScalar(60);
    this.uniforms.seen.value = dark;
    this.uniforms.fade.value = 0.55 + 0.45 * dark;
    this.uniforms.threads.value = dark;
    this.uniforms.moonStar.value = TEXT_STARS.findIndex((s) => s.nakshatra === nakshatra);
    this.uniforms.sunLow.value = Math.max(0, 1 - Math.abs(sun.vector[1]) / 0.25);
    this.uniforms.night.value = dark;
    // Faintest star seen: none by day, magnitude 6 once the Sun is 18° down, fewer in moonlight.
    this.starLimit = sunUp > -0.03 ? -3 : -3 + 9.5 * Math.sqrt(dark) - 1.2 * moonlight;
    this.uniforms.starLimit.value = this.starLimit;
    this.uniforms.milkyWay.value = 0.8 * dark ** 3 * (1 - 0.8 * moonlight);

    const { labels } = this;
    for (const id of GRAHAS) labels.bodies[id].at.set(...sky.bodies[id].vector);
    labels.nakshatras.forEach((l, i) => {
      this.sidereal.localToWorld(l.at.copy(onSphere((i + 0.5) * NAKSHATRA_ARC, 3.6)));
      l.element.classList.toggle('current', i === nakshatra - 1);
    });
    labels.stars.forEach((l, i) => {
      l.at.set(...starVector(i, sky.ayanamsha, sky));
      l.element.classList.toggle('current', i === this.uniforms.moonStar.value);
    });
    for (const l of [...Object.values(labels.bodies), ...labels.nakshatras, ...labels.stars]) {
      l.element.classList.toggle('below', l.at.y < 0);
    }
  }

  render(view: View): void {
    const { camera, width, height } = this;
    camera.fov = view.fov;
    camera.aspect = width / height;
    // Centre the view on the part of the canvas that the panel leaves free.
    camera.setViewOffset(width, height, -this.coveredLeft / 2, this.covered / 2, width, height);
    const [x, y, z] = toVector(view);
    camera.lookAt(x, y, z);
    camera.updateMatrixWorld();

    const perPixel = view.fov / height;
    this.uniforms.starScale.value =
      this.renderer.getPixelRatio() * Math.max(1, Math.min(1.7, Math.sqrt(60 / view.fov)));
    const radius = Math.max(TRUE_RADIUS, MIN_RADIUS_PX * perPixel) * RAD * 60;
    // The Sun's disc is a quarter of its square, and the Moon's leaves a thin margin.
    this.sun.scale.setScalar(radius * 4);
    this.moon.scale.setScalar(radius * 1.1);
    for (const { size, mesh } of this.planets) {
      // The planets grow as you zoom in, though never to scale.
      mesh.scale.setScalar(size * (60 / view.fov) ** 0.7 * perPixel * RAD * 60 * shaders.PLANET_REACH);
      mesh.quaternion.copy(camera.quaternion);
    }
    for (const body of [this.sun, this.moon]) body.quaternion.copy(camera.quaternion);
    // The Sun is so far off that its light falls on the Moon along the Sun's own direction.
    this.uniforms.moonLight.value.copy(this.sunlight).transformDirection(camera.matrixWorldInverse);

    this.renderer.render(this.scene, camera);
    this.placeLabels(view);
  }

  /** Where a direction falls on the screen, or undefined if it is behind the viewer. */
  private project(at: Vector3): { x: number; y: number } | undefined {
    const point = at.clone().applyMatrix4(this.camera.matrixWorldInverse);
    if (point.z > -0.05) return undefined;
    point.applyMatrix4(this.camera.projectionMatrix);
    return { x: (point.x * 0.5 + 0.5) * this.width, y: (0.5 - point.y * 0.5) * this.height };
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
        show = p.x > -60 && p.x < this.width + 60 && y > TOP_ROW && y < free - margin;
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
      place(l, isChosen('star', i) || (l.at.y > 0 && offset !== undefined), offset);
      if (p && l.shown) taken.push({ x: p.x, y: p.y + (offset ?? l.offsetY) });
    });
    const marked = chosen && chosen.kind !== 'nakshatra' ? this.labelOf(chosen) : undefined;
    if (marked) this.marker.at.copy(marked.at);
    place(this.marker, marked !== undefined);
  }
}
