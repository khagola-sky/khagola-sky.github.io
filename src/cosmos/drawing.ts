/** The lines, lights and names drawn over the lands and seas. */
import type { Vector } from '../sky/frame.ts';
import { t } from '../ui/text.ts';
import type { CardId } from './cards.ts';
import { Gallery } from './art.ts';
import type { Painting } from './art.ts';
import type { Egg, Eggs } from './eggs.ts';
import type { Eye } from './eye.ts';
import { between, PAST } from './eye.ts';
import { LAYER_NAMES, LIGHT_NAMES, LOWER_NAMES, RING_NAMES, WORLD_NAMES } from './names.ts';
import type { Colour } from './measures.ts';
import { ANANTA_DEPTH, BRAHMA_CITY, EGG, FOURTEEN, GIRDLE, GLOBE, GOLD, heightOf, LAYERS, LIGHTS, LOKALOKA, LOWER, LOWER_STEP, MANASOTTARA, MERU, RINGS, SECOND_AXLE, SHELL } from './measures.ts';
import { LAYER_COLOURS } from './shaders.ts';

const RAD = Math.PI / 180;
/** A place on a round, by its bearing clockwise from the north. */
export const around = (bearing: number, r: number, z = 0): Vector => [Math.sin(bearing * RAD) * r, Math.cos(bearing * RAD) * r, z];

interface Name { readonly id: CardId; readonly text: string; readonly at: Vector; /** Shown while the eye is between these distances. */ readonly from: number; readonly to: number; readonly lead?: boolean; /** Pixels from a light to its name, to the right, or to the left if less than 0. */ readonly beside?: number; /** Pixels above its place. */ readonly rise?: number; /** The view that shows what is too small to see from here. */ readonly leads?: CardId }
export interface Shown { readonly id: CardId; readonly left: number; readonly top: number; readonly right: number; readonly bottom: number; readonly leads: CardId | undefined }

const FIXED: readonly Name[] = [
  { id: 'meru', text: t('Meru'), at: [0, 0, MERU.height * 0.62], from: 75, to: 1500, lead: true },
  { id: 'svarga', text: t('Svarga'), at: [0, 0, MERU.height * 1.09], from: 110, to: 1500, lead: true, leads: 'svarga' },
  { id: 'meru', text: t('Meru'), at: [0, 0, 0], from: 1500, to: 60_000, lead: true },
  { id: 'bharata', text: t('Bharata'), at: [0, -45, 0], from: 45, to: 700, lead: true },
  ...([['Kimpurusha', 0, -34.5], ['Hari', 0, -23.5], ['Ilavrita', 11.5, -10], ['Ramyaka', 0, 23.5], ['Hiranmaya', 0, 34.5], ['Kuru', 0, 45], ['Ketumala', -33, 0], ['Bhadrashva', 33, 0]] as const)
    .map(([name, x, y]) => ({ id: 'lands' as const, text: t(name), at: [x, y, 0] as const, from: 90, to: 520 })),
  { id: 'kailasa', text: t('Kailasa'), at: [-2, -GIRDLE.near, 1], from: 0, to: 130, lead: true },
  { id: 'bharata', text: t('Himalaya'), at: [13, -40, 11], from: 45, to: 330 },
  { id: 'manasottara', text: t('Manasottara'), at: around(222, MANASOTTARA), from: 24_000, to: 110_000 },
  { id: 'gold', text: t('The golden land'), at: around(150, (GOLD.inner + GOLD.outer) / 2), from: 50_000, to: 330_000, lead: true },
];
/** The cities of the four guardians on Manasottara (5.21.7). */
const CITIES: readonly (readonly [string, number])[] = [[t('Indra’s city'), 90], [t('Yama’s city'), 180], [t('Varuna’s city'), 270], [t('Soma’s city'), 0]];

const LIGHT_COLOURS = {
  sun: '#ffd27a', moon: '#f4f1e2', stars: '#ffe9b8', venus: '#fffbe9', mercury: '#a9d8a0', mars: '#f07a5e', jupiter: '#f6c65b', saturn: '#9db2e6', sages: '#ffe9b8', dhruva: '#ffffff',
} as const;

export class Drawing {
  /** What was named on the screen last time, for tapping. */
  shown: Shown[] = [];
  private readonly pen: CanvasRenderingContext2D;
  private readonly gallery: Gallery;
  private readonly egg = eggPicture(512);
  /** For the many that are far off. */
  private readonly small = eggPicture(96);

  constructor(private readonly canvas: HTMLCanvasElement, private readonly eye: Eye, private readonly eggs: Eggs, private readonly fonts: { readonly display: string; readonly text: string }, arrived: () => void) {
    this.gallery = new Gallery(arrived);
    const pen = canvas.getContext('2d');
    if (!pen) throw new Error('No drawing');
    this.pen = pen;
  }

  resize(ratio: number): void {
    const [width, height] = [Math.round(this.eye.screen.width * ratio), Math.round(this.eye.screen.height * ratio)];
    if (this.canvas.width === width && this.canvas.height === height) return;
    this.canvas.width = width;
    this.canvas.height = height;
    this.pen.setTransform(ratio, 0, 0, ratio, 0, 0);
  }

  draw(sunBearing: number, chosen: CardId | undefined): void {
    const { pen, eye } = this;
    const { width, height } = eye.screen;
    const { above, kailasa, vishnu, vaikuntha, shivaloka } = eye.scenes;
    pen.clearRect(0, 0, width, height);
    this.shown = [];
    const { far } = eye;
    const names: Name[] = [];
    // The earth hides all that is above it from an eye below.
    const under = eye.place[2] < 0;
    const wide = under ? 0 : between(far, 2600, 3900) * (1 - between(far, 150_000, 320_000));
    if (wide > 0) this.rounds(sunBearing, wide, names);
    if (far > 1500 && far < 200_000 && !under) this.spark([0, 0, 0], 3, '#ffd98a', 1);
    const eggNames = far > EGG * 1.4 && vishnu < 1 ? this.others() : [];
    if (vishnu > 0 || vaikuntha > 0 || shivaloka > 0) {
      // One gives way to the other without the dark showing between them.
      this.past(vishnu, shivaloka > 0 ? 1 : vaikuntha, shivaloka);
      return;
    }
    // Asked for one stop early, so that it is there when the eye arrives.
    if (far > EGG) this.gallery.get('vishnu');
    if (far < 160 && eye.place[2] > MERU.height) this.cities(names);
    if (kailasa > 0) this.stand('shiva', [-2, -GIRDLE.near, 5], 5, kailasa);
    if (above > 0) this.globe(above, names, chosen);
    else if (far > 1500 && far < 180_000) this.signs(names);
    if (under) {
      if (far <= 1500) this.below(names);
    } else {
      names.push(...FIXED);
      // Beyond the islands' own front, a name stands where its ring is nearest the eye. Seas stand behind.
      for (const ring of [...RINGS].reverse()) {
        const size = ((ring.outer - ring.inner) / far / eye.lens[1]) * height * 0.5 * Math.max(0.3, Math.sin(eye.high * RAD));
        if (ring.id === 'jambu' ? far < 700 || far > 4000 : size < 15 || ring.outer > far * 1.6) continue;
        const at = ring.id === 'jambu' ? around(eye.round + 100, 50) : around(eye.round + (far < 700 ? 75 : ring.sea ? 180 : 0), (ring.inner + ring.outer) / 2);
        names.push({ id: ring.id, text: RING_NAMES[ring.id], at, from: 0, to: 120_000 });
      }
      if (far > 90_000 && above === 0 && far < 700_000) names.push({ id: 'lokaloka', text: t('Lokaloka'), at: around(eye.round + 180, (LOKALOKA.inner + LOKALOKA.outer) / 2, LOKALOKA.height * 0.94), from: 0, to: 700_000, lead: true });
    }
    if (far > 1_600_000) this.layers(names);
    names.push(...eggNames);
    this.names(names.filter((name) => far >= name.from && far < name.to && !(above > 0 && (name.id === 'gold' || name.id === 'manasottara'))), chosen);
  }

  /** Whether Meru stands between the eye and a place. */
  private hidden(at: Vector): boolean {
    const [x, y, z] = this.eye.place;
    const [dx, dy] = [at[0] - x, at[1] - y];
    const t = -(x * dx + y * dy) / (dx * dx + dy * dy || 1);
    const height = z + (at[2] - z) * t;
    return this.eye.far < 700 && t > 0 && t < 0.97 && Math.hypot(x + dx * t, y + dy * t) < 8 + height * 0.1 && height > 0 && height < MERU.height;
  }

  /** A line through places in the world, broken where the eye cannot see it. */
  private path(points: readonly Vector[], colour: string, width: number, alpha: number): void {
    const { pen, eye } = this;
    pen.beginPath();
    let on = false;
    for (const point of points) {
      const seen = eye.project(point);
      if (!seen || Math.abs(seen.x) > 9000 || Math.abs(seen.y) > 9000) on = false;
      else if (on) pen.lineTo(seen.x, seen.y);
      else {
        pen.moveTo(seen.x, seen.y);
        on = true;
      }
    }
    pen.globalAlpha = alpha;
    pen.strokeStyle = colour;
    pen.lineWidth = width;
    pen.stroke();
    pen.globalAlpha = 1;
  }

  private spark(at: Vector, size: number, colour: string, alpha: number, halo = 4): void {
    const seen = this.eye.project(at);
    if (!seen) return;
    const { pen } = this;
    const glow = pen.createRadialGradient(seen.x, seen.y, 0, seen.x, seen.y, size * halo);
    glow.addColorStop(0, colour);
    glow.addColorStop(0.22, `${colour}88`);
    glow.addColorStop(1, `${colour}00`);
    pen.globalCompositeOperation = 'lighter';
    pen.globalAlpha = alpha;
    pen.fillStyle = glow;
    pen.fillRect(seen.x - size * halo, seen.y - size * halo, size * halo * 2, size * halo * 2);
    pen.globalCompositeOperation = 'source-over';
    pen.fillStyle = colour;
    pen.beginPath();
    pen.arc(seen.x, seen.y, size, 0, 7);
    pen.fill();
    pen.globalAlpha = 1;
  }

  /** The Sun's road and chariot, and the lights stacked above it up to Dhruva. */
  private rounds(sun: number, alpha: number, names: Name[]): void {
    const { eye } = this;
    const round = (r: number, z: number) => Array.from({ length: 121 }, (_, i) => around(i * 3, r, z));
    this.path(round(MANASOTTARA, 10), '#ffdf9a', 1.6, 0.85 * alpha);
    /** How far apart two lights a lakh apart look. The ladder opens when there is room for it. */
    const step = (100 / eye.far / eye.lens[1]) * eye.screen.height * 0.5;
    const open = between(step, 2.5, 6) * alpha;
    if (open > 0) for (const { id, height } of LIGHTS) if (id !== 'dhruva' && id !== 'sages') this.path(round(MANASOTTARA, height), LIGHT_COLOURS[id], 1, 0.3 * open);

    // The two axles (5.21.13-14).
    const height = heightOf('sun');
    const hub = around(sun, SECOND_AXLE, height);
    const dhruva: Vector = [0, 0, heightOf('dhruva')];
    this.path([[0, 0, MERU.height], hub, around(sun, MANASOTTARA, height)], '#f3c777', 1.6, 0.9 * alpha);
    this.path([hub, dhruva], '#f3c777', 1.2, 0.7 * alpha);
    this.spark(dhruva, 3.2, LIGHT_COLOURS.dhruva, alpha, 6);
    names.push({ id: 'dhruva', text: LIGHT_NAMES.dhruva, at: dhruva, from: 0, to: 90_000, beside: 9 });

    if (open > 0) {
      this.path([around(sun, MANASOTTARA, height), around(sun, MANASOTTARA, heightOf('sages'))], '#fff1cf', 1, 0.4 * open);
      for (let i = 0; i < 28; i++) this.spark(around((i * 360) / 28 + 6, MANASOTTARA, heightOf('stars')), 1.2, LIGHT_COLOURS.stars, 0.8 * open, 3);
      for (const { id, height: z } of LIGHTS) {
        if (id === 'sun' || id === 'dhruva') continue;
        if (id === 'sages') for (let i = -3; i <= 3; i++) this.spark(around(sun + i * 0.45, MANASOTTARA, z + 30 * Math.cos(i * 1.7)), 1.7, LIGHT_COLOURS.sages, open);
        else this.spark(around(sun, MANASOTTARA, z), id === 'moon' ? 4.4 : 2.8, LIGHT_COLOURS[id], open);
        if (open > 0.6) names.push({ id, text: LIGHT_NAMES[id], at: around(sun, MANASOTTARA, z), from: 0, to: 40_000, beside: id === 'sages' ? 30 : 11 });
      }
    }
    this.spark(around(sun, MANASOTTARA, height), 7, LIGHT_COLOURS.sun, alpha, 9);
    names.push({ id: 'sun', text: LIGHT_NAMES.sun, at: around(sun, MANASOTTARA, height), from: 0, to: 120_000, lead: true, beside: open > 0.6 ? -14 : 14 });
    for (const [text, bearing] of CITIES) names.push({ id: 'manasottara', text, at: around(bearing, MANASOTTARA, 10), from: 18_000, to: 85_000 });
  }

  /** A painting that stands at a place in the world, facing the eye. Its height is in thousands of yojanas. */
  private stand(name: Painting, at: Vector, tall: number, alpha: number): void {
    const [picture, seen] = [this.gallery.get(name), this.eye.project(at)];
    if (!picture || !seen || alpha <= 0) return;
    const high = (tall / seen.far / this.eye.lens[1]) * this.eye.screen.height * 0.5;
    const wide = (high * picture.naturalWidth) / picture.naturalHeight;
    this.pen.globalAlpha = alpha;
    this.pen.drawImage(picture, seen.x - wide / 2, seen.y - high / 2, wide, high);
    this.pen.globalAlpha = 1;
  }

  /** Vishnu, past all the eggs, then the golden light of his own place, and then Shiva’s beside it. */
  private past(vishnu: number, vaikuntha: number, shivaloka: number): void {
    const { pen, eye } = this;
    const { width, height, top, low, left } = eye.screen;
    const [x, y] = [(width + left) / 2, (top + height - low) / 2];
    pen.globalAlpha = Math.min(1, vishnu * 1.4);
    pen.fillStyle = '#050308';
    pen.fillRect(0, 0, width, height);
    pen.globalAlpha = 1;
    const nearness = Math.max(0.6, Math.min(2.5, Math.sqrt(PAST[shivaloka > 0.5 ? 'shivaloka' : vaikuntha > 0.5 ? 'vaikuntha' : 'vishnu'] / eye.far)));
    /** Fits a painting into the free part of the screen, which it may overlap a little where its edges fade. */
    const hang = (name: Painting, spare: number, alpha: number) => {
      const picture = this.gallery.get(name);
      if (!picture) return 0;
      const size = Math.min((width - left) / picture.naturalWidth, (height - top - low) / picture.naturalHeight) * spare * nearness * (0.88 + 0.12 * alpha);
      pen.globalAlpha = alpha;
      pen.drawImage(picture, x - (picture.naturalWidth * size) / 2, y - (picture.naturalHeight * size) / 2, picture.naturalWidth * size, picture.naturalHeight * size);
      pen.globalAlpha = 1;
      return picture.naturalHeight * size;
    };
    if (vishnu > 0 && vaikuntha < 1) {
      const size = hang('vishnu', 1.1, vishnu);
      // The eggs round him, close together near his body and fewer farther out.
      for (let i = 0; size && i < 340; i++) {
        const [turn, off] = [i * 2.39996, size * (0.12 + 0.95 * (i / 340) ** 0.8)];
        const [ex, ey] = [x + Math.cos(turn) * off * 1.05, y + size * 0.12 + Math.sin(turn) * off * 0.85];
        const r = 0.7 + ((i * 37) % 11) * 0.13;
        pen.globalAlpha = vishnu * (0.25 + ((i * 53) % 17) / 28);
        pen.fillStyle = '#ffb347';
        pen.beginPath();
        pen.arc(ex, ey, r * 2.2, 0, 7);
        pen.globalAlpha *= 0.3;
        pen.fill();
        pen.globalAlpha /= 0.3;
        pen.fillStyle = '#ffe2a6';
        pen.beginPath();
        pen.arc(ex, ey, r, 0, 7);
        pen.fill();
      }
      pen.globalAlpha = 1;
    }
    // Asked for one stop early, like the one before.
    if (vaikuntha <= 0) {
      this.gallery.get('vaikuntha');
      return;
    }
    const gold = pen.createRadialGradient(x, y, 0, x, y, Math.hypot(width, height) * 0.62);
    gold.addColorStop(0, '#e5ad56');
    gold.addColorStop(0.5, '#e1a953');
    gold.addColorStop(1, '#a56a24');
    pen.globalAlpha = vaikuntha;
    pen.fillStyle = gold;
    pen.fillRect(0, 0, width, height);
    pen.globalAlpha = 1;
    if (shivaloka < 1) hang('vaikuntha', 1.12, vaikuntha);
    if (shivaloka > 0) this.together(shivaloka, gold, nearness);
    // The names at the top are light, so the gold is darker there.
    const shade = pen.createLinearGradient(0, 0, 0, top + 30);
    shade.addColorStop(0, 'rgb(52 24 6 / .85)');
    shade.addColorStop(0.7, 'rgb(52 24 6 / .6)');
    shade.addColorStop(1, 'rgb(52 24 6 / 0)');
    pen.globalAlpha = vaikuntha;
    pen.fillStyle = shade;
    pen.fillRect(0, 0, width, top + 30);
    pen.globalAlpha = 1;
  }

  /** The two highest places on one level: Shiva’s in moonlight and Vishnu’s in gold. */
  private together(alpha: number, gold: CanvasGradient, nearness: number): void {
    const { pen, eye } = this;
    const { width, height, top, low, left } = eye.screen;
    const [room, tall] = [width - left, height - top - low];
    const [x, y] = [(width + left) / 2, (top + height - low) / 2 - 8];
    pen.save();
    pen.globalAlpha = alpha;
    pen.fillStyle = gold;
    pen.fillRect(0, 0, width, height);
    const moonlight = pen.createLinearGradient(x - room * 0.5, 0, x + room * 0.16, 0);
    moonlight.addColorStop(0, '#6d8296');
    moonlight.addColorStop(0.45, '#8c9ba4');
    moonlight.addColorStop(1, 'rgb(190 170 130 / 0)');
    pen.fillStyle = moonlight;
    pen.fillRect(0, 0, width, height);
    const size = Math.min(tall * 0.92, room * 0.56) * nearness;
    const [shiva, vishnu] = [this.gallery.get('shiva'), this.gallery.get('vaikuntha')];
    // The pairs themselves, not the pictures, are of one size and stand at one height.
    const place = (picture: HTMLImageElement | undefined, high: number, at: number, middle: readonly [number, number]) => {
      if (!picture) return;
      const wide = (high * picture.naturalWidth) / picture.naturalHeight;
      pen.drawImage(picture, at - wide * middle[0], y - high * middle[1], wide, high);
    };
    place(vishnu, size * 1.12, x + size * 0.47, [0.5, 0.46]);
    place(shiva, size, x - size * 0.44, [0.5, 0.52]);
    pen.font = `17px ${this.fonts.display}`;
    pen.textAlign = 'center';
    pen.lineJoin = 'round';
    pen.lineWidth = 4;
    pen.strokeStyle = 'rgb(38 16 6 / .8)';
    pen.fillStyle = '#ffedc4';
    const foot = Math.min(y + size * 0.6, height - low - 14);
    for (const [text, at] of [[t('Shivaloka'), x - size * 0.46], [t('Vaikuntha'), x + size * 0.46]] as const) {
      pen.strokeText(text, at, foot);
      pen.fillText(text, at, foot);
    }
    pen.restore();
  }

  /** The golden cities on top of Meru, Brahma's in the middle (5.16.28-29). Farther ones are drawn first. */
  private cities(names: Name[]): void {
    const { eye } = this;
    const unit = (at: Vector) => { const seen = eye.project(at); return seen && { ...seen, unit: (1 / seen.far / eye.lens[1]) * eye.screen.height * 0.5 }; };
    const towers: { x: number; y: number; far: number; size: number }[] = [];
    const add = (x: number, y: number, size: number) => {
      const seen = unit([x, y, MERU.height]);
      if (seen) towers.push({ x: seen.x, y: seen.y, far: seen.far, size: size * seen.unit });
    };
    for (const [x, y, size] of [[0, 0, 6.4], [-3, -3, 3.4], [3, -3, 3.4], [-3, 3, 3.4], [3, 3, 3.4], [0, -4, 2.6], [0, 4, 2.6], [-4, 0, 2.6], [4, 0, 2.6]] as const) add((x * BRAHMA_CITY) / 5, (y * BRAHMA_CITY) / 5, size);
    for (let i = 0; i < 8; i++) {
      const [x, y] = around(i * 45, 11.6);
      add(x, y, 2.9);
      for (const [dx, dy] of [[-0.8, -0.8], [0.8, -0.8], [-0.8, 0.8], [0.8, 0.8]] as const) add(x + dx, y + dy, 1.7);
    }
    for (const tower of towers.sort((a, b) => b.far - a.far)) if (tower.size > 3) this.tower(tower.x, tower.y, tower.size);
    names.push({ id: 'svarga', text: t('Brahma’s city'), at: [0, 0, MERU.height + 7.6], from: 0, to: 110, lead: true });
    for (const [text, bearing] of CITIES) names.push({ id: 'svarga', text, at: around(bearing, 11.6, MERU.height + 3.9), from: 0, to: 80 });
  }

  /** A temple tower with a curved spire, as in old paintings, standing at a place on the screen. */
  private tower(x: number, y: number, s: number): void {
    const { pen } = this;
    pen.save();
    pen.translate(x, y);
    const [w, base] = [s * 0.21, s * 0.26];
    const gold = pen.createLinearGradient(-w, 0, w, 0);
    gold.addColorStop(0, '#8a5316');
    gold.addColorStop(0.38, '#ffdf8f');
    gold.addColorStop(0.62, '#f0b850');
    gold.addColorStop(1, '#7a430f');
    pen.fillStyle = gold;
    pen.strokeStyle = 'rgb(66 32 8 / .75)';
    pen.lineWidth = Math.max(0.5, s * 0.012);
    pen.beginPath();
    pen.moveTo(-w * 1.15, 0);
    pen.lineTo(-w * 1.15, -s * 0.05);
    pen.lineTo(-w, -s * 0.05);
    pen.lineTo(-w, -base);
    pen.bezierCurveTo(-w * 0.98, -s * 0.52, -w * 0.62, -s * 0.72, -w * 0.24, -s * 0.84);
    pen.lineTo(w * 0.24, -s * 0.84);
    pen.bezierCurveTo(w * 0.62, -s * 0.72, w * 0.98, -s * 0.52, w, -base);
    pen.lineTo(w, -s * 0.05);
    pen.lineTo(w * 1.15, -s * 0.05);
    pen.lineTo(w * 1.15, 0);
    pen.closePath();
    pen.fill();
    pen.stroke();
    if (s > 16) {
      pen.beginPath();
      for (const up of [0.26, 0.38, 0.5, 0.61, 0.71]) {
        const half = w * (up < 0.3 ? 1 : 1 - ((up - 0.26) / 0.62) ** 1.7 * 0.95);
        pen.moveTo(-half, -s * up);
        pen.quadraticCurveTo(0, -s * (up - 0.025), half, -s * up);
      }
      pen.stroke();
      pen.fillStyle = '#4a1c08';
      pen.beginPath();
      pen.moveTo(-w * 0.3, -s * 0.05);
      pen.lineTo(-w * 0.3, -s * 0.13);
      pen.quadraticCurveTo(0, -s * 0.21, w * 0.3, -s * 0.13);
      pen.lineTo(w * 0.3, -s * 0.05);
      pen.fill();
    }
    pen.fillStyle = '#ffe9ae';
    pen.beginPath();
    pen.ellipse(0, -s * 0.86, w * 0.34, s * 0.026, 0, 0, 7);
    pen.ellipse(0, -s * 0.915, w * 0.17, s * 0.035, 0, 0, 7);
    pen.fill();
    pen.restore();
  }

  /**
   * The names of the open egg, and Brahma at its top. The worlds stand at their true heights, so all but the four highest
   * meet in one point at the middle. Their names fan out from it, above and below the earth, each with a line to its place.
   */
  private globe(alpha: number, names: Name[], chosen: CardId | undefined): void {
    const { pen, eye } = this;
    const top = FOURTEEN.at(-1)?.height ?? 0;
    this.path([[0, 0, 0], [0, 0, top]], '#ffe9b8', 1.2, 0.35 * alpha);
    this.spark([0, 0, 0], 3, '#ffd98a', alpha, 6);
    this.stand('brahma', [0, 0, top + GLOBE.reach * 0.08], GLOBE.reach * 0.6, alpha);
    const clear = alpha * (1 - between(eye.far, 1_600_000, 2_600_000));
    const middle = eye.project([0, 0, 0]);
    if (clear <= 0.6 || !middle) return;
    const picked = FOURTEEN.find(({ id, height }) => id === chosen && height > GOLD.outer * 0.2);
    if (picked) this.path(Array.from({ length: 73 }, (_, i) => around(i * 5, GLOBE.reach * 1.04, picked.height)), '#ffd98a', 2.4, 0.95);

    const { height, low } = eye.screen;
    const gap = Math.max(22, Math.min(25, (height - low - middle.y - 14) / 7.6));
    const column = Math.max(34, Math.min(eye.screen.width / 4, (GLOBE.reach / middle.far / eye.lens[1]) * height * 0.5 + 12));
    /** A name to the left or right of the middle, at a height on the screen, with a line to its true place. */
    const hang = (id: CardId, text: string, at: Vector, y: number, side: number, leads?: CardId) => {
      const place = eye.project(at);
      if (!place) return;
      pen.beginPath();
      pen.moveTo(place.x, place.y);
      pen.lineTo(place.x + side * column * 0.72, y);
      pen.lineTo(place.x + side * (column - 5), y);
      pen.globalAlpha = 0.55 * clear;
      pen.strokeStyle = id === chosen ? '#ffb08a' : '#ffe9b8';
      pen.lineWidth = id === chosen ? 1.8 : 1;
      pen.stroke();
      pen.globalAlpha = 1;
      names.push({ id, text, at, rise: place.y - y, beside: side * column, from: 0, to: 9e9, lead: true, ...(leads ? { leads } : {}) });
    };
    // The earth is to the right, and from it the names go up and down by turns on either side.
    const earth = FOURTEEN.findIndex(({ id }) => id === 'bhur');
    const leads = (id: string): CardId | undefined => (id === 'bhur' ? 'islands' : id === 'bhuvar' ? 'ladder' : id === 'svarga' ? 'svarga' : undefined);
    const last = { [-1]: middle.y + gap / 2, 1: middle.y + gap };
    FOURTEEN.slice(earth).forEach(({ id, height: z }, i) => {
      const side = i % 2 ? -1 : 1;
      const at: Vector = [0, 0, z];
      const y = Math.min(eye.project(at)?.y ?? 0, last[side] - gap);
      last[side] = y;
      hang(id, WORLD_NAMES[id], at, y, side, leads(id));
    });
    [...LOWER, 'ananta' as const].forEach((id, i) => {
      const at: Vector = [0, 0, id === 'ananta' ? -ANANTA_DEPTH : -(i + 1) * LOWER_STEP];
      hang(id, id === 'ananta' ? t('Ananta') : LOWER_NAMES[id], at, middle.y + (gap * (i + 1)) / 2, i % 2 ? 1 : -1, 'under');
    });
    names.push({ id: 'waters', text: t('Water'), at: [0, 0, -(GLOBE.water + SHELL) / 2], from: 0, to: 9e9 });
    names.push({ id: 'lokaloka', text: t('Lokaloka'), at: around(eye.round - 90, (LOKALOKA.inner + LOKALOKA.outer) / 2 + 20_000, LOKALOKA.height * 0.32), from: 0, to: 9e9 });
  }

  /** The names of the layers, each where the layer is widest on the screen, and of the egg in their midst. Each leads to its own view. */
  private layers(names: Name[]): void {
    const { eye } = this;
    const { up } = eye.axes;
    const { height } = eye.screen;
    const scale = (height * 0.5) / eye.lens[1] / eye.far;
    const on = (r: number): Vector => [up[0] * r, up[1] * r, up[2] * r];
    const rounds: readonly { id: CardId; text: string; outer: number }[] = [
      { id: 'shell', text: t('The egg'), outer: SHELL },
      ...LAYERS.map(({ id, outer }) => ({ id: `layer-${id}` as const, text: LAYER_NAMES[id], outer })),
    ];
    rounds.forEach(({ id, text, outer }, i) => {
      const inner = rounds[i - 1]?.outer ?? 0;
      const [size, within] = [outer * scale, inner * scale];
      if (size < 3 || within > height || this.eggs.many(eye) > 0.5) return;
      const own = { id, text, from: 0, to: 9e99, lead: true, leads: id };
      if (size < 60) names.push({ ...own, at: [0, 0, 0], rise: -(size + 15) });
      // While the egg itself is open, its worlds are named instead.
      else if (i === 0) return;
      else names.push({ ...own, at: on(size < height * 0.75 ? Math.max(outer * 0.55, inner) : inner), rise: size < height * 0.75 ? 0 : 20 });
    });
  }

  /** The many eggs. Returns the names of the nearest. */
  private others(): Name[] {
    const { pen, eye } = this;
    const open = eye.project([0, 0, 0]);
    const eggs = this.eggs.seen(eye);
    const many = this.eggs.many(eye);
    const draw = (some: readonly Egg[]) => {
      for (const { x, y, size, alpha } of some) {
        pen.globalAlpha = alpha;
        pen.drawImage(size > 40 ? this.egg : this.small, x - size, y - size, size * 2, size * 2);
      }
    };
    if (open && many < 1) {
      // The open one, drawn under these, hides those behind it.
      pen.save();
      pen.beginPath();
      pen.rect(0, 0, eye.screen.width, eye.screen.height);
      pen.arc(open.x, open.y, EGG / open.far / eye.pixel, 0, 7);
      pen.clip('evenodd');
      draw(eggs.filter(({ far }) => far > open.far));
      pen.restore();
      draw(eggs.filter(({ far }) => far <= open.far));
    } else draw(eggs);
    pen.globalAlpha = 1;
    if (eye.scenes.vishnu > 0 || many < 1 || this.eggs.flying) return [];
    // A name is left out where a nearer egg lies over it.
    return eggs.filter((egg, i) => egg.alpha > 0.7 && !eggs.slice(i + 1).some((one) => Math.hypot(egg.x - one.x, egg.y + egg.size - one.y) < one.size + 14)).slice(-7)
      .map((egg) => ({ id: 'eggs' as const, text: t('Egg'), at: egg.at, rise: -(egg.size + 11), from: 0, to: 9e99 }));
  }

  /** From far out Svarga and the lower worlds are too small to see. Their names hang over and under Meru, and lead to them. */
  private signs(names: Name[]): void {
    const { pen, eye } = this;
    const under = eye.place[2] < 0;
    const [middle, wide] = [[0, 0, 0] as const, eye.far > 60_000];
    const seen = eye.project(middle);
    if (!seen) return;
    if (!under && (eye.high < 45 || wide)) names.push({ id: 'svarga', text: t('Svarga'), at: middle, from: 0, to: 9e9, lead: true, rise: wide ? 1 : 22, leads: 'svarga', ...(wide ? { beside: -14 } : {}) });
    if (eye.high > 30) return;
    const step = Math.min(21, (eye.screen.height - eye.screen.low - seen.y - 24) / 8);
    if (eye.high > -1 || step < 17 || eye.high < -70) {
      names.push({ id: 'under', text: t('The lower worlds'), at: middle, from: 0, to: 9e9, lead: true, rise: under ? -16 : -23, leads: 'under' });
      return;
    }
    pen.strokeStyle = 'rgb(255 233 184 / .5)';
    pen.lineWidth = 1.2;
    pen.beginPath();
    pen.moveTo(seen.x, seen.y);
    pen.lineTo(seen.x, seen.y + step * 8);
    pen.stroke();
    [...LOWER, 'ananta' as const].forEach((id, i) => {
      const y = seen.y + step * (i + 1);
      pen.fillStyle = `hsl(${String((i * 47 + 20) % 360)} 80% 72%)`;
      pen.beginPath();
      pen.arc(seen.x, y, 3.2, 0, 7);
      pen.fill();
      names.push({ id, text: id === 'ananta' ? t('Ananta') : LOWER_NAMES[id], at: middle, from: 0, to: 9e9, lead: true, beside: i % 2 ? -11 : 11, rise: -step * (i + 1), leads: 'under' });
    });
  }

  /** The names of the lower worlds, and Ananta under them. */
  private below(names: Name[]): void {
    const { eye } = this;
    // On a narrow screen the names stand inside the edge of each world.
    const side = eye.round - 90;
    LOWER.forEach((id, i) => { names.push({ id, text: LOWER_NAMES[id], at: around(side, 25, -(i + 1) * LOWER_STEP), from: 0, to: 9e9, lead: true }); });
    names.push({ id: 'ananta', text: t('Ananta'), at: around(side, 25, -ANANTA_DEPTH + 9), from: 0, to: 9e9, lead: true });
    names.push({ id: 'jambu', text: t('Jambudvipa'), at: around(side, 25, 0), from: 0, to: 9e9, lead: true });
    this.hoods([0, 0, -ANANTA_DEPTH], 1);
  }

  /** The hoods of Ananta, in three rows. */
  private hoods(at: Vector, scale: number): void {
    const { pen, eye } = this;
    const seat = eye.project(at);
    if (!seat) return;
    const unit = (scale / seat.far / eye.lens[1]) * eye.screen.height * 0.5;
    // Hoods in three rows, the farthest first, each with its gem.
    for (const [count, reach, size] of [[15, 25, 4.6], [11, 19, 4.8], [7, 13, 5.2]] as const) {
      const heads = Array.from({ length: count }, (_, i) => {
        const lean = ((i / (count - 1)) * 2 - 1) * 78 * RAD;
        return { lean, x: seat.x + Math.sin(lean) * reach * unit * 1.2, y: seat.y - (Math.cos(lean) * reach * 0.95 + 1) * unit };
      });
      for (const { lean, x, y } of heads) {
        const foot = seat.x + Math.sin(lean) * 7 * unit;
        const neck = pen.createLinearGradient(0, seat.y, 0, y);
        neck.addColorStop(0, '#15121f');
        neck.addColorStop(1, '#4a4a66');
        pen.strokeStyle = neck;
        pen.lineWidth = 1.5 * unit;
        pen.beginPath();
        pen.moveTo(foot, seat.y + unit);
        pen.quadraticCurveTo(foot + (x - foot) * 0.75, seat.y - reach * 0.2 * unit, x, y + 2 * unit);
        pen.stroke();
      }
      for (const { lean, x, y } of heads) this.hood(x, y, lean * 0.5, size * unit);
    }
  }

  /** A cobra's hood, narrow at the neck, with a mark on it and a gem above. */
  private hood(x: number, y: number, lean: number, s: number): void {
    const { pen } = this;
    pen.save();
    pen.translate(x, y);
    pen.rotate(lean);
    pen.beginPath();
    pen.moveTo(0, -s * 0.72);
    pen.bezierCurveTo(s * 0.3, -s * 0.74, s * 0.78, -s * 0.35, s * 0.5, s * 0.16);
    pen.quadraticCurveTo(s * 0.18, s * 0.55, s * 0.15, s);
    pen.lineTo(-s * 0.15, s);
    pen.quadraticCurveTo(-s * 0.18, s * 0.55, -s * 0.5, s * 0.16);
    pen.bezierCurveTo(-s * 0.78, -s * 0.35, -s * 0.3, -s * 0.74, 0, -s * 0.72);
    const skin = pen.createLinearGradient(0, -s * 0.8, 0, s);
    skin.addColorStop(0, '#d9cfae');
    skin.addColorStop(0.45, '#8c8399');
    skin.addColorStop(1, '#33304a');
    pen.fillStyle = skin;
    pen.fill();
    pen.strokeStyle = '#17121f';
    pen.lineWidth = Math.max(0.5, s * 0.05);
    pen.stroke();
    pen.strokeStyle = '#4b2f3a';
    pen.lineWidth = s * 0.07;
    pen.beginPath();
    pen.moveTo(-s * 0.26, -s * 0.12);
    pen.quadraticCurveTo(0, s * 0.42, s * 0.26, -s * 0.12);
    pen.stroke();
    const gem = pen.createRadialGradient(0, -s * 0.62, 0, 0, -s * 0.62, s * 0.55);
    gem.addColorStop(0, '#fff3cf');
    gem.addColorStop(0.2, '#ffb060');
    gem.addColorStop(0.35, '#ff7a3a66');
    gem.addColorStop(1, '#ff6a3a00');
    pen.fillStyle = gem;
    pen.fillRect(-s * 0.55, -s * 1.17, s * 1.1, s * 1.1);
    pen.restore();
  }

  private names(names: readonly Name[], chosen: CardId | undefined): void {
    const { pen, eye, fonts } = this;
    const { width, height, top, low, left: hidden } = eye.screen;
    pen.textBaseline = 'middle';
    pen.lineJoin = 'round';
    for (const { id, text, at, lead, beside, rise = 0, leads } of [...names].sort((a, b) => Number(b.lead ?? false) - Number(a.lead ?? false))) {
      const place = this.hidden(at) ? undefined : eye.project(at);
      if (!place) continue;
      const seen = { x: place.x, y: place.y - rise };
      pen.font = lead ? `17px ${fonts.display}` : `14px ${fonts.text}`;
      const w = pen.measureText(text).width;
      let left = beside ? seen.x + beside - (beside < 0 ? w : 0) : seen.x - w / 2;
      // A name beside a light changes side rather than run off the screen.
      if (beside && beside > 0 && left + w > width - 6) left = seen.x - beside - w;
      const box = { id, left: left - 5, right: left + w + 5, top: seen.y - (lead ? 11 : 9), bottom: seen.y + (lead ? 11 : 9), leads };
      if (box.left < hidden + 2 || box.right > width - 2 || box.top < top || box.bottom > height - low) continue;
      if (this.shown.some((s) => s.left < box.right && s.right > box.left && s.top < box.bottom - 2 && s.bottom - 2 > box.top)) continue;
      this.shown.push(box);
      pen.strokeStyle = 'rgb(14 8 5 / .78)';
      pen.lineWidth = 4;
      pen.strokeText(text, left, seen.y);
      pen.fillStyle = id === chosen && id !== 'eggs' ? '#ffb08a' : lead ? '#ffe9bf' : '#f7ecd6';
      pen.fillText(text, left, seen.y);
    }
  }
}

/** An egg from afar, cut open like the one that is near: the outermost layer, and the next one deep inside, a tenth as wide. */
function eggPicture(size: number): HTMLCanvasElement {
  const picture = document.createElement('canvas');
  picture.width = picture.height = size;
  const pen = picture.getContext('2d');
  if (!pen) return picture;
  pen.scale(size / 256, size / 256);
  const css = ([r, g, b]: Colour, light: number) => `rgb(${String(Math.round(r * light * 255))} ${String(Math.round(g * light * 255))} ${String(Math.round(b * light * 255))})`;
  const { great, self } = LAYER_COLOURS;
  const body = pen.createRadialGradient(128, 128, 0, 128, 128, 126);
  body.addColorStop(0, css(great, 0.62));
  body.addColorStop(0.6, css(great, 0.38));
  body.addColorStop(1, css(great, 0.27));
  pen.fillStyle = body;
  pen.strokeStyle = 'rgb(255 222 160 / .6)';
  pen.lineWidth = 2.5;
  pen.beginPath();
  pen.arc(128, 128, 126, 0, 7);
  pen.fill();
  pen.stroke();
  pen.fillStyle = css(self, 0.6);
  pen.beginPath();
  pen.arc(128, 128, 12.6, 0, 7);
  pen.fill();
  pen.stroke();
  return picture;
}
