import { describe, expect, it, vi } from 'vitest';
import { LocationSession, HOME } from '../../src/location/session.ts';

function setUp() {
  const calls: { ok: PositionCallback; fail: PositionErrorCallback; options: PositionOptions }[] = [];
  const geolocation = {
    getCurrentPosition: vi.fn((ok: PositionCallback, fail: PositionErrorCallback, options: PositionOptions) => {
      calls.push({ ok, fail, options });
    }),
    watchPosition: vi.fn((ok: PositionCallback, fail: PositionErrorCallback, options: PositionOptions) => calls.push({ ok, fail, options })),
    clearWatch: vi.fn(),
  };
  const session = new LocationSession(geolocation as unknown as Geolocation, () => 1000, () => undefined);
  const answer = (i: number, latitude: number, longitude: number) => {
    calls[i]?.ok({ coords: { latitude, longitude, accuracy: 5.4 } } as GeolocationPosition);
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
      live: 'off',
      followed: false,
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

describe('live location', () => {
  it('begins only when followed, once, asking for all the device can give', () => {
    const { session, geolocation, calls, answer } = setUp();
    session.read();
    answer(0, 1, 2);
    session.rest(true);
    session.rest(false);
    expect(geolocation.watchPosition).not.toHaveBeenCalled();
    session.follow();
    session.follow();
    session.read();
    expect(geolocation.watchPosition).toHaveBeenCalledTimes(1);
    expect(geolocation.getCurrentPosition).toHaveBeenCalledTimes(1);
    expect(calls[1]?.options).toEqual({ enableHighAccuracy: true, maximumAge: 0 });
    expect(session.state.live).toBe('waiting');
  });

  it('takes every answer, and keeps only the last, to a metre', () => {
    const { session, answer } = setUp();
    session.follow();
    answer(0, 26.18765432, 91.75123456);
    expect(session.state).toMatchObject({ live: 'on', readAt: 1000, place: { latitude: 26.18765, longitude: 91.75123, within: 5, source: 'device' } });
    answer(0, 26.2, 91.8);
    expect(session.state.place).toMatchObject({ latitude: 26.2, longitude: 91.8 });
    expect(JSON.stringify(session)).not.toContain('26.187');
  });

  it('stops when told, and then keeps only a kilometre', () => {
    const { session, geolocation, answer } = setUp();
    session.follow();
    answer(0, 26.18765432, 91.75123456);
    session.stop();
    expect(geolocation.clearWatch).toHaveBeenCalledExactlyOnceWith(1);
    expect(session.state).toMatchObject({ live: 'off', followed: true });
    expect(session.state.place).toEqual({ name: 'Your location', latitude: 26.19, longitude: 91.75, source: 'device' });
    answer(0, 1, 2);
    expect(session.state.place.latitude).toBe(26.19);
  });

  it('stops when the visitor forgets or picks another place', () => {
    for (const leave of [(s: LocationSession) => { s.forget(); }, (s: LocationSession) => { s.choose('Kolkata', 22.56, 88.36); }]) {
      const { session, geolocation, answer } = setUp();
      session.follow();
      leave(session);
      answer(0, 1, 2);
      expect(geolocation.clearWatch).toHaveBeenCalledTimes(1);
      expect(session.state).toMatchObject({ live: 'off', readAt: undefined });
      expect(session.state.place.source).not.toBe('device');
    }
  });

  it('rests while the sky is out of sight, and goes on after', () => {
    const { session, geolocation, answer } = setUp();
    session.follow();
    // The browser is still asking, which some phones count as hidden.
    session.rest(true);
    expect(geolocation.clearWatch).not.toHaveBeenCalled();
    answer(0, 1, 2);
    expect(geolocation.clearWatch).toHaveBeenCalledTimes(1);
    session.rest(false);
    expect(geolocation.watchPosition).toHaveBeenCalledTimes(2);
    answer(1, 3, 4);
    session.rest(true);
    expect(geolocation.clearWatch).toHaveBeenCalledTimes(2);
    session.stop();
    session.rest(false);
    expect(geolocation.watchPosition).toHaveBeenCalledTimes(2);
  });

  it('keeps trying without a signal, and ends when refused', () => {
    const { session, geolocation, answer, fail } = setUp();
    session.follow();
    fail(0, 2);
    expect(session.state).toMatchObject({ live: 'waiting', problem: 'searching' });
    answer(0, 1, 2);
    expect(session.state).toMatchObject({ live: 'on', problem: undefined });
    fail(0, 1);
    expect(session.state).toMatchObject({ live: 'off', problem: 'refused' });
    expect(geolocation.clearWatch).toHaveBeenCalledTimes(1);
  });
});
