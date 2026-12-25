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
}

/** Where every visit starts. */
export const HOME: Place = { name: 'Kanchrapara', latitude: 22.96, longitude: 88.43, source: 'default', zone: 'Asia/Kolkata' };

export type Problem = 'refused' | 'timeout' | 'unavailable' | 'unsupported';

export interface LocationState {
  readonly place: Place;
  readonly reading: boolean;
  /** When the device's location in use was read, in milliseconds since 1970 UTC. */
  readonly readAt: number | undefined;
  readonly problem: Problem | undefined;
}

const START: LocationState = { place: HOME, reading: false, readAt: undefined, problem: undefined };

const round = (degrees: number) => Math.round(degrees * 100) / 100 + 0;

export class LocationSession {
  state: LocationState = START;
  /** Goes up whenever an answer still on its way must be ignored. */
  private attempt = 0;

  constructor(
    private readonly geolocation: Pick<Geolocation, 'getCurrentPosition'> | undefined,
    private readonly now: () => number,
    private readonly changed: () => void,
  ) {}

  /** Makes one reading. Call it only from a tap. */
  read(): void {
    if (this.state.reading) return;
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
        this.set({ place, reading: false, readAt: this.now(), problem: undefined });
      },
      ({ code }) => {
        if (attempt !== this.attempt) return;
        const problem = code === 1 ? 'refused' : code === 3 ? 'timeout' : 'unavailable';
        this.set({ ...this.state, reading: false, problem });
      },
      { enableHighAccuracy: false, maximumAge: 0, timeout: 20_000 },
    );
  }

  /** Uses a place the visitor typed or picked, and drops any reading. */
  choose(name: string, latitude: number, longitude: number, zone?: string): void {
    if (!(Math.abs(latitude) <= 90 && Math.abs(longitude) <= 180)) throw new RangeError('No such place.');
    this.attempt++;
    this.set({ ...START, place: { name, latitude: round(latitude), longitude: round(longitude), source: 'chosen', ...(zone && { zone }) } });
  }

  /** Drops everything and returns to the first place. An answer still on its way is ignored. */
  forget(): void {
    this.attempt++;
    this.set(START);
  }

  private set(state: LocationState): void {
    this.state = state;
    this.changed();
  }
}
