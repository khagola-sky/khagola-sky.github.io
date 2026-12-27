/**
 * Draws the pictures that chat apps show with a shared link, public/share/en-2.jpg and bn-2.jpg.
 * It opens the built site at a time when the crescent Moon, Venus, Jupiter, Mercury and Ketu
 * stood together in the west, and leaves only the sky and the site's name on the screen.
 *
 *   npm run build && node scripts/share-image.mjs
 *
 * Chat apps keep a picture by its address. If it changes, give it another file name.
 */
import { mkdirSync } from 'node:fs';
import { chromium } from '@playwright/test';
import { preview } from 'vite';

const AT = Date.parse('2026-06-19T19:10:00+05:30');
// 1200x630 in the end. The small screen makes everything large enough to be seen in a chat.
const [WIDTH, HEIGHT, SCALE] = [480, 252, 2.5];
// All text stays in the middle square, because some apps cut the picture down to it.
const STYLE = `
  #top, #panel, #labels, #permission-note, dialog, #opening > * { display: none !important; }
  #opening { display: block !important; opacity: 1 !important; padding: 0 !important; background: none !important; text-align: left !important; }
  #opening > .big, #opening > .name { display: block !important; position: absolute; left: 118px; margin: 0; text-shadow: 0 1px 8px rgb(0 0 0 / .7); }
  #opening > .big { top: 76px; font-size: 84px !important; line-height: 1.2 !important; }
  #opening > .name { top: 180px; font-size: 21px !important; line-height: 1.25 !important; max-width: 210px !important; }
  :lang(bn) #opening > .big { font-size: 77px !important; }
  :lang(bn) #opening > .name { top: 186px; font-size: 24px !important; max-width: none !important; }`;

mkdirSync('public/share', { recursive: true });
const server = await preview({ preview: { port: 4174, strictPort: true } });
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
for (const [language, path] of [['en', '/'], ['bn', '/bn/']]) {
  // The page's own policy would refuse the style above.
  const page = await browser.newPage({ viewport: { width: WIDTH, height: HEIGHT }, deviceScaleFactor: SCALE, bypassCSP: true, reducedMotion: 'reduce' });
  await page.clock.install({ time: AT - 60_000 });
  await page.goto(`http://localhost:4174${path}`);
  await page.clock.pauseAt(AT);
  await page.clock.runFor(11_000);
  // Face the Moon, the second in the table, then slide it up and to the right of the name.
  await page.locator('#table-button').dispatchEvent('click');
  await page.clock.runFor(500);
  await page.locator('#table button').filter({ hasText: /Moon|Chandra|চন্দ্র/ }).first().dispatchEvent('click');
  await page.clock.runFor(1500);
  await page.addStyleTag({ content: STYLE });
  await page.setViewportSize({ width: WIDTH, height: HEIGHT + 1 });
  await page.setViewportSize({ width: WIDTH, height: HEIGHT });
  await page.clock.runFor(1000);
  await page.mouse.move(WIDTH / 2, HEIGHT / 2);
  await page.mouse.down();
  await page.mouse.move(WIDTH / 2 + 40, HEIGHT / 2 - 25);
  await page.mouse.move(WIDTH / 2 + 82, HEIGHT / 2 - 52);
  await page.clock.runFor(400);
  await page.mouse.up();
  await page.clock.runFor(1500);
  await page.locator('#opening').evaluate((opening) => {
    for (const part of [opening, ...opening.children]) part.hidden = false;
  });
  await page.clock.runFor(300);
  await page.screenshot({ path: `public/share/${language}-2.jpg`, type: 'jpeg', quality: 88 });
}
await browser.close();
await server.close();
