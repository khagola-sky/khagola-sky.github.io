/** Old paintings that stand in the view, cut out from museum scans given to the public domain. See docs/SOURCES.md. */
import brahma from './art/brahma.webp';
import shiva from './art/shiva.webp';
import vaikuntha from './art/vaikuntha.webp';
import vishnu from './art/vishnu.webp';

const PLACES = { brahma, shiva, vaikuntha, vishnu } as const;
export type Painting = keyof typeof PLACES;

/** Fetches each painting the first time it is asked for. */
export class Gallery {
  private readonly pictures = new Map<Painting, HTMLImageElement>();

  constructor(private readonly arrived: () => void) {}

  /** The painting, or undefined until it has arrived. */
  get(name: Painting): HTMLImageElement | undefined {
    let picture = this.pictures.get(name);
    if (!picture) {
      picture = new Image();
      picture.decoding = 'async';
      picture.addEventListener('load', this.arrived);
      picture.src = PLACES[name];
      this.pictures.set(name, picture);
    }
    return picture.complete && picture.naturalWidth > 0 ? picture : undefined;
  }
}
