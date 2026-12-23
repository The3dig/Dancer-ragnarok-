// =====================================================================
//  🌳 Bosque: as árvores e as plantas vivas do jogo (24/12, o Rone: "não vai ficar essas árvores feias" e
//  "os terrenos, árvores enfim"). Tronco e galhos modelados, copa feita de raminhos pintados aqui mesmo (canvas), vento e
//  luz que atravessa a folha. De longe cada árvore vira dois cartões com a foto dela mesma (leve no celular).
//   Bosque.arvore(especie, v) → { tronco, copa, alt, raio }  (formas prontas para cópias)
//   Bosque.matCopa(especie)   → material da copa;  Bosque.foto(renderer, especie, v) → { geo, mat } para longe
//   Bosque.flores(), .capim(), .junco(), .ninfeia(): plantas baixas
//  Vem antes do game3d.js.
// =====================================================================
'use strict';
const Bosque = (() => {
  const { M, B, GEO, V, afila, rocha, torno, molda, sorteio } = Pintura3D, PI = Math.PI, T2 = PI * 2, VENTO = { value: 0 }, SOL = { value: new THREE.Vector3(0.5, 0.75, 0.3) }, cache = new Map();
  const guarda = (k, f) => { let v = cache.get(k); if (!v) cache.set(k, v = f()); return v; };

  // ---------------- raminhos pintados (256 x 256, nasce embaixo no meio)
  const tela = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.lineCap = 'round'; g.lineJoin = 'round'; return [c, g]; };
  /* as folhas não têm preto em volta: a cor da folha vaza para o transparente, senão a borda fica suja de longe */
  function textura(c) { const x = c.getContext('2d'), W = c.width, H = c.height, im = x.getImageData(0, 0, W, H), d = im.data; for (let p = 0; p < 5; p++) { const s = d.slice(); for (let j = 1; j < H - 1; j++) for (let i = 1; i < W - 1; i++) { const o = (j * W + i) * 4; if (s[o + 3] > 8) continue; let r = 0, g = 0, b = 0, n = 0; for (const q of [-4, 4, -W * 4, W * 4]) if (s[o + q + 3] > 8) { r += s[o + q]; g += s[o + q + 1]; b += s[o + q + 2]; n++; } if (n) { d[o] = r / n; d[o + 1] = g / n; d[o + 2] = b / n; d[o + 3] = 9; } } } for (let o = 3; o < d.length; o += 4) if (d[o] === 9) d[o] = 1; x.putImageData(im, 0, 0);
    const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; t.premultiplyAlpha = false; return t; }
  const FOLHA = {
    /* cada forma desenha a folha deitada, da base (0,0) à ponta (L,0) */
    oval: (g, L, w) => { g.moveTo(0, 0); g.bezierCurveTo(L * .2, -w * 1.2, L * .7, -w * .9, L, 0); g.bezierCurveTo(L * .7, w * .9, L * .2, w * 1.2, 0, 0); },
    lobada: (g, L, w) => { const p = [[0, 0], [.12, .35], [.22, .8], [.34, .55], [.46, 1.05], [.58, .62], [.7, .95], [.8, .5], [.92, .5], [1, 0]]; g.moveTo(0, 0); for (let i = 1; i < p.length; i++) { const a = p[i - 1], b = p[i]; g.quadraticCurveTo(b[0] * L - L * .03, -a[1] * w, b[0] * L, -b[1] * w); } for (let i = p.length - 2; i >= 0; i--) { const a = p[i + 1], b = p[i]; g.quadraticCurveTo(b[0] * L + L * .05, a[1] * w, b[0] * L, b[1] * w); } },
    coracao: (g, L, w) => { g.moveTo(0, 0); g.bezierCurveTo(-L * .08, -w * 1.1, L * .45, -w * 1.5, L, 0); g.bezierCurveTo(L * .45, w * 1.5, -L * .08, w * 1.1, 0, 0); },
    fita: (g, L, w) => { g.moveTo(0, 0); g.quadraticCurveTo(L * .4, -w, L, 0); g.quadraticCurveTo(L * .4, w, 0, 0); },
  };
  function raminho(op) {
    const [c, g] = tela(256, 256), rd = sorteio(op.sem || 5);
    const folha = (x, y, a, L, t) => { const w = L * op.larg * (.85 + rd() * .3), [e, m, l] = op.tons[t]; g.save(); g.translate(x, y); g.rotate(a); const gr = g.createLinearGradient(0, -w, 0, w); gr.addColorStop(0, l); gr.addColorStop(.45, m); gr.addColorStop(1, e); g.beginPath(); FOLHA[op.forma](g, L, w); g.closePath(); g.fillStyle = gr; g.fill(); g.strokeStyle = op.risco || 'rgba(20,30,12,.55)'; g.lineWidth = 1.2; g.stroke(); g.strokeStyle = l; g.globalAlpha = .7; g.lineWidth = 1.1; g.beginPath(); g.moveTo(2, 0); g.lineTo(L * .92, 0); g.stroke(); if (L > 30) for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(L * i * .22, 0); g.lineTo(L * (i * .22 + .14), -w * .6); g.moveTo(L * i * .22, 0); g.lineTo(L * (i * .22 + .14), w * .6); g.stroke(); } g.globalAlpha = 1; g.restore(); };
    const H = op.hastes; for (const [x0, y0, x1, y1, w] of H) { g.strokeStyle = op.haste; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2 + (rd() - .5) * 22, (y0 + y1) / 2, x1, y1); g.stroke(); }
    const fila = []; for (const [x0, y0, x1, y1] of H) { const n = Math.round(Math.hypot(x1 - x0, y1 - y0) / op.passo), b = Math.atan2(y1 - y0, x1 - x0); for (let i = 1; i <= n; i++) { const t = (op.ini || .16) + (1 - (op.ini || .16)) * i / n; for (const q of [-1, 1]) if (rd() < (op.cheia || .95)) fila.push([x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, b + q * (op.abre || .6) * (.75 + rd() * .7), op.L * (.72 + rd() * .5)]); } fila.push([x1, y1, b, op.L]); }
    fila.sort(() => rd() - .5); fila.forEach((f, i) => folha(...f, i < fila.length * .4 ? 0 : rd() < (op.outra || .1) ? 2 : rd() < .6 ? 1 : 0)); return textura(c);
  }
  const LEQUE = [[128, 254, 130, 22, 6], [130, 172, 34, 92, 4], [130, 156, 224, 84, 4], [130, 214, 48, 176, 3], [130, 218, 212, 172, 3], [130, 108, 78, 30, 3], [130, 104, 186, 28, 3]];
  const RAMO = {
    carvalho: () => raminho({ sem: 12, forma: 'lobada', larg: .33, L: 47, passo: 15, haste: '#4a3420', tons: [['#22381a', '#3c5c26', '#6d8c3c'], ['#35531f', '#5b8030', '#9ab64e'], ['#5c6a22', '#8c9a38', '#c2c862']], outra: .12, hastes: LEQUE }),
    betula: () => raminho({ sem: 21, forma: 'coracao', larg: .36, L: 33, passo: 12, haste: '#5a4030', risco: 'rgba(70,42,8,.5)', tons: [['#8a5f14', '#c18f24', '#e8c04a'], ['#a87a18', '#dcae34', '#f8dd76'], ['#6f7c22', '#9fae3c', '#ccd86a']], outra: .16, abre: .7, hastes: LEQUE }),
    choupo: () => raminho({ sem: 31, forma: 'coracao', larg: .40, L: 31, passo: 11, haste: '#4e3c26', tons: [['#44561c', '#6c7f2a', '#9cac44'], ['#5e7024', '#8c9c36', '#c4cc5e'], ['#9a7a1c', '#ccaa38', '#f0d874']], outra: .16, abre: .5, hastes: [[128, 254, 128, 14, 6], [128, 190, 66, 96, 4], [128, 184, 192, 92, 4], [128, 120, 84, 36, 3], [128, 116, 174, 34, 3], [128, 230, 82, 170, 3], [128, 230, 178, 168, 3]] }),
    salgueiro: () => raminho({ sem: 41, forma: 'fita', larg: .13, L: 44, passo: 13, haste: '#5c5a30', tons: [['#46602c', '#6b8a3e', '#98b45c'], ['#5a7836', '#88a84e', '#c0d680'], ['#8c8a30', '#bcb64c', '#e2de84']], outra: .12, abre: .34, ini: .02, hastes: [[60, 0, 40, 250, 3], [98, 0, 92, 254, 3], [132, 0, 138, 236, 3], [168, 0, 176, 254, 3], [204, 0, 218, 228, 3]] }),
    /* galho de pinheiro: agulhas em pente, pontas claras */
    pinheiro: () => { const [c, g] = tela(256, 256), rd = sorteio(51), H = [[128, 254, 128, 16, 7], [128, 206, 36, 142, 5], [128, 200, 220, 136, 5], [128, 150, 52, 88, 4], [128, 146, 204, 84, 4], [128, 96, 78, 42, 3], [128, 94, 178, 40, 3], [128, 236, 60, 206, 4], [128, 234, 196, 204, 4]];
      const T = ['#16302a', '#1f4234', '#2e5a42', '#467a50', '#73a266']; for (let p = 0; p < 3; p++) for (const [x0, y0, x1, y1, w] of H) { const L = Math.hypot(x1 - x0, y1 - y0), b = Math.atan2(y1 - y0, x1 - x0); if (!p) { g.strokeStyle = '#4a3626'; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); } for (let i = 0; i < L / 1.5; i++) { const t = rd(), q = rd() < .5 ? -1 : 1, a = b + q * (.45 + rd() * .5) * (1 - t * .3), k = (17 + rd() * 13) * (1 - t * .25), x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t; g.strokeStyle = T[Math.min(4, p + Math.floor(rd() * 2) + (t > .8 && p ? 1 : 0))]; g.lineWidth = 2.6 - p * .4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * k, y + Math.sin(a) * k); g.stroke(); } } return textura(c); },
  };
  const ramo = e => guarda('r' + e, RAMO[e]);

  // ---------------- a copa: vento, luz por trás da folha e a normal arredondada (como uma nuvem)
  const V_VENTO = (forca, inst) => `#include <begin_vertex>
      { vec3 wp = ${inst ? '(instanceMatrix * vec4(position, 1.0)).xyz' : '(modelMatrix * vec4(position, 1.0)).xyz'}; float f1 = sin(uV * 1.1 + wp.x * 0.16 + wp.z * 0.13), f2 = sin(uV * 2.7 + wp.x * 0.9 + wp.y * 1.3 + wp.z * 0.7), rj = 0.55 + 0.45 * sin(uV * 0.33 + wp.x * 0.05 - wp.z * 0.04); transformed.x += (f1 * 0.06 * position.y * 0.35 + f2 * 0.045 * uv.y) * rj * ${forca}; transformed.z += (cos(uV * 0.9 + wp.x * 0.14) * 0.04 * position.y * 0.3 + f2 * 0.035 * uv.y) * rj * ${forca}; vSobe = position.y; }`;
  function folhagem(tex, op = {}) {
    const m = new THREE.MeshLambertMaterial({ map: tex, alphaTest: op.corte || .4, side: THREE.DoubleSide, vertexColors: op.cor !== false });
    m.onBeforeCompile = sh => { sh.uniforms.uV = VENTO; sh.uniforms.uSol = SOL; sh.uniforms.uNoi = Pintura3D.NOITE; Pintura3D.verHeroi(sh);
      sh.vertexShader = 'uniform float uV; varying float vSobe;\n' + sh.vertexShader.replace('#include <begin_vertex>', V_VENTO((op.forca == null ? 1 : op.forca).toFixed(2), op.inst !== false));
      /* folha colada na câmera some em pontinhos: não tapa a tela */
      sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', '{ float dc = length(vViewPosition), hp = fract(sin(dot(floor(gl_FragCoord.xy), vec2(12.9898, 78.233))) * 43758.5453); if (dc < 1.6 + hp * 3.2) discard; }\n#include <map_fragment>');
      sh.fragmentShader = 'uniform vec3 uSol; uniform float uNoi; varying float vSobe;\n' + sh.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection = 1.0; vec3 normal = normalize( vNormal ); vec3 geometryNormal = normal;')
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n { vec3 sv = normalize((viewMatrix * vec4(uSol, 0.0)).xyz); float tr = pow(clamp(dot(-normalize(vViewPosition), -sv) * -1.0, 0.0, 1.0), 3.0); totalEmissiveRadiance += (diffuseColor.rgb * ${(op.sombra == null ? .16 : op.sombra).toFixed(2)} * vec3(0.92, 1.0, 0.86) + diffuseColor.rgb * vec3(1.0, 0.95, 0.5) * tr * 0.55) * (1.0 - 0.88 * uNoi); }`); };
    m.customProgramCacheKey = () => 'folhagem' + (op.forca == null ? 1 : op.forca) + (op.inst !== false) + (op.sombra == null ? .16 : op.sombra); return m;
  }
  const matCopa = (e, inst = true) => guarda('m' + e + inst, () => folhagem(ramo(e), { inst, forca: { salgueiro: 1.9, pinheiro: .5, choupo: 1.25 }[e] || 1, sombra: { betula: .24, pinheiro: .12 }[e] }));

  // ---------------- tronco e galhos
  const CASCA = M(0x6b5340, { tx: 'tabua' }), CASCAE = M(0x4d3a2d, { tx: 'tabua' }), CINZA = M(0x7d7468, { tx: 'pedra' }), BRANCO = M(0xdcd6c8, { tx: 'reboco' }), PRETO = M(0x2c2622), MUSGO = M(0x5d7a34, { tx: 'pedra' });
  const nz = (a, b, c) => { const l = Math.hypot(a, b, c) || 1; return [a / l, b / l, c / l]; };
  /* devolve { obra, pontas: [[ponto, direção, tamanho]] } */
  function galhada(e, v) {
    const o = Pintura3D.obra(), rd = sorteio(v * 97 + e.length * 13 + 7), P = [], tubo = (p, d, L, r, r1, curva, m, seg = 5, rad = 6) => { const q = [p[0] + d[0] * L, p[1] + d[1] * L, p[2] + d[2] * L], k = [(p[0] + q[0]) / 2 + (rd() - .5) * L * curva, (p[1] + q[1]) / 2 + (rd() - .3) * L * curva * .5, (p[2] + q[2]) / 2 + (rd() - .5) * L * curva]; o.p(afila([p, k, q], r, r1, seg, rad), m); return [q, k]; };
    if (e === 'carvalho') {
      const H = 1.9 + rd() * .6, r = .40 + rd() * .06, [t] = tubo([0, -.25, 0], nz((rd() - .5) * .2, 1, (rd() - .5) * .2), H, r, r * .8, .12, CASCA, 6, 8); for (let i = 0; i < 5; i++) { const a = i / 5 * T2 + rd() * .5, k = .75 + rd() * .5; o.p(afila([[Math.sin(a) * .16, .62, Math.cos(a) * .16], [Math.sin(a) * .42, .16, Math.cos(a) * .42], [Math.sin(a) * k, -.1, Math.cos(a) * k]], .17, .04, 3, 4), i % 2 ? CASCA : CASCAE); } o.p(rocha(4, 0, .2), MUSGO, .3, .25, .12, .2, .3, .22);
      const N = 6; for (let i = 0; i < N; i++) { const a = i / (N - 1) * T2 + rd() * .5, meio = i === N - 1, inc = meio ? .12 : .72 + rd() * .26, d = nz(Math.sin(a) * inc, meio ? 1 : .82, Math.cos(a) * inc), [q, k] = tubo(t, d, meio ? 2.3 : 1.6 + rd() * .5, r * .5, r * .26, .3, i % 2 ? CASCA : CASCAE, 4, 5);
        for (let j = 0; j < 3; j++) { const b = a + (j - 1) * .95 + (rd() - .5) * .5, d2 = nz(Math.sin(b) * (.8 + rd() * .3), (meio ? .55 : .3) + rd() * .75, Math.cos(b) * (.8 + rd() * .3)), [q2, k2] = tubo(q, d2, 1.1 + rd() * .55, r * .24, r * .09, .3, CASCAE, 2, 3); P.push([q2, d2, 1.05], [k2, nz(d2[0] + (rd() - .5), .8, d2[2] + (rd() - .5)), .9]); }
        P.push([k, nz(d[0] + (rd() - .5), .5, d[2] + (rd() - .5)), .8], [q, nz(d[0] * .3 + (rd() - .5) * .5, 1, d[2] * .3 + (rd() - .5) * .5), 1.1]); }
    } else if (e === 'betula' || e === 'choupo') {
      const bet = e === 'betula', H = bet ? 6.4 : 8.4, r = bet ? .17 : .22, tr = bet ? BRANCO : CINZA, p = [[0, -.2, 0], [(rd() - .5) * .3, H * .35, (rd() - .5) * .3], [(rd() - .5) * .4, H * .7, (rd() - .5) * .4], [(rd() - .5) * .3, H, (rd() - .5) * .3]]; o.p(afila(p, r, .03, 9, 7), tr);
      const C = new THREE.CatmullRomCurve3(p.map(q => V(...q))), em = t => { const q = C.getPoint(t); return [q.x, q.y, q.z]; }; if (bet) for (let i = 0; i < 11; i++) { const t = .04 + i * .075, q = em(t), a = rd() * T2, rr = r * (1 - t * .85); o.p(GEO.box, PRETO, q[0] + Math.sin(a) * rr * .8, q[1], q[2] + Math.cos(a) * rr * .8, rr * 1.1, .03 + rd() * .05, rr * .5, 0, a, (rd() - .5) * .3); } else for (let i = 0; i < 4; i++) { const a = i * 1.6; o.p(afila([[0, .4, 0], [Math.sin(a) * .3, .1, Math.cos(a) * .3], [Math.sin(a) * .6, -.1, Math.cos(a) * .6]], .1, .02, 3, 4), CASCAE); }
      const n = bet ? 17 : 26; for (let i = 0; i < n; i++) { const t = (bet ? .30 : .16) + (bet ? .68 : .82) * i / n, q = em(t), a = i * 2.4 + rd() * .5, L = bet ? (1.5 - t * 1.05) * (.8 + rd() * .4) : (.95 - Math.abs(t - .45) * .8) * (.8 + rd() * .4), d = nz(Math.sin(a) * (bet ? 1 : .55), bet ? .55 + rd() * .35 : 1.15, Math.cos(a) * (bet ? 1 : .55)), [z, k] = tubo(q, d, L, .05 * (1.3 - t), .012, .25, bet ? BRANCO : CASCAE, 2, 4); P.push([z, d, bet ? .82 : .86]); if (L > .7) P.push([k, nz(d[0] + (rd() - .5) * 1.2, d[1], d[2] + (rd() - .5) * 1.2), bet ? .72 : .8]); } P.push([em(1), [0, 1, 0], .8], [em(.93), nz(.3, 1, .2), .75]);
    } else if (e === 'salgueiro') {
      const r = .46, [t] = tubo([0, -.25, 0], nz(.14, 1, -.08), 2.9, r, r * .72, .16, CASCAE, 6, 7); for (let i = 0; i < 6; i++) { const a = i / 6 * T2; o.p(afila([[Math.sin(a) * .2, .6, Math.cos(a) * .2], [Math.sin(a) * .5, .14, Math.cos(a) * .5], [Math.sin(a) * 1.1, -.12, Math.cos(a) * 1.1]], .18, .04, 4, 5), CASCA); }
      for (let i = 0; i < 9; i++) { const a = i / 9 * T2 + rd() * .5, R = (i % 3 ? 1.5 : .8) + rd() * .8, h = (i % 3 ? 1.6 : 2.5) + rd() * .8, q = [t[0] + Math.sin(a) * R, t[1] + h, t[2] + Math.cos(a) * R], z = [t[0] + Math.sin(a) * R * 1.75, t[1] + h * .72, t[2] + Math.cos(a) * R * 1.75]; o.p(afila([t, [t[0] + Math.sin(a) * R * .45, t[1] + h * .75, t[2] + Math.cos(a) * R * .45], q, z], r * .4, .03, 7, 5), i % 2 ? CASCA : CASCAE); const C = new THREE.CatmullRomCurve3([V(...t), V(t[0] + Math.sin(a) * R * .45, t[1] + h * .75, t[2] + Math.cos(a) * R * .45), V(...q), V(...z)]); for (let j = 0; j < 8; j++) { const w = C.getPoint(.24 + j * .108), b = a + (rd() - .5) * 2.6; P.push([[w.x + Math.sin(b) * .28, w.y + .22, w.z + Math.cos(b) * .28], [Math.sin(b), 0, Math.cos(b)], 1.7 + rd() * 1.5]); } }
    } else {   /* pinheiro */
      const H = 8.4 + rd() * .8, r = .26; o.p(afila([[0, -.25, 0], [(rd() - .5) * .12, H * .5, (rd() - .5) * .12], [0, H, 0]], r, .02, 7, 7), CASCAE); for (let i = 0; i < 5; i++) { const a = i / 5 * T2; o.p(afila([[Math.sin(a) * .1, .5, Math.cos(a) * .1], [Math.sin(a) * .5, -.08, Math.cos(a) * .5]], .12, .03, 2, 5), CASCA); } P.H = H;
    }
    return { o, P };
  }
  function arvore(e, v = 0) {
    return guarda('a' + e + v, () => {
      const { o, P } = galhada(e, v), rd = sorteio(v + 300), pos = [], nor = [], uv = [], cor = [], ind = [], U = V(0, 0, 0), R = V(0, 0, 0), N = V(0, 0, 0), q = V(0, 0, 0), up = V(0, 1, 0), c = V(0, 0, 0);
      const quad = (pts, uvs, n, tom) => { const b = pos.length / 3; pts.forEach((p, i) => { pos.push(p.x, p.y, p.z); const k = n(p); nor.push(k.x, k.y, k.z); uv.push(...uvs[i]); const t = tom(p); cor.push(t[0], t[1], t[2]); }); ind.push(b, b + 1, b + 2, b, b + 2, b + 3); };
      if (e === 'pinheiro') {
        const H = P.H, nl = 13; for (let l = 0; l < nl; l++) { const t = 1 - Math.pow(1 - l / (nl - 1), 1.22), y = 1.3 + t * (H - 2.05), L = (2.7 * (1 - t) + .62) * (.92 + rd() * .16), n = Math.round(8 - t * 3), cai = .42 - t * .22; for (let k = 0; k < n; k++) { const a = (k + rd() * .35) / n * T2 + l * .8, dx = Math.sin(a), dz = Math.cos(a), w = L * .66; for (const [dy, tw, s] of [[0, 0, 1], [-.12, .95, .86]]) { const P2 = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([u, h]) => { const d = h * L * s, larg = (u - .5) * w, yy = y + dy + .16 - d * cai - d * d * .045; return V(dx * d + dz * larg * Math.cos(tw), yy + larg * Math.sin(tw) * .8 * (k % 2 ? 1 : -1), dz * d - dx * larg * Math.cos(tw)); }); quad(P2, [[0, 0], [1, 0], [1, 1], [0, 1]], p => { const h = Math.hypot(p.x, p.z) || 1; return V(p.x / h * .55, .8, p.z / h * .55).normalize(); }, p => { const f = Math.min(1, Math.hypot(p.x, p.z) / (L * .9)), z = (.5 + .62 * f) * (.86 + t * .2) * (.92 + rd() * .16); return [z, z, z]; }); } } }
        for (let k = 0; k < 3; k++) { const a = k * PI / 3; quad([[-.5, 0], [.5, 0], [.5, 1], [-.5, 1]].map(([x, h]) => V(Math.cos(a) * x * .9, H - 1.15 + h * 1.6, Math.sin(a) * x * .9)), [[0, 0], [1, 0], [1, 1], [0, 1]], () => V(0, 1, 0), () => [1.02, 1.02, 1.02]); }
      } else if (e === 'salgueiro') {
        for (const [p, d, L] of P) { const a = Math.atan2(d[0], d[2]) + PI / 2, w = 1.05 + rd() * .3, t0 = .82 + rd() * .3; for (const g of [0, 1.25]) { const x = Math.sin(a + g) * w / 2, z = Math.cos(a + g) * w / 2, fim = Math.max(.45, p[1] - L * 1.25); quad([V(p[0] - x, fim, p[2] - z), V(p[0] + x, fim, p[2] + z), V(p[0] + x, p[1] + .1, p[2] + z), V(p[0] - x, p[1] + .1, p[2] - z)], [[0, 0], [1, 0], [1, 1], [0, 1]], q => { const h = Math.hypot(q.x, q.z) || 1; return V(q.x / h * .6, .75, q.z / h * .6).normalize(); }, q => { const k = t0 * (.72 + .38 * Math.min(1, Math.hypot(q.x, q.z) / 3.2)); return [k, k, k]; }); } }
      } else {
        P.forEach(([p]) => c.add(V(...p))); c.multiplyScalar(1 / P.length); let RM = 0; P.forEach(([p]) => { RM = Math.max(RM, Math.hypot(p[0] - c.x, (p[1] - c.y) * (e === 'choupo' ? .3 : 1), p[2] - c.z)); });
        const nq = 4, S = { carvalho: 1.62, betula: 1.0, choupo: 1.02 }[e];
        for (const [p, w, k0] of P) for (let k = 0; k < nq; k++) {
          const s = S * k0 * (.8 + rd() * .4), tom = .84 + rd() * .32, qn = rd(); U.set(w[0] + (rd() - .5) * 1.3, (k === 2 ? -.45 : w[1] * .5 + .3) + rd() * .35, w[2] + (rd() - .5) * 1.3).normalize(); R.crossVectors(U, up); if (R.lengthSq() < .05) R.set(1, 0, 0); R.normalize().applyAxisAngle(U, k * 1.1 + rd() * .7); N.crossVectors(R, U);
          quad([[-1, 0], [1, 0], [1, 1], [-1, 1]].map(([x, y]) => V(...p).addScaledVector(U, (y - .18) * s).addScaledVector(R, x * .52 * s).addScaledVector(N, (y * y - .3) * .2 * s)), [[0, 0], [1, 0], [1, 1], [0, 1]], z => { q.copy(z).sub(c); if (e === 'choupo') q.y *= .25; q.normalize(); return V(q.x * .85, q.y * .75 + .42, q.z * .85).normalize(); }, z => { q.copy(z).sub(c); if (e === 'choupo') q.y *= .3; const f = Math.min(1, q.length() / (RM + .6)), a = (.46 + .66 * f * f) * tom * (.92 + .14 * Math.max(-1, Math.min(1, q.y / RM))); return [a * (1 + qn * .06), a, a * (1 - qn * .08)]; });
        }
      }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3)); g.setIndex(ind); g.computeBoundingBox(); g.computeBoundingSphere();
      const bx = g.boundingBox; return { tronco: o.fim(.5, { luz: .16, fiel: true }).geometry, copa: g, alt: bx.max.y, raio: Math.max(bx.max.x, bx.max.z, -bx.min.x, -bx.min.z), tri: ind.length / 3 };
    });
  }

  // ---------------- a foto da árvore, para longe: dois cartões cruzados
  function foto(ren, e, v = 0) {
    return guarda('f' + e + v, () => {
      const A = arvore(e, v), W = 192, H = 256, alt = A.alt + .3, meia = Math.max(A.raio, alt * W / H / 2) * 1.02, altura = meia * 2 * H / W, cena = new THREE.Scene(); cena.add(new THREE.HemisphereLight(0xffffff, 0x8a8a80, 1.15)); const s = new THREE.DirectionalLight(0xffffff, .75); s.position.set(.5, 1.2, .9); cena.add(s);
      const tr = new THREE.Mesh(A.tronco, new THREE.MeshLambertMaterial({ color: { betula: 0xb8b2a6, choupo: 0x6a6258, pinheiro: 0x4a382c }[e] || 0x5a4636 })), cp = new THREE.Mesh(A.copa, new THREE.MeshLambertMaterial({ map: ramo(e), alphaTest: .4, side: THREE.DoubleSide, vertexColors: true, emissive: 0x2a2a24 })); cp.material.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection = 1.0; vec3 normal = normalize( vNormal ); vec3 geometryNormal = normal;'); }; cena.add(tr, cp);
      const cam = new THREE.OrthographicCamera(-meia, meia, altura - .25, -.25, .1, 60); cam.position.set(0, 0, 30); cam.updateMatrixWorld(); const rt = new THREE.WebGLRenderTarget(W * 2, H * 2), a0 = ren.getRenderTarget(), cc = new THREE.Color(), ca = ren.getClearAlpha(), tm = ren.toneMapping, ac = ren.autoClear, sm = ren.shadowMap.enabled; ren.getClearColor(cc); ren.toneMapping = THREE.NoToneMapping; ren.autoClear = true; ren.shadowMap.enabled = false; ren.setRenderTarget(rt); ren.setClearColor(0x000000, 0); ren.clear(); ren.render(cena, cam);
      const px = new Uint8Array(W * H * 16); ren.readRenderTargetPixels(rt, 0, 0, W * 2, H * 2, px); ren.setRenderTarget(a0); ren.setClearColor(cc, ca); ren.toneMapping = tm; ren.autoClear = ac; ren.shadowMap.enabled = sm; rt.dispose(); tr.material.dispose(); cp.material.dispose();
      const [cv, g] = tela(W, H), im = g.createImageData(W, H), sr = x => 255 * Math.pow(x / 255, 1 / 2.2); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { let r = 0, gg = 0, b = 0, al = 0; for (const [p, q] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const o = (((H - 1 - j) * 2 + q) * W * 2 + i * 2 + p) * 4, w = px[o + 3]; r += px[o] * w; gg += px[o + 1] * w; b += px[o + 2] * w; al += w; } const o = (j * W + i) * 4; if (al) { im.data[o] = sr(r / al); im.data[o + 1] = sr(gg / al); im.data[o + 2] = sr(b / al); } im.data[o + 3] = al / 4; } g.putImageData(im, 0, 0);
      const t = textura(cv), P = [], U = [], N = [], C = [], I = []; for (const a of [0.4, 0.4 + PI / 2]) { const b = P.length / 3; for (const [x, y] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) { P.push(Math.cos(a) * x * meia, y * altura - .25, Math.sin(a) * x * meia); U.push((x + 1) / 2, y); N.push(Math.cos(a) * x * .35, .9, Math.sin(a) * x * .35); C.push(1, 1, 1); } I.push(b, b + 1, b + 2, b, b + 2, b + 3); }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); geo.setIndex(I);
      return { geo, mat: folhagem(t, { corte: .32, forca: .25, sombra: .14 }), tex: t };
    });
  }

  // ---------------- plantas baixas (todas em cópias)
  const cartoes = (n, w, h, y0 = 0, vira = 0) => { const P = [], U = [], N = [], C = [], I = []; for (let k = 0; k < n; k++) { const a = k / n * PI + vira, b = k * 4; for (const [x, y] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) { P.push(Math.cos(a) * x * w / 2, y0 + y * h, Math.sin(a) * x * w / 2); U.push((x + 1) / 2, y); N.push(0, 1, 0); C.push(.6 + y * .45, .6 + y * .45, .6 + y * .45); } I.push(b, b + 1, b + 2, b, b + 2, b + 3); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); return g; };
  const lamina = (g, x, y, L, lean, w, cor) => { g.fillStyle = cor; g.beginPath(); g.moveTo(x - w, y); g.quadraticCurveTo(x - w * .6 + lean * .35, y - L * .6, x + lean, y - L); g.quadraticCurveTo(x + w * .8 + lean * .35, y - L * .55, x + w, y); g.closePath(); g.fill(); };
  const PLANTA = {
    /* capim alto dourado, com sementes */
    capim: () => { const [c, g] = tela(256, 256), rd = sorteio(61), T = ['#5c6a26', '#7c8432', '#a89a40', '#cbb458', '#e6d27c']; for (let i = 0; i < 46; i++) { const x = 24 + rd() * 208, L = 90 + rd() * 140; lamina(g, x, 256, L, (rd() - .5) * 90, 2.2 + rd() * 2.4, T[Math.min(4, Math.floor(i / 46 * 3.2 + rd() * 1.6))]); } for (let i = 0; i < 9; i++) { const x = 40 + rd() * 176, l = (rd() - .5) * 60, h = 170 + rd() * 74; g.strokeStyle = '#c4ac58'; g.lineWidth = 1.8; g.beginPath(); g.moveTo(x, 256); g.quadraticCurveTo(x + l * .3, 256 - h * .6, x + l, 256 - h); g.stroke(); for (let k = 0; k < 9; k++) { g.fillStyle = k % 2 ? '#ecd88c' : '#cfae52'; g.beginPath(); g.ellipse(x + l * (1 - k * .02) + (k % 2 ? 3 : -3), 256 - h + k * 5, 2, 4.4, k % 2 ? .5 : -.5, 0, T2); g.fill(); } } return textura(c); },
    /* quatro flores lado a lado: margarida, papoula, lavanda, botão-de-ouro */
    flores: () => { const [c, g] = tela(512, 128), rd = sorteio(71); for (let f = 0; f < 4; f++) for (let i = 0; i < 7; i++) { const x0 = f * 128 + 24 + rd() * 80, h = 50 + rd() * 56, l = (rd() - .5) * 26, x = x0 + l, y = 128 - h; g.strokeStyle = '#5f7a32'; g.lineWidth = 2; g.beginPath(); g.moveTo(x0, 128); g.quadraticCurveTo(x0, 128 - h * .6, x, y); g.stroke(); lamina(g, x0, 128, 22 + rd() * 20, (rd() - .5) * 30, 2.4, '#6f8c3a');
        if (f === 0) { for (let k = 0; k < 9; k++) { g.save(); g.translate(x, y); g.rotate(k / 9 * T2); g.fillStyle = k % 2 ? '#fffdf4' : '#e8e4d4'; g.beginPath(); g.ellipse(7, 0, 6, 2.6, 0, 0, T2); g.fill(); g.restore(); } g.fillStyle = '#eab63a'; g.beginPath(); g.arc(x, y, 3.8, 0, T2); g.fill(); }
        else if (f === 1) { for (let k = 0; k < 5; k++) { g.save(); g.translate(x, y); g.rotate(k / 5 * T2 + .3); g.fillStyle = k % 2 ? '#d8402c' : '#b52a20'; g.beginPath(); g.ellipse(5.5, 0, 7, 5.4, 0, 0, T2); g.fill(); g.restore(); } g.fillStyle = '#2a1512'; g.beginPath(); g.arc(x, y, 3, 0, T2); g.fill(); }
        else if (f === 2) for (let k = 0; k < 11; k++) { g.fillStyle = ['#7a5cc0', '#9a7cda', '#5f449e'][k % 3]; g.beginPath(); g.ellipse(x + (k % 2 ? 3.4 : -3.4) * (1 - k * .06), y + k * 4 - 4, 3.6, 3, 0, 0, T2); g.fill(); }
        else { for (let k = 0; k < 6; k++) { g.save(); g.translate(x, y); g.rotate(k / 6 * T2); g.fillStyle = k % 2 ? '#ffdc4a' : '#f0b820'; g.beginPath(); g.ellipse(4.5, 0, 5, 3.6, 0, 0, T2); g.fill(); g.restore(); } g.fillStyle = '#b87a14'; g.beginPath(); g.arc(x, y, 2.6, 0, T2); g.fill(); } } return textura(c); },
    /* junco da beira do rio: folhas em lança e as espigas marrons */
    junco: () => { const [c, g] = tela(256, 256), rd = sorteio(81), T = ['#3e5a2a', '#56783a', '#7c9c4c', '#a6bc66']; for (let i = 0; i < 30; i++) lamina(g, 40 + rd() * 176, 256, 110 + rd() * 130, (rd() - .5) * 74, 3 + rd() * 3, T[Math.min(3, Math.floor(i / 30 * 3 + rd()))]); for (let i = 0; i < 6; i++) { const x = 56 + rd() * 144, l = (rd() - .5) * 26, h = 176 + rd() * 66; g.strokeStyle = '#7c8a46'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, 256); g.quadraticCurveTo(x, 256 - h * .5, x + l, 256 - h); g.stroke(); g.strokeStyle = '#6b4022'; g.lineWidth = 9; g.beginPath(); g.moveTo(x + l, 256 - h + 6); g.lineTo(x + l * .9, 256 - h + 38); g.stroke(); g.strokeStyle = '#94602f'; g.lineWidth = 3; g.beginPath(); g.moveTo(x + l - 2, 256 - h + 8); g.lineTo(x + l * .9 - 2, 256 - h + 36); g.stroke(); } return textura(c); },
    /* folha de nenúfar, com ou sem flor */
    ninfeia: () => { const [c, g] = tela(256, 128); for (const f of [0, 1]) { const x = 64 + f * 128; const gr = g.createRadialGradient(x, 64, 6, x, 64, 60); gr.addColorStop(0, '#a8c464'); gr.addColorStop(.6, '#5f8c3c'); gr.addColorStop(1, '#3c6430'); g.fillStyle = gr; g.beginPath(); g.moveTo(x, 64); g.arc(x, 64, 58, .28, T2 - .1); g.closePath(); g.fill(); g.strokeStyle = 'rgba(210,230,150,.55)'; g.lineWidth = 1.6; for (let k = 1; k < 12; k++) { const a = .28 + k / 12 * 5.8; g.beginPath(); g.moveTo(x, 64); g.lineTo(x + Math.cos(a) * 52, 64 + Math.sin(a) * 52); g.stroke(); } if (f) for (const [n, r, cor] of [[10, 26, '#e88cae'], [8, 19, '#f7b8cc'], [6, 12, '#fff0f2']]) for (let k = 0; k < n; k++) { g.save(); g.translate(x - 8, 58); g.rotate(k / n * T2 + r); g.fillStyle = cor; g.beginPath(); g.ellipse(r * .6, 0, r * .55, r * .24, 0, 0, T2); g.fill(); g.restore(); } if (f) { g.fillStyle = '#f2c840'; g.beginPath(); g.arc(x - 8, 58, 5, 0, T2); g.fill(); } } return textura(c); },
  };
  const texP = n => guarda('t' + n, PLANTA[n]);
  /* o atlas de n figuras: cada cópia pega a sua pelo lugar onde está */
  const atlas = (m, n) => { const f = m.onBeforeCompile, k = m.customProgramCacheKey(); m.onBeforeCompile = sh => { f(sh); sh.vertexShader = sh.vertexShader.replace('#include <uv_vertex>', `#include <uv_vertex>\n { float fg = floor(fract(sin(dot(instanceMatrix[3].xz, vec2(12.98, 78.23))) * 4375.85) * ${n}.0); vUv.x = (vUv.x + fg) / ${n}.0; }`); }; m.customProgramCacheKey = () => k + 'at' + n; return m; };
  const capim = () => guarda('capim', () => ({ geo: cartoes(3, 1.5, 1.25), mat: folhagem(texP('capim'), { forca: 2.6, sombra: .2 }) }));
  const flores = () => guarda('flores', () => ({ geo: cartoes(2, .8, .72), mat: atlas(folhagem(texP('flores'), { forca: 1.6, sombra: .3 }), 4) }));
  const junco = () => guarda('junco', () => ({ geo: cartoes(3, 1.5, 1.9), mat: folhagem(texP('junco'), { forca: 1.5, sombra: .18 }) }));
  const ninfeia = () => guarda('ninfeia', () => { const g = new THREE.PlaneGeometry(1, 1).rotateX(-PI / 2); g.setAttribute('color', new THREE.Float32BufferAttribute(new Array(12).fill(1), 3)); return { geo: g, mat: atlas(folhagem(texP('ninfeia'), { forca: 0, sombra: .12 }), 2) }; });

  // ---------------- a mata: cada espécie em cópias, inteira de perto e em foto de longe
  /* lista: [{ x, y, z, k (tamanho), ry, e (espécie), v (variação) }]. op: { cena, perto, sombra } */
  const MATAS = [];
  function mata(lista, op = {}) {
    const G = new Map(), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), eu = new THREE.Euler(), cena = op.cena || scene; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
    for (const t of lista) { const c = t.e + t.v; if (!G.has(c)) G.set(c, { e: t.e, v: t.v || 0, L: [], mt: [], foto: false }); const g = G.get(c); g.L.push(t); g.mt.push(m4.compose(new THREE.Vector3(t.x, t.y, t.z), q.setFromEuler(eu.set(0, t.ry, 0)), new THREE.Vector3(t.k, t.k * (.94 + (t.ry % .13)), t.k)).clone()); x0 = Math.min(x0, t.x); x1 = Math.max(x1, t.x); z0 = Math.min(z0, t.z); z1 = Math.max(z1, t.z); }
    for (const g of G.values()) { const A = arvore(g.e, g.v), nova = (geo, mat, s) => { const im = new THREE.InstancedMesh(geo, mat, g.L.length); im.frustumCulled = false; im.castShadow = s; im.receiveShadow = true; im.count = 0; im.visible = false; cena.add(im); return im; }; g.tronco = nova(A.tronco, Pintura3D.LITC, true); g.copa = nova(A.copa, matCopa(g.e), true); g.longe = nova(A.copa, matCopa(g.e), false); if (typeof TOUCH !== 'undefined' && TOUCH) { g.tronco.castShadow = g.copa.castShadow = false; g.sombra = nova(A.copa, matCopa(g.e), true); } if (typeof FOLIAGE !== 'undefined') FOLIAGE.push(g.sombra || g.copa); }
    const M = { G: [...G.values()], x0, x1, z0, z1, perto: op.perto || (typeof TOUCH !== 'undefined' && TOUCH ? 36 : 58), px: 1e9, pz: 1e9, limpa: false, lista }; MATAS.push(M); return M;
  }
  /* a cada 4 m andados refaz as listas. Quem está longe da mata inteira não gasta nada */
  function atualiza(px, pz, nev, ren, fora) {
    for (const M of MATAS) {
      const longe = fora && fora(M) || px < M.x0 - nev || px > M.x1 + nev || pz < M.z0 - nev || pz > M.z1 + nev;
      if (longe) { if (!M.limpa) { M.limpa = true; M.px = 1e9; for (const g of M.G) for (const im of [g.tronco, g.copa, g.longe, g.sombra]) if (im) { im.count = 0; im.visible = false; } } continue; }
      if (Math.hypot(px - M.px, pz - M.pz) < 4) continue; M.px = px; M.pz = pz; M.limpa = false;
      for (const g of M.G) { let a = 0, b = 0; for (let i = 0; i < g.L.length; i++) { const t = g.L[i], d = Math.hypot(t.x - px, t.z - pz); if (d > nev) continue; if (d < M.perto) { g.tronco.setMatrixAt(a, g.mt[i]); g.copa.setMatrixAt(a++, g.mt[i]); } else g.longe.setMatrixAt(b++, g.mt[i]); }
        if ((b || (a && g.sombra)) && !g.foto) { g.foto = true; const f = foto(ren, g.e, g.v); g.longe.geometry = f.geo; g.longe.material = f.mat; if (g.sombra) { g.sombra.geometry = f.geo; g.sombra.material = f.vulto || (f.vulto = new THREE.MeshBasicMaterial({ map: f.tex, alphaTest: .32, side: THREE.DoubleSide, colorWrite: false, depthWrite: false })); } }
        if (g.sombra && a) g.sombra.instanceMatrix.array.set(g.tronco.instanceMatrix.array.subarray(0, a * 16));
        for (const [im, n] of [[g.tronco, a], [g.copa, a], [g.longe, b], [g.sombra, a]]) { if (!im) continue; im.count = n; im.visible = n > 0; if (n) im.instanceMatrix.needsUpdate = true; } }
    }
  }

  return { VENTO, SOL, mata, atualiza, MATAS, arvore, matCopa, foto, ramo, capim, flores, junco, ninfeia, folhagem, texP, cartoes, ESPECIES: ['carvalho', 'betula', 'choupo', 'salgueiro', 'pinheiro'] };
})();
