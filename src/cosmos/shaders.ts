/**
 * The world of Canto 5, worked out for each point of the screen along its line
 * of sight. Its shapes are all rounds, cones and planes, so no model is needed,
 * and it stays sharp from a mountain in Bharata out to the shell of the egg.
 * Every length comes from measures.ts. The colours are ours, save the gold.
 */
import type { Colour, LayerId, Ring } from './measures.ts';
import { ANANTA_DEPTH, BRAHMA_CITY, EGG, GIRDLE, GLOBE, GOLD, JAMBUDVIPA, LAYERS, LOKALOKA, LOWER, LOWER_STEP, MANASOTTARA, MERU, RANGES, RINGS, SHELL, UPPER } from './measures.ts';

const n = (value: number) => value.toFixed(4);
const vec = (c: Colour) => `vec3(${c.map(n).join(', ')})`;

export const COLOURS: Readonly<Record<Ring['id'], Colour>> = {
  jambu: [0.20, 0.37, 0.20], salt: [0.045, 0.17, 0.29],
  plaksha: [0.52, 0.42, 0.15], sugarcane: [0.36, 0.42, 0.16],
  shalmali: [0.63, 0.24, 0.14], wine: [0.36, 0.035, 0.09],
  kusha: [0.42, 0.52, 0.19], ghee: [0.86, 0.60, 0.14],
  krauncha: [0.32, 0.27, 0.42], milk: [0.89, 0.87, 0.79],
  shaka: [0.09, 0.36, 0.33], whey: [0.70, 0.70, 0.52],
  pushkara: [0.52, 0.22, 0.25], sweet: [0.10, 0.42, 0.55],
};

/** Chooses the round that a place belongs to. */
const rings = RINGS.map(({ id, sea, inner, outer }) =>
  `if (r < ${n(outer)}) { tint = ${vec(COLOURS[id])}; inner = ${n(inner)}; outer = ${n(outer)}; sea = ${sea ? '1.0' : '0.0'}; }`).join('\n  else ');

/** The walls between the lands of Jambudvipa: which way each runs, how far it is from Meru, and its colour, after its name where that tells one. */
const WALLS: readonly (readonly [axis: 'x' | 'y', at: number, colour: Colour])[] = [
  ['y', -RANGES.far, [0.86, 0.89, 0.92]], ['y', -RANGES.middle, [0.80, 0.58, 0.22]], ['y', -RANGES.near, [0.58, 0.32, 0.22]],
  ['y', RANGES.near, [0.16, 0.30, 0.56]], ['y', RANGES.middle, [0.84, 0.84, 0.80]], ['y', RANGES.far, [0.46, 0.36, 0.30]],
  ['x', -RANGES.near, [0.52, 0.44, 0.24]], ['x', RANGES.near, [0.54, 0.38, 0.30]],
];
const walls = WALLS.map(([axis, at, colour]) => `wall(o.${axis}, d.${axis}, ${n(at)}, ${axis === 'x' ? 'true' : 'false'}, ${axis === 'x' ? n(RANGES.near - RANGES.half) : `sqrt(${n(JAMBUDVIPA * JAMBUDVIPA - at * at)})`}, ${n(RANGES.height)}, ${vec(colour)}, o, d, best, stood, stone);`).join('\n    ');

/** Kailasa stands on the south, next to Meru, white as Shiva's own mountain is always told. The colours of the other seven are ours. */
const low = ([-1, 1] as const).flatMap((side) => (['y', 'x'] as const).flatMap((axis) => [GIRDLE.near, GIRDLE.far].map((off) => {
  const kailasa = axis === 'y' && side < 0 && off === GIRDLE.near;
  const colour: Colour = kailasa ? [0.93, 0.96, 1.0] : off === GIRDLE.near ? [0.70, 0.52, 0.34] : [0.50, 0.44, 0.52];
  return `wall(o.${axis}, d.${axis}, ${n(side * off)}, ${axis === 'x' ? 'true' : 'false'}, ${n(GIRDLE.length / 2)}, ${n(GIRDLE.height)}, ${vec(colour)}, o, d, best, stood, stone);`;
}))).join('\n    ');

/** The light of each of the four highest worlds. The colours are ours. */
const WORLD_LIGHT = { mahar: [1.0, 0.60, 0.26], jana: [0.98, 0.62, 0.62], tapas: [0.70, 0.80, 1.0], satya: [1.0, 0.94, 0.80] } as const satisfies Record<string, Colour>;
// Without a choice between returns: Direct3D, on which browsers draw in Windows, cannot build those inside a loop.
const worldLight = UPPER.map(({ id, height }, i) => `light = mix(light, ${vec(WORLD_LIGHT[id])}, step(${n(i - 0.5)}, i)); height = mix(height, ${n(height)}, step(${n(i - 0.5)}, i));`).join('\n  ');

/** Earth, water, fire, air, space, the sense of self and the great principle, from the inside out. */
/** The colours of the layers, which are ours. */
export const LAYER_COLOURS: Readonly<Record<LayerId, Colour>> = {
  earth: [0.62, 0.40, 0.20], water: [0.20, 0.52, 0.80], fire: [0.95, 0.40, 0.12], air: [0.62, 0.80, 0.74], space: [0.46, 0.42, 0.85], self: [0.80, 0.42, 0.66], great: [1.0, 0.76, 0.34],
};
/** For a place this far from the middle: which layer it is in, that layer's edges and its colour. Mixed, not chosen by returns, for Direct3D. */
const layers = LAYERS.map(({ id, outer }, i) => {
  const inner = LAYERS[i - 1]?.outer ?? SHELL;
  return `{ float past = step(${n(inner)}, r); from = mix(from, ${n(inner)}, past); to = mix(to, ${n(outer)}, past); tint = mix(tint, ${vec(LAYER_COLOURS[id])}, past); edge = max(edge, line(r - ${n(inner)}, 0.0, pixel)${i ? '' : ' * small'}); }`;
}).join('\n  ');

export const VERTEX = /* glsl */ `
varying vec2 vAt;
void main() { vAt = position.xy; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

export const FRAGMENT = /* glsl */ `
varying vec2 vAt;
uniform vec3 uEye;
uniform vec3 uRight;
uniform vec3 uUp;
uniform vec3 uBack;
/** Half the width and height seen at a distance of 1, and how far the middle is moved up. */
uniform vec3 uLens;
uniform vec3 uSun;
/** The size of a pixel at a distance of 1. */
uniform float uPixel;
uniform float uFar;
uniform float uAside;
/** How far the egg has opened, from 0 to 1. */
uniform float uOpen;
/** How far the near half of Lokaloka is cut away, from the top down. */
uniform float uCut;

const float FARTHEST = 1.0e9;

float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = p - i;
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + 1.0), f.x), f.y);
}
/** The same, but going round: the first part is in turns, and comes back to where it began after "count" steps. */
float noiseRound(float turn, float count, float y) {
  vec2 p = vec2(fract(turn) * count, y);
  vec2 i = floor(p);
  vec2 f = p - i;
  f = f * f * (3.0 - 2.0 * f);
  float next = mod(i.x + 1.0, count);
  return mix(mix(hash(i), hash(vec2(next, i.y)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(vec2(next, i.y + 1.0)), f.x), f.y);
}
float roughRound(float turn, float count, float y) {
  return noiseRound(turn, count, y) * 0.55 + noiseRound(turn, count * 2.0, y * 2.1 + 7.3) * 0.3 + noiseRound(turn, count * 4.0, y * 4.3 + 2.9) * 0.15;
}
float rough(vec2 p) { return noise(p) * 0.55 + noise(p * 2.1 + 7.3) * 0.3 + noise(p * 4.3 + 2.9) * 0.15; }

/** A drawn line of at least about a pixel, at 0. */
float line(float away, float half_, float pixel) { return 1.0 - smoothstep(half_, half_ + pixel * 1.3, abs(away)); }

/** Day on the side of Meru where the Sun is, night on the other (5.21.8-9). Meru itself always has the Sun. */
float dayAt(vec2 p) {
  float r = length(p);
  float side = dot(p, uSun.xy) / max(r, 1.0);
  return mix(1.0, smoothstep(-0.35, 0.45, side), smoothstep(6.0, 26.0, r));
}

/** The peaks of a wall of mountains along its length. */
float peaks(float along, float pixel) {
  // The finer peaks give way when they would be smaller than the screen can show.
  float fine = 1.0 - smoothstep(0.04, 0.2, pixel);
  return 0.50 + 0.32 * abs(2.0 * noise(vec2(along * 0.33, 3.0)) - 1.0) + 0.18 * mix(0.45, abs(2.0 * noise(vec2(along * 1.3, 9.0)) - 1.0), fine);
}

/** Finds whether a wall of mountains stands nearest so far. Its place is kept as: how far along it, where the wall is, how high it is, and its top there. */
void wall(float from, float by, float at, bool acrossX, float reach, float height, vec3 tint, vec3 o, vec3 d, inout float best, inout vec4 stood, inout vec3 stone) {
  float side = from < at ? -1.0 : 1.0;
  float t = (at + side * ${n(RANGES.half)} - from) / by;
  vec3 p = o + d * t;
  float along = acrossX ? p.y : p.x;
  if (t > 0.0 && t < best && abs(along) < reach && p.z >= 0.0 && p.z < height * 1.05) {
    // The low mountains have peaks as close together as they are high.
    float close_ = height < 5.0 ? 2.2 : 1.0;
    float top = height * peaks(along * close_ + at * 3.0, t * uPixel * close_) * smoothstep(0.0, 3.0, reach - abs(along));
    if (p.z <= top) {
      best = t;
      stood = vec4(along, at, height, top);
      stone = tint;
    }
  }
}
/** The stone of the wall that was nearest. Worked out once, not for every wall. */
vec3 rock(vec4 stood, vec3 tint, vec3 p) {
  float close_ = stood.z < 5.0 ? 2.2 : 1.0;
  float folds = rough(vec2(stood.x * 1.6 * close_ + p.z * 0.5, p.z * 0.35 * close_ + stood.y));
  vec3 stone = tint * (0.34 + 0.75 * folds) * (0.55 + 0.75 * p.z / stood.z);
  stone = mix(stone, tint * 1.12, smoothstep(0.55, 0.95, p.z / stood.w + folds * 0.35) * 0.6);
  return stone * mix(0.62, 1.05, dayAt(p.xy));
}

/** Where a line meets a cone standing on the axis, whose half-width is a + b z. Gives both places. */
bool cone(vec3 o, vec3 d, float a, float b, out vec2 at) {
  float w = a + b * o.z;
  float A = dot(d.xy, d.xy) - b * b * d.z * d.z;
  float B = dot(o.xy, d.xy) - w * b * d.z;
  float C = dot(o.xy, o.xy) - w * w;
  float D = B * B - A * C;
  if (D < 0.0 || abs(A) < 1.0e-9) return false;
  float s = sqrt(D);
  at = vec2(-B - s, -B + s) / A;
  if (at.x > at.y) at = at.yx;
  return true;
}

vec3 ground(vec2 p, float r, float pixel, vec3 d) {
  vec3 tint = vec3(0.0);
  float inner = 0.0;
  float outer = 1.0;
  float sea = 0.0;
  float day = dayAt(p);
  float angle = atan(p.x, p.y);
  if (r < ${n(GOLD.inner)}) {
  ${rings}
    float width = outer - inner;
    float w = (r - inner) / width;
    float fine = pixel / width;
    vec3 c;
    if (sea > 0.5) {
      // Rows of waves, as a painter draws water.
      float row = w * 11.0 + 0.16 * sin(angle * 90.0 + floor(w * 11.0) * 2.4);
      float crest = pow(1.0 - abs(fract(row) * 2.0 - 1.0), 5.0) * (1.0 - smoothstep(0.02, 0.09, fine));
      c = tint * (0.80 + 0.28 * noise(p / width * 3.0)) + (tint * 0.5 + 0.10) * crest * 0.55;
    } else {
      float land = rough(p / width * (inner > 0.0 ? 6.0 : 9.0));
      c = tint * (0.62 + 0.75 * land);
      if (inner > 0.0) {
        // Seven lands in each island, but two in Pushkara, parted by Manasottara.
        float parts = ${n(7)};
        float sector = (fract(angle / 6.2831853 * parts + 0.5) - 0.5) / parts * 6.2831853 * r;
        float ridge = inner > ${n(RINGS[11]?.inner ?? 0)} ? line(r - ${n(MANASOTTARA)}, 5.0, pixel * 1.6) : line(sector, width * 0.006, pixel);
        c = mix(c, inner > ${n(RINGS[11]?.inner ?? 0)} ? vec3(1.0, 0.86, 0.55) : tint * 1.22 + 0.05, ridge * 0.8);
      } else {
        c = mix(c, vec3(0.80, 0.62, 0.25), (1.0 - smoothstep(9.0, 17.0, r)) * 0.55);
        // The four streams of the Ganga, from Meru to the salt sea (5.17.5-9).
        float bend = 0.7 * sin(r * 0.55);
        float river = min(abs(p.x + bend) + step(abs(p.y), 8.0) * 99.0, abs(p.y + bend) + step(abs(p.x), 8.0) * 99.0);
        c = mix(c, vec3(0.62, 0.80, 0.86), line(river, 0.28, pixel) * 0.9);
      }
    }
    // A shore, inked at each edge.
    float edge = min(r - inner + (inner > 0.0 ? 0.0 : FARTHEST), outer - r);
    c = mix(c, vec3(0.98, 0.90, 0.70), line(edge, width * 0.004, pixel) * 0.55);
    return c * mix(0.40, 1.08, day);
  }
  if (r < ${n(GOLD.outer)}) {
    // "Like the face of a mirror" (5.20.35): it gives back the Sun and the dark above.
    vec3 back = reflect(d, vec3(0.0, 0.0, 1.0));
    float shine = pow(max(0.0, 0.5 + 0.5 * dot(normalize(back.xy + 1.0e-5), normalize(uSun.xy * ${n(MANASOTTARA)} - p))), 4.0);
    float grain = 0.93 + 0.07 * noise(vec2(angle * 160.0, r / 900.0));
    vec3 gold = mix(vec3(0.42, 0.24, 0.05), vec3(1.0, 0.76, 0.34), 0.25 + 0.6 * day * (0.55 + 0.45 * shine));
    gold = mix(gold, vec3(1.0, 0.90, 0.62), pow(1.0 - abs(back.z), 6.0) * 0.35 * day);
    return gold * grain * mix(0.55, 1.0, day);
  }
  // Beyond Lokaloka no light has ever come (5.20.37, 42).
  return vec3(0.020, 0.013, 0.012) * (0.7 + 0.6 * noise(p / 9000.0));
}

vec3 lokaloka(vec3 p, bool within) {
  float turn = atan(p.x, p.y) / 6.2831853 + 0.5;
  float up = clamp(p.z / ${n(LOKALOKA.height)}, 0.0, 1.0);
  float folds = roughRound(turn, 160.0, up * 5.0);
  float ribs = abs(2.0 * noiseRound(turn, 380.0, up * 2.2) - 1.0);
  vec3 stone = mix(vec3(0.30, 0.17, 0.115), vec3(0.17, 0.12, 0.14), up) * (0.45 + 0.75 * folds) * (0.75 + 0.4 * ribs);
  if (!within) return stone * 0.10;
  // Lit from the lands within, less the higher it goes.
  float lit = mix(0.55, 1.0, dayAt(p.xy)) * exp(-up * 2.1);
  return stone * (0.20 + 1.9 * lit) + vec3(0.50, 0.27, 0.07) * exp(-up * 26.0) * 0.55;
}

/** The lower worlds, "heavens in the hollows" lit by the gems of serpents (5.24.8-12), seen only from below the earth. */
void under(vec3 o, vec3 d, inout float best, inout vec3 colour) {
  vec3 behind = vec3(0.0);
  float clear_ = 1.0;
  for (int k = 1; k <= ${String(LOWER.length)}; k++) {
    // The nearest first, whichever way the eye looks.
    float at = d.z > 0.0 ? float(${String(LOWER.length + 1)} - k) : float(k);
    float t = (-at * ${n(LOWER_STEP)} - o.z) / d.z;
    if (t <= 0.0 || t >= best) continue;
    vec2 p = (o + d * t).xy;
    float r = length(p);
    if (r > ${n(JAMBUDVIPA)}) continue;
    float pixel = t * uPixel / max(0.08, abs(d.z));
    vec2 cell = floor(p / 3.2);
    vec2 inCell = fract(p / 3.2) - 0.5;
    float gem = hash(cell + at * 17.0);
    float glow = step(0.62, gem) * exp(-dot(inCell, inCell) * 26.0);
    vec3 hue = 0.55 + 0.45 * cos(6.28 * (gem * 3.0 + vec3(0.0, 0.33, 0.62)));
    vec3 floor_ = mix(vec3(0.20, 0.10, 0.09), vec3(0.10, 0.13, 0.20), at / 7.0) * (0.6 + 0.6 * rough(p * 0.16 + at));
    float rim = line(${n(JAMBUDVIPA)} - r, 0.5, pixel);
    vec3 c = floor_ + hue * glow * 1.1 + vec3(0.95, 0.66, 0.30) * rim * 0.8;
    float cover = 0.62 + 0.38 * rim;
    behind += c * cover * clear_;
    clear_ *= 1.0 - cover;
  }
  colour = behind + colour * clear_;
}

/** The colour and height of one of the four highest worlds, counted from Maharloka. */
vec3 worldLight(float i, out float height) {
  vec3 light = vec3(1.0);
  height = 0.0;
  ${worldLight}
  return light;
}

/** One of the four highest worlds: a lotus of light, seen through. */
void loka(float height, vec3 light, vec3 o, vec3 d, float best, inout vec3 seen, inout float clear_) {
  float t = (height - o.z) / d.z;
  if (t <= 0.0 || t >= best) return;
  vec2 p = (o + d * t).xy;
  float w = length(p) / ${n(GLOBE.reach)};
  if (w > 1.0) return;
  float pixel = t * uPixel / max(0.15, abs(d.z)) / ${n(GLOBE.reach)};
  float row = floor(w * 4.0);
  float turn = atan(p.x, p.y) / 6.2831853 + 0.5;
  // Rows of petals, twice as many in each as in the one inside it.
  float across = abs(fract(turn * 8.0 * exp2(min(row, 2.0)) + 0.5 * mod(row, 2.0)) - 0.5) * 2.0;
  float tip = fract(w * 4.0) - (1.0 - 0.55 * across * across);
  float petal = 0.30 + 0.45 * fract(w * 4.0) * (1.0 - 0.6 * across);
  float edge = line(tip / 4.0, 0.003, pixel);
  float heart = exp(-w * w * 26.0);
  float rim = line(1.0 - w, 0.008, pixel);
  float cover = clamp(0.34 + 0.30 * heart + 0.35 * edge + 0.6 * rim, 0.0, 1.0) * uOpen;
  seen += light * (petal + 0.45 * edge + 0.9 * heart + 0.5 * rim) * cover * clear_;
  clear_ *= 1.0 - cover;
}

/** What a layer is made of, at a place round the middle and a share of the way through it. */
vec3 stuff(vec3 tint, vec3 p, float x) {
  float turn = atan(dot(p, uRight), dot(p, uUp)) / 6.2831853 + 0.5;
  return tint * (0.26 + 0.30 * roughRound(turn, 40.0, x * 9.0)) * (1.25 - 0.55 * x);
}

/**
 * The layers round the egg, to scale, cut through the middle along a plane that faces the eye. So far out the egg
 * itself is a small round with its earth across it, light above and dark below.
 */
vec3 wraps(vec3 o, vec3 d, float small) {
  vec3 e = o / uFar;
  vec3 p = e - d * dot(e, uBack) / min(dot(d, uBack), -0.05);
  // An egg behind the eye is not seen.
  float r = length(p) * uFar + step(dot(e, uBack), 0.0) * ${n(EGG * 9)};
  float pixel = uPixel * uFar;
  float from = 0.0;
  float to = ${n(SHELL)};
  vec3 tint = vec3(0.0);
  float edge = 0.0;
  ${layers}
  edge = max(edge, line(r - ${n(EGG)}, 0.0, pixel));
  // How far through its layer a place is, by its share of the way in tenfold steps.
  float x = clamp(log(max(r, from) / max(from, 1.0)) / log(to / max(from, 1.0)), 0.0, 1.0);
  vec3 around = stuff(tint, p, x) + vec3(1.0, 0.86, 0.60) * edge * 0.45;
  vec3 mini = mix(vec3(0.10, 0.065, 0.09), vec3(0.42, 0.28, 0.15), smoothstep(-pixel, pixel, p.z * uFar));
  mini += vec3(1.0, 0.80, 0.42) * (exp(-r * r / ${n((SHELL * 0.22) ** 2)}) + 0.5 * line(p.z * uFar, ${n(SHELL * 0.012)}, pixel) + edge * 0.7);
  vec3 colour = mix(mini, around, step(${n(SHELL)}, r));
  return mix(colour, vec3(0.016, 0.012, 0.022), step(${n(EGG)}, r) * (1.0 - edge * 0.4));
}

/** The inside of an egg, seen along a line from the eye. */
vec3 world(vec3 o, vec3 d) {
  float best = FARTHEST;
  // Worked out before any choice, so that neighbouring points agree on it.
  float tGround = -o.z / d.z;
  vec3 colour = mix(vec3(0.030, 0.022, 0.034), vec3(0.075, 0.045, 0.040), exp(-abs(d.z) * 5.0));

  // The half of the egg towards the eye is taken away. What is left ends at the upright plane through its middle.
  vec2 facing = vec2(uRight.y, -uRight.x);
  float tCut = -dot(o.xy, facing) / (dot(d.xy, facing) + 1.0e-6);
  vec3 atCut = o + d * tCut;

  // The shell of the egg: its far wall behind everything, and a thin rim in front when seen from outside.
  float b = dot(o, d) / uFar;
  float c = (dot(o / uFar, o / uFar) - ${n(SHELL)} * ${n(SHELL)} / uFar / uFar);
  float h = b * b - c;
  float rim = 0.0;
  if (uFar > 30000.0) {
    if (h > 0.0) {
      float chord = sqrt(h) * uFar / ${n(SHELL)};
      // The open egg draws its own wall over this one.
      if (uOpen < 1.0) {
        vec3 wallAt = (o + d * (sqrt(h) - b) * uFar) / ${n(SHELL)};
        float bands = rough(vec2(atan(wallAt.x, wallAt.y) * 5.0, wallAt.z * 9.0));
        colour = mix(colour, vec3(0.20, 0.115, 0.055) * (0.45 + 0.8 * bands), smoothstep(30000.0, 120000.0, uFar));
      }
      if (c > 0.0) rim = pow(1.0 - clamp(chord, 0.0, 1.0), 2.5);
    }
  }

  if (uOpen > 0.0) {
    rim *= 1.0 - uOpen;
    vec3 globe = vec3(0.0);
    if (h > 0.0) {
      float first = (-b - sqrt(h)) * uFar;
      vec3 p = (o + d * first) / ${n(SHELL)};
      float x = length(atCut) / ${n(SHELL)};
      if (first > 0.0 && dot(p.xy, facing) < 0.0) {
        // Over or under the edge, the outside of the half that is left.
        globe = vec3(0.62, 0.42, 0.22) * (0.30 + 0.35 * rough(p.xy * 5.0 + p.z)) * (0.55 + 0.45 * abs(p.z));
        best = first;
      } else if (tCut > 0.0 && x < 1.0) {
        float pixel = tCut * uPixel / ${n(SHELL)};
        {
          // The hollow inside, lighter towards the worlds in its middle.
          vec3 wallAt = (o + d * (sqrt(max(h, 0.0)) - b) * uFar) / ${n(SHELL)};
          float bands = rough(vec2(atan(wallAt.x, wallAt.y) * 5.0, wallAt.z * 9.0));
          vec3 air = wallAt.z > 0.0 ? vec3(0.17, 0.115, 0.075) : vec3(0.095, 0.060, 0.085);
          globe = air * (0.55 + 0.6 * bands) * (1.15 - 0.75 * x * x);
          globe += vec3(0.95, 0.72, 0.38) * line(1.0 - x, 0.004, pixel) * 0.8;
          float waves = 0.75 + 0.25 * sin(atCut.z / 900.0 + 3.0 * noise(atCut.xy / 9000.0));
          if (atCut.z < ${n(-GLOBE.water)}) { globe = vec3(0.05, 0.20, 0.33) * waves; best = tCut; }
          else {
            float t = (${n(-GLOBE.water)} - o.z) / d.z;
            vec3 q = o + d * t;
            if (t > 0.0 && dot(q.xy, facing) < 0.0 && length(q) < ${n(SHELL)}) { globe = vec3(0.10, 0.33, 0.46) * (0.7 + 0.5 * noise(q.xy / 7000.0)); best = t; }
          }
          // The earth cut through, a plate across the middle.
          if (atCut.z < 0.0 && atCut.z > -tCut * uPixel * 1.6) { globe = vec3(0.46, 0.29, 0.14); best = tCut; }
        }
      } else {
        // Past the edge of the cut the layer of earth begins.
        globe = stuff(${vec(LAYER_COLOURS.earth)}, atCut / uFar, 0.0);
      }
    }
    colour = mix(colour, globe, uOpen);
  }

  bool below = o.z < 0.0;
  if (tGround > 0.0 && tGround < best) {
    vec2 p = (o + d * tGround).xy;
    float r = length(p);
    float pixel = tGround * uPixel * mix(1.0, 1.0 / max(abs(d.z), 0.02), abs(dot(normalize(d.xy + 1.0e-6), p / max(r, 1.0e-3))));
    // In the open egg the near half of the dark is gone, and the lands stand free.
    if (r < ${n(SHELL)} && (dot(p, facing) < 0.0 || r < mix(${n(SHELL)}, ${n(GOLD.outer)}, uOpen))) {
      best = tGround;
      if (below) colour = mix(colour, vec3(0.17, 0.10, 0.070) * (0.4 + 0.8 * rough(p * 0.10)), exp(-r / max(210.0, uFar * 0.3)));
      else colour = ground(p, r, pixel, d);
    }
  }

  if (uFar < 6000.0) {
    vec2 at;
    // Meru, wider at its top than at its foot, like the heart of a lotus (5.16.7).
    if (cone(o, d, ${n(MERU.foot)}, ${n((MERU.top - MERU.foot) / MERU.height)}, at)) {
      for (int k = 0; k < 2; k++) {
        float t = k == 0 ? at.x : at.y;
        vec3 p = o + d * t;
        if (t > 0.0 && t < best && p.z < ${n(MERU.height)} && (below ? p.z > ${n(-MERU.root)} : p.z > 0.0)) {
          best = t;
          float turn = atan(p.x, p.y) / 6.2831853 + 0.5;
          float up = p.z / ${n(MERU.height)};
          // Cliffs that run down it, broken by ledges.
          float warp = noiseRound(turn, 18.0, p.z * 0.07) * 2.2;
          float cliff = 1.0 - abs(2.0 * noiseRound(turn + warp * 0.026, 37.0, p.z * 0.028 + 4.0) - 1.0);
          float flutes = cliff * 0.75 + 0.25 * (1.0 - abs(2.0 * noiseRound(turn + warp * 0.018, 107.0, p.z * 0.09) - 1.0));
          float ledge = fract(p.z / 12.0 + 0.35 * warp);
          flutes *= 0.82 + 0.30 * smoothstep(0.0, 0.8, ledge) - 0.25 * smoothstep(0.92, 1.0, ledge);
          float folds = roughRound(turn, 69.0, p.z * 0.22);
          vec3 out_ = vec3(p.xy / length(p.xy), 0.0);
          float facing = clamp(0.62 + 0.38 * dot(out_, uBack), 0.0, 1.0);
          float sunny = 0.72 + 0.42 * max(0.0, dot(out_, uSun));
          colour = mix(vec3(0.52, 0.27, 0.06), vec3(1.0, 0.78, 0.36), 0.25 + 0.45 * folds + 0.3 * up) * (0.42 + 0.72 * flutes) * facing * sunny;
          colour += vec3(1.0, 0.85, 0.5) * line(p.z - ${n(MERU.height)} + 0.8, 0.5, t * uPixel) * 0.4;
          break;
        }
      }
    }
    float tTop = (${n(MERU.height)} - o.z) / d.z;
    vec2 top = (o + d * tTop).xy;
    if (tTop > 0.0 && tTop < best && length(top) < ${n(MERU.top)}) {
      best = tTop;
      float pixel = tTop * uPixel / max(0.1, abs(d.z));
      vec2 q = abs(top);
      float city = max(q.x, q.y);
      // The eight cities stand toward the eight quarters.
      vec2 near = q.x > q.y * 2.41 ? vec2(11.5, 0.0) : q.y > q.x * 2.41 ? vec2(0.0, 11.5) : vec2(8.2);
      vec2 off = abs(q - near);
      float small = max(off.x, off.y);
      colour = vec3(0.80, 0.58, 0.24) * (0.7 + 0.4 * rough(top * 0.7));
      colour = mix(colour, vec3(1.0, 0.88, 0.58), smoothstep(pixel, -pixel, city - ${n(BRAHMA_CITY)}));
      colour = mix(colour, vec3(0.93, 0.72, 0.38), smoothstep(pixel, -pixel, small - ${n(BRAHMA_CITY / 4)}));
      float streets = min(abs(fract(top.x + 0.5) - 0.5), abs(fract(top.y + 0.5) - 0.5));
      colour *= 1.0 - 0.35 * step(city, ${n(BRAHMA_CITY)}) * line(streets, 0.03, pixel) * (1.0 - smoothstep(0.05, 0.3, pixel));
      colour = mix(colour, vec3(0.45, 0.22, 0.06), max(line(city - ${n(BRAHMA_CITY)}, 0.12, pixel), line(small - ${n(BRAHMA_CITY / 4)}, 0.08, pixel)) * 0.8);
      colour = mix(colour, vec3(1.0, 0.86, 0.52), line(length(top) - ${n(MERU.top)}, 0.3, pixel));
    }
    if (!below) {
    vec4 stood = vec4(0.0);
    vec3 stone = vec3(0.0);
    ${walls}
    if (uFar < 260.0) {
    ${low}
    }
    if (stood.z > 0.0) colour = rock(stood, stone, o + d * best);
    } else {
      under(o, d, best, colour);
      // The coils of Ananta, under them all.
      float t = (${n(-ANANTA_DEPTH)} - o.z) / d.z;
      vec2 p = (o + d * t).xy;
      float r = length(p);
      if (t > 0.0 && t < best && r < 34.0) {
        float turn = r / 5.6 - atan(p.x, p.y) / 6.2831853;
        float across = abs(fract(turn) - 0.5) * 2.0;
        float scales = 0.8 + 0.2 * sin(atan(p.x, p.y) * floor(r) * 2.0) * sin(r * 6.0);
        float body = sqrt(max(0.0, 1.0 - across * across));
        colour = mix(vec3(0.05, 0.03, 0.04), vec3(0.93, 0.90, 0.84) * scales, body) * (1.0 - smoothstep(32.0, 34.0, r)) + colour * smoothstep(32.0, 34.0, r);
      }
    }
  }

  if (uFar > 9000.0) {
    vec2 at;
    const float K = ${n((LOKALOKA.outer - LOKALOKA.inner) / 2 / LOKALOKA.height)};
    const float CREST = ${n(LOKALOKA.height)};
    float front = CREST * (1.0 - uCut);
    if (cone(o, d, ${n(LOKALOKA.inner)}, K, at)) {
      for (int k = 0; k < 2; k++) {
        float t = k == 0 ? at.x : at.y;
        vec3 p = o + d * t;
        if (t > 0.0 && t < best && p.z > 0.0 && p.z < (dot(p.xy, facing) > 0.0 ? front : CREST)) { best = t; colour = lokaloka(p, true); break; }
      }
    }
    if (cone(o, d, ${n(LOKALOKA.outer)}, -K, at)) {
      for (int k = 0; k < 2; k++) {
        float t = k == 0 ? at.x : at.y;
        vec3 p = o + d * t;
        if (t > 0.0 && t < best && p.z > 0.0 && p.z < (dot(p.xy, facing) > 0.0 ? front : CREST)) { best = t; colour = lokaloka(p, false); break; }
      }
    }
    if (uCut > 0.0) {
      // Where it is cut, across the middle, its stone shows in layers.
      float t = tCut;
      vec3 p = atCut;
      float along = dot(p.xy, vec2(-facing.y, facing.x));
      float up = p.z / CREST;
      float inside = (1.0 - up) * ${n((LOKALOKA.outer - LOKALOKA.inner) / 2)} - abs(abs(along) - ${n((LOKALOKA.outer + LOKALOKA.inner) / 2)});
      if (t > 0.0 && t < best && p.z > front && inside > 0.0) {
        best = t;
        float layers = rough(vec2(along / 30000.0, up * 9.0 + 0.6 * noise(vec2(along / 14000.0, up * 3.0))));
        colour = vec3(0.23, 0.135, 0.095) * (0.45 + 0.85 * layers) + vec3(0.80, 0.52, 0.26) * line(inside, 500.0, t * uPixel) * 0.7;
      }
    }
  }
  // The worlds stand in one column, so most of the screen can pass them by.
  if (uOpen > 0.0 && abs(o.x * d.y - o.y * d.x) < ${n(GLOBE.reach)} * length(d.xy)) {
    vec3 seen = vec3(0.0);
    float clear_ = 1.0;
    // The nearest first, whichever way the eye looks.
    for (int k = 0; k < ${String(UPPER.length)}; k++) {
      float i = d.z < 0.0 ? ${n(UPPER.length - 1)} - float(k) : float(k);
      float height;
      vec3 light = worldLight(i, height);
      loka(height, light, o, d, best, seen, clear_);
    }
    colour = seen + colour * clear_;
  }
  return mix(colour, vec3(0.86, 0.60, 0.30), rim * 0.75);
}

void main() {
  vec3 d = normalize(uRight * (vAt.x - uAside) * uLens.x + uUp * (vAt.y - uLens.z) * uLens.y - uBack);
  // The egg is worked out only where it is seen, and gives way to a plain round once it is small.
  float small = smoothstep(${n(2.5e6)}, ${n(6e6)}, uFar);
  vec3 e = uEye / uFar;
  float b = dot(e, d);
  float inside = b * b - dot(e, e) + ${n(SHELL)} / uFar * (${n(SHELL)} / uFar);
  vec3 colour = vec3(0.0);
  if (small > 0.0 || (inside <= 0.0 && uFar > 1000.0)) colour = wraps(uEye, d, small);
  if (small < 1.0 && (inside > 0.0 || uFar <= 1000.0)) colour = mix(world(uEye, d), colour, small);
  // A little noise, so that dark slopes do not show bands.
  gl_FragColor = vec4(colour + (hash(gl_FragCoord.xy) - 0.5) / 160.0, 1.0);
}`;
