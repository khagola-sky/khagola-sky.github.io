/**
 * Draws the lands, seas and worlds. One shader works out every point of the screen, which is slow on a phone.
 * So the picture is made on a hidden sheet: whole and with fewer pixels while it moves, and once it rests
 * with all of them, in strips, so that a finger never has to wait for it.
 */
import type { Vector } from '../sky/frame.ts';
import { FRAGMENT, VERTEX } from './shaders.ts';

export type Values = Readonly<Record<string, number | Vector>>;

const HEAD = 'precision highp float;\n';
const CORNERS = `${HEAD}attribute vec3 position;\n`;
/** Shows the part of the sheet that was drawn on, over the whole screen. */
const SHOW = `${HEAD}
varying vec2 vAt;
uniform sampler2D uSheet;
uniform vec3 uPart;
void main() { gl_FragColor = vec4(texture2D(uSheet, min((vAt * 0.5 + 0.5) * uPart.xy, uPart.xy - uPart.z)).rgb, 1.0); }`;

/** How long one strip may take, in milliseconds. */
const STRIP_MS = 7;
/** More than this many points would only fill the memory. */
const MOST = 9_000_000;
/** From KHR_parallel_shader_compile. */
const COMPLETION_STATUS = 0x91b1;
/** A browser that never says it is ready is asked to finish at once. */
const PATIENCE_MS = 20_000;

interface Ready { readonly program: WebGLProgram; readonly places: Map<string, WebGLUniformLocation | null> }
interface Kit { readonly draw: Ready; readonly show: Ready; readonly sheet: WebGLTexture; readonly into: WebGLFramebuffer }

export class Plate {
  private readonly gl: WebGLRenderingContext;
  private kit: Kit | undefined;
  private parallel = false;
  private begun = 0;
  private checked = false;
  /** Whether a picture has been seen to come out. */
  private proved = false;
  /** The hidden sheet, in points, and how many of them there are to a pixel of the page. */
  private wide = 0;
  private high = 0;
  private ratio = 0;
  private css = { width: 0, height: 0 };
  /** Rows drawn so far of the sharp picture, and how many to draw next. */
  private row = 0;
  private rows = 48;

  /** Throws if WebGL is not available. */
  constructor(private readonly canvas: HTMLCanvasElement, restored: () => void) {
    const gl = canvas.getContext('webgl', { alpha: false, depth: false, stencil: false, antialias: false });
    if (!gl?.getExtension('OES_standard_derivatives')) throw new Error('WebGL is not available');
    this.gl = gl;
    this.start();
    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      this.kit = undefined;
    });
    canvas.addEventListener('webglcontextrestored', () => {
      gl.getExtension('OES_standard_derivatives');
      this.start();
      this.lay();
      restored();
    });
  }

  private start(): void {
    const { gl } = this;
    this.parallel = Boolean(gl.getExtension('KHR_parallel_shader_compile'));
    this.begun = performance.now();
    this.checked = false;
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
    this.kit = {
      draw: this.build(`#extension GL_OES_standard_derivatives : enable\n${HEAD}${FRAGMENT}`),
      show: this.build(SHOW),
      sheet: gl.createTexture(),
      into: gl.createFramebuffer(),
    };
  }

  private build(fragment: string): Ready {
    const { gl } = this;
    const program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, CORNERS + VERTEX], [gl.FRAGMENT_SHADER, fragment]] as const) {
      const shader = gl.createShader(type);
      if (!shader) throw new Error('No shader');
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.bindAttribLocation(program, 0, 'position');
    gl.linkProgram(program);
    return { program, places: new Map() };
  }

  /** Whether the graphics have been made ready. That can take a phone a second, and the page goes on meanwhile. */
  ready(): boolean {
    const { gl, kit } = this;
    if (!kit || gl.isContextLost()) return false;
    if (this.checked) return true;
    const programs = [kit.draw.program, kit.show.program];
    if (this.parallel && performance.now() - this.begun < PATIENCE_MS && programs.some((one) => !gl.getProgramParameter(one, COMPLETION_STATUS))) return false;
    for (const one of programs) {
      if (!gl.getProgramParameter(one, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(one) ?? 'The world could not be drawn');
    }
    this.checked = true;
    return true;
  }

  /** Fits the canvas to the page. Returns whether that emptied it. */
  resize(width: number, height: number, screen: number): boolean {
    const [w, h] = [Math.max(1, Math.floor(width * screen)), Math.max(1, Math.floor(height * screen))];
    if (this.canvas.width === w && this.canvas.height === h && this.css.width === width) return false;
    this.canvas.width = w;
    this.canvas.height = h;
    this.css = { width, height };
    this.lay();
    return true;
  }

  /** Makes the hidden sheet. On a plain screen it has twice the pixels each way, to smooth the edges. */
  private lay(): void {
    const { gl, kit, css: { width, height } } = this;
    if (!kit || !width) return;
    const most = Number(gl.getParameter(gl.MAX_TEXTURE_SIZE)) || 2048;
    this.ratio = Math.min(2, most / width, most / height, Math.sqrt(MOST / (width * height)));
    this.wide = Math.max(1, Math.floor(width * this.ratio));
    this.high = Math.max(1, Math.floor(height * this.ratio));
    gl.bindTexture(gl.TEXTURE_2D, kit.sheet);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, this.wide, this.high, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    for (const [name, value] of [
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    ] as const) gl.texParameteri(gl.TEXTURE_2D, name, value);
    gl.bindFramebuffer(gl.FRAMEBUFFER, kit.into);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, kit.sheet, 0);
    this.row = 0;
  }

  /** Draws the whole picture at once, with this many points to a pixel of the page. Throws if nothing comes out, which some graphics say only then. */
  quick(values: Values, detail: number): void {
    const share = Math.min(1, detail / this.ratio);
    const [w, h] = [Math.max(1, Math.round(this.wide * share)), Math.max(1, Math.round(this.high * share))];
    this.row = 0;
    this.work(values, w, h);
    if (!this.proved && !this.gl.isContextLost()) {
      const point = new Uint8Array(4);
      this.gl.readPixels(w >> 1, h >> 1, 1, 1, this.gl.RGBA, this.gl.UNSIGNED_BYTE, point);
      if (point[3] !== 255) throw new Error('The world could not be drawn');
      this.proved = true;
    }
    this.show(w, h);
  }

  /** Draws the next strip of the sharp picture, and shows it when it is whole. Returns whether there is more to do. */
  strip(values: Values): boolean {
    const { gl, wide, high } = this;
    const rows = Math.min(this.rows, high - this.row);
    const start = performance.now();
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(0, this.row, wide, rows);
    this.work(values, wide, high);
    gl.disable(gl.SCISSOR_TEST);
    // Reading one point waits for the strip, so that strips do not pile up ahead of the next touch.
    gl.readPixels(0, this.row, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
    const took = Math.max(0.5, performance.now() - start);
    this.rows = Math.max(8, Math.round(rows * Math.max(0.3, Math.min(2, STRIP_MS / took))));
    this.row += rows;
    if (this.row < high) return true;
    this.row = 0;
    this.show(wide, high);
    return false;
  }

  private work(values: Values, width: number, height: number): void {
    const { gl, kit } = this;
    if (!kit) return;
    gl.bindFramebuffer(gl.FRAMEBUFFER, kit.into);
    gl.viewport(0, 0, width, height);
    this.set(kit.draw, values);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  private show(width: number, height: number): void {
    const { gl, kit, canvas } = this;
    if (!kit) return;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    this.set(kit.show, { uPart: [width / this.wide, height / this.high, 0.5 / Math.max(this.wide, this.high)] });
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  private set({ program, places }: Ready, values: Values): void {
    const { gl } = this;
    gl.useProgram(program);
    for (const [name, value] of Object.entries(values)) {
      if (!places.has(name)) places.set(name, gl.getUniformLocation(program, name));
      const place = places.get(name) ?? null;
      if (typeof value === 'number') gl.uniform1f(place, value);
      else gl.uniform3f(place, ...value);
    }
  }
}
