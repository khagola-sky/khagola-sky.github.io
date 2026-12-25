/** Everything the shaders draw is driven by computed directions. */

export const DOME_VERTEX = /* glsl */ `
varying vec3 vDirection;
void main() {
  vDirection = position;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

export const DOME_FRAGMENT = /* glsl */ `
uniform vec3 uSun;
uniform float uMoonlight;
varying vec3 vDirection;

float noise(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }

void main() {
  vec3 d = normalize(vDirection);
  float up = max(d.y, 0.0);
  float s = uSun.y;
  float day = smoothstep(-0.10, 0.22, s);
  float dusk = smoothstep(-0.31, -0.02, s);
  float low = pow(1.0 - up, 3.0);

  vec3 night = mix(vec3(0.016, 0.022, 0.060), vec3(0.045, 0.060, 0.115), low);
  night += uMoonlight * mix(vec3(0.020, 0.032, 0.070), vec3(0.045, 0.060, 0.095), low);
  vec3 half_light = mix(vec3(0.075, 0.115, 0.27), vec3(0.30, 0.31, 0.42), low);
  vec3 bright = mix(vec3(0.115, 0.30, 0.60), vec3(0.56, 0.74, 0.86), low);
  vec3 color = mix(mix(night, half_light, dusk), bright, day);

  // The glow of a low Sun, strongest on its own side of the horizon.
  float side = dot(normalize(d.xz + 1e-5), normalize(uSun.xz + 1e-5)) * 0.5 + 0.5;
  float lowSun = exp(-pow((s + 0.02) / 0.15, 2.0));
  color = mix(color, vec3(0.93, 0.42, 0.20), lowSun * pow(side, 4.0) * exp(-up * 6.5) * 0.85);
  color = mix(color, vec3(0.95, 0.70, 0.45), lowSun * pow(side, 8.0) * exp(-up * 2.6) * 0.35);

  float near = max(dot(d, uSun), 0.0);
  color += vec3(1.0, 0.86, 0.62) * (pow(near, 90.0) * 0.35 + pow(near, 10.0) * 0.10) * smoothstep(-0.05, 0.05, s);

  color += (noise(gl_FragCoord.xy) - 0.5) / 255.0;
  gl_FragColor = vec4(color, 1.0);
}`;

export const GROUND_FRAGMENT = /* glsl */ `
uniform vec3 uSun;
uniform float uMoonlight;
varying vec3 vDirection;
void main() {
  vec3 d = normalize(vDirection);
  float day = smoothstep(-0.16, 0.25, uSun.y);
  float far = pow(1.0 + d.y, 5.0);
  vec3 dark = mix(vec3(0.034, 0.026, 0.022), vec3(0.070, 0.058, 0.052), far) * (1.0 + uMoonlight);
  vec3 lit = mix(vec3(0.165, 0.130, 0.095), vec3(0.36, 0.33, 0.27), far);
  gl_FragColor = vec4(mix(dark, lit, day), mix(0.66, 0.80, day));
}`;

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
varying vec3 vDirection;
void main() {
  vec3 d = normalize(vDirection);
  vec2 uv = vec2(atan(d.y, d.x) / 6.2831853 + 0.5, asin(clamp(d.z, -1.0, 1.0)) / 3.14159265 + 0.5);
  float light = texture2D(uMap, uv).r;
  gl_FragColor = vec4(vec3(0.62, 0.70, 0.95), light * uStrength);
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
  gl_FragColor = vec4(uInk, a);
}`;

export const TITHI_FRAGMENT = /* glsl */ `
uniform float uElongation;
uniform vec3 uDone;
uniform vec3 uNow;
varying vec2 vPlace;
void main() {
  float w = max(fwidth(vPlace.x), 1e-4);
  float inside = 1.0 - smoothstep(uElongation - w, uElongation, vPlace.x);
  float step12 = mod(vPlace.x, 12.0);
  float gap = smoothstep(0.35, 0.35 + w, step12) * (1.0 - smoothstep(11.65 - w, 11.65, step12));
  bool now = vPlace.x >= floor(uElongation / 12.0) * 12.0;
  gl_FragColor = vec4(now ? uNow : uDone, inside * gap * (now ? 0.95 : 0.40));
}`;

/** Constellation figures. The chosen one is brighter. */
export const FIGURE_VERTEX = /* glsl */ `
attribute float aFigure;
uniform float uChosen;
varying float vChosen;
void main() {
  vChosen = abs(aFigure - uChosen) < 0.5 ? 1.0 : 0.0;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

export const FIGURE_FRAGMENT = /* glsl */ `
uniform float uStrength;
varying float vChosen;
void main() {
  gl_FragColor = vec4(vec3(0.60, 0.72, 1.0), uStrength * mix(0.26, 0.85, vChosen));
}`;

export const DISC_VERTEX = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv * 2.0 - 1.0;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

export const SUN_FRAGMENT = /* glsl */ `
uniform float uLow;
varying vec2 vUv;
void main() {
  // The disc fills the middle quarter of the square, and the glow fills the rest.
  float r = length(vUv) * 4.0;
  float w = fwidth(r);
  float disc = 1.0 - smoothstep(1.0 - w, 1.0 + w, r);
  float glow = pow(max(0.0, 1.0 - r / 4.0), 3.0) * 0.75;
  vec3 color = mix(vec3(1.0, 0.95, 0.80), vec3(1.0, 0.66, 0.32), uLow);
  gl_FragColor = vec4(color, max(disc, glow));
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
  gl_FragColor = uEmpty > 0.5 ? vec4(mix(vec3(0.01), uTint, rim), disc * mix(0.72, 1.0, rim)) : vec4(color, solid * uSeen);
}`;
