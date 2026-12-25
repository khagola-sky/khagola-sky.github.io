import { describe, expect, it, vi } from 'vitest';
import { LocationSession, HOME } from '../../src/location/session.ts';

function setUp() {
  const calls: { ok: PositionCallback; fail: PositionErrorCallback; options: PositionOptions }[] = [];
  const geolocation = {
    getCurrentPosition: vi.fn((ok: PositionCallback, fail: PositionErrorCallback, options: PositionOptions) => {
      calls.push({ ok, fail, options });
    }),
  };
  const session = new LocationSession(geolocation as unknown as Geolocation, () => 1000, () => undefined);
  const answer = (i: number, latitude: number, longitude: number) => {
    calls[i]?.ok({ coords: { latitude, longitude, accuracy: 5 } } as GeolocationPosition);
  };
  const fail = (i: number, code: number) => { calls[i]?.fail({ code } as GeolocationPositionError); };
  return { session, geolocation, calls, answer, fail };
}

describe('location session', () => {
  it('starts at Kanchrapara and reads nothing by itself', () => {
    const { session, geolocation } = setUp();
    expect(session.state.place).toEqual(HOME);
    expect(HOME.name).toBe('Kanchrapara');
    expect(geolocation.getCurrentPosition).not.toHaveBeenCalled();
  });

  it('makes one new reading per call, and none while one is under way', () => {
    const { session, geolocation, calls, answer } = setUp();
    session.read();
    session.read();
    expect(geolocation.getCurrentPosition).toHaveBeenCalledTimes(1);
    expect(calls[0]?.options.maximumAge).toBe(0);
    answer(0, 1, 2);
    session.read();
    expect(geolocation.getCurrentPosition).toHaveBeenCalledTimes(2);
  });

  it('keeps only coordinates rounded to 2 decimals', () => {
    const { session, answer } = setUp();
    session.read();
    answer(0, 22.957891, -88.432109);
    expect(session.state).toEqual({
      place: { name: 'Your location', latitude: 22.96, longitude: -88.43, source: 'device' },
      reading: false,
      readAt: 1000,
      problem: undefined,
    });
    expect(JSON.stringify(session)).not.toContain('22.957');
  });

  it('ignores an answer that arrives after forgetting or choosing another place', () => {
    const { session, answer, fail } = setUp();
    session.read();
    session.forget();
    answer(0, 10, 20);
    expect(session.state.place).toEqual(HOME);
    session.read();
    session.choose('Kolkata', 22.56, 88.36);
    fail(1, 1);
    expect(session.state).toMatchObject({ place: { name: 'Kolkata' }, reading: false, problem: undefined });
  });

  it('keeps working after each kind of failure', () => {
    for (const [code, problem] of [[1, 'refused'], [2, 'unavailable'], [3, 'timeout']] as const) {
      const { session, fail } = setUp();
      session.read();
      fail(0, code);
      expect(session.state).toMatchObject({ place: HOME, reading: false, problem });
    }
    const without = new LocationSession(undefined, () => 0, () => undefined);
    without.read();
    expect(without.state.problem).toBe('unsupported');
  });

  it('refuses places that do not exist', () => {
    const { session } = setUp();
    expect(() => { session.choose('x', 91, 0); }).toThrow(RangeError);
    expect(() => { session.choose('x', NaN, 0); }).toThrow(RangeError);
  });
});
