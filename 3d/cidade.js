// =====================================================================
//  Cidade Submersa — livro I, caps. 9 e 10.
//  "Uma cidade suspensa no vazio, de torres quebradas, pontes que
//  atravessavam o nada e cristais enormes presos às construções por
//  raízes." "Nós é que não estamos mais no Reino." "Entre um lugar e
//  outro." É "o lugar onde o Reino guarda aquilo que não consegue
//  destruir". "Não havia chão, mas a cada passo seus pés encontravam uma
//  superfície invisível." No fundo: Lyra, a irmã esquecida, coberta de
//  raízes negras, com o cristal que um dia uniu os três irmãos.
//  Chega-se caindo do fim da Ponte dos Mortos. Níveis 70 a 86.
//  O Refúgio Suspenso (a primeira ilha) foi criado para o jogo.
// =====================================================================
'use strict';
const Cidade = (() => {
  const B = { x0: 1050, z0: -880, w: 300, h: 240 }, LARG = 1.9;
  const ILHAS = CILHAS, PONTES = CPONTES.map(([a, b, t]) => ({ A: ILHAS[a], B: ILHAS[b], inv: t === 'invisivel' }));
  const segD = (px, pz, ax, az, bx, bz) => { const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / (dx * dx + dz * dz))); return Math.hypot(px - ax - dx * t, pz - az - dz * t); };
  const ilhaDe = (x, z, r = 0) => ILHAS.findIndex(i => Math.hypot(x - i.x, z - i.z) < i.r - r);
  const naPonte = (x, z, r = 0) => PONTES.some(p => segD(x, z, p.A.x, p.A.z, p.B.x, p.B.z) < LARG - r);
  function h(x, z) { return ilhaDe(x, z) >= 0 || naPonte(x, z) ? 0.3 : -60; }
  function out(x, z, r = 0.45) { return ilhaDe(x, z, r + 0.3) < 0 && !naPonte(x, z, r); }
  function zona(x, z) { const i = ilhaDe(x, z); return i === 0 ? 'refugio' : i === 4 ? 'fundo' : 'cidade'; }
  CID_H = h; CID_OUT = out; CID_ZONA = zona;

  const G = new THREE.Group(); G.visible = false; scene.add(G);
  const ctex = (w, hh, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = hh; draw(c.getContext('2d'), w, hh); const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; return t; };
  const GLOW = ctex(64, 64, g => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.3, 'rgba(255,255,255,.5)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
  const brilho = (x, y, z, cor, s, op = 0.5, fog = true) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: cor, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: op, toneMapped: false, fog })); m.position.set(x, y, z); m.scale.setScalar(s); G.add(m); return m; };
  /* 23/12: a cidade inteira refeita (peças em cidade_submersa.js). Ângulos: seno = x, cosseno = z; 0 olha para o sul */
  const TEMPO = { value: 0 }, Y = 0.3, fogos = [], brilhosCristal = [], lanternas = [];
  const poe = (I, nome, v, a, r, ry, k = 1, lim = [5, 8, 5], obs = [], ...extra) => {
    const x = I.x + Math.sin(a) * r, z = I.z + Math.cos(a) * r, m = CidadeSub.peca(nome, v, lim, ...extra); m.position.set(x, Y, z); m.rotation.y = ry; m.scale.setScalar(k); G.add(m);
    for (const [lx, lz, R] of obs) addOb(x + (lx * Math.cos(ry) + lz * Math.sin(ry)) * k, z + (-lx * Math.sin(ry) + lz * Math.cos(ry)) * k, R * k); return { x, z };
  };
  const TORRE = [[0, 0, 2.7]], CANTO = [[-2.2, -1.9, .7], [-.2, -1.9, .65], [1.2, -1.9, .65], [2.4, -1.9, .65], [-2.5, -.6, .6], [-2.5, .8, .6], [-2.5, 1.9, .5], [1.6, .7, .8]], FACHADA = [[-3.5, 0, 1.1], [-2.2, 0, .8], [0, -.4, 1.3], [2.2, 0, .8], [3.5, 0, 1.2]], COLUNAS = [[-2.7, 0, .7], [-1.3, 0, .5], [0, 0, .5], [1.2, 0, .6], [2.7, 0, .6], [1.6, 1.6, .7]], CANT = [[0, .3, 1.3], [-1.7, -.4, 1.1], [1.7, -.4, 1.1]], PI = Math.PI;
  const torre = (I, v, a, r) => poe(I, 'torre', v, a, r, a * 1.7, 1, [5, 20, 5], TORRE), canto = (I, a, r, v = 0) => poe(I, 'ruina', v, a, r, a + PI, 1, [6, 5, 5], CANTO), fachada = (I, a, r) => poe(I, 'ruina', 1, a, r, a + PI, 1, [9, 9, 4], FACHADA), colunas = (I, a, r) => poe(I, 'ruina', 2, a, r, a + PI, 1, [8, 7, 4], COLUNAS);
  const cristal = (I, c, a, r, k) => { const q = poe(I, 'cristal', c, a, r, a * 2.3, k, [6, 6, 6], [[0, 0, 1.75]]); brilhosCristal.push(brilho(q.x, Y + 2.4 * k, q.z, [0x9a5aff, 0xffc860, 0x6ac8ff][c], 8.5 * k, 0.3)); };
  const poste = (I, a, r) => { const q = poe(I, 'poste', 0, a, r, a, 1, [1, 3, 1], [[0, 0, .35]]); lanternas.push(brilho(q.x, Y + 2.62, q.z, 0x8ad8ff, 2.2, 0.8)); };
  ILHAS.forEach((I, k) => poe(I, 'ilha', k, 0, 0, 0, 1, [I.r * 2, 30, I.r * 2], [], I.r, k));
  {
    const [R0, PQ, TR, JC, OF] = ILHAS;
    /* Refúgio Suspenso: o único lugar com luz acesa */
    fachada(R0, PI, 13.3); canto(R0, 2.3, 12.4); torre(R0, 2, -2.45, 13.2); torre(R0, 1, 0.05, 13.6); colunas(R0, -0.8, 12.9); for (const a of [1.3, 0.42, -0.4, -1.2, -1.95, 2.72]) poste(R0, a, 10.4);
    poe(R0, 'braseiro', 0, 0, 0, 0, 1, [2.4, 2, 2.4], [[0, 0, 1.25]]); fogos.push([R0.x, Y + 1.5, R0.z, 0x4ab8ff, 1.9, 2.3, 0]);
    /* Praça Quebrada: a fonte das três crianças */
    poe(PQ, 'fonte', 0, 0, 0, -0.9, 1, [7, 5, 7], [[0, 0, 3.4]]); fachada(PQ, 0, 15.6); torre(PQ, 0, 0.78, 15.7); canto(PQ, -0.85, 15.2); torre(PQ, 1, -1.62, 16); colunas(PQ, 3.28, 15.8); cristal(PQ, 0, 2.1, 14.4, 0.8); cristal(PQ, 1, -2.85, 14.8, 0.62); for (const a of [0.4, 1.3, -0.4, -1.3, 2.4, -2.6]) poste(PQ, a, 9.2);
    /* Torres Rachadas */
    [[0, 0.32], [1, 0.98], [2, 2.25], [4, 2.92], [5, -2.68], [6, -1.95], [8, -1.2]].forEach(([v, a]) => torre(TR, v, a, 13.7)); cristal(TR, 2, 0, 0, 0.72); poe(TR, 'ruina', 3, -2.5, 6.6, 0.6, 1, [3, 8, 6], [[0, 1, 1.2], [0, -0.6, 1.2]]); poe(TR, 'ruina', 3, 0.75, 7.2, 3.9, 1, [3, 8, 6], [[0, 1, 1.2], [0, -0.6, 1.2]]);
    /* Jardim de Cristais: "maiores que torres", em volta da árvore */
    poe(JC, 'arvore', 0, 0, 0, 0, 1, [12, 14, 12], [[0, 0, 2.2]]); brilho(JC.x, Y + 9.5, JC.z, 0xa060ff, 17, 0.3); [0.1, 1.0, 1.85, -0.75, -2.3, 3.3].forEach((a, i) => poe(JC, 'canteiro', i % 3, a, 10, a + PI, 1, [6, 2, 4], CANT)); [[0, 0.52, 1.1], [1, 1.12, 0.85], [0, 2.08, 1.5], [2, 3.12, 1.0], [0, -2.36, 1.25], [1, -1.98, 0.7], [2, -0.98, 0.95], [0, -0.3, 2.0]].forEach(([c, a, k]) => cristal(JC, c, a, 16.6 - k, k));
    /* O Fundo: as raízes que seguram a irmã esquecida */
    poe(OF, 'ninho', 0, 0, 0, 0, 1, [36, 16, 36], [], OF.r); cristal(OF, 1, 2.3, 13, 0.8); cristal(OF, 0, -2.6, 13, 0.95); cristal(OF, 1, 0.15, 13.2, 0.7);
  }

  // ---------------------------------------------------------------- as pontes que atravessam o nada (e o caminho invisível)
  const degraus = [];
  for (const p of PONTES) {
    const dx = p.B.x - p.A.x, dz = p.B.z - p.A.z, L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L;
    for (const [I, s] of [[p.A, 1], [p.B, -1]]) { const a = Math.atan2(ux * s, uz * s); poe(I, 'arco', p.inv ? 3 : (I.x + p.B.z) & 1, a, I.r - 1.1, a, 1, [7, 8, 2], [[-2.75, 0, .8], [2.75, 0, .8]]); }
    if (p.inv) { for (let d = p.A.r - 1; d < L - p.B.r + 1; d += 1.35) degraus.push([p.A.x + ux * d + (Math.sin(d * 7.1) * 0.35), p.A.z + uz * d + Math.cos(d * 5.3) * 0.35, d]); continue; }
    const c = L - p.A.r - p.B.r + 1.3, m = p.A.r - 0.65 + c / 2, b = CidadeSub.peca('ponte', Math.round(c), [5, 7, c], c); b.position.set(p.A.x + ux * m, Y, p.A.z + uz * m); b.rotation.y = Math.atan2(-ux, -uz); G.add(b);
  }
  /* o caminho invisível: placas de luz que só aparecem perto dos pés */
  const RUNA = ctex(128, 128, g => { g.translate(64, 64); g.strokeStyle = '#fff'; const hex = (r, w) => { g.lineWidth = w; g.beginPath(); for (let i = 0; i <= 6; i++) g.lineTo(Math.cos(i / 6 * TAU) * r, Math.sin(i / 6 * TAU) * r); g.stroke(); }; hex(56, 5); hex(44, 2); for (let i = 0; i < 3; i++) { g.rotate(TAU / 3); g.lineWidth = 4; g.beginPath(); g.moveTo(0, -34); g.quadraticCurveTo(20, -8, 0, 0); g.stroke(); } const r = g.createRadialGradient(0, 0, 8, 0, 0, 56); r.addColorStop(0, 'rgba(255,255,255,.34)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.beginPath(); g.arc(0, 0, 56, 0, 7); g.fill(); });
  const placas = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.75, 1.75).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: RUNA, color: 0xffffff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }), Math.max(1, degraus.length)); placas.frustumCulled = false; { const o = new THREE.Object3D(), c = new THREE.Color(0, 0, 0); degraus.forEach(([x, z, d], i) => { o.position.set(x, 0.36, z); o.rotation.y = d * 2.1; o.updateMatrix(); placas.setMatrixAt(i, o.matrix); placas.setColorAt(i, c); }); } G.add(placas);

  // ---------------------------------------------------------------- o vazio: um redemoinho lá embaixo, o resto da cidade boiando em volta e a sombra que passa
  const RM = [B.x0 + B.w / 2, B.z0 + B.h / 2];
  (function vazio() {
    const N = 900, pos = new Float32Array(N * 3); for (let i = 0; i < N; i++) { const a = rand(0, TAU), e = rand(-0.2, 1), r = 380; pos.set([RM[0] + Math.cos(a) * Math.sqrt(1 - e * e) * r, e * r * 0.6, RM[1] + Math.sin(a) * Math.sqrt(1 - e * e) * r], i * 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const st = new THREE.Points(g, new THREE.PointsMaterial({ map: pontoTex(), alphaTest: 0.02, color: 0xd8c8ff, size: 1.6, sizeAttenuation: true, fog: false, transparent: true, opacity: 0.85 })); st.frustumCulled = false; G.add(st);
    for (let i = 0; i < 9; i++) brilho(B.x0 + rand(-150, B.w + 150), rand(-30, 70), B.z0 + rand(-170, B.h + 150), [0x5a2a9a, 0x2a1a6a, 0x8a2a6a][i % 3], rand(90, 180), 0.16, false);
    const mar = new THREE.Mesh(new THREE.CircleGeometry(420, 48).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ depthWrite: false, uniforms: { tD: { value: DETAIL }, t: TEMPO, hor: skyMat.uniforms.horizon },
      vertexShader: 'varying vec2 vP; void main(){ vP = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `uniform sampler2D tD; uniform float t; uniform vec3 hor; varying vec2 vP;
        void main(){ float r = length(vP), g = 3.4 * exp(-r * .011) + t * .035 * exp(-r * .006); vec2 q = mat2(cos(g), -sin(g), sin(g), cos(g)) * vP * .0052; float a = texture2D(tD, q).r, b = texture2D(tD, q * 2.7 + a * .16).r, n = smoothstep(.46, 1.05, a * .75 + b * .55);
          vec3 c = mix(vec3(.006, .002, .018), vec3(.17, .06, .36), n); c = mix(c, vec3(.42, .16, .5), smoothstep(.86, 1.25, a + b * .55) * .55); float m = exp(-r * .021); c += vec3(1., .58, .2) * m * (.5 + .5 * n) * (.8 + .2 * sin(t * .7));   /* a Fonte? uma luz que pulsa lá no fundo */
          gl_FragColor = vec4(mix(c, hor, smoothstep(190., 400., r)), 1.);
          #include <tonemapping_fragment>
          #include <encodings_fragment>
        }` })); mar.position.set(RM[0], -78, RM[1]); mar.renderOrder = -0.6; G.add(mar);
    /* "uma forma colossal... uma cidade suspensa no vazio, de torres quebradas" */
    const rd = Pintura3D.sorteio(404), o = new THREE.Object3D(), c = new THREE.Color(), nL = TOUCH ? 18 : 26; for (let v = 0; v < 3; v++) { const im = new THREE.InstancedMesh(CidadeSub.longe(v), new THREE.MeshBasicMaterial({ vertexColors: true, fog: false }), nL); im.frustumCulled = false; im.renderOrder = -0.5;
      for (let i = 0; i < nL; i++) { let x, z, y, k = 0; do { const a = rd() * TAU, r = 1 + rd() * 0.85; x = RM[0] + Math.cos(a) * (B.w / 2 + 26) * r; z = RM[1] + Math.sin(a) * (B.h / 2 + 26) * r; y = -52 + rd() * 70; } while (++k < 8 && ILHAS.some(I => Math.hypot(x - I.x, z - I.z) < I.r + 30)); const d = Math.hypot(x - RM[0], z - RM[1]) / 280, e = 0.9 + rd() * 1.5 + d; o.position.set(x, y, z); o.rotation.set((rd() - 0.5) * (rd() < 0.2 ? 5 : 0.7), rd() * TAU, (rd() - 0.5) * 0.6); o.scale.setScalar(e); o.updateMatrix(); im.setMatrixAt(i, o.matrix); const q = Math.max(0, 1.25 - d); im.setColorAt(i, c.setRGB(0.032 + 0.036 * q, 0.019 + 0.021 * q, 0.048 + 0.048 * q));   /* escuros, sumindo na bruma */ } G.add(im); }
  })();
  const escombros = [0, 1, 2, 3].map(v => { const L = [], n = [16, 14, 9, 7][v]; for (let i = 0; i < 400 && L.length < n; i++) { const x = rand(B.x0 - 20, B.x0 + B.w + 20), z = rand(B.z0 - 20, B.z0 + B.h + 20); if (ilhaDe(x, z, -3.5) >= 0 || naPonte(x, z, -4)) continue; L.push({ x, z, y: rand(-16, 13), s: rand(0.6, v === 0 ? 2.6 : 1.5), r: rand(0, 6), v: rand(0.1, 0.4) }); } const im = new THREE.InstancedMesh(CidadeSub.forma('escombro', v), Pintura3D.LITM, L.length); im.frustumCulled = false; G.add(im); return { im, L }; });
  /* "uma sombra gigantesca passou pela escuridão e voltou, mais próxima" */
  const sombra = (() => { const n = 30, im = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 12, 9), new THREE.MeshBasicMaterial({ color: 0x05020c, fog: false }), n), olhos = [-1, 1].map(() => brilho(0, -99, 0, 0xffc040, 5, 0.9, false)); im.frustumCulled = false; im.visible = false; im.renderOrder = -0.45; G.add(im); return { im, n, olhos, t: 8, u: 0, sent: 1, y: -44, giro: 0 }; })();

  {
    const luz = new LuzP(0x9ac8ff, 1.3, 30); luz.position.set(ILHAS[0].x, 4, ILHAS[0].z); G.add(luz);
    const l1 = new LuzP(0x9aa8ff, 1.1, 32); l1.position.set(ILHAS[1].x, 5.5, ILHAS[1].z); G.add(l1);
    const l4 = new LuzP(0xffc860, 1.2, 30); l4.position.set(ILHAS[4].x, 5, ILHAS[4].z); G.add(l4);
    const l3 = new LuzP(0xb070ff, 1.0, 34); l3.position.set(ILHAS[3].x, 6, ILHAS[3].z); G.add(l3);
  }

  // ---------------------------------------------------------------- passagens: a queda no fim da Ponte dos Mortos e a luz de volta
  /* a queda (no fim da Ponte dos Mortos) e a luz que devolve ao Vale são peças de luz do golpes.js, acesas na primeira visita */
  let acesas = false; const acende = () => { if (acesas || typeof Golpes === 'undefined') return; acesas = true;
    Golpes.luz('portal', { x: VGATE_C.x, y: 0.72, z: VGATE_C.z, w: 5.4, h: 5.4, cor: 0x9a5aff, p: [0, 1, 1], modo: 3, life: 1e9, upd: (k, d2, f) => { f.m.visible = inVale(P.x, P.z) && Math.hypot(P.x - VGATE_C.x, P.z - VGATE_C.z) < 60; f.u.uK.value = 0.4; } });
    Golpes.luz('coluna', { x: CGATE.x, y: Y, z: CGATE.z, w: 5, h: 26, cor: 0xffe2a0, life: 1e9, upd: (k, d2, f) => { f.m.visible = inCidade(P.x, P.z) && Math.hypot(P.x - CGATE.x, P.z - CGATE.z) < 90; f.u.uK.value = 0.3; } });
    for (const [x, y, z, cor, w, hh, tp] of fogos.splice(0)) Golpes.luz('fogo', { x, y, z, w, h: hh, cor, life: 1e9, p: [tp, 1, 1], frente: 0.1, upd: (k, d2, f) => { f.m.visible = inCidade(P.x, P.z) && Math.hypot(P.x - x, P.z - z) < 60; f.u.uK.value = 0.4; } }); };
  brilho(CGATE.x, 1, CGATE.z, 0xffe8b0, 4, 0.7);

  // ---------------------------------------------------------------- mapas
  const map = { x0: B.x0, z0: B.z0, w: B.w, h: B.h, places: ILHAS.map(I => [I, I.n]).concat([[{ x: CGATE.x, z: CGATE.z + 4 }, '⬆ Vale']]), cities: [{ c: ILHAS[0], z: 'refugio', n: 'Refúgio Suspenso', R: 16 }] };
  function paint(W, H) {
    const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), img = x.createImageData(W, H);
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const wx = B.x0 + (i + 0.5) / W * B.w, wz = B.z0 + (j + 0.5) / H * B.h, o = (j * W + i) * 4, il = ilhaDe(wx, wz), pt = PONTES.find(p => segD(wx, wz, p.A.x, p.A.z, p.B.x, p.B.z) < LARG);
      let r = 14, g = 8, b = 26; if (il >= 0) { r = 110; g = 104; b = 124; } else if (pt) { if (pt.inv) { r = 120; g = 100; b = 50; } else { r = 96; g = 90; b = 108; } } else if ((i * 7 + j * 13) % 97 === 0) { r = g = b = 200; }
      img.data[o] = r; img.data[o + 1] = g; img.data[o + 2] = b; img.data[o + 3] = 255;
    }
    x.putImageData(img, 0, 0); return c;
  }
  let painted = false;
  map.pintar = () => ensureMaps();
  function ensureMaps() { if (painted) return; painted = true; map.mm = paint(180, 144); map.base = paint(B.w, B.h); }

  // ---------------------------------------------------------------- atravessar
  function blackout() { const f = document.getElementById('tfade'); if (!f) return; f.style.transition = 'none'; f.style.opacity = 1; void f.offsetWidth; f.style.transition = 'opacity 1.2s'; requestAnimationFrame(() => requestAnimationFrame(() => { f.style.opacity = 0; })); }
  function go(to) {
    const t = to === 'cidade' ? { x: CGATE.x + 9, z: CGATE.z, face: Math.PI / 2 } : { x: VGATE_C.x, z: VGATE_C.z + 9, face: 0 };
    P.x = t.x; P.z = t.z; P.y = groundY(P.x, P.z); P.vy = 0; P.face = t.face; camS.x = P.x; camS.z = P.z; camS.y = P.y; camS.yaw = P.face + Math.PI; camS.dist = Math.min(camS.dist, 12); camS.cur = 6;
    if (typeof AUTO !== 'undefined') { AUTO.cx = P.x; AUTO.cz = P.z; AUTO.chk = 0; AUTO.tgT = 0; }
    blackout(); Audio8.sfx('warp');
    if (to === 'cidade') { if (!P.cidadeSeen) { P.cidadeSeen = 1; log('🌌 A queda não terminava. Então a luz revelou uma forma colossal: <i>"uma cidade suspensa no vazio, de torres quebradas, pontes que atravessavam o nada e cristais enormes presos às construções por raízes."</i> <b>Nós é que não estamos mais no Reino.</b>', 'gold'); } }
    else log('A luz te puxa para cima: você voltou à <b>Ponte dos Mortos</b>.', 'sys');
  }
  let dentro = false, armada = true, cool = 0;
  const m4 = new THREE.Matrix4(), v3 = new THREE.Vector3(), q4 = new THREE.Quaternion(), s3 = new THREE.Vector3(), eu = new THREE.Euler(), corP = new THREE.Color();
  function update(dt) {
    cool -= dt;
    const v = inCidade(P.x, P.z); if (v !== dentro) { dentro = v; G.visible = v; if (v) ensureMaps(); }
    if (v || inVale(P.x, P.z)) acende();
    const dQ = Math.hypot(P.x - VGATE_C.x, P.z - VGATE_C.z), dS = Math.hypot(P.x - CGATE.x, P.z - CGATE.z);
    if (!armada && (v ? dS : dQ) > 6) armada = true;
    if (!P.dead && cool <= 0 && armada) {
      if (!v && inVale(P.x, P.z) && dQ < 2.4) { if (P.lv < 68) { if (typeof autoStop === 'function') autoStop(''); log('🌌 O abismo te devolve para a ponte. <b>A Cidade Submersa é para o nível 70</b> (a partir do 68).', 'bad'); P.z += 3; cool = 1.5; } else { if (!portalTravado()) { cool = 1.5; armada = false; go('cidade'); return; } } }
      if (v && dS < 2.6) { if (!portalTravado()) { cool = 1.5; armada = false; go('vale'); return; } }
    }
    if (!v) return;
    TEMPO.value = time;
    /* o caminho invisível aparece sob os pés, em onda */
    if (Math.abs(P.z - ILHAS[4].z) < 26) { degraus.forEach(([x, z, d], i) => { const dd = Math.hypot(P.x - x, P.z - z), k = Math.max(0, Math.min(1, (8 - dd) / 4.5)) * (0.72 + 0.28 * Math.sin(time * 3 - dd * 1.3)); placas.setColorAt(i, corP.setRGB(1.0 * k, 0.8 * k, 0.42 * k)); }); placas.instanceColor.needsUpdate = true; }
    for (const l of lanternas) l.material.opacity = 0.6 + Math.sin(time * 4 + l.position.x) * 0.2;
    for (const b of brilhosCristal) b.material.opacity = 0.28 + Math.sin(time * 1.5 + b.position.z) * 0.1;
for (const E of escombros) { E.L.forEach((o, i) => { m4.compose(v3.set(o.x, o.y + Math.sin(time * o.v + o.r) * 1.2, o.z), q4.setFromEuler(eu.set(time * o.v * 0.3, o.r + time * o.v * 0.2, o.r)), s3.set(o.s, o.s, o.s)); E.im.setMatrixAt(i, m4); }); E.im.instanceMatrix.needsUpdate = true; }
    /* a sombra gigantesca: vai, e volta mais perto */
    const S = sombra; if (S.u <= 0) { if ((S.t -= dt) <= 0) { S.u = 0.0001; S.y = S.sent > 0 ? -50 : -33; S.giro = rand(-0.5, 0.5); S.cx = P.x; S.cz = P.z; if (S.sent < 0 && !S.dito) { S.dito = true; log('🌑 <i>Lá embaixo, alguma coisa se moveu. Uma sombra gigantesca passou pela escuridão e voltou, mais próxima.</i>', 'sys'); } } }
    else { S.u += dt / 15; if (S.u >= 1) { S.u = 0; S.t = S.sent > 0 ? 5 : rand(35, 70); S.sent = -S.sent; S.im.visible = false; S.olhos.forEach(e => { e.position.y = -99; }); } else { S.im.visible = true; const X = (S.u * 2 - 1) * 210 * S.sent, cg = Math.cos(S.giro), sg = Math.sin(S.giro); for (let i = 0; i < S.n; i++) { const w = i / (S.n - 1), x = X - S.sent * i * 4.4, z = Math.sin(x * 0.035 + time * 0.5) * 13, k = (i === 0 ? 6.2 : 8.2 * Math.pow(1 - w, 0.62) + 0.5) * (1 + 0.05 * Math.sin(i * 1.9)), y = S.y + Math.sin(x * 0.05 + time * 0.4) * 3; m4.compose(v3.set(S.cx + x * cg - z * sg, y, S.cz + x * sg + z * cg), q4.identity(), s3.set(k * 1.25, k * 0.72, k)); S.im.setMatrixAt(i, m4); if (i === 0) S.olhos.forEach((e, q) => { const ex = x + S.sent * 4.6, ez = z + (q ? 2.7 : -2.7); e.position.set(S.cx + ex * cg - ez * sg, y + 3.2, S.cz + ex * sg + ez * cg); }); } S.im.instanceMatrix.needsUpdate = true; } }
  }
  return { update, map, G, sombra, get dentro() { return dentro; } };
})();
