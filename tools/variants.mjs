import { chromium } from 'playwright';
import { FRAGMENT, VERTEX } from '../src/cosmos/shaders.ts';
const BREAK = /    \/\/ Farther than this they have faded out\.\n    if \(min[^\n]*break;\n/;
const RET = '          return seen + c * dim + (ours';
const flag = (s) => s.replace(RET, '          seen += c * dim + (ours').replace(/(\* vec3\(0\.016, 0\.012, 0\.022\);)\n(\s*)\}/, '$1\n          open_ = 0.0;\n$2}')
  .replace('  vec3 seen = vec3(0.0);\n  for (int k = 0; k < 22; k++) {', '  vec3 seen = vec3(0.0);\n  float open_ = 1.0;\n  for (int k = 0; k < 22; k++) {').replace('if (along > 0.4 && off < R * 1.6)', 'if (open_ > 0.5 && along > 0.4 && off < R * 1.6)').replace('return seen + vec3(0.016, 0.012, 0.022);', 'return seen + open_ * vec3(0.016, 0.012, 0.022);').replace('seen += wrapped(', 'else seen += wrapped(');
const noEggs = (s) => s.replace('vec3 colour = beyond < 1.0 ? world(uEye, d) : vec3(0.0);\n  if (beyond > 0.0) colour = mix(colour, eggs(uEye, d)', 'vec3 colour = beyond < 1.0 ? world(uEye, d) : vec3(0.0);\n  if (beyond > 0.0) colour = mix(colour, vec3(0.1)');
const onlyEggs = (s) => s.replace('beyond < 1.0 ? world(uEye, d) : vec3(0.0)', 'vec3(0.0)');
const V = { now: FRAGMENT, noEggs: noEggs(FRAGMENT), onlyEggs: onlyEggs(FRAGMENT), eggsNoBreak: onlyEggs(FRAGMENT.replace(BREAK, '')), eggsFlag: onlyEggs(flag(FRAGMENT)), eggsFlagNoBreak: onlyEggs(flag(FRAGMENT.replace(BREAK, ''))), all_flagNoBreak: flag(FRAGMENT.replace(BREAK, '')) };
const b = await chromium.launch({ channel: process.env.CI ? 'chrome' : undefined, args: process.env.CI ? ['--ignore-gpu-blocklist', '--use-angle=d3d11'] : ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
for (const [name, source] of Object.entries(V)) {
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
  if (at && r.hlsl) for (const l of r.hlsl.split('\n').filter((x) => /for|while|LOOP/.test(x))) console.log('0.0     ' + l.slice(0, 150));
  await p.close();
}
await b.close();
