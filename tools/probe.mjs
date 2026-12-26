import { chromium, firefox } from 'playwright';
import { mkdirSync } from 'node:fs';
mkdirSync('shots', { recursive: true });
const engines = { firefox: [firefox, { firefoxUserPrefs: { 'webgl.force-enabled': true, 'webgl.disable-fail-if-major-performance-caveat': true } }], chrome: [chromium, { channel: 'chrome', args: ['--ignore-gpu-blocklist', '--use-angle=d3d11'] }] };
const which = process.argv[2];
const [engine, options] = engines[which];
const b = await engine.launch({ headless: which === 'chrome', ...options });
const p = await (await b.newContext({ viewport: { width: 1280, height: 670 }, deviceScaleFactor: 1.5, colorScheme: 'dark' })).newPage();
const start = Date.now(); const say = (...a) => console.log(((Date.now() - start) / 1000).toFixed(1), ...a);
p.on('pageerror', (e) => say('PAGEERROR', e.message)); p.on('console', (m) => say(m.type(), m.text().slice(0, 400)));
await p.addInitScript(() => {
  const P = WebGLRenderingContext.prototype;
  const log = (s) => console.log(performance.now().toFixed(0) + 'ms ' + s);
  for (const t of ['webglcontextlost', 'webglcontextrestored', 'webglcontextcreationerror']) document.addEventListener(t, (e) => log(t + ' ' + e.target.id + ' ' + (e.statusMessage ?? '')), true);
  const link = P.linkProgram; P.linkProgram = function (a) { const t = performance.now(); link.call(this, a); if (this.canvas.id === 'cosmos-ground') { log('link call ' + (performance.now() - t).toFixed(0)); } };
  const gp = P.getProgramParameter; P.getProgramParameter = function (a, k) { const t = performance.now(); const r = gp.call(this, a, k); if (this.canvas.id === 'cosmos-ground' && (performance.now() - t > 30 || k === this.LINK_STATUS)) log('param ' + k + '=' + r + ' took ' + (performance.now() - t).toFixed(0) + ' ' + this.getProgramInfoLog(a)); return r; };
  let n = 0; const draw = P.drawArrays;
  P.drawArrays = function (...a) {
    if (this.canvas.id !== 'cosmos-ground') return draw.apply(this, a);
    const t = performance.now(); draw.apply(this, a);
    if (n++ < 12 || n % 40 < 2) {
      const vp = this.getParameter(this.VIEWPORT); const px = new Uint8Array(4); this.readPixels(vp[2] >> 1, vp[3] >> 1, 1, 1, this.RGBA, this.UNSIGNED_BYTE, px);
      log(`draw ${n} ${this.getParameter(this.FRAMEBUFFER_BINDING) ? 'sheet' : 'screen'} ${vp[2]}x${vp[3]} mid ${[...px]} err ${this.getError()} status ${this.checkFramebufferStatus(this.FRAMEBUFFER) === this.FRAMEBUFFER_COMPLETE} took ${(performance.now() - t).toFixed(0)}`);
    }
  };
});
await p.goto('http://localhost:4173/'); await p.waitForTimeout(1500);
say('renderer', await p.evaluate(() => { const g = document.createElement('canvas').getContext('webgl'); const e = g?.getExtension('WEBGL_debug_renderer_info'); return g ? g.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : g.RENDERER) + ' ' + g.getSupportedExtensions().includes('KHR_parallel_shader_compile') : 'none'; }));
await p.locator('#cosmos-button').click();
await p.waitForTimeout(12000); await p.screenshot({ path: `shots/${which}-open.png` });
for (const id of ['sun', 'eggs', 'shell']) { await p.locator('#cosmos-all').click(); await p.locator(`[data-world=${id}]`).click(); await p.waitForTimeout(7000); await p.screenshot({ path: `shots/${which}-${id}.png` }); say('---', id); }
await b.close();
