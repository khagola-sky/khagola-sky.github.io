import { describe, expect, it } from 'vitest';
import { findTowns, zones } from '../../src/data/find-town.ts';

describe('towns', () => {
  it('finds a town by the start of its name, in either script, largest first', () => {
    expect(findTowns('kanchra')[0]).toMatchObject({ name: 'Kanchrapara', country: 'IN', state: 'West Bengal', latitude: 22.96, longitude: 88.43, zone: 'Asia/Kolkata' });
    expect(findTowns('কলকাতা')[0]?.name).toBe('Kolkata');
    expect(findTowns('new york')[0]?.zone).toBe('America/New_York');
    expect(findTowns('k')).toEqual([]);
    expect(findTowns('zzzz')).toEqual([]);
  });

  it('knows old names, and leads each to a town in the list', () => {
    for (const [old, now] of [['Calcutta', 'Kolkata'], ['Bombay', 'Mumbai'], ['Dacca', 'Dhaka'], ['Benares', 'Varanasi'], ['Allahabad', 'Prayagraj'], ['Madras', 'Chennai'], ['Bangalore', 'Bengaluru'], ['Poona', 'Pune'], ['Baroda', 'Vadodara'], ['Gauhati', 'Guwahati'], ['Cawnpore', 'Kanpur'], ['Trivandrum', 'Thiruvananthapuram'], ['Cochin', 'Kochi'], ['Mysore', 'Mysuru'], ['Pondicherry', 'Puducherry'], ['Simla', 'Shimla'], ['Chittagong', 'Chattogram'], ['Burdwan', 'Barddhaman'], ['Darjeeling', 'Darjiling'], ['Cooch Behar', 'Koch Bihar'], ['Hooghly', 'Hugli'], ['Midnapore', 'Medinipur']]) {
      expect(findTowns(old ?? '').map((t) => t.name), old).toContain(now);
    }
  });

  it('has a zone that exists for every town', () => {
    for (const zone of zones) expect(() => new Intl.DateTimeFormat('en', { timeZone: zone })).not.toThrow();
  });
});
