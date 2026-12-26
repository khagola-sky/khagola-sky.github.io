/** Everything the shaders draw is driven by computed directions. */

/** The place on the map is worked out at the corners only, since this covers the whole screen. */
export const MILKY_WAY_VERTEX = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

/**
 * Daylight: sunlight scattered once by the air, worked out along each line of
 * sight at the corners of the dome and blended between them. The air is thin
 * gas (Rayleigh), a little haze (Mie) and ozone, with values for a very clear
 * day, and twice the usual ozone, which keeps dusk blue. Lengths are in kilometres.
 */
const AIR = /* glsl */ `
uniform vec3 uSun;
uniform float uDaylight;
varying vec3 vDirection;
varying vec3 vGas;
varying vec3 vHaze;

const float EARTH = 6360.0;
const float TOP = 6440.0;
const vec3 GAS = vec3(5.8e-3, 13.5e-3, 33.1e-3);
const float HAZE = 1.8e-3;
const vec3 OZONE = vec3(1.3e-3, 3.76e-3, 0.17e-3);

float exitAt(vec3 p, vec3 d) {
  float b = dot(p, d);
  return -b + sqrt(max(0.0, b * b - dot(p, p) + TOP * TOP));
}
/** Density of gas, haze and ozone at a height. */
vec3 air(float h) {
  return vec3(exp(-h / 8.0), exp(-h / 1.2), max(0.0, 1.0 - abs(h - 25.0) / 15.0));
}
vec3 thinning(vec3 depth) {
  return exp(-(GAS * depth.x + HAZE * 1.1 * depth.y + OZONE * depth.z));
}
void scatter(vec3 d) {
  vGas = vec3(0.0);
  vHaze = vec3(0.0);
  if (uDaylight < 0.5) return;
  vec3 eye = vec3(0.0, EARTH + 0.2, 0.0);
  float far = exitAt(eye, d);
  vec3 depth = vec3(0.0);
  float before = 0.0;
  for (int i = 1; i <= 20; i++) {
    // Short steps near the eye, where the air is thickest.
    float t = far * pow(float(i) / 20.0, 2.0);
    float stride = t - before;
    vec3 p = eye + d * (before + stride * 0.5);
    before = t;
    vec3 here = air(length(p) - EARTH) * stride;
    depth += here;
    // Nothing reaches air that is in the shadow of the Earth. The edge of the shadow is softened.
    float along = dot(p, uSun);
    float clear = along > 0.0 ? 1.0 : smoothstep(EARTH - 12.0, EARTH + 6.0, sqrt(max(0.0, dot(p, p) - along * along)));
    if (clear <= 0.0) continue;
    float reach = exitAt(p, uSun) / 8.0;
    vec3 inward = vec3(0.0);
    for (int j = 0; j < 8; j++) inward += air(max(0.0, length(p + uSun * reach * (float(j) + 0.5)) - EARTH)) * reach;
    vec3 light = thinning(depth + inward) * clear;
    vGas += light * here.x;
    vHaze += light * here.y;
  }
  // Light scattered more than once is mostly blue and fills the shadows. This share is a rough stand-in for it.
  vGas = (vGas + 0.10 * depth.x * thinning(depth * 0.5 + vec3(1.0, 0.2, 25.0) * (1.5 - uSun.y)) * smoothstep(-0.16, 0.25, uSun.y)) * GAS;
  vHaze *= HAZE;
}`;

export const SKY_VERTEX = /* glsl */ `${AIR}
void main() {
  vDirection = position;
  scatter(normalize(vec3(position.x, max(position.y, 0.001), position.z)));
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

/** The ground needs the colour of the sky at the horizon above it, for its haze. */
export const GROUND_VERTEX = /* glsl */ `${AIR}
void main() {
  vDirection = position;
  scatter(normalize(vec3(position.x, 0.03 * length(position.xz) + 0.001, position.z)));
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const TONE = /* glsl */ `
uniform vec3 uSun;
uniform float uDaylight;
uniform float uExposure;
uniform float uMoonlight;
varying vec3 vDirection;
varying vec3 vGas;
varying vec3 vHaze;

float noise(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }

/** Light scattered toward the eye, given the cosine of the angle from the Sun. */
vec3 scattered(float c) {
  float gas = 0.0597 * (1.0 + c * c);
  float g = 0.78;
  float haze = 0.1194 * (1.0 - g * g) * (1.0 + c * c) / ((2.0 + g * g) * pow(1.0 + g * g - 2.0 * g * c, 1.5));
  return vGas * gas + vHaze * haze;
}
vec3 tone(vec3 light) {
  return pow(1.0 - exp(-light * uExposure), vec3(1.0 / 2.2));
}`;

export const DOME_FRAGMENT = /* glsl */ `${TONE}
void main() {
  vec3 d = normalize(vDirection);
  float high = 1.0 - max(d.y, 0.0);
  float low = high * high * high;
  vec3 night = mix(vec3(0.016, 0.022, 0.060), vec3(0.045, 0.060, 0.115), low);
  night += uMoonlight * mix(vec3(0.020, 0.032, 0.070), vec3(0.045, 0.060, 0.095), low);
  vec3 color = night;
  // Screen, so that dusk fades into night with no step.
  if (uDaylight > 0.5) color = 1.0 - (1.0 - night) * (1.0 - tone(scattered(dot(d, uSun))));
  color += (noise(gl_FragCoord.xy) - 0.5) / 255.0;
  gl_FragColor = vec4(color, 1.0);
}`;

export const GROUND_FRAGMENT = /* glsl */ `${TONE}
void main() {
  vec3 d = normalize(vDirection);
  float far = pow(1.0 + d.y, 5.0);
  vec3 dark = mix(vec3(0.034, 0.026, 0.022), vec3(0.070, 0.058, 0.052), far) * (1.0 + uMoonlight);
  if (uDaylight < 0.5) {
    gl_FragColor = vec4(dark, 0.66);
    return;
  }
  // By day the land fades into the colour of the air in front of it.
  vec3 flatDirection = normalize(vec3(d.x, 0.03, d.z));
  vec3 air = tone(scattered(dot(flatDirection, uSun)));
  float sun = smoothstep(-0.10, 0.45, uSun.y);
  vec3 land = mix(dark, vec3(0.300, 0.300, 0.245), sun);
  float haze = exp(d.y * 7.0);
  vec3 color = mix(land, air, haze * 0.88);
  color += (noise(gl_FragCoord.xy) - 0.5) / 255.0;
  gl_FragColor = vec4(color, mix(0.80, 1.0, haze));
}`;

/** Over a camera's picture, what is below the horizon is only darkened. */
export const SHADE_VERTEX = /* glsl */ `
void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;

export const SHADE_FRAGMENT = /* glsl */ `
void main() { gl_FragColor = vec4(0.05, 0.03, 0.02, 0.42); }`;

export const STAR_VERTEX = /* glsl */ `
attribute float aMagnitude;
attribute float aColor;
uniform float uLimit;
uniform float uScale;
varying float vAlpha;
varying vec3 vColor;
void main() {
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  float seen = clamp((uLimit - aMagnitude) / 1.5, 0.0, 1.0);
  gl_PointSize = uScale * (2.6 + 1.7 * max(0.0, 5.0 - aMagnitude));
  vAlpha = seen * clamp(1.2 - aMagnitude * 0.11, 0.45, 1.0);
  // Colour index: about -0.3 is blue-white, 0.6 is white, 1.6 is orange.
  vColor = mix(vec3(0.72, 0.82, 1.0), vec3(1.0, 0.96, 0.90), clamp((aColor + 0.2) / 0.8, 0.0, 1.0));
  vColor = mix(vColor, vec3(1.0, 0.74, 0.50), clamp((aColor - 0.6) / 1.1, 0.0, 1.0));
  if (seen <= 0.0) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
}`;

export const STAR_FRAGMENT = /* glsl */ `
varying float vAlpha;
varying vec3 vColor;
void main() {
  float r = length(gl_PointCoord - 0.5) * 2.0;
  // A small bright core in a faint halo.
  float a = smoothstep(0.62, 0.12, r) + 0.30 * pow(max(0.0, 1.0 - r), 2.0);
  gl_FragColor = vec4(vColor, min(1.0, a) * vAlpha);
}`;

export const MILKY_WAY_FRAGMENT = /* glsl */ `
uniform sampler2D uMap;
uniform float uStrength;
varying vec2 vUv;
void main() {
  gl_FragColor = vec4(0.62, 0.70, 0.95, texture2D(uMap, vUv).r * uStrength);
}`;

/** Ribbons along the ecliptic: aAlong is degrees of longitude, aAcross is degrees of latitude. */
export const RIBBON_VERTEX = /* glsl */ `
attribute vec2 aPlace;
varying vec2 vPlace;
void main() {
  vPlace = aPlace;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

export const NAKSHATRA_FRAGMENT = /* glsl */ `
uniform float uCurrent;
uniform vec3 uInk;
uniform float uFade;
varying vec2 vPlace;
const float ARC = 13.3333333;
float line(float distance, float width, float w) {
  return 1.0 - smoothstep(width, width + w * 1.5, abs(distance));
}
void main() {
  float index = floor(vPlace.x / ARC);
  float edge = vPlace.x - floor(vPlace.x / ARC + 0.5) * ARC;
  vec2 w = max(fwidth(vPlace), 1e-4);
  float a = line(vPlace.y, 0.04, w.y) * 0.55;
  a = max(a, line(edge, 0.05, w.x) * 0.65);
  a = max(a, abs(index - uCurrent) < 0.5 ? 0.18 : 0.025);
  gl_FragColor = vec4(uInk, a * uFade);
}`;

export const TITHI_FRAGMENT = /* glsl */ `
uniform float uElongation;
uniform vec3 uDone;
uniform vec3 uNow;
uniform float uFade;
varying vec2 vPlace;
void main() {
  float w = max(fwidth(vPlace.x), 1e-4);
  float inside = 1.0 - smoothstep(uElongation - w, uElongation, vPlace.x);
  float step12 = mod(vPlace.x, 12.0);
  float gap = smoothstep(0.35, 0.35 + w, step12) * (1.0 - smoothstep(11.65 - w, 11.65, step12));
  bool now = vPlace.x >= floor(uElongation / 12.0) * 12.0;
  gl_FragColor = vec4(now ? uNow : uDone, inside * gap * (now ? 0.95 : 0.40 * uFade));
}`;

/** Threads from the text's stars to the ecliptic. The chosen one and that of the Moon's nakshatra are brighter. */
export const THREAD_VERTEX = /* glsl */ `
attribute float aStar;
uniform float uChosen;
uniform float uCurrent;
uniform float uStrength;
varying float vAlpha;
void main() {
  vAlpha = 0.13 * uStrength;
  if (abs(aStar - uCurrent) < 0.5) vAlpha = 0.20 + 0.25 * uStrength;
  if (abs(aStar - uChosen) < 0.5) vAlpha = 0.85;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

export const THREAD_FRAGMENT = /* glsl */ `
varying float vAlpha;
void main() { gl_FragColor = vec4(0.93, 0.80, 0.56, vAlpha); }`;

/** The stars whose places the text gives. By day they stay, translucent. */
export const TEXT_STAR_VERTEX = /* glsl */ `
attribute float aStar;
uniform float uScale;
uniform float uCurrent;
varying float vCurrent;
void main() {
  vCurrent = abs(aStar - uCurrent) < 0.5 ? 1.0 : 0.0;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  gl_PointSize = uScale * (17.0 + 5.0 * vCurrent);
}`;

export const TEXT_STAR_FRAGMENT = /* glsl */ `
uniform float uSeen;
varying float vCurrent;
void main() {
  vec2 p = (gl_PointCoord - 0.5) * 2.0;
  float r = length(p);
  float core = smoothstep(0.34, 0.16, r);
  float halo = 0.42 * pow(max(0.0, 1.0 - r), 2.0);
  // Four short rays, as a star is drawn by hand.
  float rays = 0.55 * max(0.0, 1.0 - r) * smoothstep(0.07, 0.0, min(abs(p.x), abs(p.y)));
  vec3 color = mix(vec3(1.0, 0.95, 0.82), vec3(1.0, 0.72, 0.42), vCurrent);
  gl_FragColor = vec4(mix(vec3(1.0), color, uSeen), min(1.0, core + halo + rays) * mix(0.55, 1.0, uSeen));
}`;

export const DISC_VERTEX = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv * 2.0 - 1.0;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

export const SUN_FRAGMENT = /* glsl */ `
uniform float uLow;
uniform float uDay;
varying vec2 vUv;
void main() {
  // The disc fills the middle quarter of the square, and the glow fills the rest.
  float r = length(vUv) * 4.0;
  float w = fwidth(r);
  float disc = 1.0 - smoothstep(1.0 - w, 1.0 + w, r);
  float glow = pow(max(0.0, 1.0 - r / 4.0), 3.0) * 0.75;
  vec3 color = mix(vec3(1.0, 0.95, 0.80), vec3(1.0, 0.66, 0.32), uLow);
  // In a bright sky the disc is lost in its own glare, except when low.
  float dazzle = uDay * (1.0 - uLow);
  float glare = min(1.0, exp(-max(0.0, r - 0.75) * 1.5) + 0.35 * glow) * (1.0 - smoothstep(3.0, 4.0, r));
  color = mix(color, vec3(1.0, 0.84, 0.54), uDay * uLow * disc);
  color = mix(color, vec3(1.0, 0.985, 0.95), dazzle);
  gl_FragColor = vec4(color, mix(max(disc, glow), glare, dazzle));
}`;

/** The Moon's lit part follows from the direction of the Sun, so its phase is the computed one. */
export const MOON_FRAGMENT = /* glsl */ `
uniform vec3 uLight;
uniform float uNight;
varying vec2 vUv;
void main() {
  float r2 = dot(vUv, vUv) * 1.21;
  float r = sqrt(r2);
  float w = fwidth(r);
  float disc = 1.0 - smoothstep(1.0 - w, 1.0 + w, r);
  vec3 normal = vec3(vUv * 1.1, sqrt(max(0.0, 1.0 - r2)));
  float lit = smoothstep(-0.03, 0.10, dot(normal, uLight));
  vec3 color = mix(vec3(0.055, 0.062, 0.095), vec3(0.95, 0.93, 0.87) * (0.86 + 0.14 * normal.z), lit);
  gl_FragColor = vec4(color, disc * mix(max(lit, 0.10), 1.0, uNight));
}`;

/** How far the square of a planet reaches, in radii of its disc. */
export const PLANET_REACH = 3;

/** Planets as small discs in their familiar colours, and the two nodes as empty rings. */
export const PLANET_FRAGMENT = /* glsl */ `
uniform vec3 uTint;
uniform float uBands;
uniform float uRing;
uniform float uEmpty;
uniform float uSeen;
varying vec2 vUv;
void main() {
  vec2 p = vUv * ${PLANET_REACH.toFixed(1)};
  float r = length(p);
  float w = fwidth(r);
  float disc = 1.0 - smoothstep(1.0 - w, 1.0 + w, r);
  float shade = 0.62 + 0.38 * sqrt(max(0.0, 1.0 - r * r));
  vec3 color = uTint * shade * (1.0 - uBands * (0.5 + 0.5 * sin(p.y * 11.0 + 0.6)) * 0.34);
  float glow = pow(max(0.0, 1.0 - r / ${PLANET_REACH.toFixed(1)}), 3.0) * 0.55;

  // A tilted ring, passing behind the disc above and in front of it below.
  vec2 q = mat2(0.94, 0.34, -0.34, 0.94) * p;
  float e = length(vec2(q.x, q.y * 3.2));
  float ring = smoothstep(1.35 - w, 1.35 + w, e) * (1.0 - smoothstep(2.2 - w, 2.2 + w, e)) * uRing;
  ring *= q.y > 0.0 ? 1.0 - disc : 1.0;
  float solid = max(disc, glow);
  color = mix(color, uTint * 0.86, ring);
  solid = max(solid, ring * 0.9);

  float rim = smoothstep(0.80 - w, 0.80 + w, r) * disc;
  gl_FragColor = uEmpty > 0.5 ? vec4(mix(vec3(0.01), uTint, rim), disc * mix(0.72, 1.0, rim)) : vec4(mix(vec3(1.0), color, uSeen), mix(disc * 0.75, solid, uSeen));
}`;
