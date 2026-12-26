import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { bengaliPage } from '../../src/text/page.ts';

const SITE = 'https://khagola-sky.github.io/';
const english = readFileSync('index.html', 'utf8');
const tag = (page: string, name: string) => new RegExp(`<meta (?:property|name)="${name}" content="([^"]+)"`).exec(page)?.[1] ?? '';

/** Width and height from the frame header of a JPEG. */
function sizeOf(jpeg: Buffer): [number, number] {
  let at = 2;
  while (at < jpeg.length) {
    const marker = jpeg.readUInt8(at + 1);
    if (marker >= 0xc0 && marker <= 0xc2) return [jpeg.readUInt16BE(at + 7), jpeg.readUInt16BE(at + 5)];
    at += 2 + jpeg.readUInt16BE(at + 2);
  }
  throw new Error('No frame in the JPEG');
}

describe.each([
  ['English', english, SITE, /Khagola/],
  ['Bengali', bengaliPage(english, '/assets/bn.js'), `${SITE}bn/`, /খগোল/],
])('what a shared link to the %s page shows', (_, page, url, name) => {
  it('names the page itself, in its own language', () => {
    expect(tag(page, 'og:url')).toBe(url);
    expect(tag(page, 'og:title')).toMatch(name);
    expect(tag(page, 'og:image:alt')).toMatch(name);
    // WhatsApp shows about 80 characters.
    expect(tag(page, 'og:description').length).toBeGreaterThan(20);
    expect(tag(page, 'og:description').length).toBeLessThanOrEqual(80);
    expect(tag(page, 'twitter:card')).toBe('summary_large_image');
  });

  it('has a picture that chat apps accept', () => {
    const image = tag(page, 'og:image');
    expect(image.startsWith(`${SITE}share/`)).toBe(true);
    const file = readFileSync(image.replace(SITE, 'public/'));
    expect(sizeOf(file)).toEqual([Number(tag(page, 'og:image:width')), Number(tag(page, 'og:image:height'))]);
    // WhatsApp's limit is 600 KB.
    expect(file.length).toBeLessThan(300_000);
  });
});
