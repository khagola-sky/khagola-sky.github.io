import { describe, expect, it } from 'vitest';
import { nakshatraTradition, tithiTradition } from '../../src/data/traditions.ts';

describe('traditions', () => {
  it('has a deity, figure and page for each nakshatra, at the right number', () => {
    for (let n = 1; n <= 27; n++) expect(nakshatraTradition(n).source).toMatch(/p\. \d{3}/);
    expect(nakshatraTradition(1).deity).toBe('The Ashvins');
    expect(nakshatraTradition(15).deity).toBe('Vayu');
    expect(nakshatraTradition(15).source).toContain('Taittiriya Sanhita');
    expect(nakshatraTradition(11).name).toContain('reddish');
    expect(nakshatraTradition(22).deity).toBe('Vishnu');
    expect(nakshatraTradition(27).deity).toBe('Pushan, the prosperer');
    expect(() => nakshatraTradition(28)).toThrow(RangeError);
  });

  it('gives the tithis their lords and groups as the Brihat Samhita lists them', () => {
    const groups = { Nanda: [1, 6, 11], Bhadra: [2, 7, 12], Vijaya: [3, 8, 13], Rikta: [4, 9, 14], Purna: [5, 10, 15] };
    for (const [group, days] of Object.entries(groups)) for (const day of days) expect(tithiTradition(day).group).toBe(group);
    expect(tithiTradition(11).deity).toBe('Shiva');
    expect(tithiTradition(15).deity).toBe('The Vishvedevas');
    expect(tithiTradition(26)).toMatchObject({ deity: 'Shiva', group: 'Nanda' });
    expect(tithiTradition(26).source).toContain('Bhattotpala');
    expect(tithiTradition(30).deity).toBe('The Pitris');
    expect(() => tithiTradition(31)).toThrow(RangeError);
  });
});
