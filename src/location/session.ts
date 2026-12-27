/**
 * The only code that reads the visitor's location. Rules: CLAUDE.md, "Location
 * and privacy". It has no DOM code, so that the rules can be tested directly.
 */

export interface Place {
  readonly name: string;
  readonly latitude: number;
  readonly longitude: number;
  readonly source: 'default' | 'chosen' | 'device';
  /** The time zone kept there, where it is known. */
  readonly zone?: string;
  /** How far off the device says it may be, in metres. Known only in the live mode. */
  readonly within?: number;
}

/** Where every visit starts. */
export const HOME: Place = { name: 'Kanchrapara', latitude: 22.96, longitude: 88.43, source: 'default', zone: 'Asia/Kolkata' };

export type Problem = 'refused' | 'timeout' | 'unavailable' | 'unsupported' | 'searching';

export interface LocationState {
  readonly place: Place;
  readonly reading: boolean;
  /** When the device's location in use was read, in milliseconds since 1970 UTC. */
  readonly readAt: number | undefined;
  readonly problem: Problem | undefined;
  /** The live mode: off, waiting for the device's next answer, or following it. */
  readonly live: 'off' | 'waiting' | 'on';
  /** Whether the location in use came from the live mode rather than from one reading. */
  readonly followed: boolean;
}

const START: LocationState = { place: HOME, reading: false, readAt: undefined, problem: undefined, live: 'off', followed: false };

const round = (degrees: number) => Math.round(degrees * 100) / 100 + 0;
/** About a metre, which is finer than any phone's reading. */
const fine = (degrees: number) => Math.round(degrees * 1e5) / 1e5 + 0;

export class LocationSession {
  state: LocationState = START;
  /** Goes up whenever an answer still on its way must be ignored. */
  private attempt = 0;
  private watch: number | undefined;
  /** Whether the sky is out of sight, when the live mode must not run. */
  private resting = false;
  /** Whether the live mode has had no answer yet since it began or went on. The browser may be asking the visitor. */
  private asking = false;

  constructor(
    private readonly geolocation: Pick<Geolocation, 'getCurrentPosition' | 'watchPosition' | 'clearWatch'> | undefined,
    private readonly now: () => number,
    private readonly changed: () => void,
  ) {}

  /** Makes one reading. Call it only from a tap. */
  read(): void {
    if (this.state.reading || this.state.live !== 'off') return;
    if (!this.geolocation) {
      this.set({ ...this.state, problem: 'unsupported' });
      return;
    }
    const attempt = ++this.attempt;
    this.set({ ...this.state, reading: true, problem: undefined });
    this.geolocation.getCurrentPosition(
      ({ coords }) => {
        if (attempt !== this.attempt) return;
        // Only the rounded numbers are kept.
        const place: Place = {
          name: 'Your location',
          latitude: round(coords.latitude),
          longitude: round(coords.longitude),
          source: 'device',
        };
        this.set({ ...START, place, readAt: this.now() });
      },
      ({ code }) => {
        if (attempt !== this.attempt) return;
        const problem = code === 1 ? 'refused' : code === 3 ? 'timeout' : 'unavailable';
        this.set({ ...this.state, reading: false, problem });
      },
      { enableHighAccuracy: false, maximumAge: 0, timeout: 20_000 },
    );
  }

  /** Turns on the live mode. Call it only after the visitor has accepted what it does. */
  follow(): void {
    if (this.state.live !== 'off') return;
    if (!this.geolocation) {
      this.set({ ...this.state, problem: 'unsupported' });
      return;
    }
    this.set({ ...this.state, reading: false, problem: undefined, live: 'waiting' });
    if (!this.resting) this.listen();
  }

  /** Turns off the live mode. The last place stays, rounded as one reading is. */
  stop(): void {
    this.end(undefined);
  }

  /** Rests the live mode while the sky is out of sight, and goes on after it. */
  rest(on: boolean): void {
    if (this.resting === on) return;
    this.resting = on;
    if (this.state.live === 'off') return;
    if (on) {
      // Some phones count the page as hidden while the browser asks. Then it rests after the answer.
      if (!this.asking) this.silence();
    } else if (this.watch === undefined) {
      this.set({ ...this.state, live: 'waiting' });
      this.listen();
    }
  }

  private listen(): void {
    if (!this.geolocation) return;
    const attempt = ++this.attempt;
    this.asking = true;
    const answered = () => {
      this.asking = false;
      if (this.resting) this.silence();
    };
    // A web page cannot choose how often. With these the device answers as often and as exactly as it can.
    // No timeout, because each one would only be an error between two answers.
    this.watch = this.geolocation.watchPosition(
      ({ coords }) => {
        if (attempt !== this.attempt) return;
        const place: Place = {
          name: 'Your location',
          latitude: fine(coords.latitude),
          longitude: fine(coords.longitude),
          source: 'device',
          within: Math.max(1, Math.round(coords.accuracy)),
        };
        this.set({ ...START, place, readAt: this.now(), live: 'on', followed: true });
        answered();
      },
      ({ code }) => {
        if (attempt !== this.attempt) return;
        if (code === 1) {
          this.end('refused');
          return;
        }
        // The device goes on trying.
        this.set({ ...this.state, live: 'waiting', problem: 'searching' });
        answered();
      },
      { enableHighAccuracy: true, maximumAge: 0 },
    );
  }

  private silence(): void {
    this.attempt++;
    this.asking = false;
    if (this.watch !== undefined) this.geolocation?.clearWatch(this.watch);
    this.watch = undefined;
  }

  private end(problem: Problem | undefined): void {
    if (this.state.live === 'off') return;
    this.silence();
    const { place } = this.state;
    const { name, latitude, longitude, source } = place;
    this.set({
      ...this.state,
      place: place.within === undefined ? place : { name, latitude: round(latitude), longitude: round(longitude), source },
      live: 'off',
      problem,
    });
  }

  /** Uses a place the visitor typed or picked, and drops any reading. */
  choose(name: string, latitude: number, longitude: number, zone?: string): void {
    if (!(Math.abs(latitude) <= 90 && Math.abs(longitude) <= 180)) throw new RangeError('No such place.');
    this.silence();
    this.set({ ...START, place: { name, latitude: round(latitude), longitude: round(longitude), source: 'chosen', ...(zone && { zone }) } });
  }

  /** Drops everything and returns to the first place. An answer still on its way is ignored. */
  forget(): void {
    this.silence();
    this.set(START);
  }

  private set(state: LocationState): void {
    this.state = state;
    this.changed();
  }
}
