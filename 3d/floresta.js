// =====================================================================
//  Floresta Morta e Templo da Primeira Raiz — livro I, caps. 4 e 5.
//  "As árvores eram enormes e sem folhas; cristais escuros cobriam os
//  troncos e as raízes atravessavam o solo como ossos expostos. Quando
//  Kravenox entrou, o vento se calou." Na floresta: Lira (a pequena
//  criatura que morreu há muito tempo, com um cristal negro no peito),
//  larvas maiores, de membros alongados, e o Guardião Branco da Ordem
//  da Essência. Ao norte, numa encosta, a parede com os dois espinhos
//  ("Somente os que carregam a ruptura podem entrar"), o túnel de raízes
//  petrificadas com cristais que guardam vozes, e a sala redonda com a
//  estátua dos irmãos: "ANTES DE HAVER DOIS, HOUVE UM."
//  Mapa a leste de Valdora (x > 250, z < -300), níveis 40 a 55.
// =====================================================================
'use strict';
const Floresta = (() => {
  const B = { x0: 300, z0: -880, w: 300, h: 240 };
  const CLAR = FCLAR, GUARD = FGUARD, WALL = FWALL, HALL = FHALL, HR = 15;
  const TUN = { x: WALL.x, z0: HALL.z + HR - 1, z1: WALL.z + 1, w: 2.4 };        // túnel: da parede até a sala
  const ROAD = [[FGATE.x, FGATE.z], [CLAR.x, CLAR.z], [410, -772], [GUARD.x, GUARD.z], [508, -792], [WALL.x, WALL.z + 3]];
  const segD = (px, pz, ax, az, bx, bz) => { const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / (dx * dx + dz * dz))); return Math.hypot(px - ax - dx * t, pz - az - dz * t); };
  function dRoad(x, z) { let d = 1e9; for (let i = 0; i < ROAD.length - 1; i++) d = Math.min(d, segD(x, z, ROAD[i][0], ROAD[i][1], ROAD[i + 1][0], ROAD[i + 1][1])); return d; }
  const MONTE = -814;                                                           // a encosta começa aqui (ao norte)
  const naSala = (x, z) => Math.hypot(x - HALL.x, z - HALL.z) < HR;
  const noTunel = (x, z) => Math.abs(x - TUN.x) < TUN.w && z <= TUN.z1 && z >= TUN.z0;

  // ---------------------------------------------------------------- relevo
  function h(x, z) {
    let b = Math.sin(x * 0.04) * Math.cos(z * 0.05) * 2.2 + Math.sin(x * 0.11 + z * 0.07) * 0.9 + 0.6;
    b *= smooth(3, 9, dRoad(x, z));
    b = lerp(b, 0.5, 1 - smooth(12, 20, Math.hypot(x - CLAR.x, z - CLAR.z)));
    b = lerp(b, 0.4, 1 - smooth(14, 22, Math.hypot(x - GUARD.x, z - GUARD.z)));
    // a encosta ao norte (vira paredão); o túnel e a sala ficam no nível do chão
    if (z < MONTE + 6) { const k = smooth(MONTE + 6, MONTE - 10, z); b += k * 16 + k * Math.sin(x * 0.3) * 1.5; }
    if (naSala(x, z) || noTunel(x, z)) b = 0.3;
    // a chegada na passagem fica plana (antes o chão subia com a encosta bem na frente da parede e o personagem
    // parecia atravessar a pedra para entrar)
    { const dx = Math.abs(x - TUN.x); if (dx < TUN.w + 3 && z <= TUN.z1 + 9 && z > TUN.z1 - 1) b = lerp(0.3, b, Math.max(smooth(TUN.w + 0.5, TUN.w + 3, dx), smooth(TUN.z1 + 6, TUN.z1 + 9, z))); }
    const e = Math.max(B.x0 + 8 - x, x - (B.x0 + B.w - 8), B.z0 + 8 - z, z - (B.z0 + B.h - 8), 0);
    return b + e * 1.6;
  }
  function out(x, z, r = 0.45) {
    if (x < B.x0 + 4 + r || x > B.x0 + B.w - 4 - r || z < B.z0 + 4 + r || z > B.z0 + B.h - 4 - r) return true;
    if (z < MONTE) {                                                            // dentro da montanha só o túnel e a sala
      if (Math.hypot(x - HALL.x, z - HALL.z) < HR - r - 0.3) return false;
      if (Math.abs(x - TUN.x) < TUN.w - r && z >= TUN.z0 - 2 && z <= TUN.z1 + 2) return false;
      return true;
    }
    return false;
  }
  /* igual ao blocked() do jogo, que ainda não pode ser chamado daqui (o mapa está sendo montado) */
  const ocupado = (x, z, r = 0.45) => { if (out(x, z, r)) return true; const l = OB.get(Math.floor(x / CELL) + ',' + Math.floor(z / CELL)); return !!l && l.some(o => Math.hypot(x - o.x, z - o.z) < o.r + r); };
  function zona(x, z) {
    if (z < MONTE + 2 && (naSala(x, z) || noTunel(x, z) || Math.abs(x - WALL.x) < 8)) return 'templo';
    if (Math.hypot(x - CLAR.x, z - CLAR.z) < 16) return 'clareira';
    return 'floresta';
  }
  // cor e mistura de texturas: chão cinzento de cinza e folhas mortas, trilha de terra, pedra no templo
  function mix(x, z, y) {
    const n = Math.sin(x * 0.7) * Math.cos(z * 0.6) * 0.03 + Math.sin(x * 0.23 + z * 0.19) * 0.04;
    const mancha = 0.5 + 0.5 * Math.sin(x * 0.083 + Math.sin(z * 0.061) * 2.1) * Math.cos(z * 0.077 + 0.7), q = 0.72 + 0.5 * mancha + n * 3;
    const t = [0.62 * q, 0.92 * q, 1.32 * q], w = [1, 0, 0, 0];   /* 24/12: cinza sobre terra escura (a textura de terra é laranja; estes números a deixam cinzenta) */
    const dr = dRoad(x, z) + n * 14; if (dr < 4.2) { const k = 1 - smooth(1.8, 4.2, dr); t[0] = lerp(t[0], 1.02, k); t[1] = lerp(t[1], 1.55, k); t[2] = lerp(t[2], 2.15, k); }   // "sobre uma camada fina de cinzas"
    const dc = Math.hypot(x - CLAR.x, z - CLAR.z); if (dc < 19) { const k = 1 - smooth(11.5, 18.5, dc + n * 26 + Math.sin(Math.atan2(x - CLAR.x, z - CLAR.z) * 5) * 1.6); w[0] = lerp(w[0], 0.12, k); t[0] = lerp(t[0], 0.62, k); t[1] = lerp(t[1], 0.80, k); t[2] = lerp(t[2], 0.46, k); }   // a clareira ainda é verde
    if (Math.hypot(x - GUARD.x, z - GUARD.z) < 16) { w[2] = 0.6; t[0] = t[1] = t[2] = 0.58 + n; }
    if (z < MONTE + 4) w[3] = Math.min(1, (MONTE + 4 - z) / 8);
    if (naSala(x, z) || noTunel(x, z)) { w[2] = 1; w[3] = 0; t[0] = 0.5; t[1] = 0.47; t[2] = 0.52; }
    const raiz = Math.abs(Math.sin(x * 0.29 + Math.sin(z * 0.19) * 2.2) + Math.cos(z * 0.31 + Math.sin(x * 0.15)));
    if (raiz < 0.06 && z > MONTE && dc > 19) { t[0] *= 1.35; t[1] *= 1.32; t[2] *= 1.25; }  // veios claros: raízes como ossos
    return { t, w };
  }

  // ---------------------------------------------------------------- tudo do mapa vai num grupo (só aparece aqui dentro)
  const G = new THREE.Group(); G.visible = false; scene.add(G);
  const ARQ = new THREE.Group(); G.add(ARQ); const ARVS = [], CONSTROI = [], SERRA_M = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, side: THREE.DoubleSide });
  const fogo = [], runas = [];                                     // peças paradas: viram poucas malhas no fim
  const ctex = (w, hh, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = hh; draw(c.getContext('2d'), w, hh); const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; return t; };
  const GLOW = ctex(64, 64, g => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.3, 'rgba(255,255,255,.5)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
  const brilho = (x, y, z, cor, s, op = 0.5) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: cor, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: op, toneMapped: false })); m.position.set(x, y, z); m.scale.setScalar(s); G.add(m); return m; };
  const casca = PM('casca.jpg', [2, 3], 0x8a7c70, { emissive: 0x0c0a0c }), osso = new THREE.MeshLambertMaterial({ color: 0xa89e88 });
  // raiz de verdade (20/11, o Rone achou as antigas "muito zoadas": eram tubos brancos e grossos por igual, pareciam bananas no escuro)
  const raizM = PM('casca.jpg', [1, 1], 0xb8a88e, { emissive: 0x14120f });   // 24/12: "como ossos expostos"
  // tubo que afina: grosso em r0 no começo, fino em r1 na ponta (e afina também no começo se meio=true)
  function raizTubo(pts, r0, r1, seg = 16, rad = 7, meio = false, sem = 1) {
    const c = new THREE.CatmullRomCurve3(pts), g = new THREE.TubeGeometry(c, seg, 1, rad), pos = g.attributes.position, uv = g.attributes.uv, P = new THREE.Vector3(), V = new THREE.Vector3();
    const L = c.getLength();
    for (let i = 0; i <= seg; i++) {
      const t = i / seg; c.getPointAt(t, P);
      let r = meio ? r1 + (r0 - r1) * Math.pow(Math.sin(t * Math.PI), 0.7) : r0 + (r1 - r0) * Math.pow(t, 0.7);
      r *= 1 + 0.22 * Math.max(0, Math.sin(t * 9 + sem * 3.1)) * Math.sin(t * 23 + sem);      // nós e caroços ao longo da raiz
      for (let j = 0; j <= rad; j++) {
        const k = i * (rad + 1) + j, irr = 0.8 + 0.35 * (0.5 + 0.5 * Math.sin(j * 2.3 + i * 1.7 + sem * 5.3));
        V.fromBufferAttribute(pos, k).sub(P).multiplyScalar(r * irr); V.y *= 0.62; V.add(P); pos.setXYZ(k, V.x, V.y, V.z);
        uv.setXY(k, uv.getX(k) * L / 1.4, uv.getY(k));
      }
    }
    g.computeVertexNormals(); return g;
  }
  const cristalM = new THREE.MeshLambertMaterial({ color: 0x2a1840, emissive: 0x3a1460, emissiveIntensity: 0.9, flatShading: true });
  const pedraM = PM('pedra.jpg', [1, 1], 0x9890a0), pedraE = PM('pedra.jpg', [1, 1], 0x6a6474), brancoM = PM('pedra.jpg', [1, 1], 0xe8e6f0);
  // junta várias peças numa geometria só (posição e normal)
  function juntar(lista) {
    const gs = lista.map(([geo, m4]) => { const g = (geo.index ? geo.toNonIndexed() : geo.clone()); g.applyMatrix4(m4); return g; });
    const n = gs.reduce((t, g) => t + g.attributes.position.count, 0), pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), temUv = gs.every(g => g.attributes.uv), uvs = temUv ? new Float32Array(n * 2) : null;
    let i = 0; for (const g of gs) { pos.set(g.attributes.position.array, i * 3); nor.set(g.attributes.normal.array, i * 3); if (temUv) uvs.set(g.attributes.uv.array, i * 2); i += g.attributes.position.count; g.dispose(); }
    const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); if (temUv) out.setAttribute('uv', new THREE.BufferAttribute(uvs, 2)); out.computeBoundingSphere(); return out;
  }
  const M4 = (x, y, z, rx = 0, ry = 0, rz = 0, s = 1) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(s, s, s));

  // ---------------------------------------------------------------- chão
  (function terreno() {
    const geo = new THREE.PlaneGeometry(B.w, B.h, TOUCH ? 150 : 240, TOUCH ? 120 : 192); geo.rotateX(-Math.PI / 2); geo.translate(B.x0 + B.w / 2, 0, B.z0 + B.h / 2);
    const pos = geo.attributes.position, col = new Float32Array(pos.count * 3), wts = new Float32Array(pos.count * 4);
    for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), z = pos.getZ(i), y = h(x, z); pos.setY(i, y); const m = mix(x, z, y); col.set(m.t, i * 3); wts.set(m.w, i * 4); }
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.setAttribute('aW', new THREE.BufferAttribute(wts, 4)); geo.computeVertexNormals();
    /* 23/12: o morro não entra no túnel nem na sala (eram as "paredes esticadas"): ali o terreno tem um buraco e o templo traz o próprio chão */
    const oco = i => { const x = pos.getX(i), z = pos.getZ(i); return (Math.abs(x - TUN.x) < (z > WALL.z - 2.2 ? 4.2 : 5.2) && z < WALL.z + 0.3 && z > HALL.z) || Math.hypot(x - HALL.x, z - HALL.z) < HR + 2.2; }, I0 = geo.index.array, I1 = [];
    for (let i = 0; i < I0.length; i += 3) if (!(oco(I0[i]) || oco(I0[i + 1]) || oco(I0[i + 2]))) I1.push(I0[i], I0[i + 1], I0[i + 2]); geo.setIndex(I1);
    const t = new THREE.Mesh(geo, window.TERRAIN_MAT || new THREE.MeshLambertMaterial({ vertexColors: true })); t.receiveShadow = true; G.add(t);
  })();

  // ---------------------------------------------------------------- árvores colossais, mortas, com cristais e raízes de osso
  (function arvores() {
    // uma árvore: tronco que afina, galhos tortos subindo, sem nenhuma folha
    const partes = [], raizes = [], crist = [];
    const tronco = new THREE.LatheGeometry([[1.5, 0], [1.1, 0.8], [0.85, 3], [0.7, 7], [0.5, 11], [0.32, 14], [0.12, 16]].map(([r, y]) => new THREE.Vector2(r, y)), 9);
    partes.push([tronco, new THREE.Matrix4()]);
    const galho = (y, a, incl, L, r) => { const g = new THREE.CylinderGeometry(r * 0.35, r, L, 6); g.translate(0, L / 2, 0); partes.push([g, M4(0, y, 0, 0, a, incl)]); return { y, a, incl, L }; };
    const gs = [galho(7, 0.3, 0.9, 6, 0.32), galho(9, 2.4, 0.8, 5.5, 0.28), galho(11, 4.3, 0.95, 5, 0.24), galho(12.5, 1.4, 0.6, 4, 0.18), galho(13.5, 3.5, 0.7, 3.5, 0.15), galho(5, 5.4, 1.15, 4, 0.26)];
    for (const gg of gs) {                                                       // galhinhos nas pontas
      const e = new THREE.Euler(0, gg.a, gg.incl), d = new THREE.Vector3(0, gg.L, 0).applyEuler(e);
      for (const s of [-0.6, 0.7]) { const g = new THREE.CylinderGeometry(0.03, 0.09, 2.2, 5); g.translate(0, 1.1, 0); partes.push([g, M4(d.x * 0.85, gg.y + d.y * 0.85, d.z * 0.85, 0, gg.a + s, gg.incl * 0.6 + s * 0.4)]); }
    }
    // raízes (20/11): cada árvore tem um dos 8 jeitos, com 3 a 8 raízes de tamanho, grossura e caminho diferentes;
    // algumas se dividem em duas, outras fazem um arco e voltam para a terra, e as pontas sempre entram no chão
    const VAR_R = 8, raizVar = [];
    for (let v = 0; v < VAR_R; v++) {
      let sd = 77 + v * 1013; const rnd = (a = 0, b = 1) => { sd = (sd * 16807) % 2147483647; return a + (sd / 2147483647) * (b - a); };
      const lst = [], n = Math.floor(rnd(3, 9));
      let ang = rnd(0, TAU);
      for (let k = 0; k < n; k++) {
        ang += TAU / n * rnd(0.55, 1.45);
        const L = rnd(1.6, k % 3 === 0 ? 5.8 : 3.8), r0 = rnd(0.32, 0.8) * (0.6 + L / 9), alto = rnd(0.8, 1.7), arco = rnd() < 0.35 ? rnd(0.25, 0.6) : rnd(0, 0.15);
        const w1 = rnd(0.2, 0.55), w2 = rnd(-3, 3), pts = [];
        for (let i = 0; i <= 8; i++) {
          const t = i / 8, r = 0.55 + t * L, aa = ang + Math.sin(t * 3.4 + w2) * w1 * t;
          pts.push(new THREE.Vector3(Math.sin(aa) * r, alto * Math.pow(1 - t, 2.6) + arco * Math.sin(t * Math.PI) + 0.25 - t * 0.6, Math.cos(aa) * r));
        }
        lst.push([raizTubo(pts, r0, 0.03, 20, 7, false, v * 9 + k), new THREE.Matrix4()]);
        if (L > 2.6 && rnd() < 0.55) {                                           // a raiz se divide
          const t0 = rnd(0.3, 0.55), p0 = pts[Math.round(t0 * 8)], lado = rnd() < 0.5 ? -1 : 1, a2 = ang + lado * rnd(0.45, 0.9), L2 = L * rnd(0.35, 0.6), q = [];
          for (let i = 0; i <= 5; i++) { const t = i / 5; q.push(new THREE.Vector3(p0.x + Math.sin(a2) * L2 * t, p0.y * (1 - t) + 0.15 * Math.sin(t * Math.PI) - t * 0.35, p0.z + Math.cos(a2) * L2 * t)); }
          lst.push([raizTubo(q, r0 * 0.45, 0.025, 12, 6, false, v * 9 + k + 50), new THREE.Matrix4()]);
        }
      }
      raizVar.push(juntar(lst));
    }
    const cr = new THREE.OctahedronGeometry(0.5, 0); cr.scale(0.6, 1.8, 0.6);
    [[0.95, 2.2, 0.2], [0.8, 4.5, 2.6], [0.75, 6, 4.4], [1.0, 1.4, 5.2]].forEach(([r, y, a], k) => { for (let j = 0; j < 3; j++) crist.push([cr, M4(Math.sin(a + j * 0.25) * r, y + j * 0.3, Math.cos(a + j * 0.25) * r, (j - 1) * 0.5, a, (j - 1) * 0.4, 0.7 + j * 0.25)]); });
    const geoT = juntar(partes), geoC = juntar(crist);
    const lista = [];
    for (let i = 0; i < 6000 && lista.length < (TOUCH ? 140 : 210); i++) {
      const x = rand(B.x0 + 10, B.x0 + B.w - 10), z = rand(MONTE + 6, B.z0 + B.h - 10);
      if (dRoad(x, z) < 5 || Math.hypot(x - CLAR.x, z - CLAR.z) < 18 || Math.hypot(x - GUARD.x, z - GUARD.z) < 19 || Math.hypot(x - FGATE.x, z - FGATE.z) < 12 || Math.hypot(x - FGATE_V.x, z - FGATE_V.z) < 12 || Math.abs(x - WALL.x) < 14 && z < WALL.z + 12 || lista.some(o => Math.hypot(o.x - x, o.z - z) < 6.5)) continue;
      lista.push({ x, z, s: rand(1.0, 1.7), r: rand(0, TAU), c: false });   // sem os cristais roxos no tronco (o Rone achou feio)
    }
    const NV = 4; for (const o of lista) { o.y = h(o.x, o.z) - 0.35; o.e = 'colossal'; o.v = Math.floor(rand(0, NV)); o.k = o.s * 0.86; o.ry = o.r; }
    const mk = (geo, mat, l) => { const im = new THREE.InstancedMesh(geo, mat, l.length); im.castShadow = !TOUCH; im.frustumCulled = false; l.forEach((o, i) => im.setMatrixAt(i, M4(o.x, h(o.x, o.z) - 0.3, o.z, rand(-0.05, 0.05), o.r, rand(-0.05, 0.05), o.s))); G.add(im); return im; };
    Bosque.mata(lista, { cena: G, perto: TOUCH ? 40 : 64 });   /* 24/12: as colossais do bosque.js (de longe viram foto) */
    raizVar.forEach((g, v) => { const l = lista.filter((o, i) => i % VAR_R === v); if (l.length) mk(g, raizM, l); });
    lista.forEach(o => addOb(o.x, o.z, 1.3 * o.s)); ARVS.push(...lista);
    // ossos e raízes soltas pelo chão
    // raiz solta: sai da terra, faz uma curva baixa e volta para a terra (as pontas ficam enterradas)
    const solts = [0, 1, 2, 3].map(v => { let sd = 991 + v * 577; const rnd = (a = 0, b = 1) => { sd = (sd * 16807) % 2147483647; return a + (sd / 2147483647) * (b - a); };
      const L = rnd(2.2, 4.2), pts = []; for (let i = 0; i <= 5; i++) { const t = i / 5; pts.push(new THREE.Vector3(-L + 2 * L * t, 0.05 + rnd(0.15, 0.45) * Math.sin(t * Math.PI), rnd(-0.6, 0.6))); }
      return raizTubo(pts, rnd(0.16, 0.3), 0.03, 16, 6, true, v + 30); });
    const ls = []; for (let i = 0; i < 200 && ls.length < 50; i++) { const x = rand(B.x0 + 10, B.x0 + B.w - 10), z = rand(MONTE + 6, B.z0 + B.h - 10); if (dRoad(x, z) > 4 && Math.hypot(x - CLAR.x, z - CLAR.z) > 16) ls.push({ x, z, s: rand(0.7, 1.4), r: rand(0, TAU) }); }
    solts.forEach((g, v) => { const l = ls.filter((o, i) => i % 4 === v); if (l.length) mk(g, raizM, l); });
  })();

  // ---------------------------------------------------------------- Clareira de Lira: o único lugar onde o vento ainda passa
  (function clareira() {
    const y = h(CLAR.x, CLAR.z);
    for (let k = 0; k < 9; k++) {                                                // pedras de pé em roda
      const a = k / 9 * TAU, r = 12, x = CLAR.x + Math.sin(a) * r, z = CLAR.z + Math.cos(a) * r;
      if (Math.abs(Math.atan2(Math.sin(a - 1.57), Math.cos(a - 1.57))) < 0.4 || Math.abs(Math.atan2(Math.sin(a + 1.57), Math.cos(a + 1.57))) < 0.4) continue;   // deixa a trilha livre
      const p = TemploRaiz.peca('menir', k % 5, [3, 5, 3]); p.position.set(x, h(x, z) - 0.05, z); p.rotation.set(rand(-0.06, 0.06), a + Math.PI, rand(-0.06, 0.06)); G.add(p); addOb(x, z, 0.9);
    }
    // fogo-fátuo: chama fria azulada (Lira está morta; o fogo também)
    const fx = CLAR.x, fz = CLAR.z + 3;
    for (let k = 0; k < 7; k++) { const a = k / 7 * TAU, s = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28, 0), pedraE); s.position.set(fx + Math.cos(a) * 0.8, y + 0.15, fz + Math.sin(a) * 0.8); ARQ.add(s); }
    fogo.push(brilho(fx, y + 0.8, fz, 0x9ad8ff, 2.4, 0.8), brilho(fx, y + 1.2, fz, 0xe8f4ff, 1.1, 0.9)); addOb(fx, fz, 0.9);
    const luz = new LuzP(0x9ad8ff, 1.3, 26); luz.position.set(fx, y + 2, fz); G.add(luz);
    // troncos para sentar e a árvore de Lira (morta, com uma fita amarrada)
    for (const [dx, dz, r] of [[-3, 5, 0.4], [3.4, 5.6, -0.5], [0, 7, 1.57]]) { const t = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.38, 2.4, 8).rotateZ(Math.PI / 2), casca); t.position.set(fx + dx, y + 0.35, fz + dz - 3); t.rotation.y = r; ARQ.add(t); }
    /* 24/12: a árvore dela é uma colossal pequena, com a fita vermelha dando a volta no tronco e a ponta solta no vento */
    const lx = CLAR.x - 7.4, lz = CLAR.z - 6.4, LV = [{ x: lx, y: y - 0.25, z: lz, k: 0.58, ry: 0.8, e: 'colossal', v: 0 }]; addOb(lx, lz, 1.0);
    const fitaM = new THREE.MeshLambertMaterial({ color: 0xc8283c, emissive: 0x3a060c, side: THREE.DoubleSide }), vt = [], ix = []; for (let i = 0; i <= 26; i++) { const t = i / 26, a = t * 7.4, r = 0.60 - t * 0.04; vt.push(lx + Math.sin(a) * r, y + 1.5 + t * 0.9, lz + Math.cos(a) * r, lx + Math.sin(a) * r, y + 1.68 + t * 0.9, lz + Math.cos(a) * r); if (i < 26) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); }
    const vg = new THREE.BufferGeometry(); vg.setAttribute('position', new THREE.Float32BufferAttribute(vt, 3)); vg.setIndex(ix); vg.computeVertexNormals(); G.add(new THREE.Mesh(vg, fitaM));
    const solta = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.18, 14, 1).translate(0.75, 0, 0), fitaM.clone()); solta.material.onBeforeCompile = sh => { sh.uniforms.uV = Bosque.VENTO; sh.vertexShader = 'uniform float uV;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed.z += sin(uV * 3.2 - position.x * 4.2) * 0.16 * position.x; transformed.y += -position.x * position.x * 0.24 + sin(uV * 2.3 - position.x * 3.0) * 0.07 * position.x;'); }; solta.position.set(lx + 0.45, y + 2.45, lz + 0.42); solta.rotation.y = -0.7; G.add(solta);
    /* em volta, só mudas vivas: o único lugar da floresta onde ainda cresce alguma coisa */
    for (const [a, r, e, v, k] of [[0.55, 13.6, 'betula', 0, 0.62], [2.55, 13.4, 'betula', 1, 0.7], [3.75, 14.2, 'carvalho', 1, 0.52], [5.6, 13.6, 'betula', 0, 0.5], [4.1, 11.9, 'betula', 1, 0.4]]) { const x = CLAR.x + Math.sin(a) * r, z = CLAR.z + Math.cos(a) * r; if (dRoad(x, z) < 3.4 || ocupado(x, z, 0.7)) continue; LV.push({ x, y: h(x, z) - 0.1, z, k, ry: a * 3, e, v }); addOb(x, z, 0.45); }
    Bosque.mata(LV, { cena: G });
    { const F = [], C = [], m4 = (x, z, k) => M4(x, h(x, z) - 0.03, z, 0, rand(0, TAU), 0, k); for (let i = 0; i < 900 && (F.length < (TOUCH ? 90 : 170) || C.length < (TOUCH ? 90 : 160)); i++) { const a = rand(0, TAU), r = Math.sqrt(Math.random()) * 15.5, x = CLAR.x + Math.sin(a) * r, z = CLAR.z + Math.cos(a) * r; if (dRoad(x, z) < 2.4 || Math.hypot(x - fx, z - fz) < 2.6) continue; if (i % 2 && F.length < (TOUCH ? 90 : 170)) F.push(m4(x, z, rand(0.6, 1.0))); else if (r > 6 && C.length < (TOUCH ? 90 : 160)) C.push(m4(x, z, rand(0.35, 0.6))); }
      for (const [P9, L] of [[Bosque.flores(), F], [Bosque.capim(), C]]) { const im = new THREE.InstancedMesh(P9.geo, P9.mat, L.length); L.forEach((m, i) => { im.setMatrixAt(i, m); im.setColorAt(i, new THREE.Color(1, 1, 1)); }); im.frustumCulled = false; im.receiveShadow = true; G.add(im); } }
  })();

  // ---------------------------------------------------------------- clareira do Guardião Branco: pilares quebrados da Ordem da Essência
  (function ordem() {
    const y = h(GUARD.x, GUARD.z);
    const RUNA = ctex(256, 256, g => { g.translate(128, 128); g.strokeStyle = 'rgba(122,216,255,.9)'; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 118, 0, TAU); g.stroke(); g.beginPath(); g.arc(0, 0, 92, 0, TAU); g.stroke();
      g.font = 'bold 22px serif'; g.fillStyle = 'rgba(122,216,255,.9)'; for (let k = 0; k < 16; k++) { g.save(); g.rotate(k / 16 * TAU); g.fillText('ᚱᛟᚾᛁᚨᛖᛞᛊᚦᛏᛒᛚᛗᛜᛟᛞ'[k], -7, -98); g.restore(); } });
    const rm = new THREE.Mesh(new THREE.CircleGeometry(12, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: RUNA, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); rm.position.set(GUARD.x, y + 0.08, GUARD.z); G.add(rm); runas.push(rm);
    /* 23/12: pilares novos (templo_raiz.js): inteiros com capitel, partidos e tocos, com runas acesas */
    for (let k = 0; k < 8; k++) { const a = k / 8 * TAU + 0.2, x = GUARD.x + Math.sin(a) * 14, z = GUARD.z + Math.cos(a) * 14, v = [0, 1, 3, 2, 6, 4, 5, 9][k], p = TemploRaiz.peca('pilar', v, [5, 8, 5]); p.position.set(x, h(x, z) - 0.15, z); p.rotation.y = a + Math.PI; p.castShadow = !TOUCH; G.add(p); addOb(x, z, 1.2); if (v % 3) addOb(x + Math.sin(a + Math.PI / 2 + 0.2) * 2.2, z + Math.cos(a + Math.PI / 2 + 0.2) * 2.2, 0.7); }
  })();

  // ---------------------------------------------------------------- Templo da Primeira Raiz
  const vozes = [], fogos = [];   /* fogos: [x, y, z, cor, largura, altura], chamas que ficam acesas no templo */
  (function templo() {
    /* 23/12: parede, túnel, gente presa nas paredes, sala e estátua refeitos (templo_raiz.js) */
    const y0 = 0.3, sy = y0, PW = 2.7, poe = (nome, v, x, y, z, ry, lim, k = 1) => { const m = TemploRaiz.peca(nome, v, lim); m.position.set(x, y, z); m.rotation.y = ry; m.scale.setScalar(k); m.receiveShadow = true; m.castShadow = false; G.add(m); return m; }, letra = (txt, w, hh, px, x, y, z) => { const m = TemploRaiz.letreiro(txt, w, hh, px); m.position.set(x, y, z); G.add(m); return m; };
    // a parede da encosta com os dois espinhos (um claro e um escuro) e, entre eles, a inscrição
    poe('parede', 0, WALL.x, y0, WALL.z - 2.1, 0, [38, 20, 9]); letra('SOMENTE OS QUE CARREGAM\nA RUPTURA PODEM ENTRAR', 6.4, 1.2, 74, WALL.x, y0 + 8.9, WALL.z - 1.2);
    for (let x = -12.2; x <= 12.2; x += 1.6) if (Math.abs(x) > PW + 0.4) addOb(WALL.x + x, WALL.z - 1.6, 0.9);
    for (const o of [-1, 1]) { addOb(WALL.x + o * 4.4, WALL.z + 1.8, 0.55); fogos.push([WALL.x + o * 4.4, y0 + 1.72, WALL.z + 1.8, o < 0 ? 0xffb838 : 0x9a40ff, 1.1, 1.5]); }
    // túnel de raízes petrificadas, com os cristais que guardam vozes e os mortos presos nas paredes
    const L = TUN.z1 - TUN.z0; poe('tunel', L + 1.6, TUN.x, y0, TUN.z1 - 1.4, 0, [8, 6, L + 2]).geometry;
    const FRASES = ['— Não...', '— Não deixe que ele descubra.', '— A Fonte não pode ser aberta.', '— Ele voltou.', '— Antes de haver dois...'];
    for (let k = 0; k < 6; k++) vozes.push({ x: TUN.x, z: TUN.z1 - 1 - k * 5 * (L - 2) / 26, txt: FRASES[k % FRASES.length], dita: false });
    [[1, 1], [-1, 0], [1, 2], [-1, 3], [1, 0], [-1, 1], [1, 3], [-1, 2]].forEach(([o, v], k) => { const z = TUN.z1 - 3.4 - k * 2.75; poe('preso', v, TUN.x + o * 2.95, y0 + (v === 2 ? 0.55 : 0.35) + (k % 3) * 0.12, z, -o * Math.PI / 2, [2, 3, 2], 1.02); brilho(TUN.x + o * 2.1, y0 + 1.6, z, [0xffc860, 0xff5a40, 0x9a6aff, 0xffc860][v], 1.7, 0.34); });
    for (let k = 0; k < 12; k++) { const o = k % 2 ? 1 : -1, z = TUN.z1 - 2 - k * (L - 3) / 12; brilho(TUN.x + o * 2.5, y0 + 2.6 + (k % 4) * 0.5, z, [0xffc860, 0xff4a40, 0x9a6aff][k % 3], 1.0, 0.5); }
    // a sala redonda: colunas de raiz que se juntam no alto, chão em espiral de luz e sombra e, no meio, os dois irmãos de rostos iguais
    poe('sala', 0, HALL.x, y0, HALL.z, 0, [32, 16, 32]); poe('chao', 0, HALL.x, y0 + 0.0, HALL.z, 0, [32, 1, 32]); poe('irmaos', 0, HALL.x, y0, HALL.z, 0, [7, 10, 7], 1.12); addOb(HALL.x, HALL.z, 3.6);
    letra('ANTES DE HAVER DOIS, HOUVE UM.', 5.6, 0.62, 62, HALL.x, sy + 1.12, HALL.z + 3.32);
    [[0.55, 0], [1.33, 1], [2.12, 3], [2.9, 0], [3.68, 1], [4.47, 2], [5.25, 3]].forEach(([a, v]) => { const x = HALL.x + Math.sin(a) * 14.4, z = HALL.z + Math.cos(a) * 14.4; poe('preso', v, x, y0 + 0.3, z, a + Math.PI, [3, 4, 3], 1.45); brilho(HALL.x + Math.sin(a) * 12.9, y0 + 2.6, HALL.z + Math.cos(a) * 12.9, [0xffc860, 0xff5a40, 0x9a6aff, 0xffc860][v], 2.6, 0.32); });
    brilho(HALL.x, sy + 13.6, HALL.z, 0xffe8c0, 9, 0.5); fogos.push([HALL.x - 5.4, y0 + 0.1, HALL.z + 4.4, 0xffb838, 1.0, 1.3], [HALL.x + 5.4, y0 + 0.1, HALL.z + 4.4, 0x9a40ff, 1.0, 1.3]);
    const luz = new LuzP(0xffd8a0, 1.4, 34); luz.position.set(HALL.x, sy + 9, HALL.z); G.add(luz);
    const lt = new LuzP(0xff8a50, 0.9, 20); lt.position.set(TUN.x, sy + 4, (TUN.z0 + TUN.z1) / 2); G.add(lt);
  })();

  // ---------------------------------------------------------------- passagem de volta para Valdora (arco igual ao das outras passagens)
  if (typeof Valdora !== 'undefined' && Valdora.arch) Valdora.arch(G, FGATE.x - 1, FGATE.z, -Math.PI / 2, '← Valdora', h(FGATE.x - 1, FGATE.z));

  // ---------------------------------------------------------------- raízes-costela, troncos caídos, marcos e o chão de folhas mortas (24/12)
  (function detalhes() {
    const rd = Pintura3D.sorteio(404), P9 = [], livre = (x, z, r) => !ocupado(x, z, r) && z > MONTE + 9 && Math.hypot(x - CLAR.x, z - CLAR.z) > 19 && Math.hypot(x - GUARD.x, z - GUARD.z) > 19 && Math.hypot(x - FGATE.x, z - FGATE.z) > 11 && Math.hypot(x - FGATE_V.x, z - FGATE_V.z) > 11 && P9.every(p => Math.hypot(p.x - x, p.z - z) > p.r + r + 3), lugar = (r, rua) => { for (let i = 0; i < 400; i++) { const x = B.x0 + 14 + rd() * (B.w - 28), z = MONTE + 10 + rd() * (B.z0 + B.h - MONTE - 24); if (dRoad(x, z) > rua && livre(x, z, r)) return [x, z]; } return null; };
    const poe = (nome, v, x, z, ry, k, r, obs) => { P9.push({ nome, v, x, z, r, m: M4(x, h(x, z) - 0.05, z, 0, ry, 0, k) }); for (const [ox, oz, or] of obs) addOb(x + (Math.cos(ry) * ox + Math.sin(ry) * oz) * k, z + (-Math.sin(ry) * ox + Math.cos(ry) * oz) * k, or * k); };
    /* arcos de raiz sobre a trilha: passa-se por baixo */
    const trilha = (x, z) => { let m = [0, 1e9]; for (let k = 0; k < 24; k++) { const a = k / 24 * Math.PI, d = Math.max(dRoad(x + Math.cos(a) * 5, z + Math.sin(a) * 5), dRoad(x - Math.cos(a) * 5, z - Math.sin(a) * 5)); if (d < m[1]) m = [a, d]; } return m[0]; };
    { let n = 0; for (let x = B.x0 + 42; x < B.x0 + B.w - 30 && n < 5; x += 6) { let bz = null, bd = 2; for (let z = MONTE + 14; z < B.z0 + B.h - 14; z += 1.5) { const d = dRoad(x, z); if (d < bd) { bd = d; bz = z; } } if (bz == null || Math.hypot(x - CLAR.x, bz - CLAR.z) < 24 || Math.hypot(x - GUARD.x, bz - GUARD.z) < 24 || P9.some(p => Math.hypot(p.x - x, p.z - bz) < 38)) continue; const a = trilha(x, bz), ry = -a + Math.PI / 2; if ([-1, 1].some(s => ocupado(x + Math.cos(ry) * 4.6 * s, bz - Math.sin(ry) * 4.6 * s, 0.3))) continue; poe('costela', 2, x, bz, ry, 1, 6, [[-4.6, 0, 0.75], [4.6, 0, 0.75]]); n++; } }
    for (let i = 0; i < (TOUCH ? 9 : 12); i++) { const p = lugar(5, 6.5); if (!p) break; const v = i % 3 === 2 ? 1 : 0, ob = []; for (let k = 0; k < 6; k++) for (const s of v ? [1] : [-1, 1]) ob.push([s * 2.0, -4 + k * 1.6, 0.42]); poe('costela', v, p[0], p[1], rd() * 6.28, 0.95 + rd() * 0.35, 5, ob); }
    for (let i = 0; i < 8; i++) { const p = lugar(5, 7); if (!p) break; poe('tombada', i % 2, p[0], p[1], rd() * 6.28, 0.9 + rd() * 0.35, 5, [-4, -2.9, -1.8, -0.7, 0.4, 1.5, 2.6, 3.7].map(x => [x, 0, 1.05])); }
    { let ult = null, k = 0; for (let i = 0; i < 900 && k < 13; i++) { const x = B.x0 + 16 + rd() * (B.w - 32), z = MONTE + 10 + rd() * (B.z0 + B.h - MONTE - 24), d = dRoad(x, z); if (d < 3.4 || d > 4.6 || !livre(x, z, 0.8) || P9.some(p => p.nome === 'marco' && Math.hypot(p.x - x, p.z - z) < 24)) continue; const a = trilha(x, z); poe('marco', k % 3, x, z, -a + (rd() < 0.5 ? 0 : Math.PI), 0.9 + rd() * 0.25, 1, [[0, 0, 0.6]]); k++; } }
    for (let i = 0; i < 14; i++) { const p = lugar(1.4, 5); if (p) poe('pedrasC', 0, p[0], p[1], rd() * 6, 0.8 + rd() * 0.8, 1.4, [[0, 0, 0.6]]); }
    /* soldadas em blocos, feitas quando se entra na floresta */
    let ob = null; CONSTROI.push(function* () { const F = new Map(), Bl = new Map(); for (const p of P9) { const k = Math.floor(p.x / 48) + ',' + Math.floor(p.z / 48); if (!Bl.has(k)) Bl.set(k, []); Bl.get(k).push(p); } for (const b of [...Bl.values()].sort((a, c) => Math.hypot(a[0].x - P.x, a[0].z - P.z) - Math.hypot(c[0].x - P.x, c[0].z - P.z))) { let cx = 0, cz = 0; for (const p of b) { const c = p.nome + p.v; if (!F.has(c)) { F.set(c, FlorMorta.forma(p.nome, p.v)); yield; } cx += p.x / b.length; cz += p.z / b.length; } const d = new THREE.Matrix4().makeTranslation(-cx, 0, -cz), g = Pintura3D.soldar(b.map(p => [{ geometry: F.get(p.nome + p.v) }, d.clone().multiply(p.m)])); g.computeBoundingSphere(); g.userData.corte = [0.05, 0.12]; const m = new THREE.Mesh(g, Pintura3D.LITM); m.position.set(cx, 0, cz); m.castShadow = !TOUCH; m.receiveShadow = true; G.add(m); yield; } });
    /* cogumelos no pé das árvores, folhas mortas e capim seco */
    const cop = (geo, mat, L, cor) => { const im = new THREE.InstancedMesh(geo, mat, L.length); L.forEach((m, i) => { im.setMatrixAt(i, m); if (cor) im.setColorAt(i, cor(i)); }); im.frustumCulled = false; im.receiveShadow = true; G.add(im); return im; }, CG = [], FO = [], CS = [], tr = [];
    for (const t of ARVS) if (rd() < 0.42) { const a = rd() * 6.28, r = 1.5 * t.s + rd() * 0.5, x = t.x + Math.sin(a) * r, z = t.z + Math.cos(a) * r; CG.push(M4(x, h(x, z) - 0.02, z, 0, rd() * 6, 0, 0.9 + rd() * 0.9)); }
    for (let i = 0; i < (TOUCH ? 700 : 1500); i++) { const x = B.x0 + 8 + rd() * (B.w - 16), z = MONTE + 6 + rd() * (B.z0 + B.h - MONTE - 14); if (Math.hypot(x - CLAR.x, z - CLAR.z) < 12) continue; const e = 0.5, nx = h(x + e, z) - h(x - e, z), nz = h(x, z + e) - h(x, z - e); FO.push(M4(x, h(x, z) + 0.035, z, nz, rd() * 6, -nx, 1.1 + rd() * 1.3)); }
    for (let i = 0; i < (TOUCH ? 520 : 1100); i++) { const x = B.x0 + 8 + rd() * (B.w - 16), z = MONTE + 6 + rd() * (B.z0 + B.h - MONTE - 14); if (dRoad(x, z) < 3.4 || Math.hypot(x - CLAR.x, z - CLAR.z) < 17 || Math.sin(x * 0.12) * Math.cos(z * 0.1) + Math.sin(x * 0.27 + z * 0.2) * 0.5 < 0.15) continue; CS.push(M4(x, h(x, z) - 0.04, z, 0, rd() * 6, 0, 0.4 + rd() * 0.5)); }
    if (CG.length) cop(FlorMorta.forma('cogumelo'), Pintura3D.LITM, CG);
    cop(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ map: FlorMorta.folhas(), alphaTest: 0.4, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }), FO);
    const cs = Bosque.capim(), mc = Bosque.folhagem(Bosque.texP('capim'), { forca: 0.15, sombra: 0.08 }); cop(cs.geo, mc, CS, i => tr[i % 3] || (tr[i % 3] = new THREE.Color([0x8e8790, 0x7d7680, 0xa39a96][i % 3])));
  })();

  // ---------------------------------------------------------------- horizonte: serras em camadas (neblina.js) e lençol de névoa parada
  { const cx = B.x0 + B.w / 2, cz = B.z0 + B.h / 2; for (const [fora, hb, hv, n, sem, tom] of [[128, 34, 44, 150, 5, 0.86], [92, 18, 34, 170, 9, 0.66], [62, 8, 22, 190, 13, 0.46]]) { const m = new THREE.Mesh(Neblina.serra(cx, cz, B.w / 2 + fora, B.h / 2 + fora, hb, hv, n, sem, tom, 0.45), SERRA_M); m.frustumCulled = false; m.renderOrder = -0.5; G.add(m); } }
  const nevoaF = Neblina.lencol(G, { altura: h, dens: (x, z) => smooth(2.6, -0.2, h(x, z)) * smooth(13, 26, Math.hypot(x - CLAR.x, z - CLAR.z)) * smooth(MONTE - 2, MONTE + 8, z), Y: TOUCH ? [0.4, 0.95] : [0.3, 0.7, 1.15], cor: 'mix(hor * .50, hor * .95, b)', forca: 0.55 });
  // esporos parados no ar (a floresta "prendia a respiração")
  const esporos = (() => {
    const N = TOUCH ? 70 : 140, pos = new Float32Array(N * 3), sd = [];
    for (let i = 0; i < N; i++) sd.push([rand(-24, 24), rand(0.5, 9), rand(-24, 24), rand(0, 9)]);
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const pts = new THREE.Points(geo, new THREE.PointsMaterial({ map: pontoTex(), alphaTest: 0.02, color: 0xb89aff, size: 0.12, transparent: true, opacity: 0.6, depthWrite: false })); pts.frustumCulled = false; G.add(pts);
    return { pts, pos, sd, N };
  })();
  fundir(ARQ);

  // ---------------------------------------------------------------- mapas (minimapa e mapa grande)
  const map = { x0: B.x0, z0: B.z0, w: B.w, h: B.h, places: [[CLAR, 'Clareira de Lira'], [GUARD, 'Pilares da Ordem'], [{ x: WALL.x, z: WALL.z + 2 }, 'Templo da Primeira Raiz'], [{ x: FGATE.x + 4, z: FGATE.z }, '← Valdora']], cities: [{ c: CLAR, z: 'clareira', n: 'Clareira de Lira', R: 16 }] };
  function paint(W, H) {
    const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), img = x.createImageData(W, H), col = new THREE.Color();
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const wx = B.x0 + (i + 0.5) / W * B.w, wz = B.z0 + (j + 0.5) / H * B.h, y = h(wx, wz), m = mix(wx, wz, y);
      col.setRGB(m.t[0] * 0.5, m.t[1] * 0.5, m.t[2] * 0.52); const l = 0.8 + Math.min(0.6, y * 0.03);
      if (m.w[0] > 0.9) col.setRGB(0.42, 0.34, 0.28); if (m.w[3] > 0.5) col.setRGB(0.22, 0.2, 0.24); if (m.w[2] > 0.9) col.setRGB(0.4, 0.38, 0.44);
      const o = (j * W + i) * 4; img.data[o] = Math.min(255, col.r * 255 * l); img.data[o + 1] = Math.min(255, col.g * 255 * l); img.data[o + 2] = Math.min(255, col.b * 255 * l); img.data[o + 3] = 255;
    }
    x.putImageData(img, 0, 0);
    const k = W / B.w; x.fillStyle = '#7ad8ff'; x.beginPath(); x.arc((GUARD.x - B.x0) * k, (GUARD.z - B.z0) * k, Math.max(1.5, 4 * k), 0, TAU); x.fill();
    x.fillStyle = '#ffd890'; x.beginPath(); x.arc((HALL.x - B.x0) * k, (HALL.z - B.z0) * k, Math.max(1.5, 4 * k), 0, TAU); x.fill();
    return c;
  }
  let painted = false;
  map.pintar = () => ensureMaps();
  function ensureMaps() { if (painted) return; painted = true; map.mm = paint(180, 144); map.base = paint(B.w, B.h); }

  // ---------------------------------------------------------------- atravessar as passagens (Valdora ↔ Floresta)
  function blackout() { const f = document.getElementById('tfade'); if (!f) return; f.style.transition = 'none'; f.style.opacity = 1; void f.offsetWidth; f.style.transition = 'opacity .7s'; requestAnimationFrame(() => requestAnimationFrame(() => { f.style.opacity = 0; })); }
  function go(to) {
    const t = to === 'floresta' ? { x: FGATE.x + 17, z: FGATE.z, face: Math.PI / 2 } : { x: VGATE_VF.x - 17, z: VGATE_VF.z, face: -Math.PI / 2 };
    P.x = t.x; P.z = t.z; P.y = groundY(P.x, P.z); P.vy = 0; P.face = t.face; camS.x = P.x; camS.z = P.z; camS.y = P.y; camS.yaw = P.face + Math.PI; camS.dist = Math.min(camS.dist, 12); camS.cur = 6;
    if (typeof AUTO !== 'undefined') { AUTO.cx = P.x; AUTO.cz = P.z; AUTO.chk = 0; AUTO.tgT = 0; }
    blackout(); Audio8.sfx('warp');
    if (to === 'floresta') { if (!P.florestaSeen) { P.florestaSeen = 1; log('🌲 <i>"Quando Kravenox entrou, o vento se calou. Nenhum pássaro, nenhum inseto, nenhum animal. A floresta prendia a respiração."</i> Siga a trilha até a <b>Clareira de Lira</b>.', 'gold'); } }
    else log('Você voltou às <b>Terras de Valdora</b>.', 'sys');
  }
  let dentro = false, armada = true, cool = 0;
  function update(dt) {
    cool -= dt;
    const v = inFlo(P.x, P.z); if (v !== dentro) { dentro = v; G.visible = v; if (v) ensureMaps(); }
    const dV = Math.hypot(P.x - VGATE_VF.x, P.z - VGATE_VF.z), dF = Math.hypot(P.x - FGATE.x, P.z - FGATE.z);
    if (!armada && (v ? dF : dV) > 7) armada = true;
    if (!P.dead && cool <= 0 && armada) {
      if (!v && inVal(P.z) && dV < 3.4) { if (P.lv < 38) { if (dV < 2) { if (typeof autoStop === 'function') autoStop(''); log('🌲 Uma força fria te empurra de volta. <b>A Floresta Morta é para o nível 40</b> (a partir do 38).', 'bad'); P.x -= 3; } } else { if (!portalTravado()) { cool = 1.5; armada = false; go('floresta'); return; } } }
      if (v && dF < 3.4) { if (!portalTravado()) { cool = 1.5; armada = false; go('valdora'); return; } }
    }
    if (!v) return;
    Neblina.TEMPO.value = time; nevoaF.poe(); SERRA_M.color.copy(skyMat.uniforms.horizon.value);
    if (CONSTROI.length) { if (typeof CONSTROI[0] === 'function') CONSTROI[0] = CONSTROI[0](); if (CONSTROI[0].next().done) CONSTROI.shift(); }   /* uma peça por quadro, começando pelas de perto */
    /* chamas do templo: acesas na primeira visita, só aparecem de perto */
    if (fogos.length && typeof Golpes !== 'undefined') { for (const [x, y, z, cor, w, hh] of fogos.splice(0)) Golpes.luz('fogo', { x, y, z, w, h: hh, cor, life: 1e9, p: [cor === 0x9a40ff ? 1 : 0, 1, 1], frente: 0.1, upd: (k, d2, f) => { f.m.visible = inFlo(P.x, P.z) && Math.hypot(P.x - x, P.z - z) < 48; f.u.uK.value = 0.4; } });
      Golpes.luz('coluna', { x: HALL.x, y: 1.8, z: HALL.z, w: 9, h: 14, cor: 0xffdc9a, life: 1e9, forca: 0.42, cobre: 0.2, upd: (k, d2, f) => { f.m.visible = inFlo(P.x, P.z) && Math.hypot(P.x - HALL.x, P.z - HALL.z) < 40; f.u.uK.value = 0.24; } }); }
    for (const f of fogo) f.material.opacity = 0.7 + Math.sin(time * 5 + f.position.x) * 0.15;
    for (const r of runas) r.material.opacity = 0.4 + Math.sin(time * 1.5) * 0.15;
    // as vozes dos cristais do túnel
    for (const vz of vozes) { const d = Math.hypot(P.x - vz.x, P.z - vz.z); if (!vz.dita && d < 2.2) { vz.dita = true; log(`<i style="color:#e8d8ff">${vz.txt}</i>`, 'sys'); } else if (vz.dita && d > 12) vz.dita = false; }
    const E = esporos; for (let i = 0; i < E.N; i++) { const s = E.sd[i]; E.pos[i * 3] = P.x + s[0] + Math.sin(time * 0.2 + i) * 0.4; E.pos[i * 3 + 1] = P.y + s[1] + Math.sin(time * 0.3 + s[3]) * 0.3; E.pos[i * 3 + 2] = P.z + s[2]; }
    E.pts.geometry.attributes.position.needsUpdate = true;
  }
  // para o AUTO: está dentro do Templo (túnel ou sala)? e onde fica a boca do túnel, do lado de fora
  const noTemplo = (x, z) => z < MONTE + 1 && (naSala(x, z) || noTunel(x, z));
  return { h, out, zona, update, map, G, noTemplo, entrada: { x: WALL.x, z: WALL.z + 4 }, get dentro() { return dentro; } };
})();
