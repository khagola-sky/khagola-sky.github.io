import {
  AdditiveBlending,
  BackSide,
  BufferAttribute,
  BufferGeometry,
  Color,
  DoubleSide,
  Group,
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
import { NAMED_STARS, STARS_BASE64 } from '../data/stars.ts';
import { nakshatraName } from '../engine/index.ts';
import type { Sky } from './frame.ts';
import { toVector } from './frame.ts';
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
  private readonly shared = { uSun: { value: new Vector3(0, 1, 0) }, uMoonlight: { value: 0 } };
  private readonly uniforms = {
    milkyWay: { value: 0 },
    starLimit: { value: 6 },
    starScale: { value: 1 },
    nakshatra: { value: 0 },
    elongation: { value: 0 },
    sunLow: { value: 0 },
    moonLight: { value: new Vector3() },
    night: { value: 1 },
  };
  private readonly labels: {
    sun: Label;
    moon: Label;
    compass: Label[];
    nakshatras: Label[];
    stars: Label[];
  };
  private width = 1;
  private height = 1;
  private covered = 0;
  private starLimit = 0;

  /** Throws if WebGL is not available. */
  constructor(canvas: HTMLCanvasElement, labelLayer: HTMLElement, onReady: () => void) {
    this.renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'low-power' });
    this.renderer.sortObjects = true;

    const add = (parent: Group | Scene, geometry: BufferGeometry, material: ShaderMaterial, order: number) => {
      const mesh = new Mesh(geometry, material);
      mesh.renderOrder = order;
      mesh.frustumCulled = false;
      parent.add(mesh);
      return mesh;
    };
    const flat = { depthTest: false, depthWrite: false } as const;

    add(this.scene, new SphereGeometry(100, 48, 32), new ShaderMaterial({
      ...flat, side: BackSide, uniforms: this.shared,
      vertexShader: shaders.DOME_VERTEX, fragmentShader: shaders.DOME_FRAGMENT,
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

    const nakshatras = new ShaderMaterial({
      ...flat, side: DoubleSide, transparent: true,
      uniforms: { uCurrent: uniforms.nakshatra, uInk: { value: IVORY } },
      vertexShader: shaders.RIBBON_VERTEX, fragmentShader: shaders.NAKSHATRA_FRAGMENT,
    });
    add(this.sidereal, ribbon(-1.7, 1.7, 70), nakshatras, 3);

    const arc = new ShaderMaterial({
      ...flat, side: DoubleSide, transparent: true,
      uniforms: { uElongation: uniforms.elongation, uDone: { value: IVORY }, uNow: { value: VERMILION } },
      vertexShader: shaders.RIBBON_VERTEX, fragmentShader: shaders.TITHI_FRAGMENT,
    });
    add(this.tithi, ribbon(-3.3, -2.7, 70), arc, 4);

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
    this.sun = disc(shaders.SUN_FRAGMENT, { uLow: uniforms.sunLow }, 5);
    this.moon = disc(shaders.MOON_FRAGMENT, { uLight: uniforms.moonLight, uNight: uniforms.night }, 6);

    // The ground is see-through, so what has set can still be found below the horizon.
    add(this.scene, new SphereGeometry(10, 64, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), new ShaderMaterial({
      ...flat, side: BackSide, transparent: true, uniforms: this.shared,
      vertexShader: shaders.DOME_VERTEX, fragmentShader: shaders.GROUND_FRAGMENT,
    }), 7);

    const label = (text: string, kind: string, offsetY = 0): Label => {
      const element = document.createElement('span');
      element.className = `label ${kind}`;
      element.textContent = text;
      element.hidden = true;
      labelLayer.append(element);
      return { element, at: new Vector3(), offsetY, shown: false };
    };
    this.labels = {
      sun: label('Sun', 'body', 30),
      moon: label('Moon', 'body', 30),
      compass: ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'].map((name, i) => {
        const point = label(name, i % 2 ? 'compass minor' : 'compass');
        point.at.set(...toVector({ altitude: -1.6, azimuth: i * 45 }));
        return point;
      }),
      nakshatras: Array.from({ length: 27 }, (_, i) => label(nakshatraName(i + 1), 'nakshatra')),
      stars: NAMED_STARS.map(([name]) => label(name, 'star', 13)),
    };
  }

  get sunInView(): boolean {
    return this.labels.sun.shown;
  }

  get moonInView(): boolean {
    return this.labels.moon.shown;
  }

  resize(width: number, height: number, coveredBelow: number): void {
    this.width = width;
    this.height = height;
    this.covered = coveredBelow;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(width, height, false);
  }

  setSky(sky: Sky, nakshatra: number): void {
    const [e, u, s] = sky.equatorialToWorld;
    this.equatorial.matrix.set(...e, 0, ...u, 0, ...s, 0, 0, 0, 0, 1);
    this.ecliptic.rotation.x = sky.obliquity * RAD;
    this.sidereal.rotation.z = sky.ayanamsha * RAD;
    this.tithi.rotation.z = (sky.sun + sky.ayanamsha) * RAD;
    this.precession.rotation.z = sky.precession * RAD;
    this.j2000.rotation.x = -sky.obliquity * RAD;
    this.scene.updateMatrixWorld(true);

    const elongation = (((sky.moon - sky.sun) % 360) + 360) % 360;
    const illuminated = (1 - Math.cos(elongation * RAD)) / 2;
    const sunUp = sky.sunVector[1];
    const dark = Math.max(0, Math.min(1, (-sunUp - 0.02) / 0.28));
    const moonlight = illuminated * Math.max(0, Math.min(1, sky.moonVector[1] * 3)) * dark;

    this.shared.uSun.value.set(...sky.sunVector);
    this.shared.uMoonlight.value = moonlight;
    this.uniforms.nakshatra.value = nakshatra - 1;
    this.uniforms.elongation.value = elongation;
    this.sun.position.set(...sky.sunVector).multiplyScalar(60);
    this.moon.position.set(...sky.moonVector).multiplyScalar(60);
    this.uniforms.sunLow.value = Math.max(0, 1 - Math.abs(sunUp) / 0.25);
    this.uniforms.night.value = dark;
    // Faintest star seen: none by day, magnitude 6 once the Sun is 18° down, fewer in moonlight.
    this.starLimit = sunUp > -0.03 ? -3 : -3 + 9.5 * Math.sqrt(dark) - 1.2 * moonlight;
    this.uniforms.starLimit.value = this.starLimit;
    this.uniforms.milkyWay.value = 0.42 * dark ** 3 * (1 - 0.8 * moonlight);

    const { labels } = this;
    labels.sun.at.set(...sky.sunVector);
    labels.moon.at.set(...sky.moonVector);
    labels.nakshatras.forEach((l, i) => {
      this.sidereal.localToWorld(l.at.copy(onSphere((i + 0.5) * NAKSHATRA_ARC, 3.6)));
      l.element.classList.toggle('current', i === nakshatra - 1);
    });
    NAMED_STARS.forEach(([, ra, dec], i) => {
      const l = labels.stars[i];
      if (l) this.j2000.localToWorld(l.at.copy(onSphere(ra, dec)));
    });
    for (const l of [labels.sun, labels.moon, ...labels.nakshatras]) {
      l.element.classList.toggle('below', l.at.y < 0);
    }
  }

  render(view: View): void {
    const { camera, width, height } = this;
    camera.fov = view.fov;
    camera.aspect = width / height;
    // Centre the view on the part of the canvas that the panel leaves free.
    camera.setViewOffset(width, height, 0, this.covered / 2, width, height);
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
    for (const body of [this.sun, this.moon]) body.quaternion.copy(camera.quaternion);
    // The Sun is so far off that its light falls on the Moon along the Sun's own direction.
    this.uniforms.moonLight.value.copy(this.shared.uSun.value).transformDirection(camera.matrixWorldInverse);

    this.renderer.render(this.scene, camera);
    this.placeLabels(view);
  }

  private placeLabels(view: View): void {
    const { labels, camera } = this;
    const free = this.height - this.covered;
    const point = new Vector3();
    const place = (l: Label, wanted: boolean, margin = 60) => {
      point.copy(l.at).applyMatrix4(camera.matrixWorldInverse);
      let show = wanted && point.z < -0.05;
      if (show) {
        point.applyMatrix4(camera.projectionMatrix);
        const x = (point.x * 0.5 + 0.5) * this.width;
        const y = (0.5 - point.y * 0.5) * this.height + l.offsetY;
        show = x > -60 && x < this.width + 60 && y > 0 && y < free - margin;
        if (show) l.element.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%)`;
      }
      if (show !== l.shown) {
        l.shown = show;
        l.element.hidden = !show;
      }
    };
    // The rest keep clear of the buttons above the panel.
    place(labels.sun, true, 10);
    place(labels.moon, true, 10);
    const close = view.fov / this.height < NAMES_FROM;
    labels.compass.forEach((l, i) => { place(l, close || i % 2 === 0); });
    labels.nakshatras.forEach((l, i) => { place(l, close || i === this.uniforms.nakshatra.value); });
    for (const l of labels.stars) place(l, close && this.starLimit > 3 && l.at.y > 0);
  }
}
