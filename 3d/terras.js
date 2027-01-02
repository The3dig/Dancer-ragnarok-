// =====================================================================
//  🗺️ Terras: as regiões mais longe do Reino (01/01/2027). Um motor só para todas: cada lugar é uma ficha de dados (Terras.ficha) e um
//  arquivo de arte em 3d/terras/, que só desce da internet quando alguém pisa lá e sai da memória quando a pessoa vai embora.
//  Ficam ao norte de tudo (z < -1250), em caixas de 420 x 340 metros, ligadas umas às outras a pé.
//   - Sempre prontos (contas puras): relevo h, limites out, zona, mapa. Por isso o jogo inteiro (colisão, AUTO, missões) funciona lá igual.
//   - Monta ao entrar: chão, construções em blocos, mata, céu, gente e bichos. Desmonta ao sair.
//   - Bichos divididos entre os jogadores pelo mesmo caminho das Catacumbas (dg:cata:*t<lugar>:<vaga>:<geração>): não precisa mexer no servidor.
//  Medidas de cada ficha: u (oeste-leste, -210 a 210) e v (norte-sul, -170 a 170), contadas do meio do lugar.
//  Os lugares e a história são do livro; o que foi criado para o jogo está marcado em cada arquivo.
// =====================================================================
'use strict';
const Terras = (() => {
  const Z0 = -1250, W = 420, H = 340, W2 = W / 2, H2 = H / 2, FI = [], POR = {}, MISTO = { v: 0 };
  const { sin, cos, min, max, abs, hypot, floor, round, PI } = Math;
  const inTerra = (x, z) => z < Z0 && z > -2800, liga = x => x === undefined ? null : x;
  const segD = (px, pz, ax, az, bx, bz) => { const dx = bx - ax, dz = bz - az, t = max(0, min(1, ((px - ax) * dx + (pz - az) * dz) / (dx * dx + dz * dz || 1))); return hypot(px - ax - dx * t, pz - az - dz * t); };
  /* ruído macio, sempre igual: morros, manchas do chão, falhas da mata */
  const hsh = (i, j, s) => { let n = Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(s, 1274126177) | 0; n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
  const ru = (x, y, s = 1) => { const i = floor(x), j = floor(y), a = x - i, b = y - j, u = a * a * (3 - 2 * a), w = b * b * (3 - 2 * b); return (hsh(i, j, s) * (1 - u) + hsh(i + 1, j, s) * u) * (1 - w) + (hsh(i, j + 1, s) * (1 - u) + hsh(i + 1, j + 1, s) * u) * w; };
  const morro = (u, v, s) => (ru(u / 46, v / 46, s) - .5) * 2 + (ru(u / 19, v / 19, s + 7) - .5) * .8 + (ru(u / 7, v / 7, s + 13) - .5) * .18;

  // ---------------------------------------------------------------- a ficha de cada lugar
  /* L: { id, arq, nome, lv: [a, b], estradas: [[[u, v], ...]], cid: { z, n, u, v, R }, areas: [{ z, n, mus, u, v, R }], rel(u, v) relevo, alto: {...}, fora(u, v, r), mix(u, v, y, d), ceu, portas, bichos, gente, mvp, segredo } */
  function ficha(L) {
    const ja = FI.findIndex(q => q.id === L.id), i = ja < 0 ? FI.length : ja; L.i = i;   /* ja: a ficha foi lida de novo (teste) */ L.cx = -890 + (i % 5) * 460; L.cz = -1550 - floor(i / 5) * 420; L.x0 = L.cx - W2; L.z0 = L.cz - H2; L.w = W; L.h_ = H; FI[i] = L; POR[L.id] = L;
    L.X = u => L.cx + u; L.Z = v => L.cz + v; L.segs = []; for (const E of L.estradas || []) for (let k = 0; k + 1 < E.length; k++) L.segs.push([E[k][0], E[k][1], E[k + 1][0], E[k + 1][1]]);
    L.map = { x0: L.x0, z0: L.z0, w: W, h: H, places: [], cities: [{ c: { x: L.X(L.cid.u), z: L.Z(L.cid.v) }, z: L.cid.z, n: L.cid.n, R: L.cid.R }] };
    L.map.places.push([{ x: L.X(L.cid.u), z: L.Z(L.cid.v) }, L.cid.n]); for (const a of L.areas || []) if (a.R) L.map.places.push([{ x: L.X(a.u), z: L.Z(a.v) }, a.n]);
    for (const p of L.portas) { p.x = L.X(p.u); p.z = L.Z(p.v); p.de = L.id; }
    ZONES[L.cid.z] = { name: L.cid.n, music: L.cid.mus, town: true, terra: L.id }; for (const a of L.areas) ZONES[a.z] = { name: a.n, music: a.mus, terra: L.id };
    return L;
  }
  const de = (x, z) => { if (!inTerra(x, z)) return null; const i = Math.floor((x + 890 + 230) / 460), j = Math.floor((-z - 1550 + 210) / 420), L = i >= 0 && i < 5 && j >= 0 ? FI[j * 5 + i] : null; return L || null; };
  const estrada = (L, u, v) => { let d = 1e9; for (const s of L.segs) d = min(d, segD(u, v, s[0], s[1], s[2], s[3])); return d; };
  const cidade = (L, u, v) => hypot(u - L.cid.u, v - L.cid.v);

  // ---------------------------------------------------------------- relevo: o do lugar, aplainado na estrada, na cidade e nas passagens, com serra na beirada
  function h(x, z) {
    const L = de(x, z); if (!L) return 0; const u = x - L.cx, v = z - L.cz; if (L.h) return L.h(u, v); let b = L.rel ? L.rel(u, v) : morro(u, v, L.i * 31 + 5) * 1.5;
    const d = estrada(L, u, v), c = cidade(L, u, v), y = L.cid.y === undefined ? .4 : L.cid.y; b = lerp(y * .6 + b * .12, b, smooth(2.6, 11, d)); b = lerp(y, b, smooth(L.cid.R - 1, L.cid.R + 13, c));
    for (const p of L.planos || []) b = lerp(p[3], b, smooth(p[2], p[2] + (p[4] || 8), hypot(u - p[0], v - p[1])));
    const e = max(abs(u) - W2 + 20, abs(v) - H2 + 20, 0); if (e > 0 && !(L.semBorda && L.semBorda(u, v))) b += e * e * .022 + e * .12;
    return L.pos ? L.pos(u, v, b) : b;
  }
  function out(x, z, r = .45) {
    const L = de(x, z); if (!L) return true; const u = x - L.cx, v = z - L.cz; if (abs(u) > W2 - 5 - r || abs(v) > H2 - 5 - r) return true; return !!(L.fora && L.fora(u, v, r));
  }
  function zona(x, z) { const L = de(x, z); if (!L) return 'campos'; const u = x - L.cx, v = z - L.cz; if (L.zonaDe) { const z = L.zonaDe(u, v); if (z) return z; } if (cidade(L, u, v) < L.cid.R + 2) return L.cid.z; for (const a of L.areas) if (a.R && hypot(u - a.u, v - a.v) < a.R) return a.z; return L.areas[L.areas.length - 1].z; }
  const mapaDe = (x, z) => { const L = de(x, z); return L ? L.id : 'reino'; };

  // ---------------------------------------------------------------- passagens: por onde se entra e sai. De fora: { reg, x, z }; entre terras: { para, na: índice da porta de lá }
  const FORA = [];   /* bocas nos mapas antigos: { x, z, r, lv, para, porta, vira } */
  const armadas = { ult: null };
  function caiNaPorta(p) { const r = p.chega || 11, a = p.olha; return { x: p.x + sin(a) * r, z: p.z + cos(a) * r, face: a }; }
  /* caminho entre os mapas para a seta das missões: lista de mapas vizinhos */
  function vizinhos(id) { const o = []; if (POR[id]) for (const p of POR[id].portas) o.push([p.reg || p.para, p]); for (const f of FORA) if (f.reg === id) o.push([f.para, f]); return o; }
  const VELHO = { praia: ['reino'], reino: ['praia', 'valdora'], valdora: ['reino', 'floresta'], floresta: ['valdora', 'vale'], vale: ['floresta', 'cidade'], cidade: ['vale', 'memorias'], memorias: ['cidade'] };
  /* primeiro passo da rota de um mapa a outro passando pelas terras: { x, z, name } quando o passo é uma passagem daqui; { velho: mapa } quando é uma das antigas; null sem rota */
  function rota(aqui, la) {
    const ant = { [aqui]: null }, fila = [aqui]; while (fila.length) { const r = fila.shift(); if (r === la) break; for (const [n, p] of vizinhos(r)) if (n && !(n in ant) && aberto(p)) { ant[n] = [r, p]; fila.push(n); } for (const n of VELHO[r] || []) if (!(n in ant)) { ant[n] = [r, null]; fila.push(n); } }
    if (!ant[la]) return null; let p = la; while (ant[p] && ant[p][0] !== aqui) p = ant[p][0]; const q = ant[p][1]; return q ? { x: q.x + (q.ax || 0), z: q.z + (q.az || 0), name: q.nome || 'a passagem', passa: q } : { velho: p };
  }
  const aberto = p => !p.lv || P.lv >= p.lv;

  // ---------------------------------------------------------------- o que já foi visto: P.terras = { t1: 1 (pisou), s_t1: 1 (achou o segredo) }
  const visto = id => !!(P.terras && P.terras[id]), marca = id => { P.terras = P.terras || {}; if (P.terras[id]) return false; P.terras[id] = 1; return true; };

  // ================================================================ montar e desmontar
  let M = null, pedindo = null; const ARTE = {}, scripts = {};
  const base = () => window.GAME_BASE || '';
  const script = src => scripts[src] || (scripts[src] = new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => { delete scripts[src]; s.remove(); no(new Error(src)); }; document.head.append(s); }));
  const arte = (id, o) => { ARTE[id] = o; };
  const GEOS = new Map();   /* formas que já foram feitas neste lugar: { nome|v: geometria } */
  function forma(n, v) { const k = n + '|' + v; if (!GEOS.has(k)) { const o = Pintura3D.obra(), A = M.A, f = (A.PECA && A.PECA[n]) || TerrasPecas.PECA[n]; if (!f) throw new Error('peça ' + n); f(o, v, M); GEOS.set(k, o.fim(.4, { luz: M.L.luzPeca === undefined ? .22 : M.L.luzPeca, fiel: 1.4, corte: [.03, .075] }).geometry); } return GEOS.get(k); }
  const fade = k => { const f = document.getElementById('tfade'); if (!f) return; f.style.transition = k ? 'none' : 'opacity .9s'; f.style.opacity = k; };

  function monta(L) {
    const G = new THREE.Group(); G.name = 'terra_' + L.id; scene.add(G); M = { L, G, A: ARTE[L.id], tempo: { value: 0 }, obs: [], blocos: [], grandes: [], luzes: [], vivos: [], fogos: [], gente: [], matas: [], t: 0, tufos: [], ceu: null, pronto: false };
    const T = ajuda(M); M.T = T; chao(M); serra(M); ceu(M); M.A.monta(T, M);
    Pintura3D.emBlocos(M.blocos, forma, { cel: TOUCH ? 42 : 52, R: TOUCH ? 125 : 170, pai: G });
    M.matas = []; if (M.arvores && M.arvores.length) M.matas.push(Bosque.mata(M.arvores, { cena: G, perto: L.pertoMata && L.pertoMata() })); if (M.copas) { const c = Bosque.mata(M.copas, { cena: G, perto: 150 }), vz = new THREE.BufferGeometry(); vz.setAttribute('position', new THREE.Float32BufferAttribute([], 3)); for (const g of c.G) { g.tronco.geometry = vz; if (g.sombra) { G.remove(g.sombra); g.sombra = null; g.copa.castShadow = true; } } M.matas.push(c); }
    for (const t of M.tufos) fazTufos(t); particulas(M); gente(M); portais(M); M.pronto = true; if (typeof Caminho !== 'undefined') Caminho.limpa(P.x, P.z); return M;
  }
  function desmonta() {
    if (!M) return; const { G, L } = M; if (typeof TerrasMvp !== 'undefined') TerrasMvp.some(''); limpaBichos(); for (const n of M.gente) { n.fora = true; scene.remove(n.g); if (n.povo && typeof Povo3D !== 'undefined') try { Povo3D.some(n); } catch (e) { } const i = NPCS.indexOf(n); if (i >= 0) NPCS.splice(i, 1); }
    for (const [x, z, r] of M.obs) tiraOb(x, z, r); for (const ma of M.matas) { const i = Bosque.MATAS.indexOf(ma); if (i >= 0) Bosque.MATAS.splice(i, 1); for (const g of ma.G) for (const im of [g.tronco, g.copa, g.longe, g.sombra]) if (im) { im.dispose(); if (typeof FOLIAGE !== 'undefined') { const k = FOLIAGE.indexOf(im); if (k >= 0) FOLIAGE.splice(k, 1); } } }
    for (const f of M.fogos) f.life = 0; Pintura3D.larga(G); const guarda = new Set([Pintura3D.LITM, Pintura3D.LITC, Pintura3D.LITT, Pintura3D.LITF, window.TERRAIN_MAT]), deMata = new Set(M.matas.flatMap(ma => ma.G.flatMap(g => [g.tronco, g.copa, g.longe, g.sombra])).filter(Boolean));
    G.traverse(o => { if (deMata.has(o)) return; if (o.geometry && !o.geometry.userData.dividida) o.geometry.dispose(); for (const m of [].concat(o.material || [])) if (!guarda.has(m) && !m.userData.dividido) { for (const k of ['map', 'alphaMap']) if (m[k] && m[k].userData_terra) m[k].dispose(); m.dispose(); } if (o.isInstancedMesh) o.dispose(); });
    for (const g of GEOS.values()) g.dispose(); GEOS.clear(); scene.remove(G); if (M.A.desmonta) M.A.desmonta(M); scene.fog.near = FOG_N; scene.fog.far = FOG_F; M = null;
  }

  /* as ferramentas que a arte de cada lugar recebe. u, v: metros a partir do meio do lugar; a altura sai do relevo */
  function ajuda(M) {
    const { L, G } = M, q = new THREE.Quaternion(), eu = new THREE.Euler(), y = (u, v) => h(L.cx + u, L.cz + v);
    const T = { L, G, y, X: L.X, Z: L.Z, ru, morro, estrada: (u, v) => estrada(L, u, v), cidade: (u, v) => cidade(L, u, v), rd: Pintura3D.sorteio(L.i * 97 + 11),
      /* peça parada, soldada em blocos. op: { y (acima do chão), k (tamanho), sy (altura), rx, rz, ob (raio da colisão) ou [[du, dv, r], ...] } */
      poe(n, v, u, w, ry = 0, op = {}) { const k = op.k || 1, Y = op.abs !== undefined ? op.abs : y(u, w) + (op.y || 0); M.blocos.push([n, v, L.cx + u, L.cz + w, new THREE.Matrix4().compose(new THREE.Vector3(L.cx + u, Y, L.cz + w), q.setFromEuler(eu.set(op.rx || 0, ry, op.rz || 0, 'YXZ')).clone(), new THREE.Vector3(k * (op.sx || 1), k * (op.sy || 1), k * (op.sz || 1)))]); if (op.ob) T.ob(u, w, op.ob, ry, k); return T; },
      /* colisão: raio, ou lista de círculos no jeito da peça (gira junto) */
      ob(u, w, r, ry = 0, k = 1) { const L2 = typeof r === 'number' ? [[0, 0, r]] : r, c = cos(ry), s = sin(ry); for (const [a, b, e] of L2) { const x = L.cx + u + (a * c + b * s) * k, z = L.cz + w + (-a * s + b * c) * k; addOb(x, z, e * (typeof r === 'number' ? 1 : k)); M.obs.push([x, z, e * (typeof r === 'number' ? 1 : k)]); } },
      /* muro: fila de círculos entre dois pontos */
      muro(a, b, c, d, r = .8) { const n = Math.ceil(hypot(c - a, d - b) / (r * 1.3)); for (let i = 0; i <= n; i++) T.ob(a + (c - a) * i / n, b + (d - b) * i / n, r); },
      /* peça grande, sozinha (aparece de longe e pode se mexer) */
      grande(n, v, u, w, ry = 0, op = {}) { const m = new THREE.Mesh(forma(n, v), Pintura3D.LITM); m.castShadow = !TOUCH; m.receiveShadow = true; m.position.set(L.cx + u, op.abs !== undefined ? op.abs : y(u, w) + (op.y || 0), L.cz + w); m.rotation.set(op.rx || 0, ry, op.rz || 0, 'YXZ'); m.scale.setScalar(op.k || 1); if (op.sy) m.scale.y *= op.sy; G.add(m); if (op.ob) T.ob(u, w, op.ob, ry, op.k || 1); return m; },
      arvore(e, v, u, w, k = 1, ry = 0, ob = .55, alto = -.12) { (M.arvores = M.arvores || []).push({ e, v, x: L.cx + u, y: y(u, w) + alto, z: L.cz + w, k, ry }); if (ob) T.ob(u, w, ob * k); },
      /* só a copa de uma árvore, lá no alto (para as árvores gigantes) */
      copa(e, v, u, w, alto, k = 1, ry = 0) { (M.copas = M.copas || []).push({ e, v, x: L.cx + u, y: y(u, w) + alto, z: L.cz + w, k, ry }); },
      tufos(t) { M.tufos.push(t); },
      luz(u, w, alt, cor, forca = 1.1, alcance = 22) { const l = new LuzP(cor, forca, alcance); l.position.set(L.cx + u, y(u, w) + alt, L.cz + w); G.add(l); M.luzes.push(l); return l; },
      fogo(u, w, alt, cor = 0xff8a28, a = .9, b = 1.2, tipo = 0) { M.fogos.push({ u, w, x: L.cx + u, y: y(u, w) + alt, z: L.cz + w, cor, a, b, tipo, life: 1 }); },
      brilho(u, w, alt, cor, s, op = .5) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW(), color: cor, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: op, toneMapped: false })); m.position.set(L.cx + u, y(u, w) + alt, L.cz + w); m.scale.setScalar(s); G.add(m); return m; },
      vivo(f) { M.vivos.push(f); },
      /* lençol grande: 'nuvem' (o fundo de um abismo), 'agua' (mar, canal) ou 'luz' (rio de luz). o: { y, u, v, w, h, cor, brilho, onda, sol: [x, y, z], op, corre: [x, z], seg } */
      mar(tipo, o) {
        const U = { tD: { value: DETAIL }, t: M.tempo, hor: skyMat.uniforms.horizon, fundo: { value: new THREE.Color(o.cor || 0x0a1018) }, bri: { value: new THREE.Color(o.brilho || 0xffffff) }, sol: { value: new THREE.Vector3(...(o.sol || [.4, .5, -.7])).normalize() }, onda: { value: o.onda || 0 }, op: { value: o.op || 1 }, corre: { value: new THREE.Vector2(...(o.corre || [1, .6])) }, longe: { value: new THREE.Vector2(...(o.longe || [70, 230])) } };
        const F = { nuvem: `vec2 u = vW.xz * .011; float a = texture2D(tD, u + vec2(t * .0035, t * .002)).r; u += (a - .5) * .22; float b = texture2D(tD, u * 2.3 - vec2(t * .005, -t * .003)).r, c = texture2D(tD, u * 5.7 + vec2(-t * .004, t * .006)).r, n = smoothstep(.5, 1.45, a * .8 + b * .7 + c * .35); vec3 cor = mix(fundo, hor * 1.16 + bri * .1, n); float al = op;`,
          agua: `vec2 k = corre * t; vec2 u = vW.xz * .045; float a = texture2D(tD, u + k * .011).r, b = texture2D(tD, u * 2.3 - k.yx * .013).r, c = .5 + (texture2D(tD, u * 6.1 + k * vec2(-.02, .016)).r - .5) * (1. - smoothstep(9., 48., vL)); vec3 N = normalize(vec3((a - .5) * .9 + (b - .5) * .6 + (c - .5) * .3, 1.7, (b - .5) * .9 + (a - .5) * .5 - (c - .5) * .3)), V = normalize(cameraPosition - vW); float f = pow(1. - max(0., dot(N, V)), 4.), s = pow(max(0., dot(reflect(-V, N), sol)), 46.); vec3 cor = mix(fundo, hor, .06 + ${(o.espelho === undefined ? .78 : o.espelho).toFixed(2)} * f) + bri * (s * .62 + smoothstep(.62, .86, a * .45 + b * .35 + c * .3) * .13 + max(0., vY) * .16); float al = op;`,
          luz: `vec2 k = corre * t; vec2 u = vW.xz * .07; float a = texture2D(tD, u + k * .03).r, b = texture2D(tD, u * 2.1 + k * .05).r, c = texture2D(tD, u * 5. + k * .09).r, n = a * .5 + b * .4 + c * .3; vec3 cor = mix(fundo, bri, smoothstep(.42, .8, n)) + bri * smoothstep(.7, .86, n) * .9; float al = op * smoothstep(0., .16, min(vUv.x, 1. - vUv.x) * 2.);` }[tipo];
        const g = new THREE.PlaneGeometry(o.w, o.h, o.seg || (o.onda ? 90 : 1), o.seg || (o.onda ? 70 : 1)).rotateX(-PI / 2), m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: U, transparent: (o.op || 1) < 1 || tipo === 'luz', depthWrite: tipo !== 'luz',
          vertexShader: 'varying vec3 vW; varying vec2 vUv; varying float vL, vY; uniform float t, onda; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.); vY = 0.; if (onda > 0.) { vY = sin(w.x * .09 + t * .9) * .5 + sin(w.z * .13 - t * .7 + w.x * .04) * .35 + sin((w.x + w.z) * .31 + t * 1.6) * .15; w.y += vY * onda; } vW = w.xyz; vec4 v = viewMatrix * w; vL = -v.z; gl_Position = projectionMatrix * v; }',
          fragmentShader: `uniform sampler2D tD; uniform float t, op; uniform vec3 hor, fundo, bri, sol; uniform vec2 corre, longe; varying vec3 vW; varying vec2 vUv; varying float vL, vY; void main(){ ${F} gl_FragColor = vec4(mix(cor, hor, smoothstep(longe.x, longe.y, vL)${tipo === 'luz' ? ' * .6' : ''}), al);\n#include <tonemapping_fragment>\n#include <encodings_fragment>\n }` }));
        m.position.set(L.cx + (o.u || 0), o.y, L.cz + (o.v || 0)); if (o.gira) m.rotation.y = o.gira; m.frustumCulled = false; m.renderOrder = o.ordem || 0; G.add(m); return m; } };
    return T;
  }
  let _glow = null; const GLOW = () => { if (_glow) return _glow; const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.3, 'rgba(255,255,255,.5)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); _glow = new THREE.CanvasTexture(c); _glow.encoding = THREE.sRGBEncoding; return _glow; };

  // ---------------------------------------------------------------- chão: a mesma tinta do jogo (grama, musgo, terra, areia, calçada, rocha), misturada pela ficha
  function chao(M) {
    const { L, G } = M, nx = TOUCH ? 150 : 220, nz = TOUCH ? 122 : 178, geo = new THREE.PlaneGeometry(W, H, nx, nz); geo.rotateX(-PI / 2); geo.translate(L.cx, 0, L.cz);
    const p = geo.attributes.position, n = p.count, col = new Float32Array(n * 3), w = new Float32Array(n * 4); for (let i = 0; i < n; i++) { const x = p.getX(i), z = p.getZ(i), y = h(x, z); p.setY(i, L.chaoY ? L.chaoY(x - L.cx, z - L.cz, y) : y); const m = L.mix(x - L.cx, z - L.cz, y, estrada(L, x - L.cx, z - L.cz)); col.set(m.t, i * 3); w.set(m.w, i * 4); }
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.setAttribute('aW', new THREE.BufferAttribute(w, 4)); geo.computeVertexNormals(); G.add(M.chao = fatias(new THREE.Mesh(geo, M.A.chaoMat ? M.A.chaoMat(M) : window.TERRAIN_MAT), 8, 6));
  }
  // ---------------------------------------------------------------- serra em volta: três camadas da cor da névoa. L.serra: [[fora, base, sobe, tom, jeito], ...] jeito: 'serra' | 'torres' | 'dentes'
  /* crista com vários tamanhos de recorte; a cor de cada ponto vem da inclinação (uma luz de lado), por isso a silhueta tem faces e não é um cone liso */
  function serra(M) {
    const { L, G } = M, S = L.serra === undefined ? [[120, 26, 40, .78], [84, 15, 30, .58], [56, 7, 17, .42]] : L.serra; M.serras = []; const cr = (x, s) => 1 - abs(2 * ru(x, 1.7, s) - 1);
    S.forEach(([fora, hb, hv, tom, jeito = 'serra', vao], k) => {
      const n = [150, 176, 200][k] || 180, FX = [0, .22, .42, .6, .76, .9, 1], m1 = FX.length, s = L.i * 17 + k * 5, AL = [], e = 200 / n; for (let i = 0; i < n; i++) { const q = i * e, N = 200, d = (x, sm) => { const w = smooth(N * .9, N, q); return cr(q * x, sm) * (1 - w) + cr((q - N) * x, sm) * w; }, vt = (x, sm) => { const w = smooth(N * .88, N, q); return ru(q * x, .3, sm) * (1 - w) + ru((q - N) * x, .3, sm) * w; }; let pico = Math.pow(d(.075, s), 1.5) * .56 + Math.pow(d(.21, s + 1), 1.3) * .26 + d(.53, s + 2) * .18;
        if (jeito === 'quebrada') { const c = vt(.08, s + 9); if (pico > .40 + c * .3) pico = .40 + c * .3 + (pico - .40 - c * .3) * .14 + d(.8, s + 6) * .08; } if (jeito === 'torres') { const c = floor(i / 2), f = hsh(c, 1, s); pico = f > .6 ? (f - .45) * 1.9 * (i % 2 ? .8 : 1) : .1 + f * .14; } if (jeito === 'dentes') pico = pico * .5 + Math.pow(d(.27, s + 4), 3) * .6; if (jeito === 'mesa') pico = smooth(.38, .5, pico) * .7 + pico * .25; if (jeito === 'duna') pico = vt(.1, s) * .8 + vt(.035, s + 2) * .3; AL.push(hb + hv * pico); }
      /* pontos e depois faces com a cor de cada uma: pedra com quinas, clara de um lado e escura do outro, sumindo na névoa embaixo */
      const PT = [], C = [], P2 = [], a3 = new THREE.Vector3(), b3 = new THREE.Vector3(), c3 = new THREE.Vector3(), liso2 = jeito === 'duna' || jeito === 'torres'; for (let i = 0; i < n; i++) { const a = i / n * TAU, alt = vao && vao(a) ? -36 : AL[i]; for (let j = 0; j < m1; j++) { const f = FX[j], g = j ? (hsh(i, j, s + 3) - .5) * (liso2 ? .2 : 1) : 0, r = 1 - f * .07 + g * .03, aa = a + (j && j < m1 - 1 ? (hsh(i, j, s + 5) - .5) * TAU / n * .8 : 0); PT.push([L.cx + cos(aa) * (W2 + fora) * r, -40 + (alt + 40) * f + (j && j < m1 - 1 ? g * 5 : 0), L.cz + sin(aa) * (H2 + fora) * r, f]); } }
      const face = (A, B2, D) => { a3.set(A[0], A[1], A[2]); b3.set(B2[0], B2[1], B2[2]).sub(a3); c3.set(D[0], D[1], D[2]).sub(a3); b3.cross(c3).normalize(); const f = (A[3] + B2[3] + D[3]) / 3, l = b3.x * .55 + b3.y * .62 + b3.z * .55, c = (1 - (1 - tom) * Math.pow(f, .55)) * (1 + (l * .42 - .06) * min(1, f * 1.5)); for (const q of [A, B2, D]) { P2.push(q[0], q[1], q[2]); C.push(c, c, c * 1.02); } };
      for (let i = 0; i < n; i++) for (let j = 0; j < m1 - 1; j++) { const a = PT[i * m1 + j], a2 = PT[i * m1 + j + 1], b = PT[(i + 1) % n * m1 + j], b2 = PT[(i + 1) % n * m1 + j + 1]; if ((i + j) % 2) { face(a, a2, b); face(b, a2, b2); } else { face(a, a2, b2); face(a, b2, b); } }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P2, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
      const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, fog: false })); m.frustumCulled = false; m.renderOrder = -.5; G.add(m); M.serras.push(m); });
  }
  // ---------------------------------------------------------------- céu: as cores e a luz do lugar. L.ceu: { hor, top, sol: [cor, força], amb: [cor, força], nev: [perto, longe], dia: quanto o dia e a noite mexem }
  const cA = new THREE.Color(), cB = new THREE.Color();
  function ceu(M) { const c = M.L.ceu; M.C = { hor: new THREE.Color(c.hor), top: new THREE.Color(c.top), sol: new THREE.Color(c.sol[0]), amb: new THREE.Color(c.amb[0]) }; M.ceu = new THREE.Group(); M.G.add(M.ceu); M.nv = [TOUCH ? c.nev[0] * .85 : c.nev[0], (TOUCH ? .8 : 1) * c.nev[1]]; M.K = { k: 0 }; }
  /* chamado pelo game3d.js depois da conta do dia: troca o céu, o sol e a névoa pelos do lugar. Devolve false fora daqui */
  function luz(u, sun, hemi, fog, DAY) {
    if (!M || !M.pronto) return false; const c = M.L.ceu, C = M.C, dia = c.dia === undefined ? .35 : c.dia, n = DAY.night * dia, vira = M.A.ceuVivo ? M.A.ceuVivo(M) : null, k = 1 - .62 * n; cA.copy(vira && vira.hor || C.hor).multiplyScalar(k); cB.copy(vira && vira.top || C.top).multiplyScalar(k);
    u.horizon.value.copy(cA); u.top.value.copy(cB); u.cisma.value = c.cisma || 0; if (c.semEstrela) u.night.value = 0; else u.night.value = max(c.noite || 0, DAY.night * dia); sun.color.copy(vira && vira.sol || C.sol); sun.intensity = (vira && vira.solI !== undefined ? vira.solI : c.sol[1]) * (1 - .6 * n); hemi.color.copy(vira && vira.amb || C.amb); hemi.intensity = (vira && vira.ambI !== undefined ? vira.ambI : c.amb[1]) * (1 - .35 * n); if (vira && vira.noite !== undefined) u.night.value = vira.noite;
    const a = M.nv[0] * (M.nevK || 1), b = M.nv[1] * (M.nevK || 1); fog.near = a; fog.far = b; return true;
  }

  // ---------------------------------------------------------------- tufos: capim, flor, pedrinha, cristal... espalhados em volta de quem anda (sempre nos mesmos lugares)
  /* t: { geo, mat, cel (metros entre um e outro), R, onde(u, v) → 0 a 1, k: [menor, maior], dir (inclina), sombra, y } */
  function fazTufos(t) { const R = t.R || (TOUCH ? 30 : 46), n = min(t.max || 2600, Math.ceil((R * 2 / t.cel) ** 2 * .8)), im = new THREE.InstancedMesh(t.geo, t.mat || Pintura3D.LITM, n); im.count = 0; im.frustumCulled = false; im.castShadow = false; im.receiveShadow = true; M.G.add(im); t.im = im; if (t.mat) t.mat.userData.dividido = t.geo.userData.dividida = true; if (t.cor) { t.cs = t.cor.map(c => new THREE.Color(c)); for (let i = 0; i < n; i++) im.setColorAt(i, t.cs[0]); } t.R_ = R; t.n = n; t.px = 1e9; }
  const o3 = new THREE.Object3D();
  function poeTufos(t) {
    if (hypot(P.x - t.px, P.z - t.pz) < t.R_ * .12) return; t.px = P.x; t.pz = P.z; const L = M.L, c = t.cel, R = t.R_, i0 = floor((P.x - R - L.cx) / c), i1 = floor((P.x + R - L.cx) / c), j0 = floor((P.z - R - L.cz) / c), j1 = floor((P.z + R - L.cz) / c), s = t.sem || 3; let k = 0;
    for (let i = i0; i <= i1 && k < t.n; i++) for (let j = j0; j <= j1 && k < t.n; j++) { const a = hsh(i, j, s), b = hsh(i, j, s + 1), u = (i + a) * c, v = (j + b) * c, d = hypot(u + L.cx - P.x, v + L.cz - P.z); if (d > R || abs(u) > W2 - 7 || abs(v) > H2 - 7) continue; const e = hsh(i, j, s + 2), w = t.onde(u, v); if (e > w) continue; const x = L.cx + u, z = L.cz + v, q = lerp(t.k[0], t.k[1], hsh(i, j, s + 3)) * (1 - smooth(R * .8, R, d)); if (q < .05) continue;
      o3.position.set(x, h(x, z) + (t.y || 0), z); o3.rotation.set(t.dir ? (a - .5) * t.dir : 0, b * 6.283, t.dir ? (b - .5) * t.dir : 0); o3.scale.set(q, q * (t.alto ? t.alto[0] + (t.alto[1] - t.alto[0]) * a : 1), q); o3.updateMatrix(); if (t.cs) t.im.setColorAt(k, t.cs[floor(b * 97) % t.cs.length]); t.im.setMatrixAt(k++, o3.matrix); }
    if (t.cs) t.im.instanceColor.needsUpdate = true;
    t.im.count = k; t.im.instanceMatrix.needsUpdate = true; t.im.visible = k > 0;
  }

  // ---------------------------------------------------------------- o ar do lugar: cinza caindo, pétala, faísca subindo... L.ar: { cor, n, tam, cai, vento: [x, z], solto, op, soma }
  function particulas(M) {
    const a = M.L.ar; if (!a) return; const n = round(a.n * (TOUCH ? (MODO_LEVE ? .35 : .55) : 1)), pos = new Float32Array(n * 3), f = new Float32Array(n); for (let i = 0; i < n; i++) { pos[i * 3] = P.x + rand(-26, 26); pos[i * 3 + 1] = P.y + rand(0, 14); pos[i * 3 + 2] = P.z + rand(-26, 26); f[i] = rand(0, 6.3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage)); const m = new THREE.Points(g, new THREE.PointsMaterial({ map: GLOW(), color: a.cor, size: a.tam, transparent: true, opacity: a.op || .7, depthWrite: false, blending: a.soma === false ? THREE.NormalBlending : THREE.AdditiveBlending, toneMapped: false, fog: a.soma === false })); m.frustumCulled = false; M.G.add(m); M.ar = { m, pos, f, n, a };
  }
  function sopra(dt) {
    const q = M.ar; if (!q) return; const { pos, f, n, a } = q, vx = (a.vento || [0, 0])[0], vz = (a.vento || [0, 0])[1], s = a.solto || .5; for (let i = 0; i < n; i++) { const j = i * 3; pos[j] += (vx + sin(time * .9 + f[i]) * s) * dt; pos[j + 1] -= a.cai * (0.7 + (i % 7) * .09) * dt; pos[j + 2] += (vz + cos(time * .7 + f[i] * 1.7) * s) * dt; const dx = pos[j] - P.x, dz = pos[j + 2] - P.z, dy = pos[j + 1] - P.y; if (dx > 26) pos[j] -= 52; else if (dx < -26) pos[j] += 52; if (dz > 26) pos[j + 2] -= 52; else if (dz < -26) pos[j + 2] += 52; if (dy < -1) pos[j + 1] += 15; else if (dy > 14) pos[j + 1] -= 15; } q.m.geometry.attributes.position.needsUpdate = true;
  }

  // ================================================================ gente: nasce quando o lugar monta, some quando a pessoa vai embora
  const PERTO_DE = n => ({ x: POR[n.terra].X(n.u), z: POR[n.terra].Z(n.v) });
  function npc(M, d) {
    const L = M.L, n = { ...d, x: L.X(d.u), z: L.Z(d.v), look: d.look || [0x6a5a4a, 0x3a2a1a, 'cap'], terra: L.id }, g = new THREE.Group(); g.position.set(n.x, groundY(n.x, n.z) + (d.alto || 0), n.z); g.rotation.y = d.olha === undefined ? Math.atan2(L.X(L.cid.u) - n.x, L.Z(L.cid.v) - n.z) : d.olha; if (d.crianca) g.scale.setScalar(d.crianca); scene.add(g);
    n.g = g; n.bang = bangSprite(); n.bang.position.y = 2.3; n.bang.visible = false; g.add(n.bang); const pap = PAPEL[n.id]; if (pap) { const s = iconeSprite(pap); s.position.y = 2.75; g.add(s); n.papel = s; } addOb(n.x, n.z, d.raioOb || 1.1); M.obs.push([n.x, n.z, d.raioOb || 1.1]); if (n.id === 'terra') n.falar = () => { if (typeof Paginas !== 'undefined') Paginas.conversa(n); }; NPCS.push(n); M.gente.push(n); if (!d.semCorpo && typeof Povo3D !== 'undefined' && Povo3D.tem(n)) Povo3D.prepara(n); if (d.bangY) n.bangY = d.bangY; return n;
  }
  function gente(M) { for (const d of M.L.gente || []) if (!d.se || d.se()) npc(M, d); }

  // ================================================================ passagens
  function portais(M) { for (const p of M.L.portas) if (M.A.portal) M.A.portal(M.T, p); else TerrasPecas.portal(M.T, p); }
  function vai(para, k) {
    const L = POR[para]; if (!L || pedindo) return; const p = L.portas[k] || L.portas[0]; fade(1); Audio8.sfx('warp'); pedindo = { L, p, t: time }; if (typeof autoStop === 'function') autoStop(''); P.caca = null; P.qGo && !P.qGo.reg && (P.qGo = null);
    carrega(L).then(() => { pedindo = null; if (P.dead) { fade(0); return; } if (M) desmonta(); const c = caiNaPorta(p); coloca(c.x, c.z, c.face); entra(L); fade(0); }).catch(e => { pedindo = null; fade(0); log('A passagem não abriu: a internet falhou. Tente de novo.', 'bad'); console.warn(e); });
  }
  const carrega = L => Promise.all([script(base() + 'terras/pecas.js'), script(base() + 'terras/bichos.js'), script(base() + 'terras/gente.js'), script(base() + 'terras/mvps.js')]).then(() => script(base() + 'terras/' + L.arq + '.js'));
  function coloca(x, z, face) { const q = pontoLivre(x, z); P.x = q.x; P.z = q.z; P.y = groundY(P.x, P.z); P.vy = 0; if (face !== undefined) { P.face = face; camS.yaw = face + PI; } camS.x = P.x; camS.z = P.z; camS.y = P.y; camS.dist = min(camS.dist, 13); camS.cur = 6; if (typeof AUTO !== 'undefined') { AUTO.cx = P.x; AUTO.cz = P.z; AUTO.chk = 0; AUTO.tgT = 0; } }
  function entra(L) {
    registra(L); monta(L); cool = 2; armada = false; if (marca(L.id)) { if (L.chegada) setTimeout(() => { if (M && M.L === L) log(L.chegada, 'gold'); }, 900); if (typeof Paginas !== 'undefined') Paginas.chegou(L); try { save(); } catch (e) { } } setTimeout(() => povoa(L), 900);
  }
  /* sai para um mapa antigo */
  function volta(p) { const f = FORA.find(q => q.para === p.de && q.reg === p.reg) || FORA.find(q => q.reg === p.reg); fade(1); Audio8.sfx('warp'); desmonta(); const a = f.olha, r = f.chega || 8; coloca(f.x + sin(a) * r, f.z + cos(a) * r, a); cool = 2; armada = false; requestAnimationFrame(() => requestAnimationFrame(() => fade(0))); }

  // ================================================================ bichos: as fichas entram no jogo só quando o lugar é descoberto (o livro dos bichos não conta antes)
  const feitos = new Set();
  function registra(L) { if (feitos.has(L.id)) return; feitos.add(L.id); for (const b of L.bichos) if (!MOBDEF[b.type]) { MOBDEF[b.type] = { ...b.d, terra: L.id }; if (typeof cartaDeMonstro === 'function') cartaDeMonstro(b.type, L.nome); }   /* o Bestiário só conta de quem já pisou aqui */ if (L.aoRegistrar) L.aoRegistrar(); if (typeof Paginas !== 'undefined') Paginas.entra(L.id); }
  /* de longe: onde fica uma pessoa, e onde vive um bicho (o vivo mais perto ou, sem nenhum, o meio do lugar dele) */
  const pessoa = nome => { for (const L of FI) { const g = (L.gente || []).find(q => q.name === nome); if (g) return { id: g.id, name: g.name, x: L.X(g.u), z: L.Z(g.v), longe: 1 }; } return undefined; };
  function onde(t) { const D = MOBDEF[t]; if (!D || !D.terra) return null; const L = POR[D.terra], b = L.bichos.find(q => q.type === t); if (!b) return null; let m = null, d = 1e9; for (const q of mobs) if (q.type === t && !q.dead) { const e = hypot(q.x - P.x, q.z - P.z); if (e < d) { d = e; m = q; } } if (m) return { x: m.x, z: m.z }; const dentro = M && M.L === L, A = b.onde.map(([u, v]) => ({ x: L.X(u), z: L.Z(v) })).sort((p, q) => dentro ? hypot(p.x - P.x, p.z - P.z) - hypot(q.x - P.x, q.z - P.z) : 0)[0]; return A; }
  const online = () => typeof Net !== 'undefined' && Net.connected && Net.me && typeof Partilha !== 'undefined', pref = L => `dg:cata:*t${L.i}:`;
  function vagas(L) {
    if (L.vagas) return L.vagas; const rd = Pintura3D.sorteio(L.i * 131 + 7), v = []; for (const b of L.bichos) for (const A of b.onde) { const [u0, v0, r, n] = A; for (let k = 0; k < n; k++) { let u, w, t = 0; do { const a = rd() * TAU, q = Math.sqrt(rd()) * r; u = u0 + cos(a) * q; w = v0 + sin(a) * q; } while (++t < 90 && (blocked(L.cx + u, L.cz + w, 1.1) || cidade(L, u, w) < L.cid.R + 12 || estrada(L, u, w) < 3.2 || v.some(o => hypot(o.u - u, o.w - w) < 4.5))); if (t < 90) v.push({ type: b.type, u, w, x: L.cx + u, z: L.cz + w, A, m: null, t: 0 }); } }
    v.forEach((s, i) => { s.vi = i; }); return (L.vagas = v);
  }
  function nasce(L, s) {
    const m = spawnMob(s.type, null, { x: s.x, z: s.z }); Object.assign(m, { sx: s.x, sz: s.z, terra: L.id, noRespawn: true }); s.m = m; if (online()) { const id = pref(L) + s.vi + ':' + floor(Date.now() / 30000); Object.assign(m, { nid: id, dg: 'cata', dono: Net.me, nx: m.x, nz: m.z }); M.sem.push({ id, type: m.type, max: m.maxHp, hp: m.hp, resp: 3600, x: +m.x.toFixed(2), z: +m.z.toFixed(2) }); } return m;
  }
  function criarRemoto(o) {
    const p = String(o.id).split(':'), L = FI[+String(p[2] || '').slice(2)]; if (!M || M.L !== L || o.vivo === false || !MOBDEF[o.type]) return null; const s = vagas(L)[+p[3]]; if (!s) return null;
    if (s.m && !s.m.dead) { if (s.m.nid === o.id) return s.m; if (s.m.nid && s.m.hp < s.m.maxHp) return null; tira(s.m); }
    const ruim = blocked(o.x, o.z, .4), m = spawnMob(o.type, null, { x: ruim ? s.x : o.x, z: ruim ? s.z : o.z }); Object.assign(m, { sx: s.x, sz: s.z, terra: L.id, noRespawn: true, nid: o.id, dg: 'cata', dono: o.dono, nx: o.x, nz: o.z }); m.maxHp = max(m.maxHp, o.max || 1); m.hp = min(m.maxHp, o.hp ?? m.maxHp); s.m = m; s.t = 0; return m;
  }
  function tira(m) { m.dead = true; mobs = mobs.filter(x => x !== m); scene.remove(m.model.g); m.lab.remove(); }
  function limpaBichos() { for (const m of mobs.filter(m => m.terra)) tira(m); for (const L of FI) if (L.vagas) for (const s of L.vagas) { s.m = null; s.t = 0; } }
  function povoa(L) { if (!M || M.L !== L) return; M.sem = []; vagas(L); M.fila = []; const poe = () => { if (M && M.L === L) M.fila = L.vagas.filter(s => !s.m || s.m.dead).sort((a, b) => hypot(a.x - P.x, a.z - P.z) - hypot(b.x - P.x, b.z - P.z)); }; if (online()) { Net.send({ t: 'dgver', pref: pref(L) }); setTimeout(poe, 1500); } else poe(); }
  /* poucos por quadro, os de perto primeiro; quem morre volta depois do tempo dele */
  function cuidaBichos(dt) {
    const L = M.L; if (!M.sem || !L.vagas) return; if (M.fila && M.fila.length) { const s = M.fila.shift(); if (!s.m || s.m.dead) nasce(L, s); } M.envT = (M.envT || 0) - dt; if (M.envT <= 0 && M.sem.length) { M.envT = .4; Net.send({ t: 'semente+', l: M.sem.splice(0, 60) }); }
    M.viT = (M.viT || 0) - dt; if (M.viT > 0) return; M.viT = 1; for (const s of L.vagas) if (s.m && (s.m.dead || !mobs.includes(s.m))) { if (!s.t) s.t = time + (s.m.d.respawn || 14) * rand(.9, 1.25); else if (time > s.t) { s.t = 0; s.m = null; if (hypot(s.x - P.x, s.z - P.z) > 9) nasce(L, s); else s.t = time + 4, s.m = { dead: true, d: { respawn: 6 } }; } }
  }

  // ================================================================ a cada quadro
  let armada = true, cool = 0, chkT = 0, avisoT = 0;
  function passaPorta(dt) {
    cool -= dt; if (P.dead || pedindo) return; const aqui = M ? M.L.portas : FORA; let perto = null, pd = 1e9; for (const p of aqui) { const d = hypot(P.x - p.x, P.z - p.z); if (d < pd) { pd = d; perto = p; } } if (!armada && pd > 7) armada = true; if (!perto || cool > 0 || !armada || pd > (perto.r || 3)) return;
    if (!aberto(perto)) { if (time > avisoT) { avisoT = time + 6; if (typeof autoStop === 'function') autoStop(''); log(perto.fechada || 'Alguma coisa aqui não deixa você passar. <b>Ainda não.</b>', 'bad'); } return; } if (perto.se && !perto.se()) { if (time > avisoT) { avisoT = time + 6; log(perto.fechada, 'bad'); } return; }
    if (portalTravado()) return; if (perto.para) vai(perto.para, perto.porta || 0); else volta(perto);
  }
  function update(dt) {
    const L = de(P.x, P.z); if (!M && L && !pedindo) { pedindo = { L }; fade(1); carrega(L).then(() => { pedindo = null; if (de(P.x, P.z) === L && !M) { const q = pontoLivre(P.x, P.z); P.x = q.x; P.z = q.z; P.y = groundY(P.x, P.z); entra(L); } fade(0); }).catch(e => { pedindo = null; fade(0); console.warn(e); const c = homeVelha(); coloca(c.x, c.z); }); return; }   /* entrou no jogo já aqui dentro */
    if (M && L !== M.L) { desmonta(); if (!L) return; }   /* teleporte para outro lugar (guia, morte, convite) */
    passaPorta(dt); if (!M) return; M.t += dt; M.tempo.value = time % 3600; const s1 = skyMat.uniforms.horizon.value; for (const m of M.serras) m.material.color.copy(s1); M.ceu.position.set(camera.position.x, 0, camera.position.z);
    for (const t of M.tufos) poeTufos(t); sopra(dt); acende(); for (const f of M.vivos) f(dt, M.t); if (M.A.vive) M.A.vive(M, dt); cuidaBichos(dt); segredo(dt); if (typeof TerrasMvp !== 'undefined' && typeof TerrasMvps !== 'undefined') { TerrasMvp.passo(M, dt); TerrasMvps.vive(dt); }
  }
  const homeVelha = () => ({ x: VIL.x, z: VIL.z + 10 });
  function acende() { if (typeof Golpes === 'undefined') return; for (const f of M.fogos) if (!f.aceso && f.life) { f.aceso = true; const eu = M; Golpes.luz('fogo', { x: f.x, y: f.y, z: f.z, w: f.a, h: f.b, cor: f.cor, life: 1e9, p: [f.tipo, 1, 1], frente: .1, upd: (k, d, q) => { if (M !== eu || !f.life) { q.m.visible = false; q.life = 0; return; } q.m.visible = hypot(P.x - f.x, P.z - f.z) < 62; q.u.uK.value = .4; } }); } }
  /* o canto escondido de cada lugar: quem chega acha; ninguém conta */
  function segredo(dt) { const s = M.L.segredo; if (!s || (chkT -= dt) > 0) return; chkT = .5; const k = 's_' + M.L.id; if (visto(k) || hypot(P.x - M.L.X(s.u), P.z - M.L.Z(s.v)) > (s.r || 6)) return; marca(k); banner(s.n); Audio8.sfx('level'); log(s.txt, 'gold'); if (s.da) for (const [id, n] of Object.entries(s.da)) { P.inv[id] = (P.inv[id] || 0) + n; log(`Você encontrou <b>${n}× ${ITEMS[id] ? ITEMS[id].name : id}</b>.`, 'gold'); } if (s.xp) gainXp(round(xpNeed(P.lv) * s.xp)); burst(new THREE.Vector3(P.x, P.y + 1.2, P.z), s.cor || 0xffe0a0, 40, 4, 1); try { save(); } catch (e) { } }

  // ================================================================ mapas
  const FOTO = {};
  /* a foto de cima sai daqui mesmo, das mesmas contas do chão (nenhuma imagem para baixar) */
  function foto(id) {
    const L = POR[id]; if (!L) return null; if (FOTO[id]) return FOTO[id].ok ? FOTO[id].c : null; const nx = 210, nz = 170, c = document.createElement('canvas'); c.width = nx * 2; c.height = nz * 2; c.naturalWidth = nx * 2; c.naturalHeight = nz * 2; const g = c.getContext('2d'), a = document.createElement('canvas'); a.width = nx; a.height = nz; const k = a.getContext('2d'), D = k.createImageData(nx, nz), F = FOTO[id] = { c, ok: false }; let j = 0; const TX = [[96, 104, 52], [150, 120, 88], [206, 180, 138], [168, 160, 150], [128, 122, 124]];
    const linha = () => { const t0 = performance.now(); while (j < nz && performance.now() - t0 < 6) { for (let i = 0; i < nx; i++) { const u = (i + .5) / nx * W - W2, v = (j + .5) / nz * H - H2, y = h(L.cx + u, L.cz + v), y2 = h(L.cx + u + 2, L.cz + v + 2), m = L.mix(u, v, y, estrada(L, u, v)), w = m.w, r = [0, 1, 2].map(q => { let s = TX[0][q]; for (let e = 0; e < 4; e++) s = lerp(s, TX[e + 1][q], min(1, w[e])); return s * min(2.2, Math.sqrt(m.t[q])) * (1 + max(-.3, min(.3, (y - y2) * .22))); }), o = (j * nx + i) * 4, f = L.corMapa && L.corMapa(u, v, y, r); const s = f || r; D.data[o] = s[0]; D.data[o + 1] = s[1]; D.data[o + 2] = s[2]; D.data[o + 3] = 255; } j++; } if (j < nz) { setTimeout(linha, 12); return; } k.putImageData(D, 0, 0); g.imageSmoothingQuality = 'high'; g.drawImage(a, 0, 0, nx * 2, nz * 2); if (L.desenho) { g.save(); g.scale(nx * 2 / W, nz * 2 / H); g.translate(W2, H2); L.desenho(g); g.restore(); } F.ok = true; }; linha(); return null;
  }

  return { _scripts: scripts, _sai: () => desmonta(), FI, POR, FORA, ficha, arte, de, h, out, zona, mapaDe, inTerra, estrada, cidade, rota, VELHO, luz, update, foto, criarRemoto, visto, marca, vai, registra, pessoa, onde, vagas, PERTO_DE, GLOW, ru, hsh, morro, forma, npc, aberto,
    garante: t => { const m = /^(t\d+)_/.exec(t || ''); if (m && POR[m[1]]) registra(POR[m[1]]); },
    cidadeDe: z => { const i = FI.findIndex(q => q.cid.z === z), L = FI[i], g = L && (L.gente || []).find(q => q.id === 'warp'); return g ? { L, i, nome: L.nome, x: L.X(g.u) + 1.7, z: L.Z(g.v) + 1.7 } : null; },
    get dentro() { return M ? M.L : null; }, get M() { return M; }, casa: z => { const L = FI.find(q => q.cid.z === z); return L ? { x: L.X(L.cid.pu === undefined ? L.cid.u : L.cid.pu), z: L.Z(L.cid.pv === undefined ? L.cid.v + 4 : L.cid.pv) } : null; }, map: id => POR[id] && POR[id].map, nomeDe: id => POR[id] && POR[id].nome, coloca, carrega };
})();
