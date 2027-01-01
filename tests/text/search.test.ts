import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { bengaliPage } from '../../src/text/page.ts';

const SITE = 'https://khagola-sky.github.io/';
const english = readFileSync('index.html', 'utf8');
const bengali = bengaliPage(english, '/assets/bn.js');
const sitemap = readFileSync('public/sitemap.xml', 'utf8');
const languages = (text: string) => [...text.matchAll(/rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)].map(([, language, url]) => [language, url]);

describe.each([['English', english, SITE], ['Bengali', bengali, `${SITE}bn/`]])('what search engines read on the %s page', (_, page, url) => {
  it('has one address, and names the page in the other language', () => {
    expect([...page.matchAll(/rel="canonical" href="([^"]+)"/g)].map((m) => m[1])).toEqual([url]);
    expect(languages(page)).toEqual([['en', SITE], ['bn', `${SITE}bn/`], ['x-default', SITE]]);
    expect(page).not.toMatch(/noindex/);
  });

  it('has a title and a description that fit a result', () => {
    expect((/<title>([^<]+)</.exec(page)?.[1] ?? '').length).toBeLessThanOrEqual(65);
    const description = /name="description" content="([^"]+)"/.exec(page)?.[1] ?? '';
    expect(description.length).toBeGreaterThan(80);
    expect(description.length).toBeLessThanOrEqual(160);
  });

  it('gives the name of the site as data', () => {
    const data = JSON.parse(/<script type="application\/ld\+json">([^<]+)</.exec(page)?.[1] ?? '') as unknown;
    expect(data).toMatchObject({ '@type': 'WebSite', name: 'Khagola', url: SITE });
  });

  it('keeps the tag by which Google knows the owner', () => {
    expect(page).toContain('<meta name="google-site-verification" content="3LPrlySlizXKD2wTXaUuF5oxxAEE9eVK9vosNHt3ptE" />');
  });

  it('links to the maker’s GitHub in About', () => {
    expect(page.slice(page.indexOf('id="about-dialog"'))).toContain('href="https://github.com/Anubhab-Dey"');
  });
});

it('lists both pages in the sitemap, which robots.txt names', () => {
  expect([...sitemap.matchAll(/<loc>([^<]+)</g)].map((m) => m[1])).toEqual([SITE, `${SITE}bn/`]);
  for (const entry of sitemap.split('<url>').slice(1)) expect(languages(entry)).toEqual(languages(english));
  const robots = readFileSync('public/robots.txt', 'utf8');
  expect(robots).toContain(`Sitemap: ${SITE}sitemap.xml`);
  expect(robots).not.toMatch(/^Disallow: \S/m);
});
