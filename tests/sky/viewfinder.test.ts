import { describe, expect, it, vi } from 'vitest';
import { enlarged, fieldOver, LONG_SIDE, Viewfinder } from '../../src/sky/viewfinder.ts';

const tan = (degrees: number) => Math.tan((degrees * Math.PI) / 180);

describe('the size of the sky over the picture', () => {
  it('is the camera’s own when the whole long side shows', () => {
    expect(fieldOver({ width: 720, height: 1280 }, { width: 360, height: 800 })).toBeCloseTo(LONG_SIDE, 6);
  });
  it('puts a direction where the picture has it, however the picture is cut', () => {
    for (const [pw, ph, w, h] of [[720, 1280, 360, 800], [1280, 720, 800, 360], [640, 480, 360, 640], [480, 640, 768, 1024], [1280, 720, 360, 800]] as const) {
      // Ten degrees up from the middle, in the picture and then on the screen.
      const up = (tan(10) * Math.max(pw, ph)) / 2 / tan(LONG_SIDE / 2) * Math.max(w / pw, h / ph);
      const sky = (tan(10) / tan(fieldOver({ width: pw, height: ph }, { width: w, height: h }) / 2)) * (h / 2);
      expect(sky).toBeCloseTo(up, 6);
    }
  });
  it('grows the picture with the sky', () => {
    expect(enlarged(66, 66)).toBe(1);
    expect(enlarged(66, 30)).toBeCloseTo(tan(33) / tan(15), 9);
  });
});

describe('the camera', () => {
  const camera = (facingMode = 'environment') => {
    const listeners: (() => void)[] = [];
    const track = { stop: vi.fn(), getSettings: () => ({ facingMode }), addEventListener: (_: string, f: () => void) => listeners.push(f) };
    const stream = { getTracks: () => [track], getVideoTracks: () => [track] } as unknown as MediaStream;
    return { track, stream, end: () => { for (const f of listeners) f(); } };
  };
  const settled = () => new Promise((r) => { setTimeout(r); });

  it('asks only when opened, without sound, and stops when closed', async () => {
    const { track, stream } = camera();
    const getUserMedia = vi.fn<MediaDevices['getUserMedia']>(() => Promise.resolve(stream));
    const finder = new Viewfinder({ getUserMedia }, () => undefined);
    expect(getUserMedia).not.toHaveBeenCalled();
    finder.open();
    finder.open();
    await settled();
    expect(getUserMedia).toHaveBeenCalledTimes(1);
    expect(getUserMedia.mock.calls[0]?.[0]?.audio).toBe(false);
    expect(finder.stream).toBe(stream);
    finder.close();
    expect(track.stop).toHaveBeenCalledOnce();
    expect(finder.on).toBe(false);
  });

  it('stops a camera that comes after it was closed', async () => {
    const { track, stream } = camera();
    const changed = vi.fn();
    const finder = new Viewfinder({ getUserMedia: () => Promise.resolve(stream) }, changed);
    finder.open();
    finder.close();
    await settled();
    expect(track.stop).toHaveBeenCalledOnce();
    expect(changed).not.toHaveBeenCalled();
  });

  it('will not show the visitor’s own face', async () => {
    const { track, stream } = camera('user');
    const changed = vi.fn();
    new Viewfinder({ getUserMedia: () => Promise.resolve(stream) }, changed).open();
    await settled();
    expect(track.stop).toHaveBeenCalledOnce();
    expect(changed).toHaveBeenCalledWith('missing');
  });

  it('says why it could not open, and when it is taken away', async () => {
    for (const [name, problem] of [['NotAllowedError', 'refused'], ['NotFoundError', 'missing'], ['NotReadableError', 'busy']] as const) {
      const changed = vi.fn();
      new Viewfinder({ getUserMedia: () => Promise.reject(new DOMException('', name)) }, changed).open();
      await settled();
      expect(changed).toHaveBeenCalledWith(problem);
    }
    const { stream, end } = camera();
    const changed = vi.fn();
    const finder = new Viewfinder({ getUserMedia: () => Promise.resolve(stream) }, changed);
    finder.open();
    await settled();
    end();
    expect(changed).toHaveBeenLastCalledWith('busy');
    expect(finder.on).toBe(false);
  });
});
