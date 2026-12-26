/**
 * The little of 3D drawing that this sky needs: turning directions, and drawing
 * shaded shapes in order with no depth. It works from WebGL 1, so on old phones too.
 */
import type { Vector } from './frame.ts';

const RAD = Math.PI / 180;

/** A turning of space, as its three rows. Its inverse is its transpose. */
export type Turn = readonly [Vector, Vector, Vector];

export const dot = (a: Vector, b: Vector) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: Vector, b: Vector): Vector => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const scale = (v: Vector, by: number): Vector => [v[0] * by, v[1] * by, v[2] * by];
export const unit = (v: Vector): Vector => scale(v, 1 / Math.hypot(...v));
export const apply = (t: Turn, v: Vector): Vector => [dot(t[0], v), dot(t[1], v), dot(t[2], v)];
export const inverse = ([a, b, c]: Turn): Turn => [[a[0], b[0], c[0]], [a[1], b[1], c[1]], [a[2], b[2], c[2]]];
/** First the second turn, then the first. */
export const after = (a: Turn, b: Turn): Turn => {
  const [x, y, z] = inverse(b);
  const row = (r: Vector): Vector => [dot(r, x), dot(r, y), dot(r, z)];
  return [row(a[0]), row(a[1]), row(a[2])];
};
/** Turns about the x and z axes, in degrees. */
export const aboutX = (degrees: number): Turn => {
  const [c, s] = [Math.cos(degrees * RAD), Math.sin(degrees * RAD)];
  return [[1, 0, 0], [0, c, -s], [0, s, c]];
};
export const aboutZ = (degrees: number): Turn => {
  const [c, s] = [Math.cos(degrees * RAD), Math.sin(degrees * RAD)];
  return [[c, -s, 0], [s, c, 0], [0, 0, 1]];
};

/** The view of an eye at the centre looking along a direction, with a vertical field in degrees, moved by some pixels. */
export class Camera {
  /** From the world to the eye, which looks along -z. */
  turn: Turn = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  private x = 1;
  private y = 1;
  private shiftX = 0;
  private shiftY = 0;

  aim(ahead: Vector, fov: number, width: number, height: number, moveX: number, moveY: number, roll = 0): void {
    const back = scale(unit(ahead), -1);
    const right = unit(cross([0, 1, 0], back));
    const level: Turn = [right, cross(back, right), back];
    this.turn = roll === 0 ? level : after(aboutZ(roll), level);
    this.y = 1 / Math.tan((fov * RAD) / 2);
    this.x = (this.y * height) / width;
    this.shiftX = (-2 * moveX) / width;
    this.shiftY = (2 * moveY) / height;
  }

  /** A direction on the screen, from -1 to 1 each way, or undefined if it is behind the eye. */
  project(at: Vector): { x: number; y: number } | undefined {
    const [x, y, z] = apply(this.turn, at);
    return z > -0.05 ? undefined : { x: (x * this.x) / -z + this.shiftX, y: (y * this.y) / -z + this.shiftY };
  }

  /** The direction behind a place on the screen. */
  through(x: number, y: number): Vector {
    return unit(apply(inverse(this.turn), [(x - this.shiftX) / this.x, (y - this.shiftY) / this.y, -1]));
  }

  /** For the shaders, column by column. */
  get projection(): number[] {
    const [near, far] = [0.1, 200];
    return [
      this.x, 0, 0, 0, 0, this.y, 0, 0,
      -this.shiftX, -this.shiftY, (far + near) / (near - far), -1, 0, 0, (2 * far * near) / (near - far), 0,
    ];
  }
}

export interface Shape {
  readonly kind: 'triangles' | 'points' | 'lines';
  /** Numbers for each corner, by attribute name, with how many belong to a corner. */
  readonly corners: Readonly<Record<string, readonly [size: number, values: Float32Array]>>;
  /** Which corners make each triangle, if not every three in turn. */
  readonly order?: Uint16Array;
}

/** The middle of a square that faces the eye, and half its side. */
export interface Spot { readonly middle: Vector; readonly size: number }

export interface Uniform { value: number | Vector | WebGLTexture | null }

export interface Drawing {
  shape: Shape;
  readonly vertex: string;
  readonly fragment: string;
  readonly uniforms: Readonly<Record<string, Uniform>>;
  /** Light that adds to what is behind it. Without it, a drawing covers by its opacity. */
  readonly glows?: boolean;
  /** Where it stands: a turning of the whole shape, or a flat square facing the eye. */
  readonly place: () => Turn | Spot;
}

const HEAD = 'precision highp float;\n';
const VERTEX = `${HEAD}attribute vec3 position;\nattribute vec2 uv;\nuniform mat4 projectionMatrix;\nuniform mat4 modelViewMatrix;\n`;
const FRAGMENT = `#extension GL_OES_standard_derivatives : enable\n${HEAD}`;

interface Ready {
  readonly program: WebGLProgram;
  readonly attributes: Readonly<Record<string, number>>;
  readonly uniforms: Readonly<Record<string, WebGLUniformLocation | null>>;
}
interface Stored { readonly buffers: Readonly<Record<string, WebGLBuffer>>; readonly order: WebGLBuffer | undefined }

export class Painter {
  private readonly gl: WebGLRenderingContext;
  private programs = new Map<string, Ready>();
  private stored = new Map<Shape, Stored>();
  private pictures: { image: HTMLImageElement; into: Uniform }[] = [];

  /** Throws if WebGL is not available. */
  constructor(private readonly canvas: HTMLCanvasElement, smooth: boolean) {
    const gl = canvas.getContext('webgl', { alpha: true, depth: false, stencil: false, antialias: smooth, powerPreference: 'low-power' });
    if (!gl?.getExtension('OES_standard_derivatives')) throw new Error('WebGL is not available');
    this.gl = gl;
    // The system may take the graphics away, for example from a tab in the background. Ask for them back, and start afresh.
    canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); });
    canvas.addEventListener('webglcontextrestored', () => {
      gl.getExtension('OES_standard_derivatives');
      this.programs = new Map();
      this.stored = new Map();
      for (const picture of this.pictures) this.store(picture);
    });
  }

  resize(width: number, height: number): void {
    this.canvas.width = Math.max(1, Math.floor(width));
    this.canvas.height = Math.max(1, Math.floor(height));
  }

  /** Loads a picture into a uniform. Until it is there, the uniform is empty and its drawing is left out. */
  picture(url: string, into: Uniform, onReady: () => void): void {
    const image = new Image();
    image.addEventListener('load', () => {
      const picture = { image, into };
      this.pictures.push(picture);
      this.store(picture);
      onReady();
    });
    image.src = url;
  }

  private store({ image, into }: { image: HTMLImageElement; into: Uniform }): void {
    const { gl } = this;
    into.value = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, into.value);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    for (const [name, value] of [
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    ] as const) gl.texParameteri(gl.TEXTURE_2D, name, value);
  }

  /** Draws on black, or on a thinner black over whatever the page has behind the canvas. */
  paint(drawings: readonly Drawing[], camera: Camera, black = 1): void {
    const { gl } = this;
    if (gl.isContextLost()) return;
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.clearColor(0, 0, 0, black);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.disable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    const { projection } = camera;
    for (const drawing of drawings) this.draw(drawing, camera, projection);
  }

  private draw({ shape, vertex, fragment, uniforms, glows, place }: Drawing, camera: Camera, projection: number[]): void {
    if (Object.values(uniforms).some(({ value }) => value === null)) return;
    const { gl } = this;
    const { program, attributes, uniforms: locations } = this.programOf(vertex, fragment);
    const { buffers, order } = this.storedOf(shape);
    gl.useProgram(program);
    // Colours are kept multiplied by the opacity, as the page expects. Light adds to what is behind the canvas too.
    if (glows) gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE, gl.ZERO, gl.ONE);
    else gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    gl.uniformMatrix4fv(locations['projectionMatrix'] ?? null, false, projection);
    gl.uniformMatrix4fv(locations['modelViewMatrix'] ?? null, false, standing(place(), camera));
    for (const [name, { value }] of Object.entries(uniforms)) {
      const location = locations[name] ?? null;
      if (typeof value === 'number') gl.uniform1f(location, value);
      else if (value instanceof WebGLTexture) {
        gl.bindTexture(gl.TEXTURE_2D, value);
        gl.uniform1i(location, 0);
      } else if (value) gl.uniform3f(location, ...value);
    }

    let count = 0;
    const used: number[] = [];
    for (const [name, [size, values]] of Object.entries(shape.corners)) {
      count = values.length / size;
      const at = attributes[name] ?? -1;
      if (at < 0) continue;
      gl.bindBuffer(gl.ARRAY_BUFFER, buffers[name] ?? null);
      gl.enableVertexAttribArray(at);
      gl.vertexAttribPointer(at, size, gl.FLOAT, false, 0, 0);
      used.push(at);
    }
    const mode = { triangles: gl.TRIANGLES, points: gl.POINTS, lines: gl.LINES }[shape.kind];
    if (order && shape.order) {
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, order);
      gl.drawElements(mode, shape.order.length, gl.UNSIGNED_SHORT, 0);
    } else gl.drawArrays(mode, 0, count);
    for (const at of used) gl.disableVertexAttribArray(at);
  }

  private programOf(vertex: string, fragment: string): Ready {
    const known = this.programs.get(vertex + fragment);
    if (known) return known;
    const { gl } = this;
    const program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX + vertex], [gl.FRAGMENT_SHADER, FRAGMENT + fragment]] as const) {
      const shader = gl.createShader(type);
      if (!shader) throw new Error('No shader');
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS) && !gl.isContextLost()) {
      throw new Error(gl.getProgramInfoLog(program) ?? 'The sky could not be drawn');
    }
    const names = (kind: number, read: (i: number) => WebGLActiveInfo | null) =>
      Array.from({ length: Number(gl.getProgramParameter(program, kind)) }, (_, i) => read(i)?.name ?? '');
    const ready: Ready = {
      program,
      attributes: Object.fromEntries(names(gl.ACTIVE_ATTRIBUTES, (i) => gl.getActiveAttrib(program, i)).map((n) => [n, gl.getAttribLocation(program, n)])),
      uniforms: Object.fromEntries(names(gl.ACTIVE_UNIFORMS, (i) => gl.getActiveUniform(program, i)).map((n) => [n, gl.getUniformLocation(program, n)])),
    };
    this.programs.set(vertex + fragment, ready);
    return ready;
  }

  private storedOf(shape: Shape): Stored {
    const known = this.stored.get(shape);
    if (known) return known;
    const { gl } = this;
    const store = (target: number, data: Float32Array | Uint16Array) => {
      const buffer = gl.createBuffer();
      gl.bindBuffer(target, buffer);
      gl.bufferData(target, data as Float32Array<ArrayBuffer>, gl.STATIC_DRAW);
      return buffer;
    };
    const stored: Stored = {
      buffers: Object.fromEntries(Object.entries(shape.corners).map(([name, [, values]]) => [name, store(gl.ARRAY_BUFFER, values)])),
      order: shape.order && store(gl.ELEMENT_ARRAY_BUFFER, shape.order),
    };
    this.stored.set(shape, stored);
    return stored;
  }
}

/** From the shape to the eye, column by column. */
function standing(place: Turn | Spot, camera: Camera): number[] {
  if ('middle' in place) {
    const { middle, size } = place;
    return [size, 0, 0, 0, 0, size, 0, 0, 0, 0, size, 0, ...apply(camera.turn, middle), 1];
  }
  const [a, b, c] = after(camera.turn, place);
  return [a[0], b[0], c[0], 0, a[1], b[1], c[1], 0, a[2], b[2], c[2], 0, 0, 0, 0, 1];
}
