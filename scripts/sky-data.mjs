/**
 * Makes src/data/stars.ts, src/data/constellations.ts and src/assets/milky-way.webp.
 *
 * They are committed, so this is needed only to change them. It uses two
 * packages that are not dependencies of the site:
 *   npm install --prefix /some/folder d3-celestial@0.7.35
 *   node scripts/sky-data.mjs /some/folder/node_modules/d3-celestial
 * and Playwright, which draws the Milky Way outlines.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';

const source = process.argv[2];
if (!source) throw new Error('Give the path of the d3-celestial package.');
const read = (name) => readFileSync(join(source, name), 'utf8');

// Stars: right ascension, declination, magnitude and colour index, 6 bytes each.
const stars = JSON.parse(read('data/stars.6.json')).features;
const names = JSON.parse(read('data/starnames.json'));
const bytes = Buffer.alloc(stars.length * 6);
const named = [];
stars.forEach(({ id, properties, geometry }, i) => {
  const [lon, dec] = geometry.coordinates;
  const ra = (lon + 360) % 360;
  const mag = Number(properties.mag);
  const bv = Number.isFinite(parseFloat(properties.bv)) ? parseFloat(properties.bv) : 0.6;
  bytes.writeUInt16LE(Math.round((ra / 360) * 65536) % 65536, i * 6);
  bytes.writeInt16LE(Math.round((dec / 90) * 32767), i * 6 + 2);
  bytes.writeUInt8(Math.round((mag + 2) * 30), i * 6 + 4);
  bytes.writeUInt8(Math.max(0, Math.min(255, Math.round((bv + 0.5) * 80))), i * 6 + 5);
  // Toliman is the companion of Rigil Kentaurus and falls on the same spot. Navi and Regor are
  // recent jokes, and the fainter of the two stars called Alnair would be confusing.
  const name = names[id]?.name;
  const skip = ['Toliman', 'Navi', 'Regor'].includes(name) || (name === 'Alnair' && mag > 2);
  if (mag < 2.6 && name && !skip) named.push([name, +ra.toFixed(4), dec, mag]);
});
writeFileSync(
  'src/data/stars.ts',
  `// Made by scripts/sky-data.mjs. Do not edit. Source and licence: docs/SOURCES.md.

/** ${stars.length} stars to magnitude 6, 6 bytes each: right ascension, declination (J2000), magnitude, colour. */
export const STARS_BASE64 =
  '${bytes.toString('base64')}';

/** Name, right ascension and declination (J2000, degrees) and magnitude of the brightest stars. */
export const NAMED_STARS: readonly (readonly [name: string, ra: number, dec: number, magnitude: number])[] = [
${named.map(([n, ra, dec, mag]) => `  ['${n}', ${ra}, ${dec}, ${mag}],`).join('\n')}
];
`,
);

// Constellation figures: lines through points given as right ascension and declination.
const round = (x) => +x.toFixed(2);
const place = ([lon, dec]) => [round((lon + 360) % 360), round(dec)];
const about = new Map(JSON.parse(read('data/constellations.json')).features.map((f) => [f.id, f]));
const figures = JSON.parse(read('data/constellations.lines.json')).features.map(({ id, geometry }) => {
  const lines = geometry.coordinates.map((line) => `[${line.flatMap(place).join(', ')}]`);
  const { properties, geometry: centre } = about.get(id);
  return `  [${JSON.stringify(properties.name)}, ${place(centre.coordinates).join(', ')}, [${lines.join(', ')}]],`;
});
writeFileSync(
  'src/data/constellations.ts',
  `// Made by scripts/sky-data.mjs. Do not edit. Source and licence: docs/SOURCES.md.

/** Name, place of the name, and lines as right ascension and declination in turn (J2000, degrees). */
export const CONSTELLATIONS: readonly (readonly [name: string, ra: number, dec: number, lines: readonly (readonly number[])[]])[] = [
${figures.join('\n')}
];
`,
);

const { chromium } = createRequire(import.meta.url)('playwright');
const browser = await chromium.launch();
const page = await browser.newPage();
await page.addScriptTag({ content: read('lib/d3.min.js') });
const url = await page.evaluate((features) => {
  const canvas = Object.assign(document.createElement('canvas'), { width: 1024, height: 512 });
  const c = canvas.getContext('2d');
  c.fillStyle = '#000';
  c.fillRect(0, 0, 1024, 512);
  const projection = window.d3.geo.equirectangular().scale(1024 / (2 * Math.PI)).translate([512, 256]);
  const layer = Object.assign(document.createElement('canvas'), { width: 1024, height: 512 });
  const l = layer.getContext('2d');
  const path = window.d3.geo.path().projection(projection).context(l);
  l.fillStyle = 'rgba(255,255,255,0.2)';
  for (const f of features) { l.beginPath(); path(f); l.fill(); }
  // Draw three copies so that the blur meets itself at the edges.
  c.filter = 'blur(11px)';
  for (const x of [-1024, 0, 1024]) c.drawImage(layer, x, 0);
  return canvas.toDataURL('image/webp', 0.7);
}, JSON.parse(read('data/mw.json')).features);
await browser.close();
writeFileSync('src/assets/milky-way.webp', Buffer.from(url.split(',')[1], 'base64'));
