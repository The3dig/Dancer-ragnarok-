// =====================================================================
//  Vale dos Mortos e Ponte dos Mortos — livro I, cap. 8.
//  "Desceram para um vale coberto de névoa. Não havia árvores nem pedras,
//  apenas milhares de pequenos montes espalhados pelo terreno. Túmulos."
//  A névoa sobe até a cintura, mãos pálidas saem da terra, vozes chamam
//  (o vale se alimenta de lembranças), uma mulher de vestido branco e sem
//  olhos diz "Você prometeu voltar". No céu, uma faixa escura atravessa o
//  horizonte como uma cicatriz. Ao norte, a Ponte dos Mortos, feita de
//  ossos, sobre o abismo — e nela, o Primeiro Guardião.
//  Mapa a leste da Floresta Morta (x > 650, z < -300), níveis 55 a 72.
//  A Vigília do Vale (o acampamento) foi criada para o jogo.
// =====================================================================
'use strict';
const Vale = (() => {
  const B = { x0: 700, z0: -880, w: 300, h: 240 };
  const CAMP = VIGIL, PX = 900, BORDA = -834, PLAT = { x: VGUARD.x, z: VGUARD.z + 1, r: 7 };
  const ROAD = [[VALE_GATE.x, VALE_GATE.z], [CAMP.x, CAMP.z], [790, -760], [840, -790], [880, -812], [PX, BORDA + 2]];
  const segD = (px, pz, ax, az, bx, bz) => { const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / (dx * dx + dz * dz))); return Math.hypot(px - ax - dx * t, pz - az - dz * t); };
  function dRoad(x, z) { let d = 1e9; for (let i = 0; i < ROAD.length - 1; i++) d = Math.min(d, segD(x, z, ROAD[i][0], ROAD[i][1], ROAD[i + 1][0], ROAD[i + 1][1])); return d; }
  const naPonte = (x, z) => z < BORDA + 1 && Math.abs(x - PX) < 1.9;
  const naPlat = (x, z) => Math.hypot(x - PLAT.x, z - PLAT.z) < PLAT.r;

  // ---------------------------------------------------------------- relevo: vale em tigela, abismo ao norte
  function h(x, z) {
    if (z < BORDA) return naPonte(x, z) || naPlat(x, z) ? 0.6 : -32;
    let b = Math.sin(x * 0.045) * Math.cos(z * 0.05) * 1.6 + Math.sin(x * 0.13 + z * 0.09) * 0.4 + 0.4;
    b *= smooth(3, 8, dRoad(x, z));
    b = lerp(b, 0.4, 1 - smooth(14, 22, Math.hypot(x - CAMP.x, z - CAMP.z)));
    b += 6 * smooth(30, 0, Math.min(x - B.x0, B.x0 + B.w - x, z - B.z0, B.z0 + B.h - z) - 10) * (z > BORDA + 6 ? 1 : 0);   // morros nas bordas
    b = lerp(b, 0.5, 1 - smooth(2, 8, z - BORDA));                                          // a beira do abismo é plana
    const e = Math.max(B.x0 + 8 - x, x - (B.x0 + B.w - 8), z - (B.z0 + B.h - 8), 0);
    return b + e * 1.6;
  }
  function out(x, z, r = 0.45) {
    if (x < B.x0 + 4 + r || x > B.x0 + B.w - 4 - r || z < B.z0 + 4 + r || z > B.z0 + B.h - 4 - r) return true;
    if (z < BORDA + r) { if (naPlat(x, z) && Math.hypot(x - PLAT.x, z - PLAT.z) < PLAT.r - r) return false; return !(Math.abs(x - PX) < 1.9 - r); }
    return false;
  }
  function zona(x, z) { if (Math.hypot(x - CAMP.x, z - CAMP.z) < 16) return 'vigilia'; if (z < BORDA + 4) return 'ponte'; return 'vale'; }
  VALE_H = h; VALE_OUT = out; VALE_ZONA = zona;

  function mix(x, z, y) {
    /* 23/12: terra fria e cinzenta, com manchas úmidas; nada de grama (no livro não há árvore nem pedra) */
    const n = Math.sin(x * 0.7) * Math.cos(z * 0.6) * 0.05 + Math.sin(x * 0.21 + z * 0.17) * 0.06 + Math.sin(x * 0.067 - z * 0.091) * 0.07;
    const q0 = 1 + n * 1.6, t = [0.95 * q0, 1.45 * q0, 2.45 * q0], w = [1, 0, 0, 0], e = smooth(5.2, 2.2, dRoad(x, z) + Math.sin(x * 1.1 + z * 0.7) * 0.6);
    t[0] = lerp(t[0], 1.4, e); t[1] = lerp(t[1], 1.95, e); t[2] = lerp(t[2], 2.6, e);   /* a foto da terra é bem laranja: aqui ela vira cinza */
    const c = 1 - smooth(11, 17, Math.hypot(x - CAMP.x, z - CAMP.z) + Math.sin(x * 0.9) * Math.cos(z * 0.8) * 1.2); t[0] = lerp(t[0], 1.3, c); t[1] = lerp(t[1], 1.6, c); t[2] = lerp(t[2], 1.9, c);
    if (z < BORDA + 5) { const q = 1 - smooth(1, 5, z - BORDA); w[3] = 0.85 * q; for (let i = 0; i < 3; i++) t[i] = lerp(t[i], [0.5, 0.5, 0.6][i], q); }
    return { t, w };
  }

  const G = new THREE.Group(); G.visible = false; scene.add(G);
  const ctex = (w, hh, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = hh; draw(c.getContext('2d'), w, hh); const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; return t; };
  const GLOW = ctex(64, 64, g => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.3, 'rgba(255,255,255,.5)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
  const brilho = (x, y, z, cor, s, op = 0.5) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: cor, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: op, toneMapped: false })); m.position.set(x, y, z); m.scale.setScalar(s); G.add(m); return m; };
  const TEMPO = { value: 0 };

  // chão
  (function terreno() {
    const geo = new THREE.PlaneGeometry(B.w, B.h, TOUCH ? 150 : 220, TOUCH ? 120 : 176); geo.rotateX(-Math.PI / 2); geo.translate(B.x0 + B.w / 2, 0, B.z0 + B.h / 2);
    const pos = geo.attributes.position, col = new Float32Array(pos.count * 3), wts = new Float32Array(pos.count * 4);
    for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), z = pos.getZ(i), y = z < BORDA ? -32 : h(x, z); pos.setY(i, y);   /* a ponte e a plataforma têm piso próprio */ const m = mix(x, z, y); col.set(m.t, i * 3); wts.set(m.w, i * 4); }
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.setAttribute('aW', new THREE.BufferAttribute(wts, 4)); geo.computeVertexNormals();
    G.add(fatias(new THREE.Mesh(geo, window.TERRAIN_MAT || new THREE.MeshLambertMaterial({ vertexColors: true })), 6, 4));   /* o chão em pedaços: game3d.js */
    /* o abismo é um mar de névoa que gira devagar */
    const mar = new THREE.Mesh(new THREE.PlaneGeometry(620, 330).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ uniforms: { tD: { value: DETAIL }, t: TEMPO, hor: skyMat.uniforms.horizon },
      vertexShader: 'varying vec2 vW; varying float vL; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xz; vec4 v = viewMatrix * w; vL = -v.z; gl_Position = projectionMatrix * v; }',
      fragmentShader: `uniform sampler2D tD; uniform float t; uniform vec3 hor; varying vec2 vW; varying float vL;
        void main(){ vec2 u = vW * .011; float a = texture2D(tD, u + vec2(t * .0035, t * .002)).r; u += (a - .5) * .22; float b = texture2D(tD, u * 2.3 - vec2(t * .005, -t * .003)).r, c = texture2D(tD, u * 5.7 + vec2(-t * .004, t * .006)).r;
          float n = smoothstep(.55, 1.5, a * .8 + b * .7 + c * .35); vec3 cor = mix(hor * .16 + vec3(.004, .002, .012), hor * 1.12, n); cor += vec3(.16, .05, .24) * hor * smoothstep(.62, .3, b) * 1.6;
          gl_FragColor = vec4(mix(cor, hor, smoothstep(60., 210., vL)), 1.);
          #include <tonemapping_fragment>
          #include <encodings_fragment>
        }` })); mar.position.set(B.x0 + B.w / 2, -9, BORDA - 158); G.add(mar);
  })();

  // ---------------------------------------------------------------- túmulos: "milhares de pequenos montes"
  /* cada monte é feito do mesmo chão (mesmo material do terreno); juntos por quadra, para o celular só desenhar os de perto */
  const ALTO_MONTE = .46, QUADRAS = [], MARCOS = [], rdT = Pintura3D.sorteio(88);
  (function tumulos() {
    const formas = [0, 1, 2, 3, 4, 5].map(ValeMortos.monte), esp = TOUCH ? 3.35 : 2.9, CEL = 34, cel = new Map();
    for (let i = 0, nx = Math.floor((B.w - 42) / esp); i < nx; i++) for (let j = 0, nz = Math.floor((B.z0 + B.h - 13 - (BORDA + 9)) / (esp * 0.92)); j < nz; j++) {
      const x = B.x0 + 30 + (i + 0.5 + (rdT() - 0.5) * 0.55) * esp, z = BORDA + 9 + (j + 0.5 + (rdT() - 0.5) * 0.5) * esp * 0.92, q = { x, z, ry: (rdT() - 0.5) * 0.55, s: 0.72 + rdT() * 0.5, v: Math.floor(rdT() * 6), a: rdT() };
      if (dRoad(x, z) < 3.7 || Math.hypot(x - CAMP.x, z - CAMP.z) < 21 || (Math.abs(x - PX) < 7 && z < BORDA + 16) || rdT() < 0.08) continue;
      const k = Math.floor(x / CEL) + ',' + Math.floor(z / CEL); if (!cel.has(k)) cel.set(k, []); cel.get(k).push(q);
      const perto = dRoad(x, z); if (rdT() < (perto < 9 ? 0.3 : perto < 24 ? 0.09 : 0.045) && MARCOS.every(m => Math.hypot(m.x - x, m.z - z) > 5)) MARCOS.push({ ...q, tipo: MARCOS.length % 8 });
    }
    for (const L of cel.values()) {
      const n = L.reduce((a, q) => a + formas[q.v].n, 0), pos = new Float32Array(n * 3), nor = new Int8Array(n * 4), cor = new Float32Array(n * 3), aW = new Uint8Array(n * 4), ind = []; let b = 0;
      for (const q of L) { const F = formas[q.v], c = Math.cos(q.ry), s = Math.sin(q.ry), sx = 0.92 * q.s, sy = ALTO_MONTE * q.s * (0.8 + q.a * 0.5), sz = 1.55 * q.s, tom = 0.86 + q.a * 0.3;
        for (let i = 0; i < F.n; i++) { const lx = F.pos[i * 3] * sx, ly = F.pos[i * 3 + 1], lz = F.pos[i * 3 + 2] * sz, x = q.x + lx * c + lz * s, z = q.z - lx * s + lz * c, j = b + i; pos[j * 3] = x; pos[j * 3 + 1] = h(x, z) + ly * sy; pos[j * 3 + 2] = z;
          const k = tom * (0.38 + 0.92 * Math.min(1, Math.max(0, ly) * 1.35)); cor[j * 3] = 1.35 * k; cor[j * 3 + 1] = 1.95 * k; cor[j * 3 + 2] = 2.9 * k; aW[j * 4] = 255; }
        for (const i of F.ind) ind.push(b + i); b += F.n; }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(n > 65535 ? new THREE.Uint32BufferAttribute(ind, 1) : new THREE.Uint16BufferAttribute(ind, 1)); g.computeVertexNormals(); const N = g.attributes.normal; for (let i = 0; i < n; i++) { nor[i * 4] = N.getX(i) * 127; nor[i * 4 + 1] = N.getY(i) * 127; nor[i * 4 + 2] = N.getZ(i) * 127; } g.setAttribute('normal', new THREE.BufferAttribute(nor, 4, true));
      g.setAttribute('color', new THREE.BufferAttribute(cor, 3)); g.setAttribute('aW', new THREE.BufferAttribute(aW, 4, true)); g.computeBoundingSphere(); const m = new THREE.Mesh(g, window.TERRAIN_MAT); m.receiveShadow = true; m.castShadow = false; G.add(m); QUADRAS.push({ m, x: g.boundingSphere.center.x, z: g.boundingSphere.center.z, r: g.boundingSphere.radius });
    }
    /* 01/01 (foto do Rone: o herói enterrado até a cintura): os montes eram só desenho. O chão agora sobe junto: cada pedaço de 3 m sabe quais montes tem perto */
    const PERTO = new Map(); for (const L of cel.values()) for (const q of L) { const k = Math.floor(q.x / 3) + ',' + Math.floor(q.z / 3); if (!PERTO.has(k)) PERTO.set(k, []); PERTO.get(k).push({ x: q.x, z: q.z, c: Math.cos(q.ry), s: Math.sin(q.ry), sx: .92 * q.s, sy: ALTO_MONTE * q.s * (.8 + q.a * .5), sz: 1.55 * q.s }); }
    const monte = (x, z) => { let y = 0; const i = Math.floor(x / 3), j = Math.floor(z / 3); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const L = PERTO.get((i + a) + ',' + (j + b)); if (L) for (const q of L) { const dx = x - q.x, dz = z - q.z, lx = (dx * q.c - dz * q.s) / q.sx, lz = (dx * q.s + dz * q.c) / q.sz, r2 = lx * lx + lz * lz; if (r2 < 1) y = Math.max(y, Math.pow(1 - r2, 1.15) * q.sy); } } return y; };
    VALE_H = (x, z) => h(x, z) + (z > BORDA + 4 ? monte(x, z) : 0);
    /* o que ficou em cima de alguns: estaca com pano, espada e elmo, escudo, velas e flores, brinquedos, lampião, coroa, cajado */
    for (const q of MARCOS) { const m = ValeMortos.peca('marco', q.tipo, [1.2, 2, 1.2]); m.position.set(q.x, h(q.x, q.z) + 0.34 * q.s, q.z); m.rotation.y = q.ry + (q.a - 0.5) * 0.8; m.rotation.z = (q.a - 0.5) * 0.16; m.scale.setScalar(0.9 + q.a * 0.25); G.add(m); if (q.tipo === 5) brilho(q.x + 0.45, h(q.x, q.z) + 1.75, q.z, 0x7ad0ff, 1.5, 0.45); if (q.tipo === 3) brilho(q.x, h(q.x, q.z) + 0.85, q.z, 0xffb060, 1.3, 0.4); }
    /* capim seco nas beiradas da estrada e entre os montes */
    const nC = TOUCH ? 190 : 420, L = [[], [], []]; for (let i = 0; i < 4000 && L[0].length + L[1].length + L[2].length < nC; i++) { const x = B.x0 + 12 + rdT() * (B.w - 26), z = BORDA + 3 + rdT() * (B.z0 + B.h - BORDA - 16), d = dRoad(x, z); if (d < 2.6 || (d > 7 && rdT() < 0.72) || Math.hypot(x - CAMP.x, z - CAMP.z) < 13) continue; L[i % 3].push([x, z]); }
    const tr = new THREE.Object3D(); L.forEach((l, v) => { const im = new THREE.InstancedMesh(ValeMortos.forma('capim', v), Pintura3D.LITM, l.length); im.frustumCulled = false; im.castShadow = false; im.receiveShadow = true; l.forEach(([x, z], i) => { tr.position.set(x, h(x, z), z); tr.rotation.set(0, rdT() * 6, 0); tr.scale.setScalar(0.8 + rdT() * 0.9); tr.updateMatrix(); im.setMatrixAt(i, tr.matrix); }); G.add(im); });
  })();

  // ---------------------------------------------------------------- névoa até a cintura: lençóis que acompanham o relevo em volta do jogador
  const nevoa = (() => {
    const N = TOUCH ? 22 : 30, R = TOUCH ? 34 : 42, Y = TOUCH ? [0.42, 0.98] : [0.34, 0.74, 1.18], n1 = N + 1, nV = n1 * n1, pos = new Float32Array(nV * Y.length * 3), aD = new Float32Array(nV * Y.length * 2), ind = [], cel = 2 * R / N, H = new Float32Array(nV), D = new Float32Array(nV);
    Y.forEach((_, k) => { const b = k * nV; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = b + j * n1 + i; ind.push(a, a + n1, a + 1, a + 1, a + n1, a + n1 + 1); } });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('aD', new THREE.BufferAttribute(aD, 2).setUsage(THREE.DynamicDrawUsage)); g.setIndex(ind);
    const U = { tD: { value: DETAIL }, t: TEMPO, c: { value: new THREE.Vector2() }, hor: skyMat.uniforms.horizon, grito: { value: 0 } };
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, side: THREE.DoubleSide,
      vertexShader: 'attribute vec2 aD; uniform vec2 c; uniform float t; varying vec2 vW; varying vec2 vD; varying float vR; void main(){ vec3 p = position; p.y += .1 * sin(p.x * .31 + t * .5) * cos(p.z * .27 - t * .37); vW = p.xz; vD = aD; vR = length(p.xz - c); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }',
      fragmentShader: `uniform sampler2D tD; uniform float t, grito; uniform vec3 hor; varying vec2 vW; varying vec2 vD; varying float vR;
        void main(){ vec2 u = vW * .021 + vD.y * .37; float a = texture2D(tD, u + vec2(t * .0075, t * .004)).r; u += (a - .5) * .16; float b = texture2D(tD, u * 2.6 - vec2(t * .011, -t * .006)).r;
          float n = .16 + .84 * smoothstep(.62, 1.16, a + b * .85 - .08 * vD.y), f = n * vD.x * (1. - smoothstep(${(R * 0.5).toFixed(1)}, ${R.toFixed(1)}, vR)) * (.62 - .1 * vD.y) * (.3 + .7 * smoothstep(1.5, 10., vR)) * (1. - .55 * grito * smoothstep(9., 2., vR));   /* perto do herói ela abre um pouco, para dar para jogar */
          gl_FragColor = vec4(hor * (1.75 + .7 * b) + .05, f);
          #include <tonemapping_fragment>
          #include <encodings_fragment>
        }` })); m.frustumCulled = false; m.renderOrder = 3; G.add(m); let gx = 1e9, gz = 1e9;
    return { m, U, poe() { U.c.value.set(P.x, P.z); const x0 = Math.round(P.x / cel) * cel, z0 = Math.round(P.z / cel) * cel; if (x0 === gx && z0 === gz) return; gx = x0; gz = z0;
      for (let j = 0; j < n1; j++) for (let i = 0; i < n1; i++) { const x = x0 + i * cel - R, z = z0 + j * cel - R, k = j * n1 + i, f = smooth(0, -5, z - BORDA); H[k] = lerp(z < BORDA + 0.5 ? 0.5 : h(x, z), -2.6, f); D[k] = smooth(12, 30, Math.hypot(x - CAMP.x, z - CAMP.z)) * lerp(1, 0.8, f); }
      Y.forEach((y, k) => { for (let i = 0; i < nV; i++) { const q = (k * nV + i) * 3; pos[q] = x0 + (i % n1) * cel - R; pos[q + 1] = H[i] + y; pos[q + 2] = z0 + Math.floor(i / n1) * cel - R; aD[(k * nV + i) * 2] = D[i]; aD[(k * nV + i) * 2 + 1] = k; } }); g.attributes.position.needsUpdate = true; g.attributes.aD.needsUpdate = true; } };
  })();

  // ---------------------------------------------------------------- mãos: saem da terra, somem quando você chega perto; "então todas apontaram para o norte"
  const maos = (() => {
    const n = TOUCH ? 16 : 26, F = [ValeMortos.forma('mao', 0), ValeMortos.forma('mao', 1)], im = F.map(g => { const m = new THREE.InstancedMesh(g, Pintura3D.LITM, n + 22); m.frustumCulled = false; m.castShadow = false; m.receiveShadow = false; m.count = n + 22; G.add(m); return m; });
    /* fixas: ao longo da estrada, apontando o caminho da ponte */
    const L = []; for (let k = 0, i = 1; i < ROAD.length - 1; i++) { const [ax, az] = ROAD[i], [bx, bz] = ROAD[i + 1], c = Math.hypot(bx - ax, bz - az); for (let d = i === 1 ? 22 : 5; d < c - 3; d += 8.5, k++) { const s = k % 2 ? 1 : -1, x = ax + (bx - ax) * d / c - (bz - az) / c * s * 3.3, z = az + (bz - az) * d / c + (bx - ax) / c * s * 3.3; if (L.length < 22) L.push({ x, z, fixa: true, s: 1 + (k % 3) * 0.14, ry: Math.atan2(-(PX - x), -(BORDA - z)), k: 0, f: k * 1.7, tp: 1 }); } }
    while (L.length < n + 22) L.push({ x: 0, z: 0, s: 1, ry: 0, k: 0, f: rand(0, 6), tp: 0, t: rand(0, 4), fase: 0 });
    const o = new THREE.Object3D(); let grito = 0, espera = 0;
    return { L, im, grita() { if (espera > 0) return; espera = 16; grito = 5; for (const q of L) if (!q.fixa) { this.nasce(q, 3, 15); q.t = 0; q.fase = 1; q.k = 0; q.tp = 1; q.ry = Math.atan2(-(PX - q.x), -(BORDA - q.z)); } },
      nasce(q, r0, r1) { for (let i = 0; i < 6; i++) { const a = rand(0, TAU), r = rand(r0, r1), x = P.x + Math.cos(a) * r, z = P.z + Math.sin(a) * r; q.x = x; q.z = z; q.ok = z > BORDA + 3 && x > B.x0 + 24 && !out(x, z) && dRoad(x, z) > 1.6 && Math.hypot(x - CAMP.x, z - CAMP.z) > 19; if (q.ok) break; } q.s = rand(0.85, 1.3); q.ry = rand(0, TAU); q.f = rand(0, 6); q.tp = 0; },
      update(dt, t) { grito = Math.max(0, grito - dt); espera = Math.max(0, espera - dt); nevoa.U.grito.value += ((grito > 0 ? 1 : 0) - nevoa.U.grito.value) * Math.min(1, dt * 4);
        const quantas = [0, 0]; L.forEach(q => { const d = Math.hypot(q.x - P.x, q.z - P.z); let alvo;
          if (q.fixa) alvo = d < 1.7 ? 0 : 1; else { q.t -= dt; if (q.fase === 0 && q.t <= 0) { this.nasce(q, 6, 24); q.fase = 1; q.t = rand(4, 11); q.k = 0; } else if (q.fase === 1 && ((q.t <= 0 && !(grito > 0 && q.tp)) || (d < 2.4 && !grito) || d > 32)) { q.fase = 2; } else if (q.fase === 2 && q.k < 0.02) { q.fase = 0; q.t = rand(0.3, 5); } alvo = q.fase === 1 && q.ok ? 1 : 0; }
          q.k += (alvo - q.k) * Math.min(1, dt * (alvo ? 2.6 : 5)); if (q.k > 0.015 && d < 60) { o.position.set(q.x, h(q.x, q.z) - (1 - q.k) * 0.95 * q.s, q.z); o.scale.setScalar(q.s); o.rotation.set(Math.sin(t * 1.3 + q.f) * 0.1, q.ry + Math.sin(t * 0.7 + q.f) * (q.tp ? 0.07 : 0.3), Math.cos(t * 1.1 + q.f) * 0.1); o.updateMatrix(); im[q.tp].setMatrixAt(quantas[q.tp]++, o.matrix); } }); im[0].count = quantas[0]; im[1].count = quantas[1]; im[0].instanceMatrix.needsUpdate = im[1].instanceMatrix.needsUpdate = true; } };
  })();

  // ---------------------------------------------------------------- vultos: silhuetas que a névoa mostra e esconde; e as sombras debaixo da ponte
  const VT = ValeMortos.vultos(), quadro = (v, w, hh) => { const g = new THREE.PlaneGeometry(w, hh).translate(0, hh / 2, 0), u = g.attributes.uv; for (let i = 0; i < 4; i++) u.setX(i, (v + u.getX(i)) / 4); return g; };
  const vultos = [0, 1, 2, 3].map(v => { const m = new THREE.Mesh(quadro(v, 1.35, 2.7), new THREE.MeshBasicMaterial({ map: VT, color: 0xdfe8f4, transparent: true, opacity: 0, depthWrite: false })); m.visible = false; m.renderOrder = 2; G.add(m); return { m, v, t: 6 + v * 7, vida: 0, x: 0, z: 0 }; });
  const FALAS = ['— Você prometeu voltar.', '— Filho...', '— Está frio aqui embaixo...', '— Quem ainda lembra do meu nome?']; let falaT = 0;
  const multidao = (() => { const g = new THREE.Group(), o = new THREE.Object3D(), olhos = [], n = TOUCH ? 26 : 40; [0, 1, 2, 3].forEach(v => { const im = new THREE.InstancedMesh(quadro(v, 2.0, 4.0), new THREE.MeshBasicMaterial({ map: VT, color: 0x0d0a14, transparent: true, opacity: 0.86, depthWrite: false, side: THREE.DoubleSide }), n); im.frustumCulled = false; im.renderOrder = 1;
      for (let i = 0; i < n; i++) { const s = rdT() < 0.5 ? -1 : 1, x = PX + s * (6.5 + Math.pow(rdT(), 1.4) * 46), z = BORDA - 7 - rdT() * 66, k = 1 + rdT() * 0.9, y = -10.4 + rdT() * 1.2, ry = Math.atan2(PX - x, (BORDA - 18) - z) + (rdT() - 0.5) * 0.5; o.position.set(x, y, z); o.rotation.set(0, ry, 0); o.scale.setScalar(k); o.updateMatrix(); im.setMatrixAt(i, o.matrix); const al = [2.96, 2.53, 3.02, 2.96][v] * k, c = Math.cos(ry), s2 = Math.sin(ry); for (const q of [-0.09, 0.09]) olhos.push(x + c * q * k + s2 * 0.06, y + al, z - s2 * q * k + c * 0.06); } g.add(im); });
    const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.Float32BufferAttribute(olhos, 3)); const pt = new THREE.Points(pg, new THREE.PointsMaterial({ map: GLOW, color: 0xffd27a, size: 0.42, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); pt.frustumCulled = false; pt.renderOrder = 2; g.add(pt); g.visible = false; G.add(g); return { g, pt }; })();

  // ---------------------------------------------------------------- serra em volta, com os sete sinos ("o som vem das próprias montanhas"). Seis já tocaram; o sétimo, no norte, está mudo
  const serras = [], sinos = [];
  (function montanhas() {
    const cx = B.x0 + B.w / 2, cz = B.z0 + B.h / 2, fr = (x, s) => { const i = Math.floor(x), f = x - i, r = n => { const q = Math.sin(n * 127.1 + s * 311.7) * 43758.5453; return q - Math.floor(q); }; return r(i) + (r(i + 1) - r(i)) * f; };
    for (const [fora, hb, hv, n, sem, tom] of [[150, 30, 44, 150, 3, 0.8], [104, 16, 34, 170, 7, 0.58], [74, 7, 19, 190, 11, 0.4]]) {
      const P2 = [], C = [], I = [], m1 = 5; for (let i = 0; i <= n; i++) { const a = i % n / n * TAU, u = i % n, pico = Math.pow(fr(u * 0.16, sem), 1.3) * 0.62 + fr(u * 0.43, sem + 1) * 0.26 + fr(u * 0.97, sem + 2) * 0.12, norte = 1 - 0.42 * Math.pow(Math.max(0, -Math.sin(a)), 3), alt = (hb + hv * pico) * norte;
        for (let j = 0; j < m1; j++) { const f = [0, 0.3, 0.55, 0.8, 1][j], q = (fr(u * 1.7 + j * 9, sem + 5) - 0.5), r = 1 - f * 0.05 + q * 0.02 * (j ? 1 : 0); P2.push(cx + Math.cos(a) * (B.w / 2 + fora) * r, -30 + (alt + 30) * f, cz + Math.sin(a) * (B.h / 2 + fora) * r); const k = 1 - (1 - tom) * Math.pow(f, 0.8) + q * 0.1 * f; C.push(k, k * (1 - 0.02 * f), k * (1 + 0.05 * f)); } }
      for (let i = 0; i < n; i++) for (let j = 0; j < m1 - 1; j++) { const a = i * m1 + j, b = a + m1; I.push(a, a + 1, b, b, a + 1, b + 1); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P2, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, fog: false })); m.frustumCulled = false; m.renderOrder = -0.5; G.add(m); serras.push(m);
    }
    const pinta = (g, f) => { const p = g.attributes.position, n = g.attributes.normal, c = []; for (let i = 0; i < p.count; i++) { const k = f(p.getX(i), p.getY(i), p.getZ(i), n.getX(i), n.getY(i), n.getZ(i)); c.push(k, k, k * 1.04); } g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); return g; };
    const { afila, torno } = Pintura3D, gA = [-1, 1].map(s => pinta(afila([[s * 17, -34, 0], [s * 15, -8, 1], [s * 13.5, 9, 0], [s * 8.5, 20, -1], [-s * 1.5, 24.5, 0]], 8.5, 2.6, 22, 8, t => 1 + 0.16 * Math.sin(t * 31 + s) + 0.09 * Math.sin(t * 67)), (x, y, z, nx, ny) => 0.42 + 0.14 * ny + 0.1 * nx + 0.5 * smooth(0, -30, y))), gS = pinta(torno([[0, 0], [2.4, -0.4], [4.2, -2.4], [5.0, -7], [6.0, -11.5], [8.2, -15.4], [8.4, -16.6], [7.4, -16.2], [0, -12]], 26), (x, y, z, nx, ny, nz) => 0.36 + 0.2 * ny + 0.16 * nx + 0.12 * nz + (Math.abs(y + 11.5) < 0.6 || Math.abs(y + 2.4) < 0.5 ? 0.14 : 0));
    [-1.28, -0.86, -0.46, 0, 0.46, 0.86, 1.28].forEach((da, i) => { const a = -Math.PI / 2 + 0.17 + da * 1.05, mudo7 = i === 3, k = mudo7 ? 1.3 : 0.9 + (i % 2) * 0.14, g = new THREE.Group(), mA = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, side: THREE.DoubleSide }), mS = mA.clone(); g.position.set(cx + Math.cos(a) * (B.w / 2 + 88), 8 + (i % 3) * 3, cz + Math.sin(a) * (B.h / 2 + 88)); g.rotation.y = Math.atan2(PX - 40 - g.position.x, -770 - g.position.z); g.scale.setScalar(k); for (const q of gA) { const m = new THREE.Mesh(q, mA); m.renderOrder = -0.4; g.add(m); } const s = new THREE.Mesh(gS, mS); s.position.y = 19; s.renderOrder = -0.35; g.add(s); G.add(g); sinos.push({ g, s, mA, mS, t: 0, mudo: mudo7 }); });
  })();

  // ---------------------------------------------------------------- a Ponte dos Mortos: a espinha de um bicho colossal, com o crânio de portão
  (function ponte() {
    const L = BORDA - (PLAT.z + PLAT.r - 0.6), poe = (nome, x, y, z, ry, lim, ...r) => { const m = ValeMortos.peca(nome, r[0] || 0, lim, ...r); m.position.set(x, y, z); m.rotation.y = ry; G.add(m); return m; };
    poe('cranio', PX, 0.42, BORDA + 0.6, 0, [14, 12, 14]); for (const [z, x, r] of [[1.4, 3.45, 0.95], [3, 3.35, 0.75], [4.6, 3.2, 0.7], [6.2, 3.05, 0.65], [7.8, 2.95, 0.6], [9.6, 2.75, 0.55], [10.9, 3.2, 0.5]]) for (const s of [-1, 1]) addOb(PX + s * x, BORDA + 0.6 + z, r);
    poe('ponte', PX, 0.6, BORDA + 0.2, 0, [8, 8, L], L); poe('plataforma', PLAT.x, 0.6, PLAT.z, 0, [18, 12, 18], PLAT.r); for (let i = -1; i <= 1; i++) poe('beira', B.x0 + B.w / 2 + i * 100, 0.52, BORDA, 0, [102, 27, 8], 103);
    brilho(PLAT.x, 3, PLAT.z, 0xffe0a0, 6, 0.25);
  })();

  // ---------------------------------------------------------------- a Vigília do Vale: paliçada, tendas, lampiões, a carroça da coveira e o sino
  const lanternas = [], sino = {}, fogos = [];
  (function vigilia() {
    const y0 = h(CAMP.x, CAMP.z), poe = (nome, v, x, z, ry, lim, k = 1, ...r) => { const m = ValeMortos.peca(nome, v, lim, ...r); m.position.set(x, h(x, z), z); m.rotation.y = ry; m.scale.setScalar(k); G.add(m); return m; };
    for (let k = 0; k < 64; k++) { const a = k / 64 * TAU; if (Math.abs(Math.atan2(Math.sin(a + Math.PI / 2), Math.cos(a + Math.PI / 2))) < 0.25 || Math.abs(Math.atan2(Math.sin(a - Math.PI / 2), Math.cos(a - Math.PI / 2))) < 0.25) continue; addOb(CAMP.x + Math.sin(a) * 15, CAMP.z + Math.cos(a) * 15, 0.5); }   // portões a oeste e a leste
    for (const r of [0, -1.33, Math.PI, Math.PI - 1.33]) { const m = ValeMortos.peca('palicada', 0, [22, 4, 22], 15, 0, 1.33); m.position.set(CAMP.x, y0 - 0.05, CAMP.z); m.rotation.y = r; G.add(m); }
    for (const s of [-1, 1]) { poe('porta', 0, CAMP.x + s * 15, CAMP.z, s * Math.PI / 2, [8, 5, 1.4]); for (const q of [-1, 1]) addOb(CAMP.x + s * 15, CAMP.z + q * 3.1, 0.45); }
    const lona = [0x6a6258, 0x58544e, 0x7a6a5a];
    [[-7, -8, 0.3], [8, -9, -0.5], [-9, 6, 2.4]].forEach(([dx, dz, r], i) => {
      const x = CAMP.x + dx, z = CAMP.z + dz, tg = Casas3D.peca('tendaC' + i, o => Casas3D.tenda(o, lona[i], i + 11), {}, [7, 4, 7]); tg.position.set(x, h(x, z), z); tg.rotation.y = r; G.add(tg); addOb(x, z, 2.2); });
    for (const [dx, dz, r] of [[-12.4, 2.6, 0.4], [12.4, -2.8, 3.4], [0.5, -12, 0], [0, 11.5, 2.8], [-8, 10.5, 1.2], [9.5, 9, 4]]) { const x = CAMP.x + dx, z = CAMP.z + dz; poe('lampiao', 0, x, z, r, [1, 3, 1]); addOb(x, z, 0.3); lanternas.push(brilho(x + Math.cos(r) * 0.62, h(x, z) + 2.15, z - Math.sin(r) * 0.62, 0xffc070, 2.2, 0.8)); }
    // o sino (os sete sinos do livro tocam nas montanhas; aqui a Vigília tem o seu)
    const sx = CAMP.x + 2, sz = CAMP.z + 1, sy = h(sx, sz); poe('campanario', 0, sx, sz, 0, [3, 6, 3]); const b = ValeMortos.peca('sino', 0, [1.6, 2, 1.6]); b.position.set(sx, sy + 3.5, sz); G.add(b); sino.m = b; addOb(sx, sz, 1.5);
    poe('coveira', 0, CAMP.x + 3.4, CAMP.z - 10.4, 1.35, [4, 2.6, 7]); addOb(CAMP.x + 2.2, CAMP.z - 10.6, 1.2); addOb(CAMP.x + 4.4, CAMP.z - 10.2, 1.2);
    [[23, 5.5, 0.2], [27, 6.2, 0.05], [31.5, 5.2, -0.1]].forEach(([dx, dz, r], i) => { poe('cova', i, CAMP.x + dx, CAMP.z + dz, r, [3, 2, 3]); addOb(CAMP.x + dx, CAMP.z + dz, 0.9); addOb(CAMP.x + dx + 1.3, CAMP.z + dz, 0.8); });
    const fx = CAMP.x - 3.4, fz = CAMP.z - 7.4, f = Casas3D.peca('fogueira', o => Casas3D.fogueira(o), {}, [2, 1, 2]); f.position.set(fx, h(fx, fz), fz); G.add(f); addOb(fx, fz, 0.8); fogos.push([fx, h(fx, fz) + 0.15, fz, 0xff8a28, 1.4, 1.5, 0]);
    const luz = new LuzP(0xffb060, 1.2, 30); luz.position.set(CAMP.x, y0 + 4, CAMP.z); G.add(luz);
  })();

  // passagens (Floresta Morta ↔ Vale)
  if (typeof Valdora !== 'undefined' && Valdora.arch) {
    Valdora.arch(G, VALE_GATE.x - 1, VALE_GATE.z, -Math.PI / 2, '← Floresta Morta', h(VALE_GATE.x - 1, VALE_GATE.z));
    if (typeof Floresta !== 'undefined' && Floresta.G) Valdora.arch(Floresta.G, FGATE_V.x + 1, FGATE_V.z, Math.PI / 2, 'Vale dos Mortos →', groundY(FGATE_V.x + 1, FGATE_V.z));
  }

  // ---------------------------------------------------------------- mapas
  const map = { x0: B.x0, z0: B.z0, w: B.w, h: B.h, places: [[CAMP, 'Vigília do Vale'], [{ x: 850, z: -760 }, 'Túmulos'], [{ x: PX, z: BORDA - 6 }, 'Ponte dos Mortos'], [{ x: VALE_GATE.x + 4, z: VALE_GATE.z }, '← Floresta']], cities: [{ c: CAMP, z: 'vigilia', n: 'Vigília do Vale', R: 16 }] };

  // ---------------------------------------------------------------- atravessar (Floresta ↔ Vale)
  function blackout() { const f = document.getElementById('tfade'); if (!f) return; f.style.transition = 'none'; f.style.opacity = 1; void f.offsetWidth; f.style.transition = 'opacity .7s'; requestAnimationFrame(() => requestAnimationFrame(() => { f.style.opacity = 0; })); }
  function go(to) {
    const t = to === 'vale' ? { x: VALE_GATE.x + 15, z: VALE_GATE.z, face: Math.PI / 2 } : { x: FGATE_V.x - 15, z: FGATE_V.z, face: -Math.PI / 2 };
    P.x = t.x; P.z = t.z; P.y = groundY(P.x, P.z); P.vy = 0; P.face = t.face; camS.x = P.x; camS.z = P.z; camS.y = P.y; camS.yaw = P.face + Math.PI; camS.dist = Math.min(camS.dist, 12); camS.cur = 6;
    if (typeof AUTO !== 'undefined') { AUTO.cx = P.x; AUTO.cz = P.z; AUTO.chk = 0; AUTO.tgT = 0; }
    blackout(); Audio8.sfx('warp');
    if (to === 'vale') { if (!P.valeSeen) { P.valeSeen = 1; log('🌫️ <i>"Desceram para um vale coberto de névoa. Não havia árvores nem pedras, apenas milhares de pequenos montes espalhados pelo terreno. Túmulos."</i> <b>Não responda às vozes.</b>', 'gold'); } }
    else log('Você voltou à <b>Floresta Morta</b>.', 'sys');
  }
  let dentro = false, armada = true, cool = 0, sinoT = 20, monteT = 12, quadT = 0;
  function update(dt) {
    cool -= dt;
    const v = inVale(P.x, P.z); if (v !== dentro) { dentro = v; G.visible = v; }
    const dF = Math.hypot(P.x - FGATE_V.x, P.z - FGATE_V.z), dV = Math.hypot(P.x - VALE_GATE.x, P.z - VALE_GATE.z);
    if (!armada && (v ? dV : dF) > 7) armada = true;
    if (!P.dead && cool <= 0 && armada) {
      if (!v && inFlo(P.x, P.z) && dF < 3.4) { if (P.lv < 53) { if (dF < 2) { if (typeof autoStop === 'function') autoStop(''); log('🌫️ A névoa te empurra de volta. <b>O Vale dos Mortos é para o nível 55</b> (a partir do 53).', 'bad'); P.x -= 3; } } else { if (!portalTravado()) { cool = 1.5; armada = false; go('vale'); return; } } }
      if (v && dV < 3.4) { if (!portalTravado()) { cool = 1.5; armada = false; go('floresta'); return; } }
    }
    if (!v) return;
    TEMPO.value = time;
    if (fogos.length && typeof Golpes !== 'undefined') { for (const [x, y, z, cor, w, hh, tp] of [...fogos.splice(0), [PX - 2.05, 5.35, BORDA + 4.95, 0x58c8ff, 1.0, 1.5, 0], [PX + 2.05, 5.35, BORDA + 4.95, 0x58c8ff, 1.0, 1.5, 0]]) Golpes.luz('fogo', { x, y, z, w, h: hh, cor, life: 1e9, p: [tp, 1, 1], frente: 0.1, upd: (k, d2, f) => { f.m.visible = dentro && inVale(P.x, P.z) && Math.hypot(P.x - x, P.z - z) < 70; f.u.uK.value = 0.4; } }); }
    /* só as quadras de túmulos que dá para ver através da névoa */
    if ((quadT -= dt) <= 0) { quadT = 0.4; const lim = TOUCH ? 60 : 105; for (const q of QUADRAS) q.m.visible = Math.hypot(q.x - P.x, q.z - P.z) - q.r < lim; }
    nevoa.poe(); if (P.attackAnim > 0.85 || P.cast > 0.85) maos.grita(); maos.update(dt, time);
    /* vultos */
    falaT -= dt; for (const q of vultos) { const M1 = q.m.material; if (q.vida > 0) { q.vida -= dt; const d = Math.hypot(q.x - P.x, q.z - P.z); if (d < 8.5 && q.vida > 0.7) { q.vida = 0.7; if (falaT <= 0) { falaT = 70; log('<i style="color:#cdd6ea">' + FALAS[q.v] + '</i>', 'sys'); } } M1.opacity = 0.62 * Math.min(1, q.vida / 0.7) * Math.min(1, (q.total - q.vida) / 1.6); q.m.rotation.y = camS.yaw; q.m.position.y = q.y + Math.sin(time * 0.9 + q.v) * 0.08; if (q.vida <= 0) { q.m.visible = false; q.t = rand(5, 16); } }
      else if ((q.t -= dt) <= 0) { const a = camS.yaw + Math.PI + rand(-0.75, 0.75), r = rand(15, 26); q.x = P.x + Math.sin(a) * r; q.z = P.z + Math.cos(a) * r; if (q.z < BORDA + 4 || out(q.x, q.z) || Math.hypot(q.x - CAMP.x, q.z - CAMP.z) < 24) q.t = 2; else { q.y = h(q.x, q.z) - 0.1; q.total = q.vida = rand(6, 10); q.m.position.set(q.x, q.y, q.z); q.m.visible = true; M1.opacity = 0; } } }
    multidao.g.visible = P.z < BORDA + 34; if (multidao.g.visible) { multidao.g.position.y = Math.sin(time * 0.4) * 0.5; multidao.pt.material.opacity = 0.62 + 0.3 * Math.sin(time * 1.7); }
    /* serra da cor da névoa; os sinos acendem quando tocam */
    const H1 = skyMat.uniforms.horizon.value; for (const m of serras) m.material.color.copy(H1);
    if ((monteT -= dt) <= 0) { monteT = rand(34, 70); const q = sinos[[0, 1, 2, 4, 5, 6][Math.floor(Math.random() * 6)]]; q.t = 7; Audio8.sfx('sino'); }
    for (const q of sinos) { q.t = Math.max(0, q.t - dt); const k = q.t > 0 ? Math.min(1, (7 - q.t) * 6) * Math.pow(q.t / 7, 1.4) : 0; q.s.rotation.x = q.mudo ? 0.05 : Math.sin(time * 2.4) * 0.34 * k; q.mA.color.copy(H1); q.mS.color.copy(H1).multiplyScalar(q.mudo ? 0.7 : 1); q.mS.color.r += k * 1.5; q.mS.color.g += k * 0.72; q.mS.color.b += k * 0.2; }
    for (const l of lanternas) l.material.opacity = 0.65 + Math.sin(time * 6 + l.position.x) * 0.15;
    if (sino.m) { sino.m.rotation.x = Math.sin(time * 1.2) * 0.04; if ((sinoT -= dt) <= 0) { sinoT = rand(40, 90); sino.t = 2; if (Math.hypot(P.x - CAMP.x, P.z - CAMP.z) < 60) log('🔔 <i>Ao longe, um sino tocou. Uma vez. Depois outra.</i>', 'sys'); } if (sino.t > 0) { sino.t -= dt; sino.m.rotation.x = Math.sin(time * 9) * 0.3 * sino.t / 2; } }
  }
  return { update, map, G, h, dRoad, maos, vultos, sinos, toca() { monteT = 0; }, get dentro() { return dentro; } };
})();
