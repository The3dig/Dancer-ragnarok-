// =====================================================================
//  🐎 Montarias esculpidas (02/01). O Ludi: as montarias estavam "tão feias em questão de imagem, os monstros dos mapas tão mais bonitos que elas".
//  A forma sai do estúdio (conversa dos desenhos: kravenox-jogar, kit-kravenox/montarias/LEIA-ME.md) e chega sem osso: arte/montarias/<id>.glb, _cor e _brilho.
//  Aqui ela ganha os pesos (de que osso é cada ponto), o fogo que se mexe e cresce com o nível, e a armadura que entra aos poucos.
//   - O esqueleto, a sela, o rastro e o jeito de andar são os de montarias_raras.js: quem comprou continua com a mesma montaria, no mesmo nível.
//   - _PARTE de cada ponto: 0 pele, 1 sela, manta e peitoral, 2 cabeçada e testeira, 3 crina, 4 cauda, 5 casco e chama do casco, 6 caneleira, 7 olhos, 8 pele da cabeça.
//  Para pôr outra de quatro patas: os três arquivos na pasta e uma FICHA. Criadas para o jogo, não estão no livro.
// =====================================================================
'use strict';
const Esculpidas = (() => {
  const { bicho, cl, ossosQuad } = Raras3D.kit, BASE = (window.GAME_BASE || '') + 'arte/montarias/', CEL = typeof TOUCH !== 'undefined' && TOUCH, S = Math.sin;
  const sv = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  /* E: as juntas (o .json que vem com a escultura). arma: { _PARTE da armadura: nível em que aparece }. borda: a cor da luz de contorno. ac: força do brilho */
  const FICHA = {
    corcel: { caixa: [[-.52, 0, -1.58], [.52, 2.90, 1.82]], sela: 1.65, anda: { passo: .62, estica: .26, cauda: .62 }, arma: { 2: 1, 1: 1, 6: 4 }, borda: [1, .34, .10], ac: 1.05, luz: 1.5,
      E: { H: 1.5, pesc: [[1.62, .64], [2.02, .95], [2.32, 1.10]], cauda: [[1.60, -.90], [1.42, -1.18], [1.05, -1.36]], olho: [2.202, 1.35], queixo: [2.02, 1.34],
        ant: [[.19, 1.34, .46], [.19, .58, .52], [.19, .16, .50]], post: [[.20, 1.38, -.56], [.20, .68, -.78], [.20, .17, -.70]] } },
  };

  // ---------------- de que osso é cada ponto (a conta que veio com a escultura, fonte/prova.html)
  function pesos(E, x, y, z, P) {
    const L = x > 0 ? 'e' : 'd', [a, , c] = E.pesc, t = {};
    if (P === 7) return { olhos: 1 }; if (P === 2 || P === 8) return { cab: 1 }; if (P === 5) return { [(z > 0 ? 'a2' : 't2') + L]: 1 }; if (P === 6) return { [(z > 0 ? 'a1' : 't1') + L]: 1 };
    const tronco = () => { const k = sv(.05, -.45, z); t.corpo = 1 - k; t.quadril = k; }; if (P === 1) { tronco(); return t; }
    if (P === 4) { const u = (E.cauda[0][0] - y) + (-z + E.cauda[0][1] + .04) * .9, k1 = sv(-.05, .12, u), k2 = sv(.18, .50, u), k3 = sv(.62, 1, u); return { quadril: 1 - k1, cauda1: k1 * (1 - k2), cauda2: k1 * k2 * (1 - k3), cauda3: k1 * k2 * k3 }; }
    const ly = c[0] - a[0], lz = c[1] - a[1], s = ((y - a[0]) * ly + (z - a[1]) * lz) / (ly * ly + lz * lz);
    if (P !== 3 && (z < .30 || s < 0)) tronco(); else { const p = sv(-.05, .32, s), q = sv(.34, .72, s), h = sv(.86, 1.06, s); t.corpo = 1 - p; t.p1 = p * (1 - q); t.p2 = q * (1 - h); t.cab = h; }
    if (P === 3 || Math.abs(x) < .02) return t;
    for (const [f, J, perto] of [['a', E.ant, z > .1], ['t', E.post, z < -.1]]) {
      if (!perto) continue; const y0 = J[0][1], y1 = J[1][1], y2 = J[2][1], k = sv(y0 - .10, y0 - .50, y) * (z < -.98 && y > .5 ? 0 : 1); if (k <= 0) continue;
      const e1 = sv(y1 + .09, y1 - .09, y), e2 = sv(y2 + .05, y2 - .05, y); for (const n in t) t[n] *= 1 - k; t[f + 0 + L] = k * (1 - e1); t[f + 1 + L] = k * e1 * (1 - e2); t[f + 2 + L] = k * e1 * e2;
    }
    return t;
  }
  /* para onde a chama cresce e quanto ela está solta: [x, y, z, solta 0 a 1] */
  function chama(E, x, y, z, P) {
    if (P === 3) { const [a, , c] = E.pesc, ly = c[0] - a[0], lz = c[1] - a[1], l2 = ly * ly + lz * lz, s = cl(((y - a[0]) * ly + (z - a[1]) * lz) / l2, 0, 1.1), dy = y - a[0] - ly * s, dz = z - a[1] - lz * s, d = Math.hypot(x, dy, dz), k = sv(.24, .74, d); return [x * k * .25, dy * k * .42, dz * k * .42, k]; }
    if (P === 4) { const u = cl((E.cauda[0][0] - y) + (-z + E.cauda[0][1]) * .9), k = sv(.10, 1, u); return [x * k * .6, (y - E.cauda[0][0]) * k * .10, (z - E.cauda[0][1]) * k * .30, k]; }
    if (P === 5) { const J = z > 0 ? E.ant[2] : E.post[2], k = sv(.13, .34, y); return [(x - Math.sign(x) * J[0]) * k * .8, k * .10, (z - J[2]) * k * .8, k * .7]; }
    return [0, 0, 0, 0];
  }

  // ---------------- baixar uma vez (imagem menor no celular) e largar quando ninguém usa
  const mem = new Map(), uT = { value: 0 };
  const imagem = (url, max) => new Promise((ok, no) => { const im = new Image(); im.crossOrigin = 'anonymous'; im.onload = () => { const k = Math.min(1, max / im.width), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, c.width, c.height); const t = new THREE.CanvasTexture(c); t.flipY = false; t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; ok(t); }; im.onerror = () => no(new Error('imagem ' + url)); im.src = url; });
  function pega(id) {
    let q = mem.get(id); if (q) { q.usos++; return q; } q = { id, usos: 1, x: null, solto: 0 }; mem.set(id, q);
    Promise.all([new Promise((ok, no) => new THREE.GLTFLoader().load(BASE + id + '.glb', ok, undefined, no)), imagem(BASE + id + '_cor.webp', CEL ? 768 : 1024), imagem(BASE + id + '_brilho.webp', CEL ? 384 : 512)])
      .then(([g, cor, brilho]) => { q.x = { ...junta(id, g.scene), cor, brilho, ix: new Map(), mt: new Map() }; }).catch(e => { console.warn('montaria não carregou', id, e); mem.delete(id); q.erro = true; }); return q;
  }
  const larga = q => { if (q && --q.usos <= 0) q.solto = performance.now(); };
  setInterval(() => { for (const [id, q] of mem) if (q.usos <= 0 && q.x && performance.now() - q.solto > 60000) { for (const g of q.x.ix.values()) g.dispose(); for (const m of q.x.mt.values()) m.dispose(); q.x.cor.dispose(); q.x.brilho.dispose(); mem.delete(id); } }, 20000);
  /* corpo e armadura viram uma malha só; cada triângulo da armadura sabe o nível em que entra */
  function junta(id, cena) {
    const F = FICHA[id], E = F.E, N = ossosQuad(E).map(o => o[0]), M = []; cena.updateMatrixWorld(true); cena.traverse(o => { if (o.isMesh) M.push(o); });
    const nv = M.reduce((t, m) => t + m.geometry.attributes.position.count, 0), pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), uv = new Float32Array(nv * 2), par = new Uint8Array(nv), fogo = new Float32Array(nv * 4), si = new Uint8Array(nv * 4), sw = new Float32Array(nv * 4), tri = [], de = []; let o = 0;
    for (const m of M) {
      const g = m.geometry; g.applyMatrix4(m.matrixWorld); const A = g.attributes, I = g.index.array, arma = /armadura/.test(m.name), n = A.position.count; pos.set(A.position.array, o * 3); nor.set(A.normal.array, o * 3); uv.set(A.uv.array, o * 2);
      for (let i = 0; i < n; i++) {
        const x = A.position.getX(i), y = A.position.getY(i), z = A.position.getZ(i), P = Math.round((A._parte || A._PARTE).getX(i)), k = o + i; par[k] = P; fogo.set(chama(E, x, y, z, P), k * 4);
        const L = Object.entries(pesos(E, x, y, z, P)).filter(q => q[1] > .001).sort((p, q) => q[1] - p[1]).slice(0, 4), s = L.reduce((p, q) => p + q[1], 0); L.forEach(([b, w], j) => { si[k * 4 + j] = N.indexOf(b); sw[k * 4 + j] = w / s; });
      }
      for (let i = 0; i < I.length; i += 3) { tri.push(I[i] + o, I[i + 1] + o, I[i + 2] + o); de.push(arma ? F.arma[par[I[i] + o]] || 1 : 0); } o += n;
    }
    const at = (a, n) => new THREE.BufferAttribute(a, n), caixa = new THREE.Box3().setFromArray(pos), bola = caixa.getBoundingSphere(new THREE.Sphere()); bola.radius *= 1.2;
    return { A: { position: at(pos, 3), normal: at(nor, 3), uv: at(uv, 2), fogo: at(fogo, 4), skinIndex: at(si, 4), skinWeight: at(sw, 4) }, par, tri: new Uint32Array(tri), de, niveis: [...new Set(de)].sort((a, b) => a - b), caixa, bola };
  }
  /* a malha de um nível, cheia (longe = 0) ou com menos triângulos para quem está longe: os pontos são os mesmos, só muda a lista de triângulos */
  const CASA = [0, .055, .13];
  const chave = (x, n, longe) => x.niveis.filter(d => d <= n).pop() + '/' + longe;
  function forma(x, n, longe) {
    const k = chave(x, n, longe); let g = x.ix.get(k); if (g) return g; const T = x.tri, c = CASA[longe], I = []; let r = null;
    if (c) { const P = x.A.position.array, U = x.A.uv.array, casa = new Map(); r = new Uint32Array(x.par.length); for (let i = 0; i < r.length; i++) { const q = [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]].map(v => Math.round(v / c)).join() + ',' + x.par[i] + ',' + Math.floor(U[i * 2] * 7) + ',' + Math.floor(U[i * 2 + 1] * 7); let v = casa.get(q); if (v === undefined) casa.set(q, v = i); r[i] = v; } }
    for (let i = 0; i < x.de.length; i++) { if (x.de[i] > n) continue; const a = r ? r[T[i * 3]] : T[i * 3], b = r ? r[T[i * 3 + 1]] : T[i * 3 + 1], d = r ? r[T[i * 3 + 2]] : T[i * 3 + 2]; if (a !== b && b !== d && a !== d) I.push(a, b, d); }
    g = new THREE.BufferGeometry(); for (const a in x.A) g.setAttribute(a, x.A[a]); g.setIndex(new THREE.BufferAttribute(x.par.length < 65536 ? new Uint16Array(I) : new Uint32Array(I), 1)); g.boundingBox = x.caixa; g.boundingSphere = x.bola; x.ix.set(k, g); return g;
  }
  /* a luz do jogo, o contorno na cor da montaria, a brasa que respira e a chama que dança e cresce com o nível */
  function material(q, n) {
    const F = FICHA[q.id], x = q.x; let m = x.mt.get(n); if (m) return m; m = new THREE.MeshLambertMaterial({ map: x.cor, emissiveMap: x.brilho, emissive: 0xffffff, side: THREE.DoubleSide }); const f = (n - 1) / 9, u = { uT, uFogo: { value: f }, uAc: { value: F.ac * (1 + .45 * f) }, uBorda: { value: new THREE.Color(...F.borda) } };
    m.onBeforeCompile = sh => { Object.assign(sh.uniforms, u);
      sh.vertexShader = 'attribute vec4 fogo; uniform float uT, uFogo; varying float vSolta;\n' + sh.vertexShader.replace('#include <begin_vertex>', `vec3 transformed = position + fogo.xyz * uFogo; vSolta = fogo.w; { float s = fogo.w * fogo.w; transformed += vec3(sin(uT * 5.1 + position.y * 11. + position.z * 7.), .5 * sin(uT * 6.3 + position.z * 9. + position.x * 20.), cos(uT * 4.4 + position.y * 8. + position.x * 14.)) * s * (.020 + .016 * uFogo); }`);
      sh.fragmentShader = 'uniform float uT, uFogo, uAc; uniform vec3 uBorda; varying float vSolta;\n' + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>\n { float l0 = dot(diffuseColor.rgb, vec3(.3, .59, .11)); diffuseColor.rgb = mix(vec3(l0), diffuseColor.rgb, .95) * ${F.luz.toFixed(2)}; }`)
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance *= uAc * (.90 + .10 * sin(uT * 2.1) + vSolta * (.22 * sin(uT * 8.7 + vUv.x * 50. + vUv.y * 70.) + .30 * uFogo));')
        .replace('#include <output_fragment>', '{ float fr = 1. - saturate(abs(dot(normalize(vViewPosition), normalize(normal)))); outgoingLight += uBorda * pow(fr, 3.6) * .20; }\n#include <output_fragment>'); };
    m.customProgramCacheKey = () => 'esculpida' + q.id; x.mt.set(n, m); return m;
  }
  /* veste(o): põe a escultura no esqueleto já pronto de montarias_raras.js; null enquanto ela não chegou */
  function veste(o) {
    const q = o.escul, sk = o.sk; if (!q.x) return null; const m = new THREE.SkinnedMesh(forma(q.x, o.n, 0), material(q, o.n)); m.bind(sk.skeleton, sk.bindMatrix); m.castShadow = sk.castShadow; m.receiveShadow = false; sk.add(m); return m;
  }
  /* quem está longe usa a lista curta. px = tamanho de um ponto da tela a 1 m (a mesma conta do detalhe, em pintura3d.js) */
  function perto(o, d, px) {
    const m = o.molde, x = o.escul.x; if (!m || !x) return; const k = Math.max(.1, d) * px * 1.3 * (1 + 3 * cl((d - 32) / 70)), nv = CASA[2] < k ? 2 : CASA[1] < k ? 1 : 0; if (o.nvE === nv) return; if (!x.ix.has(chave(x, o.n, nv)) && Pintura3D.vagas.n-- <= 0) return; o.nvE = nv; m.geometry = forma(x, o.n, nv);
  }
  const tempo = t => { uT.value = t % 1000; };

  for (const id of Object.keys(FICHA)) { const F = FICHA[id]; bicho(id, { E: F.E, escul: id, caixa: F.caixa, sela: F.sela, anda: F.anda, monta: () => p => { p('corpo', Pintura3D.GEO.sph, Pintura3D.M(0x1a1210), 0, F.E.H - .1, 0, .03, .03, .03); } }); }   /* a bolinha fica dentro do corpo: o esqueleto precisa de uma malha qualquer para nascer */
  return { FICHA, pega, larga, veste, perto, tempo, mem };
})();
