// Assa os ícones: node scripts/icones/assa.js pasta_de_saida [filtro] [lado]    (filtro: ids separados por vírgula, ou /regex/)
// Cada receita (receitas.js) vira dois PNG: a cor (id.png) e só a luz própria (id_luz.png). Depois o pinta.py dá o acabamento.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
(async () => {
  const [, , pasta, filtro, lado] = process.argv, N = +(lado || 448), BASE = fs.readFileSync(path.join(__dirname, 'base.glsl'), 'utf8'), { RECEITAS } = require('./receitas.js');
  let ids = Object.keys(RECEITAS); if (filtro) { const rx = filtro.startsWith('/') ? new RegExp(filtro.slice(1, -1)) : null; ids = ids.filter(i => rx ? rx.test(i) : filtro.split(',').includes(i)); } fs.mkdirSync(pasta, { recursive: true });
  const parte = process.env.PARTE ? process.env.PARTE.split('/').map(Number) : [0, 1]; ids = ids.filter((_, i) => i % parte[1] === parte[0]);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage(); await p.setContent(`<canvas id="c" width="${N}" height="${N}"></canvas>`);
  const t0 = Date.now(); let ruins = 0;
  for (const id of ids) {
    const r = RECEITAS[id], fonte = BASE.replace('//ITEM//', () => r.g);
    const o = await p.evaluate(async ({ fonte, r, N }) => {
      const c = document.getElementById('c'), gl = window.gl || (window.gl = c.getContext('webgl2', { alpha: true, premultipliedAlpha: false, preserveDrawingBuffer: true, antialias: false }));
      const mk = (t, s) => { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) return { erro: gl.getShaderInfoLog(h) }; return h; };
      const v = mk(gl.VERTEX_SHADER, '#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0,1);}'), f = mk(gl.FRAGMENT_SHADER, fonte); if (f.erro) return { erro: f.erro.slice(0, 700) };
      const pr = gl.createProgram(); gl.attachShader(pr, v); gl.attachShader(pr, f); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return { erro: 'link ' + gl.getProgramInfoLog(pr) }; gl.useProgram(pr);
      if (!window.q) { window.q = gl.createBuffer(); } gl.bindBuffer(gl.ARRAY_BUFFER, window.q); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const a = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0); gl.viewport(0, 0, N, N);
      const U = n => gl.getUniformLocation(pr, n), lin = h => [16, 8, 0].map(s => Math.pow((h >> s & 255) / 255, 2.2)); gl.uniform2f(U('uR'), N, N); gl.uniform2f(U('uJ'), .5, .5); gl.uniform3f(U('uCam'), ...(r.cam || [-.5, .2, 0])); gl.uniform1f(U('uZoom'), r.zoom || 1.15); gl.uniform3f(U('uBorda'), ...lin(r.borda));
      const cor = [], mat = [], bri = []; for (let i = 0; i < 8; i++) { const m = r.mat[i] || r.mat[0]; cor.push(...lin(m[0])); mat.push(m[1], m[2], m[3] || 0, m[5] || 1); bri.push(...lin(m[4] || 0)); } gl.uniform3fv(U('uCor'), cor); gl.uniform4fv(U('uMat'), mat); gl.uniform3fv(U('uBrilho'), bri);
      const foto = s => { gl.uniform1f(U('uSoLuz'), s); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.finish(); return c.toDataURL('image/png').split(',')[1]; };
      const A = foto(0), B = foto(1); gl.deleteProgram(pr); return { A, B };
    }, { fonte, r, N });
    if (o.erro) { ruins++; console.log('RUIM', id, o.erro.slice(0, 260)); continue; } fs.writeFileSync(path.join(pasta, id + '.png'), Buffer.from(o.A, 'base64')); fs.writeFileSync(path.join(pasta, id + '_luz.png'), Buffer.from(o.B, 'base64'));
  }
  console.log(`${ids.length - ruins} de ${ids.length} em ${((Date.now() - t0) / 1000).toFixed(0)}s`); await b.close();
})().catch(e => { console.log('FALHOU', e.message.slice(0, 600)); process.exit(1); });
