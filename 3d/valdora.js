// =====================================================================
//  Valdora — mapa novo ao norte do Reino (livro I, caps. 14 e 15).
//  "A estrada até Valdora estava destruída: casas queimadas, carroças
//  abandonadas, corpos cobertos por panos, trechos inteiros tomados por
//  raízes negras." Do alto da colina, a cidade: muralhas destruídas,
//  torres queimando, criaturas nas ruas e, no centro, três espinhos
//  desenhados com sangue. Na praça, a estátua do pai com a espada.
//  Fica fora do mapa do Reino (z < -300) e se chega pela Passagem do
//  Norte, nas Areias Rubras, como os mapas ligados do Ragnarok.
//  Só o mapa onde o jogador está é desenhado (o celular agradece).
// =====================================================================
'use strict';
const Valdora = (() => {
  const B = { x0: -150, z0: -860, w: 300, h: 220 };
  const CAMP = VCAMP, HILL = VHILL, CITY = VCITY, CR = 36;
  const ROAD = [[VGATE_V.x, VGATE_V.z], [-110, -672], [-80, -697], [-45, -720], [HILL.x, HILL.z], [22, -752], [55, -775], [CITY.x, CITY.z]];
  const GATE_A = Math.atan2(55 - CITY.x, -775 - CITY.z);              // ângulo do portão da cidade (visto do centro)
  const segD = (px, pz, ax, az, bx, bz) => { const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / (dx * dx + dz * dz))); return Math.hypot(px - ax - dx * t, pz - az - dz * t); };
  function dRoad(x, z) { let d = 1e9; for (let i = 0; i < ROAD.length - 1; i++) d = Math.min(d, segD(x, z, ROAD[i][0], ROAD[i][1], ROAD[i + 1][0], ROAD[i + 1][1])); return d; }

  // ---------------------------------------------------------------- relevo
  function h(x, z) {
    let b = Math.sin(x * 0.045) * Math.cos(z * 0.052) * 2.4 + Math.sin(x * 0.12 + z * 0.08) * 0.8 + Math.cos(z * 0.15 - x * 0.05) * 0.4 + 0.6;
    b *= smooth(3, 10, dRoad(x, z));
    const dh = Math.hypot(x - HILL.x, z - HILL.z); b += 7 * Math.exp(-(dh * dh) / 400);           // a colina de onde se vê a cidade
    const dc = Math.hypot(x - CITY.x, z - CITY.z); b = lerp(b, 1.0, 1 - smooth(CR + 2, CR + 14, dc));
    const dk = Math.hypot(x - CAMP.x, z - CAMP.z); b = lerp(b, 0.6, 1 - smooth(14, 24, dk));
    const e = Math.max(B.x0 + 8 - x, x - (B.x0 + B.w - 8), B.z0 + 8 - z, (z - (B.z0 + B.h - 8)) * smooth(4, 12, Math.abs(x - VGATE_V.x)), 0);
    return b + e * 1.6;
  }
  const out = (x, z, r = 0.45) => x < B.x0 + 4 + r || x > B.x0 + B.w - 4 - r || z < B.z0 + 4 + r || z > B.z0 + B.h - 2 - r;

  // cor e mistura de texturas do chão: cinza queimado, terra na estrada, calçada na cidade, rocha na colina
  function mix(x, z, y) {
    /* 24/12: chão de cinza e terra queimada (a foto da terra é laranja: os números altos puxam para o cinza) */
    const n = 1 + Math.sin(x * 0.9) * Math.cos(z * 0.7) * 0.06 + Math.sin(x * 0.31 + z * 0.17) * 0.09, pl = smooth(0.35, 0.9, Math.sin(x * 0.083 + Math.sin(z * 0.05) * 1.7) * Math.cos(z * 0.071 - x * 0.02) + Math.sin(x * 0.21) * 0.25);
    const t = [lerp(0.6, 1.02, pl) * n, lerp(0.92, 1.66, pl) * n, lerp(1.26, 2.38, pl) * n], w = [1, 0, 0, 0];   /* pl: poças de cinza clara */
    const rd = dRoad(x, z) + Math.sin(x * 1.1 + z * 0.7) * 0.5, dc = Math.hypot(x - CITY.x, z - CITY.z), dh = Math.hypot(x - HILL.x, z - HILL.z);
    { const k = 1 - smooth(2.6, 5, rd); t[0] = lerp(t[0], 0.98, k); t[1] = lerp(t[1], 1.22, k); t[2] = lerp(t[2], 1.4, k); }
    if (dc < CR + 3) { const k = 1 - smooth(CR - 3, CR + 3, dc + Math.sin(x * 1.3) * Math.cos(z * 1.1) * 1.5), q = 0.44 + 0.1 * (n - 1) * 5 + 0.1 * Math.sin(x * 0.37) * Math.cos(z * 0.41); w[2] = k; t[0] = lerp(t[0], q * 0.84, k); t[1] = lerp(t[1], q * 0.86, k); t[2] = lerp(t[2], q * 0.98, k); }
    if (dh < 16) { const k = 0.75 * smooth(16, 6, dh + Math.sin(x * 0.8 + z) * 1.5); w[3] = k; for (let i = 0; i < 3; i++) t[i] = lerp(t[i], [0.62, 0.58, 0.62][i], k); }
    const dk = Math.hypot(x - CAMP.x, z - CAMP.z) + Math.sin(x * 0.9) * Math.cos(z * 0.8); { const k = 1 - smooth(11, 17, dk); t[0] = lerp(t[0], 1.3, k); t[1] = lerp(t[1], 1.6, k); t[2] = lerp(t[2], 1.85, k); }
    return { t, w };
  }

  // ---------------------------------------------------------------- tudo do mapa vai num grupo (some quando você está no Reino)
  const G = new THREE.Group(); G.visible = false; scene.add(G);
  const ctex = (w, hh, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = hh; draw(c.getContext('2d'), w, hh); const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; return t; };
  const GLOW = ctex(64, 64, g => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.3, 'rgba(255,255,255,.5)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
  const add = (o, x, y, z) => { o.position.set(x, y, z); G.add(o); return o; };
  // bloco de pedra/madeira com as quinas chanfradas (base dos arcos de passagem)
  const UVK = 1 / 3, uvEscala = geo => { const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * UVK, uv.getY(i) * UVK); return geo; };
  const blocoC = {};
  function blocoGeo(w, hh, d, bv) {
    bv = Math.min(bv ?? 0.14, w / 4, hh / 4, d / 4); const k = [w, hh, d, bv].map(v => v.toFixed(2)).join(); if (blocoC[k]) return blocoC[k];
    const sh = new THREE.Shape(); sh.moveTo(-w / 2 + bv, -hh / 2 + bv); sh.lineTo(w / 2 - bv, -hh / 2 + bv); sh.lineTo(w / 2 - bv, hh / 2 - bv); sh.lineTo(-w / 2 + bv, hh / 2 - bv);
    const g = new THREE.ExtrudeGeometry(sh, { depth: d - bv * 2, bevelEnabled: true, bevelSize: bv, bevelThickness: bv, bevelSegments: 2 }); g.translate(0, 0, -(d - bv * 2) / 2);
    return (blocoC[k] = uvEscala(g));
  }

  // ---------------------------------------------------------------- chão
  (function terrain() {
    const geo = new THREE.PlaneGeometry(B.w, B.h, TOUCH ? 150 : 240, TOUCH ? 110 : 176); geo.rotateX(-Math.PI / 2); geo.translate(B.x0 + B.w / 2, 0, B.z0 + B.h / 2);
    const pos = geo.attributes.position, col = new Float32Array(pos.count * 3), wts = new Float32Array(pos.count * 4);
    for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), z = pos.getZ(i), y = h(x, z); pos.setY(i, y); const m = mix(x, z, y); col.set(m.t, i * 3); wts.set(m.w, i * 4); }
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.setAttribute('aW', new THREE.BufferAttribute(wts, 4)); geo.computeVertexNormals();
    const t = new THREE.Mesh(geo, window.TERRAIN_MAT || new THREE.MeshLambertMaterial({ vertexColors: true })); t.receiveShadow = true; G.add(t);
  })();

  /* 24/12: peças novas em valdora_cinzas.js; aqui só o lugar, a colisão e as chamas */
  const chamasG = [], fumosG = [], poeV = (nome, v, x, z, ry, lim, k = 1, dy = 0) => { const m = ValCinzas.peca(nome, v, lim); m.position.set(x, h(x, z) + dy, z); m.rotation.y = ry; m.scale.setScalar(k); G.add(m); return m; };
  let nQ = 0; function burned(x, z, ry, s = 1) {   // casa queimada
    const v = nQ++; poeV('queimada', v % 4, x, z, ry, [7, 6, 6], s, -0.08); addOb(x, z, 2.9 * s);
    if (v % 3 !== 2) { const a = ry + 0.6; chamasG.push([x + Math.sin(a) * 0.9, h(x, z) + 0.3, z + Math.cos(a) * 0.9, 1.5 + (v % 2) * 0.5, 2.0 + (v % 2) * 0.7]); } if (v % 2 === 0) fumosG.push([x, h(x, z) + 1.2, z, 5.5, 17, 0, 0.5]);
  }
  let nC = 0; function cart(x, z, ry) { poeV('carroca', nC++ % 2, x, z, ry, [4, 2, 5]); addOb(x, z, 1.6); }
  let nM = 0; function covered(x, z, ry) { poeV('cobertos', nM++ % 3, x, z, ry, [3, 2, 3]); }   // os mortos da estrada, cobertos por panos
  let nR = 0; function roots(x, z) { poeV('raizes', nR++ % 3, x, z, nR * 1.9, [9, 5, 9], 0.85 + (nR % 3) * 0.16); addOb(x, z, 1.0); }

  // ---------------------------------------------------------------- estrada destruída
  [[-96, -684, 0.6], [-70, -712, -0.3], [-30, -716, 1.2], [5, -756, 0.2], [30, -738, -0.8], [-62, -682, 2.1]].forEach(([x, z, r]) => burned(x, z, r));
  [[-92, -697, 0.8], [-52, -711, 2.4], [28, -758, 1.1]].forEach(([x, z, r]) => cart(x, z, r));
  [[-86.5, -688.5, 0.9], [-40, -724, 2.0], [16, -745.5, 1.0], [48, -776.5, 0.4]].forEach(([x, z, r]) => covered(x, z, r));
  poeV('placaV', 0, -97, -681.5, 0.9, [3, 3, 1]); addOb(-97, -681.5, 0.35); poeV('placaV', 0, 26, -748.6, 0.7, [3, 3, 1]); addOb(26, -748.6, 0.35);
  poeV('treino', 0, HILL.x + 5.5, HILL.z + 4.5, 0.6, [2, 2, 1]); poeV('treino', 0, HILL.x + 7.6, HILL.z + 1.8, 1.4, [2, 2, 1]); poeV('treino', 1, HILL.x + 4.2, HILL.z + 7.2, 0.2, [2, 1.5, 1]); addOb(HILL.x + 5.5, HILL.z + 4.5, 0.5); addOb(HILL.x + 7.6, HILL.z + 1.8, 0.5); addOb(HILL.x + 4.2, HILL.z + 7.2, 0.6);   /* onde os irmãos costumavam treinar */
  [[-100, -676], [-74, -700], [-58, -716], [-34, -724], [10, -744], [40, -764], [-120, -720], [-20, -690], [60, -700], [100, -720], [-90, -780], [-40, -800], [120, -680]].forEach(([x, z]) => roots(x, z, 4, rand(7, 12)));

  // ---------------------------------------------------------------- árvores mortas que voltaram a crescer com folhas escuras
  const QUADRAS = [];
  (function trees() {
    const list = [];
    for (let i = 0; i < 2000 && list.length < (TOUCH ? 90 : 140); i++) {
      const x = rand(B.x0 + 8, B.x0 + B.w - 8), z = rand(B.z0 + 8, B.z0 + B.h - 10);
      if (dRoad(x, z) < 6 || Math.hypot(x - CITY.x, z - CITY.z) < CR + 8 || Math.hypot(x - CAMP.x, z - CAMP.z) < 22 || Math.hypot(x - HILL.x, z - HILL.z) < 9 || Math.hypot(x - VGATE_VF.x, z - VGATE_VF.z) < 12) continue;
      list.push({ x, z, s: rand(0.8, 1.4), r: rand(0, TAU) });
    }
    /* juntas por quadra de 50 m: o celular só desenha as de perto */
    const cel = new Map(), o3 = new THREE.Object3D(); list.forEach((o, i) => { const kx = Math.floor(o.x / 50), kz = Math.floor(o.z / 50), k = kx + ',' + kz + ',' + (((kx * 3 + kz * 5) % 4 + 4 + (i & 1)) % 4); if (!cel.has(k)) cel.set(k, []); cel.get(k).push(o); }); const F = [0, 1, 2, 3].map(v => ValCinzas.forma('arvore', v)), CP = [0, 1, 2, 3].map(v => ValCinzas.copa(v));   /* tronco e copa */
    for (const [k, L] of cel) { const im = new THREE.InstancedMesh(F[+k.split(',')[2]], Pintura3D.LITM, L.length); im.castShadow = !TOUCH; im.receiveShadow = true; im.frustumCulled = false; let sx = 0, sz = 0; L.forEach((o, i) => { sx += o.x; sz += o.z; o3.position.set(o.x, h(o.x, o.z) - 0.05, o.z); o3.rotation.set(rand(-0.08, 0.08), o.r, rand(-0.08, 0.08)); o3.scale.setScalar(o.s * 1.12); o3.updateMatrix(); im.setMatrixAt(i, o3.matrix); }); G.add(im); QUADRAS.push({ m: im, x: sx / L.length, z: sz / L.length, r: 36 });
      const fo = new THREE.InstancedMesh(CP[+k.split(',')[2]], ValCinzas.matCopa(), L.length); fo.instanceMatrix.copy(im.instanceMatrix); fo.frustumCulled = false; fo.castShadow = !TOUCH; fo.receiveShadow = false; G.add(fo); QUADRAS.push({ m: fo, x: sx / L.length, z: sz / L.length, r: 36 }); }
    const nCap = TOUCH ? 190 : 420, LC = [[], [], []]; for (let i = 0; i < 4000 && LC[0].length + LC[1].length + LC[2].length < nCap; i++) { const x = rand(B.x0 + 8, B.x0 + B.w - 8), z = rand(B.z0 + 8, B.z0 + B.h - 8); if (dRoad(x, z) < 3.4 || Math.hypot(x - CITY.x, z - CITY.z) < CR + 3 || Math.hypot(x - CAMP.x, z - CAMP.z) < 13) continue; LC[i % 3].push([x, z]); }
    LC.forEach((L, v) => { const im = new THREE.InstancedMesh(ValCinzas.forma('capim', v), Pintura3D.LITM, L.length); im.frustumCulled = false; im.castShadow = false; im.receiveShadow = true; L.forEach(([x, z], i) => { o3.position.set(x, h(x, z), z); o3.rotation.set(0, rand(0, 6), 0); o3.scale.setScalar(rand(0.8, 1.7)); o3.updateMatrix(); im.setMatrixAt(i, o3.matrix); }); G.add(im); });
    list.forEach(o => addOb(o.x, o.z, 0.6 * o.s));
  })();

  // ---------------------------------------------------------------- Valdora: muralhas destruídas, torres queimando, praça com a estátua
  (function city() {
    const N = 36, breaches = [GATE_A + 1.6, GATE_A + 3.1, GATE_A - 2.2];
    for (let k = 0; k < N; k++) {
      const a = k / N * TAU, da = d => Math.abs(Math.atan2(Math.sin(a - d), Math.cos(a - d)));
      if (da(GATE_A) < 0.2) continue;                                              // portão aberto
      const x = CITY.x + Math.sin(a) * CR, z = CITY.z + Math.cos(a) * CR;
      if (breaches.some(b => da(b) < 0.16)) { for (let j = 0; j < 3; j++) { const r = ValCinzas.peca('entulho', (k + j) % 3, [3, 1.5, 3]), px = x + rand(-2.5, 2.5), pz = z + rand(-2.5, 2.5); r.position.set(px, h(px, pz), pz); r.rotation.y = rand(0, 6); G.add(r); } continue; }   // brechas: só escombros
      poeV('muralha', k % 9 === 4 ? 2 : [0, 3, 1, 4, 2, 0, 5, 3, 1][(k * 5) % 9], x, z, a, [7, 9, 4], 1, -0.35); for (const o of [-1, 1]) addOb(x + Math.cos(a) * o * 1.7, z - Math.sin(a) * o * 1.7, 1.6);
      if (k % 9 === 4) { const tx = CITY.x + Math.sin(a) * (CR + 1), tz = CITY.z + Math.cos(a) * (CR + 1); poeV('torre', (k / 9 | 0) % 2, tx, tz, a, [8, 15, 8], 1, -0.3); addOb(tx, tz, 3.4); chamasG.push([tx, h(tx, tz) + 9.4, tz, 4.2, 5.4]); fumosG.push([tx, h(tx, tz) + 10.5, tz, 9, 30, 0, 0.7]); }   // torre da muralha, queimando
    }
    // o portão: aberto, arrombado, com as folhas caídas para dentro
    const gx = CITY.x + Math.sin(GATE_A) * CR, gz = CITY.z + Math.cos(GATE_A) * CR, ca = Math.cos(GATE_A), sa = Math.sin(GATE_A), noP = (lx, lz) => [gx + ca * lx + sa * lz, gz - sa * lx + ca * lz];
    poeV('portao', 0, gx, gz, GATE_A, [12, 13, 7], 1, -0.2); for (const s of [-1, 1]) for (const [lx, lz, r] of [[4.3, 0.9, 1.6], [4.3, -0.9, 1.6], [2.75, -1.9, 0.35], [2.45, -2.8, 0.35], [2.25, -3.5, 0.3]]) { const [px, pz] = noP(s * lx, lz); addOb(px, pz, r); } for (const s of [-1, 1]) { const [px, pz] = noP(s * 4.3, 0); chamasG.push([px, h(gx, gz) + 11.4, pz, 1.7, 2.2]); }
    // casas queimadas dentro da cidade (deixa livres a rua do portão e a praça)
    for (let k = 0; k < 14; k++) {
      const a = k / 14 * TAU + 0.1, r = k % 2 ? 22 : 28, x = CITY.x + Math.sin(a) * r, z = CITY.z + Math.cos(a) * r;
      if (Math.abs(Math.atan2(Math.sin(a - GATE_A), Math.cos(a - GATE_A))) < 0.35) continue;
      burned(x, z, a + Math.PI, 1.1);
    }
    // torre central com o símbolo dos três irmãos (círculo dividido em três)
    const tx = CITY.x, tz = CITY.z - 15;
    poeV('central', 0, tx, tz, 0, [12, 31, 14]); addOb(tx, tz, 5.2); addOb(tx, tz + 5.4, 1.9); chamasG.push([tx - 1.2, h(tx, tz) + 22.2, tz + 1.4, 3.6, 5.2]); fumosG.push([tx, h(tx, tz) + 25, tz, 12, 38, 0, 0.6]);
    const es = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: 0xff3018, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, opacity: 0.5 })); es.scale.setScalar(9); add(es, tx, h(tx, tz) + 16.3, tz + 4.2); G.userData.simbolo = es;
    // os três espinhos desenhados com sangue no meio da praça
    const blood = ctex(TOUCH ? 512 : 1024, TOUCH ? 512 : 1024, (g, w) => { const q = w / 512, rs = Pintura3D.sorteio(66), r2 = (a, b) => a + rs() * (b - a); g.scale(q, q); g.translate(256, 256);
      /* pinceladas grossas, feitas com pressa: várias passadas falhadas em cada espinho */
      for (let i = 0; i < 3; i++) { g.save(); g.rotate(i / 3 * TAU); for (let k = 0; k < 26; k++) { const o = (k / 25 - 0.5) * 62, a0 = r2(18, 44), b0 = 236 - Math.abs(o) * r2(1.4, 2.4) - r2(0, 26); g.strokeStyle = `rgba(${r2(84, 138) | 0},${r2(3, 12) | 0},${r2(6, 16) | 0},${r2(0.35, 0.8)})`; g.lineWidth = r2(2.5, 6.5); g.lineCap = 'round'; g.beginPath(); g.moveTo(o * 0.9, a0); g.quadraticCurveTo(o * 1.45 - 16, -b0 * 0.5, r2(-3, 3) + 6, -b0); g.stroke(); } g.restore(); }
      for (let k = 0; k < 22; k++) { g.strokeStyle = `rgba(${r2(84, 138) | 0},6,12,${r2(0.3, 0.7)})`; g.lineWidth = r2(2, 6); const a = r2(0, TAU); g.beginPath(); g.arc(0, 0, r2(34, 66), a, a + r2(1, 4)); g.stroke(); }
      for (let i = 0; i < 120; i++) { const a = r2(0, TAU), d = r2(30, 250), r = r2(0.8, 4.6) * (rs() < 0.12 ? 2.4 : 1); g.fillStyle = `rgba(${r2(80, 130) | 0},6,12,${r2(0.35, 0.85)})`; g.beginPath(); g.ellipse(Math.cos(a) * d, Math.sin(a) * d, r * r2(1, 2.4), r, a, 0, TAU); g.fill(); }
    });
    const bm = new THREE.Mesh(new THREE.PlaneGeometry(22, 22).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ map: blood, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
    bm.position.set(CITY.x, h(CITY.x, CITY.z) + 0.06, CITY.z); G.add(bm);
    // a estátua do pai, com a espada erguida (posta há pouco tempo, diz Lyra)
    poeV('pai', 0, CITY.x, CITY.z, GATE_A, [9, 6, 9]); addOb(CITY.x, CITY.z, 3.3);
    /* o cerco dos Sentinelas do Vazio em volta da praça */
    [[0, 0.95, 15.5], [1, 0.55, 14.5], [3, 1.45, 13], [2, 1.9, 16], [3, 2.45, 13.5], [0, -1.05, 15.5], [1, -0.6, 14.8], [3, -1.5, 13], [2, -2.0, 16.2], [3, -2.5, 13.5], [1, 2.75, 17.5]].forEach(([v, da, r], i) => { const a = GATE_A + da, x = CITY.x + Math.sin(a) * r, z = CITY.z + Math.cos(a) * r; if (Math.hypot(x - tx, z - tz) < 8.5) return; poeV('cerco', v, x, z, a + (v === 2 ? 0 : Math.PI) + (v === 0 ? 0.5 : 0), [5, 6, 6]); addOb(x, z, [1.9, 1.3, 1.7, 0.6][v]); if (v === 0) for (const s of [-1.4, 1.4]) addOb(x + Math.sin(a + 0.5) * s, z + Math.cos(a + 0.5) * s, 1.3); if (v === 3) chamasG.push([x, h(x, z) + 1.35, z, 1.3, 1.7]); });
  })();

  // ---------------------------------------------------------------- acampamento dos refugiados
  (function camp() {
    [[-12, -8, 0.4], [14, -6.5, -0.6], [-14, 8, 2.6], [14, 10, 3.6]].forEach(([dx, dz, r], i) => {   /* a do nordeste encostava na estrada */
      const x = CAMP.x + dx, z = CAMP.z + dz, y = h(x, z);
      const tg = Casas3D.peca('tendaV' + i, o => Casas3D.tenda(o, [0x9a8660, 0x7a6248, 0x8a4e3a, 0x5f7560][i], i + 1, 2.9, 3.5), {}, [7, 4, 7]); tg.position.set(x, y, z); tg.rotation.y = r; G.add(tg);
      addOb(x, z, 2.4);
    });
    const fx = CAMP.x, fz = CAMP.z + 2;
    { const f = Casas3D.peca('fogueira', o => Casas3D.fogueira(o)); f.position.set(fx, h(fx, fz), fz); G.add(f); }
    chamasG.push([fx, h(fx, fz) + 0.15, fz, 1.5, 1.6]); addOb(fx, fz, 1.0);
    [[-5, 12], [-7, -12.5], [-9, -12]].forEach(([dx, dz]) => {   /* dois barris ficavam em cima da estrada */ const x = CAMP.x + dx, z = CAMP.z + dz; const b = Casas3D.peca('barrilV', o => Casas3D.barril(o, 1.25), {}, [1.2, 1.2, 1.2]); b.position.set(x, h(x, z), z); b.rotation.y = rand(0, 3); G.add(b); addOb(x, z, 0.8); });
  })();

  // ---------------------------------------------------------------- Passagem do Norte (nos dois mapas): arco de pedra com névoa negra
  const SWIRL = ctex(128, 128, g => { g.translate(64, 64); const r = g.createRadialGradient(0, 0, 0, 0, 0, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.45, 'rgba(255,255,255,.55)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(-64, -64, 128, 128); for (let k = 0; k < 5; k++) { g.rotate(TAU / 5); g.beginPath(); for (let t = 0; t < 1; t += 0.02) g.lineTo(Math.cos(t * 5) * t * 60, Math.sin(t * 5) * t * 60); g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 4; g.stroke(); } });
  const swirls = [], nevoas = [];
  const NEVOA = ctex(256, 256, g => { g.fillStyle = 'rgba(0,0,0,0)'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 70; i++) { const x = Math.random() * 256, y = Math.random() * 256, r0 = 20 + Math.random() * 60, r = g.createRadialGradient(x, y, 0, x, y, r0); r.addColorStop(0, `rgba(255,255,255,${0.18 + Math.random() * 0.25})`); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(x - r0, y - r0, r0 * 2, r0 * 2); }
    const v = g.createRadialGradient(128, 150, 10, 128, 140, 150); v.addColorStop(0, 'rgba(255,255,255,.55)'); v.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = v; g.fillRect(0, 0, 256, 256); });
  // ---------------------------------------------------------------- portais entre mapas (pedido do Rone 05/12: "maiores, melhores e bem informados")
  // cada portal leva a cor da região de destino, uma placa com o nome, o nível e os lugares de lá, braseiros, coluna de luz e um aviso na tela ao chegar perto
  const DESTINO = [
    [/Praia/, 'Praia de Cômodo', 'Nv 18–34', 'Vila de Cômodo · Farol · Pesca', 0x38d8e8],
    [/Valdora/, 'Terras de Valdora', 'Nv 24–40', 'Acampamento · Ruínas', 0xffa040],
    [/Floresta/, 'Floresta Morta', 'Nv 40–55', 'Clareira de Lira · Templo da Raiz', 0x6aff9a],
    [/Vale/, 'Vale dos Mortos', 'Nv 55–72', 'Vigília do Vale · Ponte dos Mortos', 0xb8c4ff],
    [/Reino/, 'Reino Quebrado', 'Nv 1–22', 'Solmira · Areias Rubras · Cratera', 0xffd050],
  ];
  const PORTAIS = [], chamas = [], faiscas = [];
  const FEIXE = ctex(16, 128, g => { const r = g.createLinearGradient(0, 0, 0, 128); r.addColorStop(0, 'rgba(255,255,255,0)'); r.addColorStop(0.6, 'rgba(255,255,255,.5)'); r.addColorStop(1, 'rgba(255,255,255,1)'); g.fillStyle = r; g.fillRect(0, 0, 16, 128); });
  const corCss = c => '#' + c.toString(16).padStart(6, '0');
  function placa(d) {
    const c = document.createElement('canvas'); const qp = TOUCH ? 0.62 : 1; c.width = Math.round(1024 * qp); c.height = Math.round(300 * qp); const x2 = c.getContext('2d'), cor = corCss(d[4]); x2.scale(qp, qp);   /* 23/12: no celular a placa tem 62% do tamanho (as oito gastavam 12 MB) */
    x2.fillStyle = 'rgba(14,10,20,.88)'; x2.beginPath(); x2.roundRect(8, 8, 1008, 284, 34); x2.fill();
    x2.strokeStyle = cor; x2.lineWidth = 8; x2.stroke(); x2.strokeStyle = 'rgba(255,230,180,.35)'; x2.lineWidth = 2; x2.beginPath(); x2.roundRect(24, 24, 976, 252, 24); x2.stroke();
    x2.textAlign = 'center'; x2.fillStyle = '#e8d8b8'; x2.font = 'bold 34px Georgia'; x2.fillText('PORTAL PARA', 512, 72);
    x2.fillStyle = '#fff4e0'; x2.font = 'bold 86px Georgia'; x2.shadowColor = cor; x2.shadowBlur = 22; x2.fillText(d[1], 512, 162); x2.shadowBlur = 0;
    x2.fillStyle = cor; x2.font = 'bold 46px Georgia'; x2.fillText(d[2], 512, 224);
    x2.fillStyle = '#cfc2ae'; x2.font = '32px Georgia'; x2.fillText(d[3], 512, 266);
    const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t;
  }
  // névoa saindo do portal na cor do destino (06/12, Rone: "deixa uma névoa na cor saindo, não esse negócio girando")
  const PUFF2 = ctex(64, 64, g => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,.9)'); r.addColorStop(0.5, 'rgba(255,255,255,.35)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
  const fumos = [];
  function nevoaSaindo(g, cor, w, h, y0 = 0) {
    const n = TOUCH ? 10 : 16;
    for (let i = 0; i < n; i++) {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: PUFF2, color: cor, transparent: true, depthWrite: false, opacity: 0, toneMapped: false }));
      g.add(sp); fumos.push({ sp, t: i / n, x0: rand(-w / 2, w / 2) * 0.8, y1: y0 + rand(0.4, h * 0.55), lado: i % 2 ? 1 : -1, w, h, v: rand(0.12, 0.2) });
    }
  }
  function fumosUpdate(dt) {
    for (const f of fumos) {
      if (!f.sp.parent || !f.sp.parent.visible) continue;
      f.t += dt * f.v; if (f.t >= 1) { f.t -= 1; f.x0 = rand(-f.w / 2, f.w / 2) * 0.8; f.y1 = rand(0.4, f.h * 0.55); }
      const t = f.t; f.sp.position.set(f.x0 * (1 + t * 0.6), f.y1 + t * 1.6, f.lado * (0.3 + t * 4.5));
      f.sp.scale.setScalar(1.6 + t * 4.2); f.sp.material.opacity = Math.sin(Math.PI * t) * 0.55;
    }
  }
  function arch(parent, x, z, ry, label, y) {
    const d = DESTINO.find(e => e[0].test(label)) || [null, label, '', '', 0xb070ff], cor = d[4];
    const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; g.scale.setScalar(1.35); parent.add(g);
    const sm = PM('pedra.jpg', [1, 3], 0x8a8098);
    const pf = new THREE.Shape(); pf.moveTo(-3.7, 0); pf.lineTo(-2.3, 0); pf.lineTo(-2.3, 6); pf.quadraticCurveTo(-2.3, 8.2, 0, 8.7); pf.quadraticCurveTo(2.3, 8.2, 2.3, 6); pf.lineTo(2.3, 0); pf.lineTo(3.7, 0); pf.lineTo(3.7, 7.4); pf.quadraticCurveTo(3.5, 9.6, 0, 10.2); pf.quadraticCurveTo(-3.5, 9.6, -3.7, 7.4); pf.lineTo(-3.7, 0);
    const pg = new THREE.ExtrudeGeometry(pf, { depth: 1.3, bevelEnabled: true, bevelSize: 0.18, bevelThickness: 0.18, bevelSegments: 2 }); pg.translate(0, 0, -0.65); uvEscala(pg);
    const p = new THREE.Mesh(pg, sm); p.castShadow = true; g.add(p);
    for (const sx of [-3, 3]) { const b = new THREE.Mesh(blocoGeo(2, 1, 2.1, 0.12), sm); b.position.set(sx, 0.4, 0); g.add(b); }
    /* chão de pedra e degrau dos dois lados */
    const piso = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 5, 0.3, 28), PM('pedra.jpg', [2, 2], 0x7a7488)); piso.scale.z = 0.62; piso.position.y = 0.05; piso.receiveShadow = true; g.add(piso);
    /* frisos de luz no arco e a pedra do alto, na cor do destino */
    const bril = new THREE.MeshBasicMaterial({ color: cor, toneMapped: false });
    const fr = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-2.45, 0.6], [-2.45, 6], [-1.6, 8.1], [0, 8.85], [1.6, 8.1], [2.45, 6], [2.45, 0.6]].map(([a, b2]) => new THREE.Vector3(a, b2, 0))), 48, 0.07, 6), bril);
    for (const zz of [0.86, -0.86]) { const f2 = fr.clone(); f2.position.z = zz; g.add(f2); }
    const ped = new THREE.Mesh(new THREE.OctahedronGeometry(0.6, 0), bril); ped.scale.y = 1.6; ped.position.set(0, 10.9, 0); g.add(ped);
    const feixe = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 1.1, 34, 12, 1, true), new THREE.MeshBasicMaterial({ map: FEIXE, color: cor, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, fog: false })); feixe.position.y = 10.9 + 17; g.add(feixe);
    nevoaSaindo(g, cor, 4.4, 8.2);   /* antes: uma espiral girando no meio (feia, Rone 06/12) */
    // 🌫️ por dentro: a abertura inteira cheia de névoa brilhante que gira (pedido do Rone: "por dentro estão horríveis, deixa cheio e enfumaçado")
    const ab = new THREE.Shape(); ab.moveTo(-2.3, 0); ab.lineTo(-2.3, 6); ab.quadraticCurveTo(-2.3, 8.2, 0, 8.7); ab.quadraticCurveTo(2.3, 8.2, 2.3, 6); ab.lineTo(2.3, 0); ab.closePath();
    const abG = new THREE.ShapeGeometry(ab, 16), uv = abG.attributes.uv, ps = abG.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, (ps.getX(i) + 2.3) / 4.6, ps.getY(i) / 8.7);
    const cc = new THREE.Color(cor), escuro = cc.clone().multiplyScalar(0.22), claro = cc.clone().lerp(new THREE.Color(0xffffff), 0.6);
    const fundo = new THREE.Mesh(abG, new THREE.MeshBasicMaterial({ color: escuro, side: THREE.DoubleSide, toneMapped: false })); fundo.position.z = 0; g.add(fundo);
    for (const [k, c2, op] of [[0, cc, 0.85], [1, claro, 0.45], [2, cc, 0.55]]) { const t = NEVOA.clone(); t.center.set(0.5, 0.5); t.needsUpdate = true;
      const n = new THREE.Mesh(abG, new THREE.MeshBasicMaterial({ map: t, color: c2, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false })); n.position.z = 0.12 + k * 0.14; n.renderOrder = 2 + k; g.add(n); nevoas.push({ m: n, k }); const n2 = n.clone(); n2.material = n.material.clone(); n2.material.map = t; n2.position.z = -n.position.z; g.add(n2); nevoas.push({ m: n2, k }); }   /* dos dois lados do arco */
    /* braseiros dos dois lados, com fogo na cor do destino */
    for (const sx of [-4.9, 4.9]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.58, 1.7, 8), sm); col.position.set(sx, 0.85, 0); g.add(col);
      const taca = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.45, 0.55, 10), PM('pedra.jpg', [1, 1], 0x5a5060)); taca.position.set(sx, 1.95, 0); g.add(taca);
      for (const [r, hh, c2, op] of [[0.62, 1.7, cc, 0.75], [0.36, 1.2, claro, 0.9]]) { const fo = new THREE.Mesh(new THREE.ConeGeometry(r, hh, 8, 1, true), new THREE.MeshBasicMaterial({ color: c2, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); fo.position.set(sx, 2.2 + hh / 2, 0); g.add(fo); chamas.push({ m: fo, y: 2.2, hh, f: Math.random() * 9 }); }
    }
    /* faíscas subindo dentro da abertura */
    { const N = TOUCH ? 18 : 34, pos = new Float32Array(N * 3), sd = []; for (let i = 0; i < N; i++) { sd.push([rand(-2, 2), rand(0, 8), rand(0.6, 1.4)]); }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const pt = new THREE.Points(geo, new THREE.PointsMaterial({ color: claro, size: 0.22, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); pt.frustumCulled = false; g.add(pt); faiscas.push({ pos, sd, geo }); }
    /* placa grande no alto: destino, nível e lugares */
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: placa(d), transparent: true, depthWrite: false })); sp.scale.set(8, 2.34, 1); sp.position.y = 13.2; g.add(sp);
    const ow = new THREE.Vector3(); g.updateWorldMatrix(true, false); g.getWorldPosition(ow);
    PORTAIS.push({ x: ow.x, z: ow.z, d });
    addOb(x + Math.cos(ry) * 4, z - Math.sin(ry) * 4, 1.3); addOb(x - Math.cos(ry) * 4, z + Math.sin(ry) * 4, 1.3);
    addOb(x + Math.cos(ry) * 6.6, z - Math.sin(ry) * 6.6, 1.0); addOb(x - Math.cos(ry) * 6.6, z + Math.sin(ry) * 6.6, 1.0);
  }
  // aviso na tela quando a pessoa chega perto de um portal
  let avisoEl = null, avisoDe = null, avisoT = 0;
  function avisoPortal() {
    if (avisoEl) avisoEl.classList.remove('on'); return;   /* o aviso no alto da tela saiu (Rone 06/12: "tá ruim, tira"); o nome fica na estela do portal */
    let m = null, md = Infinity; for (const q of PORTAIS) { const dd = Math.hypot(P.x - q.x, P.z - q.z); if (dd < (q.r || 16) && dd < md) { md = dd; m = q; } }
    if (m === avisoDe) { if (m && avisoEl && avisoEl.classList.contains('on') && performance.now() - avisoT > 5000) avisoEl.classList.remove('on'); return; }   /* some sozinho em 5 s (Rone 06/12: "não sai de jeito nenhum") */
    avisoDe = m; avisoT = performance.now();
    if (!avisoEl) { avisoEl = document.createElement('div'); avisoEl.id = 'portal-aviso'; document.body.appendChild(avisoEl); }
    if (!m) { avisoEl.classList.remove('on'); return; }
    const d = m.d, nv = d[2] && d[2].match(/\d+/), lv = typeof P.lv === 'number' && nv && P.lv + 5 < +nv[0] ? ' pa-perigo' : '';
    avisoEl.innerHTML = `${typeof uiIc === 'function' ? uiIc('ic_mapa', 'pa-ic') : ''}<div><small>Portal para</small><b>${d[1]}</b><span class="pa-lv${lv}">${d[2]}${lv ? ' · perigoso para você' : ''}</span><i>${d[3]}</i></div>`;
    avisoEl.style.setProperty('--pc', corCss(d[4])); avisoEl.classList.add('on');
  }
  arch(scene, VGATE_R.x, VGATE_R.z - 1, Math.PI, 'Estrada de Valdora ↑', groundY(VGATE_R.x, VGATE_R.z - 1));
  arch(G, VGATE_V.x, VGATE_V.z + 1, 0, 'Reino Quebrado ↓', h(VGATE_V.x, VGATE_V.z + 1));
  arch(G, VGATE_VF.x + 1, VGATE_VF.z, Math.PI / 2, 'Floresta Morta →', h(VGATE_VF.x + 1, VGATE_VF.z));          // a leste: a Floresta Morta (floresta.js)

  // ---------------------------------------------------------------- horizonte: montanhas, fumaça ao longe e o Gigante do Vazio
  const SERRAS = [];
  (function horizon() {
    const cx = 0, cz = B.z0 + B.h / 2; for (const [fora, hb, hv, n, sem, tom] of [[132, 28, 46, 150, 5, 0.82], [92, 14, 34, 170, 9, 0.62], [62, 6, 20, 190, 13, 0.44]]) { const m = new THREE.Mesh(Neblina.serra(cx, cz, B.w / 2 + fora, B.h / 2 + fora, hb, hv, n, sem, tom, 0.45), new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, fog: false })); m.frustumCulled = false; m.renderOrder = -0.5 + tom * -0.1; G.add(m); SERRAS.push(m); }
    /* "no horizonte, dezenas de colunas de fumaça subiam ao céu" */
    for (let i = 0; i < 15; i++) { const a = -Math.PI / 2 + (i / 14 - 0.5) * 5.4 + rand(-0.12, 0.12), r = rand(205, 250); fumosG.push([cx + Math.cos(a) * r, 4, cz + Math.sin(a) * r * 0.86, rand(16, 34), rand(70, 130), 1, 0.55]); }
    /* o Gigante do Vazio: "uma montanha inteira começou a se mover" */
    const giant = new THREE.Mesh(ValCinzas.gigante(), new THREE.MeshBasicMaterial({ vertexColors: true, fog: false })); giant.position.set(30, -46, B.z0 - 214); giant.frustumCulled = false; giant.renderOrder = -0.62; giant.scale.setScalar(0.66); G.add(giant); G.userData.giant = giant;
    /* "No céu havia uma abertura, e dentro dela, um olho imenso e dourado." Abre de vez em quando */
    const olho = new THREE.Mesh(new THREE.PlaneGeometry(210, 120), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { tD: { value: DETAIL }, t: Neblina.TEMPO, k: { value: 0 } }, vertexShader: 'varying vec2 v; void main(){ v = (uv - .5) * vec2(3.5, 2.); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `uniform sampler2D tD; uniform float t, k; varying vec2 v; void main(){ float n = texture2D(tD, v * .35 + .3).r - .5, m = texture2D(tD, v * 1.3 + t * .004).r - .5, a = (.62 * k) * pow(max(0., 1. - v.x * v.x / 2.3), .8), d = abs(v.y + n * .22) - a + m * .12; if (k < .01) discard;
        float dentro = smoothstep(.03, -.03, d), borda = exp(-abs(d) * 17.), halo = exp(-max(d, 0.) * 4.2); vec2 q = v - vec2(sin(t * .23) * .16, sin(t * .31) * .04); float r = length(q), iris = smoothstep(.56, .53, r), fio = texture2D(tD, vec2(atan(q.y, q.x) * .8, r * .7)).r, pup = smoothstep(.02, -.02, length(q * vec2(3.4, 1.05)) - .43);
        vec3 c = mix(vec3(.006, .002, .012), vec3(1., .62, .12) * (.35 + 1.1 * fio) * (1.25 - r), iris); c = mix(c, vec3(.004, .001, .004), pup); c += vec3(1., .75, .3) * exp(-abs(r - .53) * 40.) * .7; vec3 o = mix(vec3(1., .42, .12) * (borda * 1.1 + halo * .16), c, dentro) + vec3(1., .5, .16) * borda * .8;
        gl_FragColor = vec4(o, max(dentro, clamp(borda + halo * .34, 0., 1.)) * smoothstep(1.75, 1.2, abs(v.x)) * smoothstep(0., .12, k)); #include <tonemapping_fragment>
        #include <encodings_fragment>
      }`.replace('); #include <tonemapping_fragment>', ');\n#include <tonemapping_fragment>') })); olho.position.set(-60, 178, B.z0 - 300); olho.lookAt(20, 20, B.z0 + 80); olho.renderOrder = -0.7; olho.visible = false; G.add(olho); G.userData.olho = olho;
  })();

  Neblina.fumaca(G, fumosG);
  /* "uma névoa negra cobria as colinas": fica nas baixadas, some na cidade e no acampamento */
  const nevoaNegra = Neblina.lencol(G, { altura: h, dens: (x, z) => smooth(3.2, 0.2, h(x, z)) * smooth(15, 32, Math.hypot(x - CAMP.x, z - CAMP.z)) * smooth(CR + 2, CR + 14, Math.hypot(x - CITY.x, z - CITY.z)), Y: TOUCH ? [0.4, 0.95] : [0.32, 0.7, 1.1], cor: 'mix(hor * .20, hor * .55, b)', forca: 0.72 });

  // ---------------------------------------------------------------- cinzas caindo em volta do jogador
  const ash = (() => {
    const N = TOUCH ? 90 : 180, pos = new Float32Array(N * 3), sd = [];
    for (let i = 0; i < N; i++) sd.push([rand(-22, 22), rand(0, 14), rand(-22, 22), rand(0.4, 1.1)]);
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    // floco redondo e macio (sem textura cada ponto virava um quadradinho: "a fumaça que cai é quadrada")
    const floco = ctex(32, 32, g => { const r = g.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.45, 'rgba(255,255,255,.6)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 32, 32); });
    const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xb8a8a0, size: 0.22, map: floco, transparent: true, opacity: 0.75, depthWrite: false, alphaTest: 0.02 })); pts.frustumCulled = false; G.add(pts);
    return { pts, pos, sd, N };
  })();

  // ---------------------------------------------------------------- mapas (minimapa e mapa grande)
  const map = { x0: B.x0, z0: B.z0, w: B.w, h: B.h, places: [[CAMP, 'Acampamento'], [HILL, 'Colina'], [CITY, 'Ruínas de Valdora'], [{ x: VGATE_V.x, z: VGATE_V.z - 4 }, '↓ Reino']], cities: [{ c: CAMP, z: 'acampamento', n: 'Acampamento de Valdora', R: 22 }] };
  function paint(W, H) {
    const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), img = x.createImageData(W, H), col = new THREE.Color();
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const wx = B.x0 + (i + 0.5) / W * B.w, wz = B.z0 + (j + 0.5) / H * B.h, y = h(wx, wz), m = mix(wx, wz, y);
      col.setRGB(m.t[0] * 0.55, m.t[1] * 0.5, m.t[2] * 0.5); const l = 0.85 + Math.min(0.5, y * 0.05);
      if (m.w[0] > 0.9) col.setRGB(0.45, 0.36, 0.28); if (m.w[2] > 0.9) col.setRGB(0.42, 0.4, 0.44);
      const o = (j * W + i) * 4; img.data[o] = Math.min(255, col.r * 255 * l); img.data[o + 1] = Math.min(255, col.g * 255 * l); img.data[o + 2] = Math.min(255, col.b * 255 * l); img.data[o + 3] = 255;
    }
    x.putImageData(img, 0, 0);
    // muralha e símbolo
    const k = W / B.w; x.strokeStyle = 'rgba(30,24,30,.9)'; x.lineWidth = Math.max(1, 2 * k); x.beginPath(); x.arc((CITY.x - B.x0) * k, (CITY.z - B.z0) * k, CR * k, 0, TAU); x.stroke();
    x.fillStyle = '#a01018'; x.beginPath(); x.arc((CITY.x - B.x0) * k, (CITY.z - B.z0) * k, Math.max(1.5, 5 * k), 0, TAU); x.fill();
    return c;
  }
  let painted = false;
  map.pintar = () => ensureMaps();
  function ensureMaps() { if (painted) return; painted = true; map.mm = paint(180, 132); map.base = paint(B.w, B.h); }

  // ---------------------------------------------------------------- atravessar a passagem
  let quadT = 0, passoT = 25, giDito = false, olhoT = 30;
  const fade = () => document.getElementById('tfade');
  function blackout() { const f = fade(); if (!f) return; f.style.transition = 'none'; f.style.opacity = 1; void f.offsetWidth; f.style.transition = 'opacity .7s'; requestAnimationFrame(() => requestAnimationFrame(() => { f.style.opacity = 0; })); }
  function go(to) {
    const t = to === 'valdora' ? { x: VGATE_V.x, z: VGATE_V.z - 17, face: Math.PI } : { x: VGATE_R.x, z: VGATE_R.z + 17, face: 0 };
    P.x = t.x; P.z = t.z; P.y = groundY(P.x, P.z); P.vy = 0; P.face = t.face; camS.x = P.x; camS.z = P.z; camS.y = P.y; camS.yaw = P.face + Math.PI; camS.dist = Math.min(camS.dist, 12); camS.cur = 6;
    if (typeof AUTO !== 'undefined') { AUTO.cx = P.x; AUTO.cz = P.z; AUTO.chk = 0; AUTO.tgT = 0; }
    blackout(); Audio8.sfx('warp');
    if (to === 'valdora') { if (!P.valdoraSeen) { P.valdoraSeen = 1; log('🌫️ Do outro lado da passagem, o frio. <i>"Não o frio do ar, e sim da ausência de vida."</i> Colunas de fumaça sobem no horizonte. Siga a estrada até <b>Valdora</b>.', 'gold'); } }
    else log('Você voltou ao <b>Reino Quebrado</b> pelas Areias Rubras.', 'sys');
  }
  let inside = false, hideList = null, cool = 0, armada = true;
  let escondido = false;
  function setInside(v) { inside = v; G.visible = v; if (v) ensureMaps(); }
  // fora do mapa do Reino (Valdora, Torre ou casa): esconde a vegetação de lá (o celular nem precisa desenhar)
  function esconderReino(e) {
    if (e === escondido) return; escondido = e;
    if (!hideList) hideList = scene.children.filter(o => (o.isInstancedMesh || o.isPoints) && o.parent === scene && !G.children.includes(o));
    for (const o of hideList) o.visible = !e;
  }

  function update(dt) {
    cool -= dt;
    const v = inVal(P.z) && P.x < 250 && P.x > -250; if (v !== inside) setInside(v);          // x > 250 é a Floresta Morta
    esconderReino(inVal(P.z) || inTower(P.z));
    fumosUpdate(dt);
    for (const c of chamas) { const k = 1 + Math.sin(time * 9 + c.f) * 0.12 + Math.sin(time * 23 + c.f) * 0.06; c.m.scale.set(1 / Math.sqrt(k), k, 1 / Math.sqrt(k)); c.m.position.y = c.y + c.hh * k / 2; c.m.rotation.y += dt * 2; }
    for (const f of faiscas) { for (let i = 0; i < f.sd.length; i++) { const s2 = f.sd[i]; s2[1] += dt * s2[2]; if (s2[1] > 8.4) { s2[1] = 0; s2[0] = rand(-2, 2); } f.pos[i * 3] = s2[0] + Math.sin(time * 2 + i) * 0.15; f.pos[i * 3 + 1] = s2[1]; f.pos[i * 3 + 2] = Math.sin(i * 7.3) * 0.3; } f.geo.attributes.position.needsUpdate = true; }
    avisoPortal();
    for (const n of nevoas) { n.m.material.map.rotation += dt * (n.k ? -0.07 : 0.05); n.m.material.map.offset.y = Math.sin(time * 0.4 + n.k) * 0.05; }
    // a passagem só funciona de novo depois que a pessoa se afasta dela
    const dR = Math.hypot(P.x - VGATE_R.x, P.z - VGATE_R.z), dV = Math.hypot(P.x - VGATE_V.x, P.z - VGATE_V.z);
    if (!armada && (v ? dV : dR) > 7) armada = true;
    if (!P.dead && cool <= 0 && armada) {
      if (!v && !inTower(P.z) && dR < 3.4) { if (!portalTravado()) { cool = 1.5; armada = false; go('valdora'); return; } }
      if (v && dV < 3.4) { if (!portalTravado()) { cool = 1.5; armada = false; go('reino'); return; } }
    }
    if (!v) return;
    Neblina.TEMPO.value = time; nevoaNegra.poe();
    if (chamasG.length && typeof Golpes !== 'undefined') for (const [x, y, z, w, hh] of chamasG.splice(0)) Golpes.luz('fogo', { x, y, z, w, h: hh, cor: 0xff7a1c, life: 1e9, p: [0, 1, 1], frente: 0.1, upd: (k, d2, f) => { f.m.visible = inside && Math.hypot(P.x - x, P.z - z) < (hh > 3 ? 100 : 55); f.u.uK.value = 0.4; } });
    if ((quadT -= dt) <= 0) { quadT = 0.4; const lim = TOUCH ? 62 : 110; for (const q of QUADRAS) q.m.visible = Math.hypot(q.x - P.x, q.z - P.z) - q.r < lim; }
    const H1 = skyMat.uniforms.horizon.value; for (const m of SERRAS) m.material.color.copy(H1);
    { const gi = G.userData.giant, k = time * 0.11; gi.material.color.copy(H1).multiplyScalar(0.62); gi.position.x = 30 + Math.sin(k) * 16; gi.position.y = -46 + Math.abs(Math.sin(k * 2)) * 5; gi.rotation.set(0, Math.sin(k * 0.7) * 0.12, Math.sin(k) * 0.03);
      if ((passoT -= dt) <= 0) { passoT = rand(45, 85); if (!P.dead) { TREMOR = Math.max(TREMOR, 0.35); Audio8.sfx('boom'); if (!giDito) { giDito = true; log('🌋 <i>No horizonte, uma montanha inteira começou a se mover. Não era uma montanha.</i>', 'sys'); } } }
      const ol = G.userData.olho, U = ol.material.uniforms.k; if ((olhoT -= dt) <= -13) olhoT = rand(50, 95); const alvo = olhoT < 0 ? smooth(0, -2.6, olhoT) * smooth(-13, -10.6, olhoT) * (Math.abs(olhoT + 6.2) < 0.13 ? 0.15 : 1) : 0; U.value += (alvo - U.value) * Math.min(1, dt * 7); ol.visible = U.value > 0.01; }
    if (G.userData.simbolo) G.userData.simbolo.material.opacity = 0.4 + Math.sin(time * 1.4) * 0.16;
    const A = ash; for (let i = 0; i < A.N; i++) { const s = A.sd[i]; s[1] -= dt * s[3]; if (s[1] < 0) s[1] = 14; A.pos[i * 3] = P.x + s[0] + Math.sin(time * 0.5 + i) * 0.6; A.pos[i * 3 + 1] = P.y + s[1]; A.pos[i * 3 + 2] = P.z + s[2]; }
    A.pts.geometry.attributes.position.needsUpdate = true;
  }
  return { h, out, update, map, dRoad, arch, PORTAIS, FEIXE, avisoPortal, nevoaSaindo, fumosUpdate, NEVOA, get inside() { return inside; } };
})();
