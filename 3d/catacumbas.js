// =====================================================================
//  💀 CATACUMBAS DO OSSÁRIO — criadas para o jogo (NÃO estão no livro).
//  Pedido do Rone (29/11, inspirado num vídeo de Lineage 2):
//  - um NPC andarilho, Mórbio, o Coveiro, fica cada dia da semana numa cidade
//    e abre a entrada das catacumbas ao lado dele;
//  - 5 andares de labirinto com corredores GIGANTES (paredes de ossário com
//    nichos de caveiras, pilares, arcos, tochas, salões com sarcófagos);
//  - monstros da próxima fase, do nível 110 ao 140, que ficam mais difíceis
//    a cada andar (1º andar ×1, 2º ×2, 3º ×3...), com XP muito melhor;
//  - drop especial: 🔺 Triângulo Vermelho, 🟩 Verde e 🟨 Amarelo, para juntar
//    MUITOS e trocar com o Mórbio pelas 8 peças da 4ª classe, que são
//    diferentes para cada classe (quem é Kravenox só vê as do Kravenox).
//    Uma peça por semana: os 8 itens levam 2 meses.
// =====================================================================
'use strict';
const Catacumba = (() => {
  const N = 5, GN = 11, CEL = 16, T = 2.4, H = 12, MEIO = GN * CEL / 2, ZC = 1700;
  const LV = [110, 118, 125, 132, 140];
  const NOME_ANDAR = ['Galerias dos Ossos', 'Corredor das Lamentações', 'Salões dos Sarcófagos', 'Cripta dos Carrascos', 'Trono do Rei das Catacumbas'];
  const ANDARES = Array.from({ length: N }, (_, k) => ({ i: 'cata' + k, mina: true, cata: true, zona: 'cata', andar: k, x: 2400 + k * 320, z: ZC, y: 0, r: MEIO + 4 }));
  function andarEm(x, z) {
    if (z < ZC - MEIO - 8 || z > ZC + MEIO + 8) return null;
    const A = ANDARES[Math.round((x - 2400) / 320)];
    return A && Math.abs(x - A.x) < MEIO + 8 ? A : null;
  }
  const semente = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

  // ---------------------------------------------------------------- labirinto (igual para todos: semente fixa por andar)
  // hw[i][j] = parede a leste da célula (i, j); vw[i][j] = parede ao sul. Entrada no meio da borda sul.
  const E = { i: GN >> 1, j: GN - 1 };
  const LAB = [];
  function labirinto(k) {
    const rnd = semente(9173 + k * 7919), hw = [], vw = [], sala = [];
    for (let i = 0; i < GN; i++) { hw.push(Array(GN).fill(true)); vw.push(Array(GN).fill(true)); sala.push(Array(GN).fill(0)); }
    const vis = new Set([E.i + ',' + E.j]), pilha = [E];
    while (pilha.length) {
      const c = pilha[pilha.length - 1], viz = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => ({ i: c.i + a, j: c.j + b, a, b })).filter(v => v.i >= 0 && v.j >= 0 && v.i < GN && v.j < GN && !vis.has(v.i + ',' + v.j));
      if (!viz.length) { pilha.pop(); continue; }
      const v = viz[Math.floor(rnd() * viz.length)]; vis.add(v.i + ',' + v.j);
      if (v.a === 1) hw[c.i][c.j] = false; else if (v.a === -1) hw[v.i][v.j] = false; else if (v.b === 1) vw[c.i][c.j] = false; else vw[v.i][v.j] = false;
      pilha.push({ i: v.i, j: v.j });
    }
    // caminhos extras: menos becos sem saída (corredor de catacumba dá voltas)
    for (let n = 0; n < GN * GN * 0.16; n++) { const i = Math.floor(rnd() * (GN - 1)), j = Math.floor(rnd() * GN); if (rnd() < 0.5) hw[i][j] = false; else if (j < GN - 1) vw[i][j] = false; }
    // a célula mais longe da entrada: escada para baixo (ou o trono, no último andar)
    const dist = () => { const d = {}, q = [E]; d[E.i + ',' + E.j] = 0; while (q.length) { const c = q.shift(), dc = d[c.i + ',' + c.j];
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const i = c.i + a, j = c.j + b; if (i < 0 || j < 0 || i >= GN || j >= GN || d[i + ',' + j] !== undefined) continue;
        const ok = a === 1 ? !hw[c.i][c.j] : a === -1 ? !hw[i][j] : b === 1 ? !vw[c.i][c.j] : !vw[i][j]; if (ok) { d[i + ',' + j] = dc + 1; q.push({ i, j }); } } } return d; };
    let d = dist(), F = E; for (const kk in d) if (d[kk] > d[F.i + ',' + F.j]) { const [i, j] = kk.split(',').map(Number); F = { i, j }; }
    // salões funerários 3×3: dois por andar (no último, o salão do trono fica onde estaria a escada)
    const salas = [];
    const abrir = (ci, cj, id) => { for (let i = ci - 1; i <= ci + 1; i++) for (let j = cj - 1; j <= cj + 1; j++) { sala[i][j] = id; if (i < ci + 1) hw[i][j] = false; if (j < cj + 1) vw[i][j] = false; } salas.push({ i: ci, j: cj, id }); };
    if (k === N - 1) abrir(Math.max(1, Math.min(GN - 2, F.i)), Math.max(1, Math.min(GN - 2, F.j)), 9);
    for (let t = 0, id = 1; t < 40 && salas.filter(s => s.id < 9).length < 2; t++) {
      const ci = 1 + Math.floor(rnd() * (GN - 2)), cj = 1 + Math.floor(rnd() * (GN - 3));
      if (Math.abs(ci - E.i) + Math.abs(cj - E.j) < 4 || Math.abs(ci - F.i) <= 2 && Math.abs(cj - F.j) <= 2) continue;
      if (salas.some(s => Math.abs(s.i - ci) < 4 && Math.abs(s.j - cj) < 4)) continue;
      abrir(ci, cj, id++);
    }
    if (k === N - 1) { const s = salas.find(s => s.id === 9); F = { i: s.i, j: s.j }; }
    // becos sem saída (3 paredes): caixões em pé encostados no fundo
    const parede = (i, j, l) => l === 'o' ? i === 0 || hw[i - 1][j] : l === 'l' ? i === GN - 1 || hw[i][j] : l === 'n' ? j === 0 || vw[i][j - 1] : j === GN - 1 || vw[i][j];
    const becos = []; for (let i = 0; i < GN; i++) for (let j = 0; j < GN; j++) { const w = ['o', 'l', 'n', 's'].filter(l => parede(i, j, l)); if (w.length === 3 && !(i === E.i && j === E.j) && !(i === F.i && j === F.j)) becos.push({ i, j, aberto: ['o', 'l', 'n', 's'].find(l => !w.includes(l)) }); }
    return { hw, vw, sala, salas, F, parede, becos, rnd, obs: {} };
  }
  for (let k = 0; k < N; k++) LAB.push(labirinto(k));
  const x0 = A => A.x - MEIO, z0 = A => A.z - MEIO;
  const centro = (A, i, j) => ({ x: x0(A) + (i + 0.5) * CEL, z: z0(A) + (j + 0.5) * CEL });
  // obstáculos (círculos) guardados por célula
  function obst(k, x, z, r) { const A = ANDARES[k], i = Math.floor((x - x0(A)) / CEL), j = Math.floor((z - z0(A)) / CEL); for (let a = i - 1; a <= i + 1; a++) for (let b = j - 1; b <= j + 1; b++) (LAB[k].obs[a + ',' + b] = LAB[k].obs[a + ',' + b] || []).push({ x, z, r }); }
  // ---------------- colisão
  function bloqueia(A, x, z, r = 0.45) {
    const lx = x - x0(A), lz = z - z0(A), L = LAB[A.andar], lim = 2 * MEIO;
    if (lx < T / 2 + r || lz < T / 2 + r || lx > lim - T / 2 - r || lz > lim - T / 2 - r) return true;
    const i = Math.floor(lx / CEL), j = Math.floor(lz / CEL), fx = lx - i * CEL, fz = lz - j * CEL, m = T / 2 + r, pm = 1.6 + r;
    if ((fx < pm || fx > CEL - pm) && (fz < pm || fz > CEL - pm)) return true;                     // pilares em todos os cantos
    if (fx < m && L.parede(i, j, 'o')) return true; if (fx > CEL - m && L.parede(i, j, 'l')) return true;
    if (fz < m && L.parede(i, j, 'n')) return true; if (fz > CEL - m && L.parede(i, j, 's')) return true;
    const ob = L.obs[i + ',' + j]; if (ob) for (const o of ob) if (Math.hypot(x - o.x, z - o.z) < o.r + r) return true;
    return false;
  }

  // ---------------------------------------------------------------- texturas pintadas (uma vez só)
  const cv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; return t; };
  function caveira(g, x, y, r, rnd) {
    const gr = g.createRadialGradient(x - r * 0.3, y - r * 0.4, r * 0.1, x, y, r * 1.1); gr.addColorStop(0, '#f2e9cf'); gr.addColorStop(0.65, '#b9aa88'); gr.addColorStop(1, '#4e4434');
    g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, r, r * 0.92, 0, 0, Math.PI * 2); g.fill(); g.fillRect(x - r * 0.55, y + r * 0.45, r * 1.1, r * 0.5);
    g.fillStyle = '#140d08'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(x + s * r * 0.38, y + r * 0.08, r * 0.26, r * 0.3, s * 0.2, 0, Math.PI * 2); g.fill(); }
    g.beginPath(); g.moveTo(x, y + r * 0.3); g.lineTo(x - r * 0.1, y + r * 0.5); g.lineTo(x + r * 0.1, y + r * 0.5); g.fill();
    g.strokeStyle = '#3a2e20'; g.lineWidth = 1; for (let t = -2; t <= 2; t++) { g.beginPath(); g.moveTo(x + t * r * 0.2, y + r * 0.62); g.lineTo(x + t * r * 0.2, y + r * 0.92); g.stroke(); }
    if (rnd() < 0.3) { g.strokeStyle = 'rgba(40,30,20,.7)'; g.beginPath(); g.moveTo(x - r * 0.2, y - r * 0.8); g.lineTo(x + r * 0.1, y - r * 0.4); g.stroke(); }   // rachadura
  }
  function osso(g, x, y, len, ang) { g.save(); g.translate(x, y); g.rotate(ang); g.fillStyle = '#c8ba98'; g.fillRect(-len / 2, -2.5, len, 5); for (const s of [-1, 1]) for (const t of [-1, 1]) { g.beginPath(); g.arc(s * len / 2, t * 3, 3.6, 0, Math.PI * 2); g.fill(); } g.restore(); }
  const arco = (g, x, y, w, h) => { g.beginPath(); g.moveTo(x, y + h); g.lineTo(x, y + w / 2); g.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0); g.lineTo(x + w, y + h); g.closePath(); };
  const pedras = (g, W, H2, rnd, base, bh = 24, bw = 64) => { for (let y = 0, row = 0; y < H2; y += bh, row++) { const off = row % 2 ? 0 : bw / 2; for (let x = -off; x < W; x += bw) { const v = base + (rnd() * 26 | 0); g.fillStyle = `rgb(${v + 8},${v + 1},${v - 8})`; g.fillRect(x + 1, y + 1, bw - 2, bh - 2); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(x + 1, y + bh - 5, bw - 2, 4); g.fillStyle = 'rgba(255,240,210,.06)'; g.fillRect(x + 1, y + 1, bw - 2, 3); } } };
  let TX = null;
  function texturas() {
    if (TX) return TX;
    const rnd = semente(77);
    // parede de ossário: blocos de pedra e dois andares de nichos arqueados cheios de caveiras e ossos
    const parede = cv(512, 384, (g, W, H2) => {
      g.fillStyle = '#16120e'; g.fillRect(0, 0, W, H2); pedras(g, W, H2, rnd, 44);
      g.fillStyle = '#4e463a'; g.fillRect(0, 178, W, 22); g.fillStyle = '#2a241c'; g.fillRect(0, 196, W, 4);    // friso no meio
      for (let x = 10; x < W; x += 34) caveira(g, x + 8, 189, 7, rnd);
      for (let t = 0; t < 2; t++) for (let n = 0; n < 3; n++) {
        const nx = 26 + n * 166, ny = 14 + t * 206, nw = 128, nh = 150;
        g.fillStyle = '#6e6454'; arco(g, nx - 7, ny - 7, nw + 14, nh + 10); g.fill();
        const fundo = g.createLinearGradient(0, ny, 0, ny + nh); fundo.addColorStop(0, '#050302'); fundo.addColorStop(1, '#1a130c'); g.fillStyle = fundo; arco(g, nx, ny, nw, nh); g.fill();
        g.save(); arco(g, nx, ny, nw, nh); g.clip();
        for (let r = 0; r < 4; r++) for (let q = 0; q < 6; q++) caveira(g, nx + 10 + q * 22 + (r % 2) * 10, ny + nh - 14 - r * 24, 10 + rnd() * 2, rnd);
        for (let b = 0; b < 3; b++) osso(g, nx + nw / 2 + (rnd() - 0.5) * 40, ny + nh - 66 - b * 9, 90 + rnd() * 20, (rnd() - 0.5) * 0.25);
        g.restore();
      }
      for (let k = 0; k < 40; k++) { g.fillStyle = `rgba(${40 + rnd() * 30 | 0},${60 + rnd() * 40 | 0},${30 + rnd() * 20 | 0},${0.08 + rnd() * 0.12})`; g.beginPath(); g.arc(rnd() * W, rnd() * H2, 4 + rnd() * 18, 0, 7); g.fill(); }   // musgo e umidade
      for (let k = 0; k < 14; k++) { const x = rnd() * W; const gr = g.createLinearGradient(0, 0, 0, H2); gr.addColorStop(0, 'rgba(0,0,0,.25)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x, 0, 2 + rnd() * 5, H2 * (0.3 + rnd() * 0.6)); }   // escorridos
    });
    const chao = cv(256, 256, (g, W, H2) => {
      g.fillStyle = '#1a1612'; g.fillRect(0, 0, W, H2);
      for (const [x, y, w, h] of [[0, 0, 128, 96], [128, 0, 128, 128], [0, 96, 128, 160], [128, 128, 64, 128], [192, 128, 64, 128]]) { const v = 52 + rnd() * 20 | 0; g.fillStyle = `rgb(${v + 6},${v},${v - 8})`; g.fillRect(x + 3, y + 3, w - 6, h - 6);
        for (let k = 0; k < 30; k++) { g.fillStyle = `rgba(0,0,0,${rnd() * 0.12})`; g.fillRect(x + 3 + rnd() * (w - 10), y + 3 + rnd() * (h - 10), 3 + rnd() * 8, 2 + rnd() * 5); } }
      g.strokeStyle = 'rgba(10,8,6,.8)'; g.lineWidth = 1.5; for (let k = 0; k < 6; k++) { let x = rnd() * W, y = rnd() * H2; g.beginPath(); g.moveTo(x, y); for (let s = 0; s < 5; s++) { x += (rnd() - 0.5) * 40; y += (rnd() - 0.5) * 40; g.lineTo(x, y); } g.stroke(); }   // rachaduras
      for (let k = 0; k < 8; k++) { g.fillStyle = `rgba(70,40,30,${0.05 + rnd() * 0.08})`; g.beginPath(); g.arc(rnd() * W, rnd() * H2, 10 + rnd() * 30, 0, 7); g.fill(); }
    });
    chao.wrapS = chao.wrapT = THREE.RepeatWrapping;
    const teto = cv(256, 256, (g, W, H2) => { g.fillStyle = '#0e0b08'; g.fillRect(0, 0, W, H2); pedras(g, W, H2, rnd, 26, 32, 64); });
    teto.wrapS = teto.wrapT = THREE.RepeatWrapping;
    const pilar = cv(128, 384, (g, W, H2) => { g.fillStyle = '#16120e'; g.fillRect(0, 0, W, H2); pedras(g, W, H2, rnd, 50, 32, 42);
      g.fillStyle = '#0a0705'; arco(g, 30, 150, 68, 80); g.fill(); caveira(g, 64, 205, 16, rnd); osso(g, 64, 226, 56, 0.5); osso(g, 64, 226, 56, -0.5); });
    const teia = cv(128, 128, (g, W) => { g.strokeStyle = 'rgba(230,230,220,.55)'; g.lineWidth = 1; for (let k = 0; k < 9; k++) { const a = k / 8 * Math.PI / 2; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * W * 1.2, Math.sin(a) * W * 1.2); g.stroke(); }
      for (let r = 12; r < W * 1.2; r += 12 + r * 0.12) { g.beginPath(); for (let k = 0; k <= 8; k++) { const a = k / 8 * Math.PI / 2, rr = r * (0.92 + Math.sin(k * 1.7) * 0.06); k ? g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : g.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); } g.stroke(); } });
    const brilho = cv(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });
    const nevoa = cv(128, 128, (g) => { for (let k = 0; k < 60; k++) { const x = 64 + (rnd() - 0.5) * 80, y = 64 + (rnd() - 0.5) * 80, r = 10 + rnd() * 24, gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(200,230,210,.18)'); gr.addColorStop(1, 'rgba(200,230,210,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); } });
    const estandarte = cv(128, 256, (g, W, H2) => { g.fillStyle = '#2a0a0e'; g.fillRect(0, 0, W, H2 - 30); g.beginPath(); g.moveTo(0, H2 - 30); g.lineTo(W / 2, H2); g.lineTo(W, H2 - 30); g.fill();
      g.strokeStyle = '#c8a04a'; g.lineWidth = 4; g.strokeRect(8, 8, W - 16, H2 - 46); caveira(g, W / 2, 110, 30, rnd); osso(g, W / 2, 160, 90, 0.6); osso(g, W / 2, 160, 90, -0.6); });
    TX = { parede, chao, teto, pilar, teia, brilho, nevoa, estandarte };
    return TX;
  }
  // ---------------------------------------------------------------- materiais e formas (uma vez só)
  let MT = null;
  function materiais() {
    if (MT) return MT; const X = texturas();
    const L = (o) => new THREE.MeshLambertMaterial(o);
    MT = {
      parede: L({ map: X.parede, color: 0xd8ccb8, emissive: 0x1a120a }),
      chao: L({ map: X.chao, color: 0xc8bca8, emissive: 0x0c0806 }),
      teto: L({ map: X.teto, color: 0x9a8c78, side: THREE.BackSide }),
      pilar: L({ map: X.pilar, color: 0xd8ccb8, emissive: 0x140e08 }),
      pedra: L({ color: 0x5e554a, emissive: 0x100c08 }), pedraC: L({ color: 0x8a7e6a, emissive: 0x140e08 }), pedraE: L({ color: 0x3a342c, emissive: 0x0a0806 }),
      osso: L({ color: 0xd6c9a6, emissive: 0x2a2416 }), ferro: L({ color: 0x2a2624, emissive: 0x050403 }), madeira: L({ color: 0x4a3020, emissive: 0x0a0604 }),
      bronze: new THREE.MeshPhongMaterial({ color: 0x8a6a3a, shininess: 60, emissive: 0x1a1006 }),
      fogo: new THREE.MeshBasicMaterial({ color: 0xffa040, toneMapped: false }), fogoV: new THREE.MeshBasicMaterial({ color: 0x7dff8a, toneMapped: false }),
      vela: L({ color: 0xeee4c8, emissive: 0x2a2418 }), negro: new THREE.MeshBasicMaterial({ color: 0x000000 }),
      teia: new THREE.MeshBasicMaterial({ map: X.teia, transparent: true, depthWrite: false, side: THREE.DoubleSide, opacity: 0.75 }),
      nevoa: new THREE.MeshBasicMaterial({ map: X.nevoa, transparent: true, depthWrite: false, opacity: 0.55, color: 0x9affc0, toneMapped: false }),
      estandarte: L({ map: X.estandarte, side: THREE.DoubleSide, emissive: 0x100406 }),
      runa: new THREE.MeshBasicMaterial({ color: 0x7dff8a, transparent: true, opacity: 0.7, toneMapped: false, depthWrite: false, side: THREE.DoubleSide }),
    };
    return MT;
  }
  let GG = null;
  function formas() {
    if (GG) return GG;
    const R = CEL / 2 - 1.6;
    GG = { parede: new THREE.BoxGeometry(CEL - 3.2, H, T), pilar: new THREE.BoxGeometry(3.2, H, 3.2), capitel: new THREE.BoxGeometry(4, 0.9, 4), base: new THREE.BoxGeometry(4, 0.8, 4),
      arco: new THREE.TorusGeometry(R, 0.55, 6, 18, Math.PI), chave: new THREE.SphereGeometry(0.5, 10, 8), cranio: new THREE.SphereGeometry(0.28, 10, 8), osso: new THREE.CylinderGeometry(0.05, 0.05, 0.9, 5),
      chaoC: new THREE.PlaneGeometry(CEL, CEL).rotateX(-Math.PI / 2), teia: new THREE.PlaneGeometry(3.6, 3.6), pedrinha: new THREE.DodecahedronGeometry(0.35, 0),
      suporte: new THREE.BoxGeometry(0.22, 0.9, 0.5), copa: new THREE.CylinderGeometry(0.32, 0.18, 0.4, 8), chama: new THREE.ConeGeometry(0.2, 0.75, 7), vela: new THREE.CylinderGeometry(0.06, 0.07, 0.4, 6), chamaP: new THREE.ConeGeometry(0.05, 0.16, 5),
      R };
    return GG;
  }
  // instanciado a partir de uma lista de matrizes
  const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3();
  const mat4 = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => _m.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), _s.set(sx, sy, sz)).clone();
  function inst(g, geo, mat, lista, sombra = false) { if (!lista.length) return null; const im = new THREE.InstancedMesh(geo, mat, lista.length); lista.forEach((m, i) => im.setMatrixAt(i, m)); im.castShadow = sombra && !TOUCH; im.receiveShadow = true; g.add(im); return im; }

  // ---------------------------------------------------------------- um andar inteiro
  const G = {};                                   // andares já montados (só o atual fica visível)
  let tochas = [], verdes = [];                   // pontos de luz do andar atual
  function montar(k) {
    if (G[k]) return G[k];
    const A = ANDARES[k], L = LAB[k], M = materiais(), F = formas(), g = new THREE.Group(); g.position.set(A.x, 0, A.z); scene.add(g);
    const rnd = semente(555 + k * 31), lx = i => -MEIO + i * CEL, cx = i => -MEIO + (i + 0.5) * CEL;   // coordenadas locais
    const loc = (x, z) => ({ x: x - A.x, z: z - A.z });
    const W = [], P_ = [], CAP = [], BAS = [], ARC = [], CHV = [], CRA = [], OSS = [], TEI = [], PED = [], SUP = [], COP = [], CHA = [], GLW = [], VEL = [], CHP = [];
    const tch = [], vrd = [];
    // pilares em todos os cantos
    for (let i = 0; i <= GN; i++) for (let j = 0; j <= GN; j++) { const x = lx(i), z = lx(j); P_.push(mat4(x, H / 2, z)); CAP.push(mat4(x, H - 0.45, z)); BAS.push(mat4(x, 0.4, z));
      if (rnd() < 0.28 && i > 0 && j > 0 && i < GN && j < GN) { const a = rnd() * 6.28; for (let c = 0; c < 4 + (rnd() * 5 | 0); c++) CRA.push(mat4(x + Math.cos(a) * 2.2 + (rnd() - 0.5) * 1.2, 0.25 + (c > 3 ? 0.4 : 0), z + Math.sin(a) * 2.2 + (rnd() - 0.5) * 1.2, rnd() - 0.5, rnd() * 6, rnd() - 0.5, 1.1));
        for (let c = 0; c < 5; c++) OSS.push(mat4(x + Math.cos(a) * 2.4 + (rnd() - 0.5) * 1.6, 0.08, z + Math.sin(a) * 2.4 + (rnd() - 0.5) * 1.6, Math.PI / 2, rnd() * 6, 0)); }
      if (rnd() < 0.35) { const q = Math.floor(rnd() * 4), dx = q % 2 ? 1 : -1, dz = q > 1 ? 1 : -1; TEI.push(mat4(x + dx * 1.7, H - 2.2, z + dz * 1.7, 0, Math.atan2(dx, dz) + Math.PI, 0)); }
    }
    // paredes, arcos sobre as passagens e tochas
    const face = (x, z, ry, nx, nz) => { if (rnd() > 0.42) return; const tx = x + nx * (T / 2 + 0.25), tz = z + nz * (T / 2 + 0.25);
      SUP.push(mat4(tx, 4.2, tz, 0, ry)); COP.push(mat4(tx + nx * 0.25, 4.75, tz + nz * 0.25)); CHA.push(mat4(tx + nx * 0.25, 5.25, tz + nz * 0.25)); tch.push({ x: A.x + tx + nx * 0.3, z: A.z + tz + nz * 0.3, y: 5.4 }); };
    for (let i = 0; i < GN; i++) for (let j = 0; j < GN; j++) {
      // parede leste (vertical, ao longo de z)
      const ex = lx(i + 1), mz = cx(j);
      if (L.parede(i, j, 'l')) { W.push(mat4(ex, H / 2, mz, 0, Math.PI / 2)); if (i < GN - 1) face(ex, mz, Math.PI / 2, 1, 0); face(ex, mz, -Math.PI / 2, -1, 0); }
      else if (i < GN - 1 && !(L.sala[i][j] && L.sala[i][j] === L.sala[i + 1][j])) { ARC.push(mat4(ex, H - F.R - 0.7, mz, 0, Math.PI / 2)); CHV.push(mat4(ex, H - 0.55, mz)); }
      const sz = lx(j + 1), mx = cx(i);
      if (L.parede(i, j, 's')) { W.push(mat4(mx, H / 2, sz)); if (j < GN - 1) face(mx, sz, 0, 0, 1); face(mx, sz, Math.PI, 0, -1); }
      else if (j < GN - 1 && !(L.sala[i][j] && L.sala[i][j] === L.sala[i][j + 1])) { ARC.push(mat4(mx, H - F.R - 0.7, sz)); CHV.push(mat4(mx, H - 0.55, sz)); }
      if (i === 0) { W.push(mat4(lx(0), H / 2, mz, 0, Math.PI / 2)); face(lx(0), mz, Math.PI / 2, 1, 0); }
      if (j === 0) { W.push(mat4(mx, H / 2, lx(0))); face(mx, lx(0), 0, 0, 1); }
      // pedrinhas e ossos soltos pelo chão do corredor
      for (let q = 0; q < 3; q++) if (rnd() < 0.5) PED.push(mat4(cx(i) + (rnd() - 0.5) * 11, 0.1, cx(j) + (rnd() - 0.5) * 11, rnd() * 3, rnd() * 3, rnd() * 3, 0.5 + rnd() * 0.8));
      if (rnd() < 0.3) OSS.push(mat4(cx(i) + (rnd() - 0.5) * 10, 0.06, cx(j) + (rnd() - 0.5) * 10, Math.PI / 2, rnd() * 6, 0));
    }
    // chão (sem a célula da escada para baixo, que tem um buraco) e teto
    const chaoL = []; for (let i = 0; i < GN; i++) for (let j = 0; j < GN; j++) if (!(k < N - 1 && i === L.F.i && j === L.F.j)) chaoL.push(mat4(cx(i), 0, cx(j), 0, Math.floor(rnd() * 4) * Math.PI / 2, 0));
    inst(g, F.chaoC, M.chao, chaoL);
    const teto = new THREE.Mesh(new THREE.PlaneGeometry(MEIO * 2, MEIO * 2), M.teto); teto.material.map.repeat.set(GN * 2, GN * 2); teto.rotation.x = -Math.PI / 2; teto.position.y = H; g.add(teto);
    inst(g, F.parede, M.parede, W, true); inst(g, F.pilar, M.pilar, P_, true); inst(g, F.capitel, M.pedraC, CAP); inst(g, F.base, M.pedraC, BAS);
    inst(g, F.arco, M.pedra, ARC); inst(g, F.chave, M.osso, CHV); inst(g, F.cranio, M.osso, CRA); inst(g, F.osso, M.osso, OSS); inst(g, F.teia, M.teia, TEI); inst(g, F.pedrinha, M.pedraE, PED);
    inst(g, F.suporte, M.ferro, SUP); inst(g, F.copa, M.ferro, COP); const chamas = inst(g, F.chama, M.fogo, CHA);
    // brilho das tochas (um ponto de luz desenhado em cada chama)
    const brilhoGeo = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(tch.flatMap(t => [t.x - A.x, t.y, t.z - A.z]), 3));
    const brilhoM = new THREE.PointsMaterial({ map: texturas().brilho, color: 0xff9a40, size: 4.2, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
    const brilhos = new THREE.Points(brilhoGeo, brilhoM); g.add(brilhos);
    // ---------------- salões funerários: estátua do Ceifador, sarcófagos com efígie, braseiros verdes, velas, lustre
    const obsAdd = (x, z, r) => obst(k, A.x + x, A.z + z, r);
    for (const s of L.salas) {
      const sx = cx(s.i), sz = cx(s.j), trono = s.id === 9;
      // névoa rasteira
      for (let n = 0; n < 3; n++) { const nv = new THREE.Mesh(new THREE.PlaneGeometry(30, 30).rotateX(-Math.PI / 2), M.nevoa); nv.position.set(sx + (n - 1) * 9, 0.35 + n * 0.12, sz + (n - 1) * 5); nv.userData.gira = (n - 1) * 0.05; g.add(nv); }
      // braseiros de fogo verde nos quatro cantos do salão
      for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        const bx = sx + a * 11, bz = sz + b * 11, br = new THREE.Group(); br.position.set(bx, 0, bz); g.add(br);
        const pe = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.6, 2.2, 8), M.ferro); pe.position.y = 1.1; br.add(pe);
        const ba = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 0.5, 0.6, 12), M.ferro); ba.position.y = 2.4; br.add(ba);
        for (let f = 0; f < 3; f++) { const ch = new THREE.Mesh(new THREE.ConeGeometry(0.4 - f * 0.08, 1.3 + f * 0.3, 7), M.fogoV); ch.position.set((f - 1) * 0.3, 3.2 + f * 0.1, (f % 2) * 0.2); ch.userData.dança = f; br.add(ch); }
        vrd.push({ x: A.x + bx, z: A.z + bz, y: 3.6 }); obsAdd(bx, bz, 1.1);
      }
      if (!trono) {
        // estátua do Ceifador encapuzado com a foice, sobre um pedestal
        const st = new THREE.Group(); st.position.set(sx, 0, sz); g.add(st);
        const ped = new THREE.Mesh(new THREE.BoxGeometry(4, 1.4, 4), M.pedraC); ped.position.y = 0.7; st.add(ped);
        const ped2 = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.5, 3.2), M.pedra); ped2.position.y = 1.65; st.add(ped2);
        const manto = new THREE.Mesh(new THREE.LatheGeometry([[0.01, 0], [1.3, 0], [1.15, 1.2], [0.95, 2.8], [0.8, 4.2], [0.55, 5.0], [0.01, 5.2]].map(([r, y]) => new THREE.Vector2(r, y)), 14), M.pedra); manto.position.y = 1.9; st.add(manto);
        const capuz = new THREE.Mesh(new THREE.SphereGeometry(0.75, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.7), M.pedra); capuz.position.y = 7.2; capuz.scale.set(1, 1.25, 1.1); st.add(capuz);
        const rosto = new THREE.Mesh(new THREE.CircleGeometry(0.45, 12), M.negro); rosto.position.set(0, 7.05, 0.66); st.add(rosto);
        for (const sd of [-1, 1]) { const ol = new THREE.Mesh(new THREE.SphereGeometry(0.07, 6, 5), M.fogoV); ol.position.set(sd * 0.16, 7.1, 0.7); st.add(ol); }
        const cabo = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 7.5, 6), M.madeira); cabo.position.set(1.2, 5.4, 0.4); cabo.rotation.z = -0.08; st.add(cabo);
        const lam = new THREE.Mesh(new THREE.TorusGeometry(1.4, 0.12, 4, 16, Math.PI * 0.75), M.ferro); lam.position.set(1.5, 9.0, 0.4); lam.rotation.set(0, 0, Math.PI * 0.55); lam.scale.set(1, 1, 0.3); st.add(lam);
        obsAdd(sx, sz, 2.8);
        // lustre de ferro com velas
        const lu = new THREE.Group(); lu.position.set(sx + 8, H - 1.8, sz); g.add(lu);
        const aro = new THREE.Mesh(new THREE.TorusGeometry(1.6, 0.08, 6, 24), M.ferro); aro.rotation.x = Math.PI / 2; lu.add(aro);
        const cor = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.8, 4), M.ferro); cor.position.y = 0.9; lu.add(cor);
        for (let v = 0; v < 10; v++) { const a = v / 10 * Math.PI * 2; VEL.push(mat4(A.x + sx + 8 + Math.cos(a) * 1.6 - A.x, H - 1.6, sz + Math.sin(a) * 1.6)); CHP.push(mat4(sx + 8 + Math.cos(a) * 1.6, H - 1.32, sz + Math.sin(a) * 1.6)); }
      }
      // sarcófagos com a efígie deitada na tampa (no salão do trono, fileiras de caixões em pé nas laterais)
      const lugares = trono ? [[-17, -10], [-17, 0], [-17, 10], [17, -10], [17, 0], [17, 10]] : [[-8, -14], [8, -14], [-8, 14], [8, 14], [-15, 0], [15, 6]];
      for (const [ox, oz] of lugares) {
        const px = sx + ox, pz = sz + oz;
        if (trono) { const cx_ = new THREE.Group(); cx_.position.set(px, 0, pz); cx_.rotation.y = ox < 0 ? Math.PI / 2 : -Math.PI / 2; g.add(cx_);
          const caixa = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.7, 3.4, 6), M.madeira); caixa.scale.set(1, 1, 0.45); caixa.position.y = 1.9; cx_.add(caixa);
          const cruz = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.2, 0.08), M.bronze); cruz.position.set(0, 2.3, 0.33); cx_.add(cruz); const cr2 = cruz.clone(); cr2.scale.set(4, 0.13, 1); cr2.position.y = 2.6; cx_.add(cr2);
          obsAdd(px, pz, 1.2); continue; }
        const sg = new THREE.Group(); sg.position.set(px, 0, pz); sg.rotation.y = Math.abs(ox) > 12 ? Math.PI / 2 : 0; g.add(sg);
        const base = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.2, 4.6), M.pedraC); base.position.y = 0.6; sg.add(base);
        for (const sd of [-1, 1]) for (let p = -1; p <= 1; p++) { const pn = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.7, 1.1), M.pedra); pn.position.set(sd * 1.22, 0.6, p * 1.4); sg.add(pn); }   // painéis entalhados
        const tampa = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.3, 4.9), M.pedra); tampa.position.y = 1.35; sg.add(tampa);
        const corpo = new THREE.Mesh(new THREE.CapsuleGeometry(0.45, 2.2, 4, 10), M.pedraC); corpo.rotation.x = Math.PI / 2; corpo.position.set(0, 1.75, 0.2); corpo.scale.set(1, 1, 0.55); sg.add(corpo);
        const cab = new THREE.Mesh(new THREE.SphereGeometry(0.36, 10, 8), M.pedraC); cab.position.set(0, 1.78, -1.55); sg.add(cab);
        const esp = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 1.8), M.ferro); esp.position.set(0, 2.05, 0.3); sg.add(esp);   // espada sobre o peito
        obsAdd(px, pz - 1.2, 1.4); obsAdd(px, pz + 1.2, 1.4);
        for (let v = 0; v < 5; v++) { const vx = px + 1.9 + rnd() * 0.6, vz = pz - 1.5 + v * 0.7; VEL.push(mat4(vx, 0.2, vz)); CHP.push(mat4(vx, 0.48, vz)); }
      }
      if (trono) {
        // trono do Rei sobre um estrado de degraus, estandartes e caveiras empilhadas
        const tg = new THREE.Group(); tg.position.set(sx, 0, sz - 14); g.add(tg);
        for (let d = 0; d < 3; d++) { const dg = new THREE.Mesh(new THREE.BoxGeometry(12 - d * 2.5, 0.5, 7 - d * 1.6), M.pedraC); dg.position.set(0, 0.25 + d * 0.5, -d * 0.6); tg.add(dg); }
        const assento = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.8, 2.6), M.pedraE); assento.position.set(0, 2.2, -1.6); tg.add(assento);
        const encosto = new THREE.Mesh(new THREE.BoxGeometry(3.6, 6.5, 0.6), M.pedraE); encosto.position.set(0, 5.2, -2.8); tg.add(encosto);
        for (const sd of [-1, 1]) { const br = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.4, 2.6), M.pedraE); br.position.set(sd * 1.9, 2.9, -1.6); tg.add(br);
          for (let c = 0; c < 3; c++) { const cr = new THREE.Mesh(F.cranio, M.osso); cr.position.set(sd * 1.9, 3.75, -2.4 + c * 0.75); cr.scale.setScalar(1.1); tg.add(cr); } }
        for (let c = 0; c < 7; c++) { const a = c / 6 * Math.PI, cr = new THREE.Mesh(F.cranio, M.osso); cr.position.set(Math.cos(a) * 1.7, 8.2 + Math.sin(a) * 0.9, -2.75); cr.scale.setScalar(1.5); tg.add(cr); }   // coroa de caveiras no encosto
        for (const sd of [-1, 1]) for (let e = 0; e < 2; e++) { const es = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 5.2), M.estandarte); es.position.set(sd * (5 + e * 4), H - 4, -4.5); tg.add(es); }
        obsAdd(sx, sz - 15.5, 4);
      }
    }
    // becos sem saída: caixão em pé encostado no fundo, com velas
    for (const b of L.becos) { const c = { x: cx(b.i), z: cx(b.j) }, d = { o: [1, 0], l: [-1, 0], n: [0, 1], s: [0, -1] }[b.aberto]; if (!d) continue;
      const px = c.x - d[0] * 5.4, pz = c.z - d[1] * 5.4, cg = new THREE.Group(); cg.position.set(px, 0, pz); cg.rotation.y = Math.atan2(d[0], d[1]); g.add(cg);
      const caixa = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 0.75, 3.8, 6), M.madeira); caixa.scale.set(1, 1, 0.45); caixa.position.y = 2.1; cg.add(caixa);
      const tampa = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.62, 3.4, 6), M.pedraE); tampa.scale.set(1, 1, 0.1); tampa.position.set(0, 2.1, 0.42); cg.add(tampa);
      const cr = new THREE.Mesh(F.cranio, M.osso); cr.position.set(0, 3.2, 0.55); cr.scale.setScalar(1.3); cg.add(cr);
      obsAdd(px, pz, 1.2);
      for (let v = 0; v < 4; v++) { const vx = px + d[0] * 1.6 + (v - 1.5) * 0.5, vz = pz + d[1] * 1.6 + (v % 2) * 0.3; VEL.push(mat4(vx, 0.2, vz)); CHP.push(mat4(vx, 0.48, vz)); } }
    inst(g, F.vela, M.vela, VEL); inst(g, F.chamaP, M.fogo, CHP);
    // ---------------- escada para cima (entrada): degraus subindo até a porta de luz na parede sul
    { const c = { x: cx(E.i), z: cx(E.j) }, eg = new THREE.Group(); eg.position.set(c.x, 0, c.z + CEL / 2 - T / 2); g.add(eg);
      for (let d = 0; d < 8; d++) { const st = new THREE.Mesh(new THREE.BoxGeometry(7, 0.5 + d * 0.55, 1.1), M.pedraC); st.position.set(0, (0.5 + d * 0.55) / 2, -8.2 + d * 1.0); eg.add(st); }
      for (const sd of [-1, 1]) { const mu = new THREE.Mesh(new THREE.BoxGeometry(0.8, 5.5, 9), M.pedra); mu.position.set(sd * 3.9, 2.75, -4.4); eg.add(mu); }
      const luz = new THREE.Mesh(new THREE.PlaneGeometry(6, 7.5), new THREE.MeshBasicMaterial({ color: 0xfff2c8, transparent: true, opacity: 0.85, toneMapped: false })); luz.position.set(0, 8.2, -0.3); luz.rotation.y = Math.PI; eg.add(luz);
      const ar = new THREE.Mesh(new THREE.TorusGeometry(3.4, 0.5, 6, 16, Math.PI), M.pedraC); ar.position.set(0, 8.4, -0.5); eg.add(ar);
      for (let d = 0; d < 8; d++) for (let q = -3.9; q <= 3.9; q += 1.3) obsAdd(c.x + q, c.z + CEL / 2 - 1.2 - 7.4 + d, 0.75); }   // a escadaria é sólida (o personagem e a câmera não entram nela)
    // ---------------- escada para baixo: parapeito em volta de um poço com degraus que somem no escuro e luz verde lá embaixo
    if (k < N - 1) { const c = { x: cx(L.F.i), z: cx(L.F.j) }, dg = new THREE.Group(); dg.position.set(c.x, 0, c.z); g.add(dg);
      const bur = 4;                                                      // meia-largura do poço
      for (const [x, z, w, d] of [[0, -(CEL / 2 + bur) / 2, CEL, CEL / 2 - bur], [-(CEL / 2 + bur) / 2, 0, CEL / 2 - bur, 2 * bur], [(CEL / 2 + bur) / 2, 0, CEL / 2 - bur, 2 * bur], [0, (CEL / 2 + bur) / 2, CEL, CEL / 2 - bur]]) {
        const p = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), M.chao); p.position.set(x, 0.001, z); dg.add(p); }
      for (let d = 0; d < 9; d++) { const st = new THREE.Mesh(new THREE.BoxGeometry(2 * bur - 0.2, 0.5, 1.0), M.pedraC); st.position.set(0, -0.3 - d * 0.65, bur - 0.6 - d * 0.88); dg.add(st); }
      const fundo = new THREE.Mesh(new THREE.BoxGeometry(2 * bur, 0.2, 2 * bur), M.negro); fundo.position.y = -6.5; dg.add(fundo);
      for (const sd of [-1, 1]) { const pa = new THREE.Mesh(new THREE.BoxGeometry(2 * bur, 6.6, 0.3), M.pedraE); pa.position.set(0, -3.3, sd * bur); pa.rotation.y = 0; dg.add(pa); const pb = pa.clone(); pb.rotation.y = Math.PI / 2; pb.position.set(sd * bur, -3.3, 0); dg.add(pb); }
      const brilhoV = new THREE.Mesh(new THREE.PlaneGeometry(2 * bur, 2 * bur).rotateX(-Math.PI / 2), M.runa); brilhoV.position.y = -6.3; dg.add(brilhoV);
      // parapeito com caveiras, aberto do lado de onde se chega (sul do poço)
      for (const [x, z, w, d] of [[0, -bur - 0.3, 2 * bur + 1.2, 0.6], [-bur - 0.3, -0.2, 0.6, 2 * bur], [bur + 0.3, -0.2, 0.6, 2 * bur]]) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, 1.2, d), M.pedraC); m.position.set(x, 0.6, z); dg.add(m); }
      for (let q = -bur; q <= bur; q += 0.9) { obsAdd(c.x + q, c.z - bur - 0.3, 0.5); obsAdd(c.x - bur - 0.3, c.z + q, 0.5); obsAdd(c.x + bur + 0.3, c.z + q, 0.5); }
      for (const sd of [-1, 1]) { const cr = new THREE.Mesh(F.cranio, M.osso); cr.position.set(sd * (bur + 0.3), 1.4, bur - 0.2); cr.scale.setScalar(1.6); dg.add(cr); }
      const anel = new THREE.Mesh(new THREE.RingGeometry(bur + 1.2, bur + 1.6, 40).rotateX(-Math.PI / 2), M.runa); anel.position.y = 0.04; dg.add(anel); dg.userData.anel = anel;
      vrd.push({ x: A.x + c.x, z: A.z + c.z, y: -2 });
    }
    G[k] = { g, chamas, brilhoM, tch, vrd };
    g.visible = false;
    return G[k];
  }
  // tirar um andar da memória (só fica montado o andar em que você está)
  function desmontar(k) { const o = G[k]; if (!o) return; scene.remove(o.g); o.g.traverse(m => { if (m.isInstancedMesh) m.dispose(); else if (m.isMesh && m.geometry && !Object.values(GG || {}).includes(m.geometry)) m.geometry.dispose(); if (m.isPoints) m.geometry.dispose(); }); delete G[k]; }

  // ---------------------------------------------------------------- luzes: 8 tochas mais perto e 2 fogos verdes acendem de verdade
  let luzes = null, luzT = 0;
  function luzesCriar() { if (luzes) return; luzes = { q: [], v: [] }; for (let i = 0; i < (TOUCH ? 5 : 8); i++) { const l = new THREE.PointLight(0xff9440, 0, 24, 1.6); scene.add(l); luzes.q.push(l); } for (let i = 0; i < 2; i++) { const l = new THREE.PointLight(0x6aff8a, 0, 30, 1.5); scene.add(l); luzes.v.push(l); } }
  function luzesAtualizar(dt) {
    if (!luzes) return; const o = G[atual]; if (!o) return;
    if ((luzT -= dt) <= 0) { luzT = 0.4;
      const perto = l => l.slice().sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z));
      const t = perto(o.tch); luzes.q.forEach((l, i) => { const s = t[i]; l.userData.s = s; if (s) l.position.set(s.x, s.y, s.z); });
      const v = perto(o.vrd); luzes.v.forEach((l, i) => { const s = v[i]; l.userData.s = s; if (s) l.position.set(s.x, s.y, s.z); }); }
    const tt = performance.now() / 1000;
    luzes.q.forEach((l, i) => { l.intensity = l.userData.s ? 2.1 + Math.sin(tt * 9 + i * 1.7) * 0.25 + Math.sin(tt * 23 + i) * 0.12 : 0; });
    luzes.v.forEach((l, i) => { l.intensity = l.userData.s ? 2.4 + Math.sin(tt * 5 + i) * 0.4 : 0; });
    o.brilhoM.size = 4.2 + Math.sin(tt * 11) * 0.3;
    o.g.traverse(m => { if (m.userData.dança !== undefined) { m.scale.y = 1 + Math.sin(tt * 10 + m.userData.dança * 2) * 0.18; } if (m.userData.gira !== undefined) m.rotation.y += m.userData.gira * dt; if (m.userData.anel) m.userData.anel.material.opacity = 0.45 + Math.sin(tt * 3) * 0.25; });
  }
  function luzesApagar() { if (!luzes) return; for (const l of [...luzes.q, ...luzes.v]) { l.intensity = 0; l.userData.s = null; } }

  // ---------------------------------------------------------------- monstros
  const TIPOS = {
    cataOssudo: { name: 'Esqueleto do Ossário', hp: 62000, atk: 560, def: 160, speed: 3.0, aggro: 15 },
    cataCavaleiro: { name: 'Cavaleiro Sepulcral', hp: 82000, atk: 600, def: 190, speed: 2.6, aggro: 16 },
    cataCarrasco: { name: 'Carrasco do Sepulcro', hp: 96000, atk: 680, def: 170, speed: 2.4, aggro: 14 },
    cataSacerdote: { name: 'Sacerdote sem Pele', hp: 58000, atk: 640, def: 140, speed: 2.8, aggro: 18 },
    cataEspectro: { name: 'Lamento do Sepulcro', hp: 52000, atk: 620, def: 120, speed: 3.6, aggro: 17 },
    cataVerme: { name: 'Verme de Ossos', hp: 74000, atk: 580, def: 200, speed: 2.8, aggro: 13 },
    cataGuardiao: { name: 'Guardião do Ossuário', hp: 900000, atk: 760, def: 240, speed: 2.4, aggro: 20, mini: true },
    cataRei: { name: 'Rei das Catacumbas', hp: 3000000, atk: 900, def: 280, speed: 2.6, aggro: 24, mini: true },
  };
  for (const [t, o] of Object.entries(TIPOS)) MOBDEF[t] = { lv: 110, xp: 40000, zeny: [1200, 2000], respawn: 1e9, drops: [], ...o };
  Object.assign(SPR_MOBS, { cataOssudo: { img: 'e_sentinela', h: 2.6 }, cataCavaleiro: { img: 'e_semRosto', h: 3.4 }, cataCarrasco: { img: 'e_semRosto', h: 3.8 }, cataSacerdote: { img: 'e_semRosto', h: 3.2 },
    cataEspectro: { img: 'e_eco', h: 2.8, float: true }, cataVerme: { img: 'e_larvaLonga', h: 2.8 }, cataGuardiao: { img: 'e_semRosto', h: 5.6 }, cataRei: { img: 'e_semRosto', h: 7 } });
  const COMUNS = ['cataOssudo', 'cataCavaleiro', 'cataEspectro', 'cataVerme', 'cataSacerdote', 'cataCarrasco'];
  const TRI = ['tri_vermelho', 'tri_verde', 'tri_amarelo'];
  function escalar(m, k, chefe) {
    const L = LV[k], kf = L / 110, mult = k + 1, d0 = m.d, xpB = typeof Tower !== 'undefined' && Tower.xpCampo ? Tower.xpCampo(L) : 60000;
    const p = Math.min(0.8, 0.32 + 0.1 * k), drops = [];
    if (chefe) { const n = (m.type === 'cataRei' ? 40 : 6 + 3 * k); for (const t of TRI) for (let q = 0; q < n; q++) drops.push([t, 1]); drops.push(['fragmento_dourado', 0.6], ['red_g', 1], ['blue_m', 1]); }
    else { for (const t of TRI) { drops.push([t, p]); if (k >= 2) drops.push([t, p * 0.5]); } drops.push(['red_m', 0.3], ['blue_m', 0.25]); }
    m.d = { ...d0, lv: L, hp: Math.round(d0.hp * Math.pow(kf, 1.6) * mult), atk: Math.round(d0.atk * kf * (1 + 0.75 * k)), def: Math.round(d0.def * kf * (1 + 0.15 * k)),
      xp: Math.round(xpB * 3 * (1 + 0.5 * k) * (chefe ? (m.type === 'cataRei' ? 40 : 12) : 1)), zeny: [Math.round(d0.zeny[0] * kf * mult), Math.round(d0.zeny[1] * kf * mult)], drops };
    m.hp = m.maxHp = m.d.hp; m.towerFloor = 'cata' + k; m.noRespawn = true; m.cata = k + 1;
    if (chefe) m.model.g.scale.multiplyScalar(m.type === 'cataRei' ? 2.0 : 1.5);
    const sp = m.lab && m.lab.querySelector('span'); if (sp) sp.innerHTML = `${m.d.name} <small>Nv ${L}${k ? ' · ' + mult + '×' : ''}</small>`;
  }
  // lugares dos monstros: espalhados pelos corredores (grupos de 1 a 3) e mais gente nos salões
  const VAGAS = [];
  function vagas(k) {
    if (VAGAS[k]) return VAGAS[k];
    const A = ANDARES[k], L = LAB[k], rnd = semente(4242 + k * 101), v = [];
    for (let i = 0; i < GN; i++) for (let j = 0; j < GN; j++) {
      if (Math.abs(i - E.i) + Math.abs(j - E.j) < 2 || (i === L.F.i && j === L.F.j)) continue;
      const salao = L.sala[i][j], q = salao ? (rnd() < 0.5 ? 1 : 0) : rnd() < 0.3 ? 1 + (rnd() < 0.3 ? 1 : 0) : 0;   /* ~40 por andar (68 pesava no celular) */
      for (let n = 0; n < q; n++) { const c = centro(A, i, j); let x = c.x + (rnd() - 0.5) * 8, z = c.z + (rnd() - 0.5) * 8; for (let t = 0; t < 10 && bloqueia(A, x, z, 1.2); t++) { x = c.x + (rnd() - 0.5) * 9; z = c.z + (rnd() - 0.5) * 9; }
        v.push({ x, z, tipo: COMUNS[Math.floor(rnd() * Math.min(COMUNS.length, 3 + k))], m: null, t: 0 }); }
    }
    // o chefe do andar: guarda a escada (no último andar, o Rei no salão do trono)
    const c = centro(A, L.F.i, L.F.j);
    v.push(k === N - 1 ? { x: c.x, z: c.z - 6, tipo: 'cataRei', chefe: true, m: null, t: 0, volta: 600 } : { x: c.x + 2, z: c.z + 5.4, tipo: 'cataGuardiao', chefe: true, m: null, t: 0, volta: 300 });
    return (VAGAS[k] = v);
  }
  function nascer(k, s) { const m = spawnMob(s.tipo, null, { x: s.x, z: s.z }); escalar(m, k, !!s.chefe); m.sx = s.x; m.sz = s.z; s.m = m; return m; }
  function limparMobs() { for (const m of mobs.filter(m => m.cata)) { m.dead = true; scene.remove(m.model.g); m.lab.remove(); } mobs = mobs.filter(m => !m.cata); for (const v of VAGAS) if (v) for (const s of v) { s.m = null; s.t = 0; } }
  const chefeVivo = k => { const s = (VAGAS[k] || []).find(s => s.chefe); return !!(s && s.m && !s.m.dead); };

  // ---------------------------------------------------------------- entrar, descer, subir e sair
  let atual = -1, armado = false, avisoT = 0, dentro = false; const FOG0 = [scene.fog.near, scene.fog.far];
  function irPara(k, onde) {
    if (atual !== k) { if (atual >= 0 && G[atual]) G[atual].g.visible = false; limparMobs(); for (const kk in G) if (+kk !== k) desmontar(+kk); }
    const A = ANDARES[k], L = LAB[k], o = montar(k); o.g.visible = true; atual = k; luzesCriar(); luzT = 0;
    const c = onde === 'cima' ? centro(A, L.F.i, L.F.j) : centro(A, E.i, E.j);
    P.x = c.x; P.z = onde === 'cima' ? c.z + 6.5 : c.z - 6; P.y = 0; P.vy = 0; P.face = Math.PI; camS.yaw = 0; camS.x = P.x; camS.z = P.z; camS.y = P.y; camS.dist = Math.min(camS.dist || 9, 10);
    P.protT = time + 3; armado = false; dentro = true; Audio8.sfx('warp');
    if (typeof autoStop === 'function') autoStop('');
    for (const s of vagas(k)) if (Math.hypot(s.x - P.x, s.z - P.z) > 14) nascer(k, s); else s.t = time + 20;
    P.cataFundo = Math.max(P.cataFundo || 0, k + 1);
    banner(`💀 ${k + 1}º ANDAR · ${NOME_ANDAR[k].toUpperCase()}`);
    log(`💀 <b>${k + 1}º andar das Catacumbas</b> (${NOME_ANDAR[k]}): monstros do <b>nível ${LV[k]}</b>, força <b>${k + 1}×</b>. ${k < N - 1 ? 'A escada para baixo fica no ponto mais longe da entrada, guardada pelo <b>Guardião do Ossuário</b>.' : 'No salão do trono espera o <b>Rei das Catacumbas</b>.'}`, 'gold');
  }
  function entrar() {
    if (P.lv < LV[0]) { log(`💀 As Catacumbas são para o <b>nível ${LV[0]}</b> em diante. Lá embaixo os mortos não perdoam.`, 'bad'); Audio8.sfx('miss'); return; }
    if (typeof fecharJanelas === 'function') fecharJanelas(null);
    if (typeof blackout === 'function') blackout();
    irPara(0);
  }
  function sair() {
    limparMobs(); if (atual >= 0 && G[atual]) G[atual].g.visible = false; for (const kk in G) desmontar(+kk); atual = -1; dentro = false; luzesApagar(); scene.fog.near = FOG0[0]; scene.fog.far = FOG0[1];
    const h = hoje(); P.x = h.x + 2.5; P.z = h.z + 2.5; P.y = groundY(P.x, P.z); P.vy = 0; camS.x = P.x; camS.z = P.z; camS.y = P.y; Audio8.sfx('warp');
    log(`☀️ Você subiu das Catacumbas e saiu em <b>${h.nome}</b>, ao lado do Mórbio.`, 'sys');
  }
  function update(dt) {
    npcUpdate(dt);
    const f = inTower(P.z) ? floorAt(P.x, P.z) : null, aqui = f && f.cata ? f.andar : -1;
    if (aqui < 0) { if (dentro) { dentro = false; scene.fog.near = FOG0[0]; scene.fog.far = FOG0[1]; limparMobs(); for (const kk in G) desmontar(+kk); atual = -1; luzesApagar(); } return; }
    if (aqui !== atual) { irPara(aqui, 'cima'); return; }   // voltou depois de morrer/recarregar dentro de um andar
    // escuro de catacumba: só as tochas e os fogos verdes iluminam
    sun.intensity = 0.12; hemi.intensity = 0.42; hemi.color.setRGB(0.55, 0.48, 0.42); hemi.groundColor.setRGB(0.12, 0.1, 0.08); scene.fog.color.setRGB(0.03, 0.025, 0.02); scene.fog.near = 14; scene.fog.far = 95;
    luzesAtualizar(dt);
    // monstros voltam depois de 30 s (o chefe em 5 min, o Rei em 10), longe de você
    const k = atual; for (const s of vagas(k)) { if (s.m && !s.m.dead) continue; if (!s.t) s.t = time + (s.volta || 30); else if (time > s.t && Math.hypot(s.x - P.x, s.z - P.z) > 26) { s.t = 0; nascer(k, s); } }
    // escadas
    const A = ANDARES[k], L = LAB[k], ent = centro(A, E.i, E.j), up = { x: ent.x, z: ent.z + CEL / 2 - 4.2 }, dn = centro(A, L.F.i, L.F.j);
    const dUp = Math.hypot(P.x - up.x, P.z - (up.z - 5.3)), dDn = k < N - 1 ? Math.hypot(P.x - dn.x, P.z - dn.z) : 99;
    if (!armado && dUp > 4 && dDn > 6) armado = true;
    if (!armado || P.dead) return;
    if (dUp < 2.2) { armado = false; if (typeof blackout === 'function') blackout(); if (k === 0) sair(); else irPara(k - 1, 'cima'); return; }
    if (dDn < 3.4) {
      if (chefeVivo(k)) { if (time > avisoT) { avisoT = time + 4; log('🛡️ O <b>Guardião do Ossuário</b> ainda guarda a descida. Derrube-o para abrir a escada.', 'bad'); Audio8.sfx('miss'); } return; }
      armado = false; if (typeof blackout === 'function') blackout(); irPara(k + 1); }
  }
  // ---------------- minimapa: o andar visto de cima
  let mmCv = null, mmK = -1;
  function minimap(mg) {
    const W = mg.canvas.width, H2 = mg.canvas.height, k = atual; if (k < 0) return;
    if (mmK !== k) { mmK = k; mmCv = document.createElement('canvas'); mmCv.width = mmCv.height = 220; const g = mmCv.getContext('2d'), s = 220 / (GN * CEL), L = LAB[k];
      g.fillStyle = '#0a0806'; g.fillRect(0, 0, 220, 220); g.fillStyle = '#4a4034';
      for (let i = 0; i < GN; i++) for (let j = 0; j < GN; j++) g.fillRect((i * CEL + 1.2) * s, (j * CEL + 1.2) * s, (CEL - 2.4) * s, (CEL - 2.4) * s);
      for (let i = 0; i < GN; i++) for (let j = 0; j < GN; j++) { if (i < GN - 1 && !L.parede(i, j, 'l')) g.fillRect(((i + 1) * CEL - 1.3) * s, (j * CEL + 1.6) * s, 2.6 * s, (CEL - 3.2) * s); if (j < GN - 1 && !L.parede(i, j, 's')) g.fillRect((i * CEL + 1.6) * s, ((j + 1) * CEL - 1.3) * s, (CEL - 3.2) * s, 2.6 * s); }
      g.fillStyle = '#e8d8a0'; g.fillRect((E.i * CEL + 5) * s, ((E.j + 1) * CEL - 4) * s, 6 * s, 3 * s); }
    mg.drawImage(mmCv, 0, 0, W, H2);
    const A = ANDARES[k], sx = W / (GN * CEL), sz = H2 / (GN * CEL), X = x => (x - x0(A)) * sx, Z = z => (z - z0(A)) * sz, L = LAB[k], dn = centro(A, L.F.i, L.F.j);
    mg.fillStyle = k < N - 1 ? '#7dff8a' : '#ffd040'; mg.beginPath(); mg.arc(X(dn.x), Z(dn.z), 5, 0, 7); mg.fill();
    for (const m of mobs) if (m.cata && !m.dead) { mg.fillStyle = m.d.mini ? '#ff3030' : '#ff8a8a'; const r = m.d.mini ? 4 : 2; mg.fillRect(X(m.x) - r / 2, Z(m.z) - r / 2, r, r); }
    mg.fillStyle = '#fff'; mg.beginPath(); mg.arc(X(P.x), Z(P.z), 3.5, 0, 7); mg.fill();
    mg.fillStyle = '#e8d8a0'; mg.font = 'bold 11px sans-serif'; mg.textAlign = 'center'; mg.fillText(`💀 ${k + 1}º andar`, W / 2, H2 - 8); mg.textAlign = 'left';
  }

  // ---------------------------------------------------------------- 🔺🟩🟨 os triângulos e as 8 peças de cada classe
  Object.assign(ITEMS, {
    tri_vermelho: { name: 'Triângulo Vermelho', ic: '🔺', kind: 'mat', sell: 60, price: 0, desc: 'Cai nas Catacumbas do Ossário. O Mórbio troca por peças da 4ª classe.' },
    tri_verde: { name: 'Triângulo Verde', ic: '🟩', kind: 'mat', sell: 60, price: 0, desc: 'Cai nas Catacumbas do Ossário. O Mórbio troca por peças da 4ª classe.' },
    tri_amarelo: { name: 'Triângulo Amarelo', ic: '🟨', kind: 'mat', sell: 60, price: 0, desc: 'Cai nas Catacumbas do Ossário. O Mórbio troca por peças da 4ª classe.' },
  });
  // ordem das peças, ícone, atributos base e quanto custa (vermelho, verde, amarelo, coroas)
  const PECAS = [
    ['arma', 'arma', '⚔️', { pow: 150, crit: 0.1, hp: 400 }, [900, 600, 600, 600000]],
    ['capacete', 'capacete', '🪖', { def: 55, hp: 800, pow: 30 }, [500, 500, 700, 450000]],
    ['armadura', 'armadura', '🛡️', { def: 110, hp: 1600, pow: 30 }, [600, 900, 600, 600000]],
    ['luvas', 'luvas', '🧤', { pow: 60, crit: 0.08, def: 30, hp: 400 }, [600, 500, 500, 450000]],
    ['botas', 'botas', '👢', { spd: 0.14, def: 45, hp: 600, crit: 0.04 }, [500, 600, 500, 450000]],
    ['anel_s', 'anel', '💍', { pow: 45, hp: 500, sp: 200, crit: 0.05 }, [450, 450, 600, 400000]],
    ['anel_c', 'anel', '💍', { def: 35, hp: 650, sp: 260, pow: 20 }, [600, 450, 450, 400000]],
    ['colar', 'colar', '📿', { hp: 900, sp: 350, pow: 40, crit: 0.06 }, [700, 700, 700, 700000]],
  ];
  // nomes de cada classe (a 4ª classe do Grande Ciclo); quem cura ganha mais SP e vida, quem bate na frente mais força
  const CLS = {
    kravenox: { q: 'Kravenox Renascido', arma: 'Garras do Ossário Carmesim', ic: '🩸', k: { pow: 1.15, hp: 1 } },
    thornox: { q: 'Thornox Eterno', arma: 'Espinho de Luz do Ossário', ic: '✨', k: { pow: 1, sp: 1.3, hp: 1.05 } },
    lyra: { q: 'Memória Viva', arma: 'Cajado da Última Memória', ic: '🔱', k: { pow: 0.95, sp: 1.4, hp: 1.1 } },
    seraphyne: { q: 'Seraphyne do Ciclo', arma: 'Mão do Vazio Sepulcral', ic: '🌑', k: { pow: 1.1, crit: 1.2 } },
    erya: { q: 'Erya Renascida', arma: 'Lâmina da Quinta Marca', ic: '⚪', k: { pow: 1.05, def: 1.1, hp: 1.05 } },
    mae: { q: 'Mãe do Recomeço', arma: 'Lâmina Antiga do Entre', ic: '🗡️', k: { pow: 1.1, def: 1.15, hp: 1.15 } },
  };
  const NOME_PECA = { capacete: 'Elmo Ossário', armadura: 'Couraça do Sepulcro', luvas: 'Manoplas de Osso', botas: 'Grevas das Catacumbas', anel_s: 'Anel do Sangue Antigo', anel_c: 'Anel da Cinza Fria', colar: 'Colar do Rei Morto' };
  const idPeca = (c, p) => `oss_${c}_${p}`;
  for (const [c, o] of Object.entries(CLS)) {
    for (const [p, slot, ic, base] of PECAS) {
      const mods = {}; for (const [a, v] of Object.entries(base)) mods[a] = a === 'crit' || a === 'spd' ? +(v * (o.k[a] || 1)).toFixed(3) : Math.round(v * (o.k[a] || 1));
      ITEMS[idPeca(c, p)] = { name: p === 'arma' ? `${o.arma}` : `${NOME_PECA[p]} de ${o.q}`, ic: p === 'arma' ? o.ic : ic, kind: 'equip', slot, mods, rar: 5, set: 'ossario_' + c, price: 0, sell: 0, desafio: true, preso: true, cls: c, tierMin: 3 };
    }
    if (typeof Vida !== 'undefined' && Vida.SETS) Vida.SETS['ossario_' + c] = { name: `Conjunto do Ossário (${o.q})`, pecas: 8, tiers: [[2, { pow: 40, def: 40, hp: 600 }], [4, { pow: 100, def: 80, hp: 1500, crit: 0.06 }], [6, { pow: 180, def: 130, hp: 2400, crit: 0.1, spd: 0.08 }], [8, { pow: 320, def: 220, hp: 4000, crit: 0.16, spd: 0.15, sp: 500 }]] };
  }
  const semana = () => Math.floor((Date.now() / 864e5 + 3) / 7);
  const trocouSemana = () => !!(P.cataTroca && P.cataTroca.w === semana());
  const tenho = id => (P.inv[id] || 0) > 0 || Object.values(P.equip || {}).includes(id);

  // ---------------------------------------------------------------- 🧙 Mórbio, o Coveiro: cada dia numa cidade
  const AGENDA = [['solmira', 'Vila de Solmira'], ['praia', 'Praia de Cômodo'], ['kharum', 'Oásis de Kharum'], ['cidadela', 'Cidadela do Cisma'], ['clareira', 'Clareira de Lira'], ['acampamento', 'Acampamento de Valdora'], ['vigilia', 'Vigília do Vale']];
  const DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
  // lugar livre perto do Guia de Viagem: olha de cima para baixo se tem barraca, banco, árvore ou casa ali (nem tudo conta como obstáculo no mapa)
  const _rc = new THREE.Raycaster(), _baixo = new THREE.Vector3(0, -1, 0), _o = new THREE.Vector3();
  function livre(x, z) {
    if (blocked(x, z, 1.4)) return false;
    const alvo = scene.children.filter(o => o.visible && o !== (npc && npc.g) && o !== entrada && !o.isLight && !o.isSprite && !o.isPoints);
    for (const [dx, dz] of [[0, 0], [2.6, 0], [-2.6, 0], [0, 2.6], [0, -2.6], [1.9, 1.9], [-1.9, 1.9], [1.9, -1.9], [-1.9, -1.9], [4.5, 0], [-4.5, 0], [0, 4.5], [0, -4.5]]) {   // folga de uns 4 m em volta: dá para ver o Mórbio de longe
      _o.set(x + dx, 30, z + dz); _rc.set(_o, _baixo); _rc.far = 40; _rc.camera = camera;
      const h = _rc.intersectObjects(alvo, true).find(i => !i.object.isSprite && !i.object.isPoints);
      if (h && h.point.y > groundY(x + dx, z + dz) + 0.3) return false;
    }
    return true;
  }
  function lugarDo(dia) {
    const [city, nome] = AGENDA[dia], w = NPCS.find(n => n.id === 'warp' && n.city === city) || { x: VIL.x, z: VIL.z + 13 };
    for (let r = 6; r <= 18; r += 2) for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2 + r, x = w.x + Math.cos(a) * r, z = w.z + Math.sin(a) * r;
      if (livre(x, z) && livre(x + 3.6, z + 0.4) && !NPCS.some(n => n !== npc && Math.hypot(n.x - x, n.z - z) < 3)) return { city, nome, x, z }; }
    return { city, nome, x: w.x + 5, z: w.z - 3 };
  }
  let hojeC = null, diaC = -1;
  function hoje() { const d = new Date().getDay(); if (d !== diaC || !hojeC) { diaC = d; hojeC = lugarDo(d); } return hojeC; }
  let npc = null, entrada = null;
  function npcModelo() {
    const M = materiais(), g = new THREE.Group();
    const L = (c, e = 0) => new THREE.MeshLambertMaterial({ color: c, emissive: e });
    const manto = new THREE.Mesh(new THREE.LatheGeometry([[0.01, 0], [0.62, 0], [0.55, 0.5], [0.42, 1.1], [0.34, 1.5], [0.3, 1.62], [0.01, 1.66]].map(([r, y]) => new THREE.Vector2(r, y)), 14), L(0x4e4238, 0x100c0a)); g.add(manto);
    const cinto = new THREE.Mesh(new THREE.TorusGeometry(0.39, 0.05, 6, 16), L(0x4a3020)); cinto.rotation.x = Math.PI / 2; cinto.position.y = 1.0; g.add(cinto);
    const capuz = new THREE.Mesh(new THREE.SphereGeometry(0.34, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.72), L(0x4e4238, 0x100c0a)); capuz.position.y = 1.78; capuz.scale.set(1, 1.2, 1.1); g.add(capuz);
    const rosto = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), L(0xb8a890)); rosto.position.set(0, 1.74, 0.12); rosto.scale.set(1, 1.15, 0.8); g.add(rosto);
    for (const s of [-1, 1]) { const o = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 5), M.fogoV); o.position.set(s * 0.07, 1.78, 0.28); g.add(o); }
    const barba = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.4, 8), L(0xd8d0c0)); barba.position.set(0, 1.5, 0.2); barba.rotation.x = Math.PI; g.add(barba);
    const pa = new THREE.Group(); pa.position.set(-0.45, 0, 0.1); g.add(pa);                  // pá de coveiro
    const cabo = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.9, 6), M.madeira); cabo.position.y = 1.0; cabo.rotation.z = 0.12; pa.add(cabo);
    const lam = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.42, 0.04), M.ferro); lam.position.set(0.05, 0.1, 0); pa.add(lam);
    const lant = new THREE.Group(); lant.position.set(0.48, 0.95, 0.2); g.add(lant);          // lanterna de fogo verde
    const caixa = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.28, 0.2), new THREE.MeshBasicMaterial({ color: 0x7dff8a, transparent: true, opacity: 0.85, toneMapped: false })); lant.add(caixa);
    const tp = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.12, 4), M.ferro); tp.position.y = 0.2; tp.rotation.y = Math.PI / 4; lant.add(tp);
    const al = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.015, 4, 10), M.ferro); al.position.y = 0.3; lant.add(al);
    const cr = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), M.osso); cr.position.set(0.3, 0.92, 0.25); g.add(cr);     // caveira pendurada no cinto
    g.userData.lant = lant;
    return g;
  }
  function entradaModelo() {
    // mausoléu: degraus que descem para o escuro, colunas, arco com caveira, portão de ferro aberto e lanternas verdes
    const M = materiais(), g = new THREE.Group();
    const base = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.3, 4.4), M.pedraC); base.position.y = 0.15; g.add(base);
    const buraco = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.8).rotateX(-Math.PI / 2), M.negro); buraco.position.set(0, 0.31, 0.2); g.add(buraco);
    for (let d = 0; d < 4; d++) { const st = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.08, 0.5), M.pedra); st.position.set(0, 0.29 - d * 0.02, 1.3 - d * 0.6); g.add(st); }
    for (const s of [-1, 1]) { const co = new THREE.Mesh(new THREE.BoxGeometry(0.55, 3.4, 0.55), M.pedraC); co.position.set(s * 1.65, 1.95, -1.2); g.add(co);
      const ca = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.3, 0.75), M.pedra); ca.position.set(s * 1.65, 3.75, -1.2); g.add(ca);
      const la = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.32, 0.22), M.runa); la.position.set(s * 1.65, 4.1, -1.2); g.add(la);
      const portao = new THREE.Group(); portao.position.set(s * 1.4, 0.3, -1.2); portao.rotation.y = -s * 1.2; g.add(portao);
      for (let b = 0; b < 5; b++) { const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.6, 5), M.ferro); bar.position.set(-s * (0.12 + b * 0.24), 1.3, 0); portao.add(bar); } }
    const ar = new THREE.Mesh(new THREE.TorusGeometry(1.65, 0.28, 6, 18, Math.PI), M.pedraC); ar.position.set(0, 3.6, -1.2); g.add(ar);
    const cr = new THREE.Mesh(new THREE.SphereGeometry(0.3, 10, 8), M.osso); cr.position.set(0, 5.3, -1.1); g.add(cr);
    const fundo = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 3.4), M.negro); fundo.position.set(0, 1.95, -1.3); g.add(fundo);
    const nv = new THREE.Mesh(new THREE.PlaneGeometry(4, 4).rotateX(-Math.PI / 2), M.nevoa); nv.position.y = 0.4; g.add(nv); g.userData.nv = nv;
    return g;
  }
  function npcCriar() {
    if (npc || typeof NPCS === 'undefined' || !running) return;
    const h = hoje(); npc = { id: 'cata', name: 'Mórbio, o Coveiro', x: h.x, z: h.z };
    const g = npcModelo(); g.scale.setScalar(1.25); g.position.set(h.x, groundY(h.x, h.z), h.z); scene.add(g); npc.g = g;
    if (typeof bangSprite === 'function') { const b = bangSprite(); b.position.y = 2.5; g.add(b); npc.bang = b; }
    // placa com o nome (o NPC não está na lista de rótulos desenhados no começo)
    const c = document.createElement('canvas'); c.width = 512; c.height = 96; const x = c.getContext('2d'); x.font = 'bold 40px Nunito, sans-serif'; x.textAlign = 'center'; x.lineWidth = 7; x.strokeStyle = '#000'; x.strokeText('Mórbio, o Coveiro', 256, 44); x.fillStyle = '#9affb0'; x.fillText('Mórbio, o Coveiro', 256, 44);
    x.font = 'bold 28px Nunito, sans-serif'; x.strokeText('💀 Catacumbas', 256, 84); x.fillStyle = '#e8d8a0'; x.fillText('💀 Catacumbas', 256, 84);
    const pl = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, toneMapped: false })); pl.scale.set(3.2, 0.6, 1); pl.position.y = 2.9; g.add(pl);
    entrada = entradaModelo(); scene.add(entrada); NPCS.push(npc); posicionar();
  }
  function posicionar() {
    const h = hoje(); npc.x = h.x; npc.z = h.z; npc.city = h.city; npc.g.position.set(h.x, groundY(h.x, h.z), h.z);
    const ex = h.x + 3.6, ez = h.z + 0.4; entrada.position.set(ex, groundY(ex, ez) - 0.05, ez); entrada.rotation.y = Math.atan2(P.x - ex, P.z - ez) * 0 + Math.PI / 2;
    npc.entrada = { x: ex, z: ez };
    npc.g.rotation.y = Math.atan2(VIL.x - h.x, VIL.z - h.z) * 0;
  }
  let npcT = 0, perto = false;
  function npcUpdate(dt) {
    if (!npc) { npcCriar(); return; }
    if ((npcT -= dt) <= 0) { npcT = 20; if (new Date().getDay() !== diaC) { hoje(); posicionar(); log(`💀 O <b>Mórbio, o Coveiro</b> mudou de lugar: hoje ele está em <b>${hojeC.nome}</b>.`, 'sys'); } }
    const tt = performance.now() / 1000; npc.g.userData.lant.rotation.z = Math.sin(tt * 1.6) * 0.15; if (entrada.userData.nv) entrada.userData.nv.rotation.y += dt * 0.2;
    npc.g.visible = entrada.visible = !inTower(P.z) && Math.hypot(P.x - npc.x, P.z - npc.z) < 140;
    // virar para quem chega perto
    const d = Math.hypot(P.x - npc.x, P.z - npc.z); if (d < 8) npc.g.rotation.y = Math.atan2(P.x - npc.x, P.z - npc.z);
    // pisar nos degraus da entrada também desce
    const de = Math.hypot(P.x - npc.entrada.x, P.z - npc.entrada.z);
    if (!inTower(P.z) && !P.dead) { if (de > 3.5) perto = false; else if (de < 1.3 && !perto) { perto = true; if (P.lv >= LV[0]) entrar(); else { log(`💀 Os degraus descem para o escuro… as Catacumbas são para o <b>nível ${LV[0]}</b> em diante.`, 'bad'); } } }
  }
  function falar(n) {
    const eu = P.name, h = hoje(), q = typeof Renascer !== 'undefined' && Renascer.QUARTA ? Renascer.QUARTA[P.cls] : null;
    const tri = TRI.map(t => `${ITEMS[t].ic} <b>${(P.inv[t] || 0).toLocaleString('pt-BR')}</b>`).join(' · ');
    dialog('💀 Mórbio, o Coveiro', `Shhh… ouviu? São eles, <b>${eu}</b>. Debaixo de cada cidade do Reino passam as galerias do <b>Ossário</b>, e eu tenho a chave. Hoje abri a entrada aqui em <b>${h.nome}</b>; amanhã estarei em outro lugar.<br><br>Lá embaixo são <b>5 andares</b> de corredores sem fim, monstros do <b>nível ${LV[0]} ao ${LV[N - 1]}</b>, e cada andar é mais cruel que o de cima (1º ×1, 2º ×2…). O XP é o melhor do Reino, e os mortos guardam <b>triângulos</b> de três cores.<br><br>Você tem: ${tri}`, [
      { label: P.lv >= LV[0] ? '💀 Descer às Catacumbas' : `🔒 Descer às Catacumbas (nível ${LV[0]}+)`, fn: () => { closeDialog(); entrar(); } },
      { label: `🔺 Trocar triângulos pelas peças${q ? ' de ' + q : ''}`, fn: () => { troca(); return true; } },
      { label: '🗓️ Onde você vai estar nos outros dias?', fn: () => { agenda(); return true; } },
      { label: 'Até mais' }]);
  }
  function agenda() {
    const d = new Date().getDay();
    dialog('🗓️ Os caminhos do Mórbio', `Eu nunca durmo duas noites no mesmo lugar:<br><br>${AGENDA.map(([, nome], i) => `${i === d ? '👉 <b>' : ''}${DIAS[i]}: ${nome}${i === d ? ' (hoje)</b>' : ''}`).join('<br>')}<br><br><small>Procure o NPC encapuzado com a lanterna verde, ao lado do Guia de Viagem da cidade. A entrada das Catacumbas fica do lado dele.</small>`,
      [{ label: '← Voltar', fn: () => { falar(npc); return true; } }, { label: 'Fechar' }]);
  }
  function troca() {
    const c = P.cls, o = CLS[c];
    if (!o) { dialog('💀 Mórbio, o Coveiro', 'Essas peças só servem para os heróis do Grande Ciclo.', [{ label: '← Voltar', fn: () => { falar(npc); return true; } }]); return; }
    const quarta = (P.tier || 0) >= 3, ja = trocouSemana(), cnt = PECAS.filter(([p]) => tenho(idPeca(c, p))).length;
    const prox = () => { const s = semana() + 1, seg = new Date((s * 7 - 3) * 864e5); return seg.toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: '2-digit' }); };
    const txt = `Estas são as peças do <b>${o.q}</b>, feitas com o que os mortos deixam. Só servem para quem tem a <b>4ª classe</b> e são só suas (não trocam nem vendem).<br>
      Eu forjo <b>uma peça por semana</b>: as 8 levam uns 2 meses. ${ja ? `<br>⏳ Você já levou a peça desta semana. Volte a partir de <b>${prox()}</b>.` : ''}${quarta ? '' : `<br>🔒 Você ainda não tem a 4ª classe (${o.q}). Pode juntar os triângulos desde já.`}<br>
      <small>Conjunto: ${cnt} de 8 · bônus com 2, 4, 6 e 8 peças · você tem ${TRI.map(t => `${ITEMS[t].ic} ${(P.inv[t] || 0).toLocaleString('pt-BR')}`).join(' ')}</small>`;
    dialog(`🔺 Peças do Ossário · ${o.q}`, txt, [...PECAS.map(([p, , , , custo]) => { const id = idPeca(c, p), I = ITEMS[id], tem = tenho(id);
      const ok = !tem && quarta && !ja && TRI.every((t, i) => (P.inv[t] || 0) >= custo[i]) && P.zeny >= custo[3];
      return { label: `${tem ? '✅' : ok ? '🔨' : '🔒'} ${I.ic} ${I.name} — 🔺${custo[0]} 🟩${custo[1]} 🟨${custo[2]} 💰${(custo[3] / 1000) | 0} mil`, fn: () => { verPeca(id, custo); return true; } }; }),
      { label: '← Voltar', fn: () => { falar(npc); return true; } }]);
  }
  function verPeca(id, custo) {
    const I = ITEMS[id], tem = tenho(id), quarta = (P.tier || 0) >= 3, ja = trocouSemana();
    const falta = TRI.map((t, i) => ({ t, f: custo[i] - (P.inv[t] || 0) })).filter(x => x.f > 0);
    const mods = Object.entries(I.mods).map(([k, v]) => `${{ pow: '⚔️ Força', def: '🛡️ Defesa', hp: '❤️ Vida', sp: '💧 SP', crit: '🎯 Crítico', spd: '💨 Velocidade' }[k] || k} +${k === 'crit' || k === 'spd' ? Math.round(v * 100) + '%' : v}`).join('<br>');
    const pode = !tem && quarta && !ja && !falta.length && P.zeny >= custo[3];
    dialog(`${I.ic} ${I.name}`, `<b style="color:#3dffd2">Primordial</b> · só ${typeof className === 'function' ? className(I.cls, P.gender) : I.cls} com a 4ª classe<br><br>${mods}<br><br>Custo: 🔺 ${custo[0]} · 🟩 ${custo[1]} · 🟨 ${custo[2]} · 💰 ${custo[3].toLocaleString('pt-BR')} cr
      ${tem ? '<br><br>✅ Você já tem esta peça.' : ''}${!quarta ? '<br><br>🔒 Precisa da 4ª classe.' : ''}${ja && !tem ? '<br><br>⏳ A peça desta semana já foi forjada.' : ''}${falta.length ? `<br><br>Falta: ${falta.map(x => `${ITEMS[x.t].ic} ${x.f.toLocaleString('pt-BR')}`).join(' · ')}` : ''}${P.zeny < custo[3] ? `<br>Falta 💰 ${(custo[3] - P.zeny).toLocaleString('pt-BR')} cr` : ''}`,
      [...(pode ? [{ label: '🔨 Forjar esta peça (a desta semana)', fn: () => {
        TRI.forEach((t, i) => { P.inv[t] -= custo[i]; }); P.zeny -= custo[3]; P.inv[id] = (P.inv[id] || 0) + 1; P.cataTroca = { w: semana(), id };
        try { save(); } catch (e) { } Audio8.sfx('level'); banner(`💀 ${I.name.toUpperCase()}`);
        log(`💀 O Mórbio forjou <b style="color:#3dffd2">[Primordial] ${I.ic} ${I.name}</b>! Ela está na sua mochila. Próxima peça: semana que vem.`, 'gold');
        if (typeof Anuncio !== 'undefined' && Anuncio.global) Anuncio.global({ ic: I.ic, cor: 'verde', tag: 'CATACUMBAS', titulo: `${P.name} recebeu ${I.name}`, sub: 'Peça Primordial forjada pelo Mórbio, o Coveiro, com os triângulos das Catacumbas.', seg: 7 });
        verPeca(id, custo); return true; } }] : []), { label: '← Voltar', fn: () => { troca(); return true; } }]);
  }
  function camFora(x, z, y) { const A = andarEm(x, z); return !!(A && (y > H - 0.8 || bloqueia(A, x, z, 0.35))); }
  const api = { update, minimap, criarRemoto: () => null, pres: () => null, get saida() { return npc ? { x: npc.x + 2.5, z: npc.z + 2.5 } : { x: VIL.x, z: VIL.z + 10 }; }, sair };
  MASMORRAS.cata = api;
  return { lugarDo, camFora, andarEm, bloqueia, npc: falar, entrar, sair, irPara, update, ANDARES, LAB, LV, hoje, get atual() { return atual; } };
})();
