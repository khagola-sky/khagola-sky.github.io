import { chromium } from 'playwright';
import { FRAGMENT, VERTEX } from '../src/cosmos/shaders.ts';
const cut = (s, from, to, by) => { const a = s.indexOf(from); const z = s.indexOf(to, a) + to.length; if (a < 0 || z < a) throw new Error(from); return s.slice(0, a) + by + s.slice(z); };
const LOOP = 'for (int k = 0; k < 14; k++) {'; const END = 'best, seen, clear_);\n    }';
const loop = FRAGMENT.slice(FRAGMENT.indexOf(LOOP), FRAGMENT.indexOf(END) + END.length);
const discs = (by) => cut(FRAGMENT, LOOP, END, by);
const body = loop.slice(LOOP.length, -1);
const pairs = (s) => s.replace(/for \(int k = 0; k < 2; k\+\+\) \{([\s\S]*?)\n      \}/g, (_, b) => [0, 1].map((k) => `{ int k = ${k};${b.replace(/ break;/g, '')}\n }`).join('\n'));
const stub = (s, name, type) => { const a = s.search(new RegExp(type + ' ' + name + '\\(')); const o = s.indexOf('{', a); const z = s.indexOf('\n}', o); if (a < 0) throw new Error(name); return s.slice(0, o) + '{ ' + (type === 'vec3' ? 'return vec3(0.3);' : '') + s.slice(z + 1); };
const V = { fixed: FRAGMENT, noEggs: stub(FRAGMENT, 'eggs', 'vec3'), noLokaloka: stub(FRAGMENT, 'lokaloka', 'vec3'), noWall: stub(FRAGMENT, 'wall', 'void'), noDisc: stub(FRAGMENT, 'loka', 'void'), noGround: stub(FRAGMENT, 'ground', 'vec3'), noPairs: pairs(FRAGMENT) };
const start = () =>  chromium.launch({ channel: process.env.CI ? 'chrome' : undefined, args: process.env.CI ? ['--ignore-gpu-blocklist', '--use-angle=d3d11'] : ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
for (const [name, source] of Object.entries(V)) {
  const b = await start();
  const p = await b.newPage();
  const r = await p.evaluate(([v, f]) => {
    const g = document.createElement('canvas').getContext('webgl', { depth: false }); g.getExtension('OES_standard_derivatives'); const D = g.getExtension('WEBGL_debug_shaders');
    const H = 'precision highp float;\n'; const t = performance.now(); const pr = g.createProgram(); let fs;
    for (const [k, s] of [[g.VERTEX_SHADER, H + 'attribute vec3 position;\n' + v], [g.FRAGMENT_SHADER, '#extension GL_OES_standard_derivatives : enable\n' + H + f]]) { fs = g.createShader(k); g.shaderSource(fs, s); g.compileShader(fs); g.attachShader(pr, fs); }
    g.linkProgram(pr); const ok = g.getProgramParameter(pr, g.LINK_STATUS); const info = g.getProgramInfoLog(pr) + (g.getShaderInfoLog(fs) || ''); const linked = performance.now() - t; const hlsl = D?.getTranslatedShaderSource(fs) ?? '';
    const out = [];
    if (ok) { g.useProgram(pr); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(g.getAttribLocation(pr, 'position'), 3, g.FLOAT, false, 0, 0);
      for (const far of [900000, 5000000]) { const u = (n, ...x) => g['uniform' + x.length + 'f'](g.getUniformLocation(pr, n), ...x); u('uEye', 0, -far, far * 0.2); u('uRight', 1, 0, 0); u('uUp', 0, 0, 1); u('uBack', 0, -1, 0.2); u('uLens', 0.4, 0.3, 0); u('uSun', 0, 1, 0); u('uPixel', 0.002); u('uFar', far); u('uAside', 0); u('uOpen', 1); u('uPast', 0); u('uCut', 1);
        const s = performance.now(); g.drawArrays(g.TRIANGLES, 0, 3); const px = new Uint8Array(4); g.readPixels(150, 75, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px); out.push([...px].join() + ' err ' + g.getError() + ' ' + (performance.now() - s).toFixed(0) + 'ms'); } }
    return { ok, info, linked, out, hlsl };
  }, [VERTEX, source]).catch((e) => ({ info: String(e).slice(0, 200), hlsl: '', linked: 0 }));
  const at = /\((\d+),/.exec(r.info ?? '')?.[1];
  console.log(`0.0 ${name} linked ${r.ok} ${r.linked.toFixed(0)}ms | ${(r.info ?? '').replace(/\s+/g, ' ').slice(0, 250)} | ${r.out?.join(' ; ')}`);
  await b.close();
}
