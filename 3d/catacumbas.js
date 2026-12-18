// =====================================================================
//  💀 CATACUMBAS DO OSSÁRIO — criadas para o jogo (NÃO estão no livro).
//  Pedido do Rone (29/11, inspirado num vídeo de Lineage 2):
//  - um NPC andarilho, Mórbio, o Coveiro, fica cada dia da semana numa cidade
//    e abre a entrada das catacumbas ao lado dele;
//  - 10 andares de labirinto com corredores GIGANTES, cada um com um tema
//    (ossos, lamentações, sarcófagos, carrascos, alagado, cristal, raízes,
//    gelo, forja e o trono), pedra com relevo, tochas de verdade, poeira e
//    brasas no ar, fachos de luz, correntes, gaiolas e esqueletos;
//  - monstros do nível 110 ao 140: base de 350 mil de vida; o 1º andar já é ×4
//    (vida E dano) e cada andar soma mais 1× (2º ×5 ... 10º ×13) — pedido do Rone (30/11)
//    depois que o Ludi passou o 1º andar com facilidade;
//  - no 10º andar, depois do Rei, a PORTA FINAL: os agradecimentos (o fim do
//    jogo), com os nomes dos amigos subindo na tela. Depois o jogo continua.
//  - drop especial: 🔺 Triângulo Vermelho, Verde e Amarelo, para juntar
//    MUITOS e trocar com o Mórbio pelas 8 peças da 4ª classe, que são
//    diferentes para cada classe (quem é Kravenox só vê as do Kravenox).
//    Uma peça por semana: os 8 itens levam 2 meses.
// =====================================================================
'use strict';
const Catacumba = (() => {
  const N = 10, GN = 11, CEL = 16, T = 2.4, H = 12, MEIO = GN * CEL / 2, ZC = 1700;
  const LV = Array.from({ length: N }, (_, k) => 110 + Math.round(k * 30 / (N - 1)));
  // cada andar tem o seu tema: nome, frase da abertura, cor das tochas, da névoa, das paredes e do chão, o enfeite especial e os monstros
  const TEMAS = [
    { nome: 'Galerias dos Ossos', frase: 'Aqui repousam os que ninguém lembrou de enterrar.', tocha: 0xff9440, nevoa: 0x0a0806, tint: 0xe0d4c0, chao: 0xd0c4b0, extra: 'ossos', mobs: ['cataOssudo', 'cataCavaleiro', 'cataVerme'] },
    { nome: 'Corredor das Lamentações', frase: 'As paredes choram baixinho. Não responda.', tocha: 0x6aff8a, nevoa: 0x040c08, tint: 0xb8d4c0, chao: 0xa8c0b0, extra: 'correntes', mobs: ['cataEspectro', 'cataSacerdote', 'cataOssudo'] },
    { nome: 'Salões dos Sarcófagos', frase: 'Reis sem nome dormem em pedra fria.', tocha: 0xffc060, nevoa: 0x0c0904, tint: 0xead8b0, chao: 0xd8c8a4, extra: 'sarcofagos', mobs: ['cataCavaleiro', 'cataSacerdote', 'cataCarrasco'] },
    { nome: 'Cripta dos Carrascos', frase: 'O machado nunca esqueceu o caminho do pescoço.', tocha: 0xff3a1a, nevoa: 0x100302, tint: 0xd8a898, chao: 0xc09890, extra: 'gaiolas', mobs: ['cataCarrasco', 'cataCavaleiro', 'cataOssudo'] },
    { nome: 'Ossário Alagado', frase: 'A água sobe devagar. Os mortos não se afogam.', tocha: 0x7ac8ff, nevoa: 0x02080e, tint: 0xa8c4d8, chao: 0x90a8bc, extra: 'agua', mobs: ['cataVerme', 'cataEspectro', 'cataOssudo'] },
    { nome: 'Galerias de Cristal', frase: 'A Essência cristalizou nos ossos dos antigos.', tocha: 0xc080ff, nevoa: 0x08040e, tint: 0xccbce8, chao: 0xb4a4cc, extra: 'cristais', mobs: ['cataSacerdote', 'cataEspectro', 'cataVerme'] },
    { nome: 'Raízes do Esquecimento', frase: 'Até as árvores vieram aqui para morrer.', tocha: 0xffb040, nevoa: 0x080804, tint: 0xcec6a4, chao: 0xb4ac8c, extra: 'raizes', mobs: ['cataVerme', 'cataCarrasco', 'cataEspectro'] },
    { nome: 'Cripta Congelada', frase: 'O frio guarda os mortos melhor que qualquer tumba.', tocha: 0x9af0ff, nevoa: 0x0a0e14, tint: 0xd8e6f4, chao: 0xc8d8ec, extra: 'gelo', mobs: ['cataCavaleiro', 'cataEspectro', 'cataSacerdote'] },
    { nome: 'Forja dos Condenados', frase: 'Aqui forjaram as correntes que prendem o Reino.', tocha: 0xff6a18, nevoa: 0x100402, tint: 0xc8a490, chao: 0xa08474, extra: 'lava', mobs: ['cataCarrasco', 'cataCavaleiro', 'cataVerme'] },
    { nome: 'Trono do Rei das Catacumbas', frase: 'Toda catacumba tem um dono. E toda história, um fim.', tocha: 0x7dff6a, nevoa: 0x040a04, tint: 0xe0d4b4, chao: 0xd0c4a4, extra: 'trono', mobs: ['cataOssudo', 'cataCavaleiro', 'cataCarrasco', 'cataSacerdote', 'cataEspectro', 'cataVerme'] },
  ];
  const NOME_ANDAR = TEMAS.map(t => t.nome);
  const ANDARES = Array.from({ length: N }, (_, k) => ({ i: 'cata' + k, mina: true, cata: true, zona: 'cata', andar: k, x: 2400 + k * 320, z: ZC, y: 0, r: MEIO + 4 }));
  // 🌀 Limiar do Ossário (pedido do Rone: "uma área nova só para a catacumba, como outra dimensão"). Criado para o jogo,
  // a partir do VAZIO do livro (a Fonte tentou separar a Essência do Vazio; os Sinos do Vazio): uma ilha de pedra flutuando
  // no Vazio, com a entrada gigante do Ossário no meio. O Mórbio continua nas cidades e é ele quem abre a passagem até aqui.
  const LIM = { i: 'cataLim', mina: true, cata: true, lim: true, zona: 'cata', andar: -2, x: 2080, z: 1700, y: 0, r: 150 };   // ilha grande: aqui vão ficar várias masmorras (pedido do Rone)
  const ENT = { x: 0, z: -80 };                       // a entrada do Ossário fica ao norte da ilha
  const ESC = 3.8;                                   /* a entrada no Limiar é 3,8× maior que a antiga (era 2,6; Rone 05/12: "deixa aquele monumento maior") */
  function andarEm(x, z) {
    if (Math.hypot(x - LIM.x, z - LIM.z) < LIM.r + 8 || ANEXOS.some(f => f(x - LIM.x, z - LIM.z, -8))) return LIM;   /* anexos: a ponte e a Arena das Facções (arena_faccoes.js) */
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
    if (k === N - 1) { const s = salas.find(s => s.id === 9); F = { i: s.i, j: s.j }; if (s.j - 2 >= 0) vw[s.i][s.j - 2] = true; }   // atrás da porta final sempre tem parede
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
    if (A.lim) { const d = Math.hypot(x - A.x, z - A.z); if (d > A.r - 1 - r && !ANEXOS.some(f => f(x - A.x, z - A.z, r))) return true; const lx = Math.abs(x - A.x), lz = z - A.z;
      if (Math.abs(x - A.x - ENT.x) < 6.2 && lz - ENT.z < -9.5 && lz - ENT.z > -16) return true;   /* pilares e portal atrás do tanque */
      if (Math.abs(x - A.x - ENT.x) < 4 * ESC + r && Math.abs(lz - ENT.z) < 3.2 * ESC + r) return true;   /* pedido do Rone: a pedra do tanque é sólida (só se desce falando com o Guardião) */
      for (const e of EXTRAS) if (e.bloq(x - A.x, lz, r)) return true;
      return false; }
    const lx = x - x0(A), lz = z - z0(A), L = LAB[A.andar], lim = 2 * MEIO;
    if (lx < T / 2 + r || lz < T / 2 + r || lx > lim - T / 2 - r || lz > lim - T / 2 - r) return true;
    const i = Math.floor(lx / CEL), j = Math.floor(lz / CEL), fx = lx - i * CEL, fz = lz - j * CEL, m = T / 2 + r, pm = 1.6 + r;
    if ((fx < pm || fx > CEL - pm) && (fz < pm || fz > CEL - pm)) return true;                     // pilares em todos os cantos
    if (fx < m && L.parede(i, j, 'o')) return true; if (fx > CEL - m && L.parede(i, j, 'l')) return true;
    if (fz < m && L.parede(i, j, 'n')) return true; if (fz > CEL - m && L.parede(i, j, 's')) return true;
    if (A.andar === 0 && portao.fechado && i === E.i && j === E.j && (fx < m + 0.5 || fx > CEL - m - 0.5 || fz < m + 0.5)) return true;   // 🗿 grades fechadas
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
    // 🪨 relevo de verdade: um mapa de normais calculado da própria pintura (o claro sobe, o escuro afunda),
    // assim as caveiras, as juntas das pedras e os nichos pegam luz e sombra das tochas
    const normal = (tx, forca) => { const im = tx.image, w = im.width, h = im.height, src = im.getContext('2d').getImageData(0, 0, w, h).data;
      const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), out = g.createImageData(w, h), d = out.data;
      const L = (x, y) => { x = (x + w) % w; y = (y + h) % h; const i = (y * w + x) * 4; return (src[i] * 0.3 + src[i + 1] * 0.59 + src[i + 2] * 0.11) / 255; };
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const dx = (L(x + 1, y) - L(x - 1, y) + 0.5 * (L(x + 1, y - 1) - L(x - 1, y - 1) + L(x + 1, y + 1) - L(x - 1, y + 1))) * forca, dy = (L(x, y + 1) - L(x, y - 1) + 0.5 * (L(x - 1, y + 1) - L(x - 1, y - 1) + L(x + 1, y + 1) - L(x + 1, y - 1))) * forca;
        const n = 1 / Math.hypot(dx, dy, 1), i = (y * w + x) * 4; d[i] = (-dx * n * 0.5 + 0.5) * 255; d[i + 1] = (dy * n * 0.5 + 0.5) * 255; d[i + 2] = (n * 0.5 + 0.5) * 255; d[i + 3] = 255; }
      g.putImageData(out, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = tx.wrapS; t.wrapT = tx.wrapT; t.anisotropy = 4; return t; };
    // raio de luz (para os fachos que descem do teto)
    const facho = cv(32, 256, (g, W, H2) => { const gr = g.createLinearGradient(0, 0, 0, H2); gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(0.5, 'rgba(255,255,255,.25)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, H2); });
    // rachaduras de lava (forja) e geada (gelo) para o chão
    const rachas = cv(256, 256, (g, W) => { g.clearRect(0, 0, W, W); g.lineCap = 'round'; for (let k = 0; k < 7; k++) { let x = rnd() * W, y = rnd() * W; for (const [lw, a] of [[9, 0.25], [4, 0.8], [1.6, 1]]) { g.strokeStyle = `rgba(255,${120 + lw * 10},40,${a})`; g.lineWidth = lw; g.beginPath(); let xx = x, yy = y; g.moveTo(xx, yy); for (let s2 = 0; s2 < 7; s2++) { xx += (rnd() - 0.5) * 70; yy += (rnd() - 0.5) * 70; g.lineTo(xx, yy); } g.stroke(); } } });
    TX = { parede, chao, teto, pilar, teia, brilho, nevoa, estandarte, facho, rachas, nParede: normal(parede, 5), nChao: normal(chao, 4), nPilar: normal(pilar, 5), nTeto: normal(teto, 3) };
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
  // materiais de cada andar: pedra com relevo e brilho de verdade (reage às tochas), nas cores do tema
  function matsDe(k) {
    const T_ = TEMAS[k], X = texturas(), B = materiais(), V = new THREE.Vector2();
    const S = (o) => new THREE.MeshStandardMaterial({ metalness: 0, ...o });
    const tint = new THREE.Color(T_.tint), ch = new THREE.Color(T_.chao), fogo = new THREE.Color(T_.tocha);
    const molhado = T_.extra === 'agua' || T_.extra === 'gelo';
    return { ...B,
      parede: S({ map: X.parede, normalMap: X.nParede, normalScale: V.clone().set(1.6, 1.6), roughness: molhado ? 0.55 : 0.86, color: tint, emissive: 0x140c08, emissiveIntensity: 0.6 }),
      chao: S({ map: X.chao, normalMap: X.nChao, normalScale: V.clone().set(1.2, 1.2), roughness: molhado ? 0.25 : 0.72, color: ch, emissive: 0x0a0604, emissiveIntensity: 0.5 }),
      teto: S({ map: X.teto, normalMap: X.nTeto, roughness: 0.9, color: tint.clone().multiplyScalar(0.6), side: THREE.BackSide }),
      pilar: S({ map: X.pilar, normalMap: X.nPilar, normalScale: V.clone().set(1.5, 1.5), roughness: 0.82, color: tint, emissive: 0x100a06, emissiveIntensity: 0.6 }),
      pedra: S({ color: tint.clone().multiplyScalar(0.42), roughness: 0.85, emissive: 0x0c0806 }), pedraC: S({ color: tint.clone().multiplyScalar(0.62), roughness: 0.8, emissive: 0x100a06 }), pedraE: S({ color: tint.clone().multiplyScalar(0.26), roughness: 0.9, emissive: 0x060404 }),
      ferro: S({ color: 0x3a3634, roughness: 0.45, metalness: 0.75, emissive: 0x050404 }), bronze: S({ color: 0x9a7a40, roughness: 0.35, metalness: 0.85, emissive: 0x140c04 }),
      osso: S({ color: 0xe0d2ae, roughness: 0.6, emissive: 0x2a2214, emissiveIntensity: 0.5 }),
      fogo: new THREE.MeshBasicMaterial({ color: fogo, toneMapped: false }),
      teiaCor: fogo };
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
  let portaFinal = null;
  const portao = { fechado: false, ab: 1, g: null, grades: [], falouT: 0 };   // 🗿 grades do salão do Porteiro (1º andar)                          // a porta do fim do jogo (10º andar)
  let tochas = [], verdes = [];                   // pontos de luz do andar atual
  function montar(k) {
    if (G[k]) return G[k];
    const A = ANDARES[k], L = LAB[k], M = matsDe(k), F = formas(), TM = TEMAS[k], g = new THREE.Group(); g.position.set(A.x, 0, A.z); scene.add(g);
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
    const FACES = [];
    const face = (x, z, ry, nx, nz) => { FACES.push({ x, z, ry, nx, nz }); if (rnd() > 0.42) return; const tx = x + nx * (T / 2 + 0.25), tz = z + nz * (T / 2 + 0.25);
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
    const teto = new THREE.Mesh(new THREE.PlaneGeometry(MEIO * 2, MEIO * 2), M.teto); teto.material.map.repeat.set(GN * 2, GN * 2); if (teto.material.normalMap) teto.material.normalMap.repeat.set(GN * 2, GN * 2); teto.rotation.x = -Math.PI / 2; teto.position.y = H; g.add(teto);
    inst(g, F.parede, M.parede, W, true); inst(g, F.pilar, M.pilar, P_, true); inst(g, F.capitel, M.pedraC, CAP); inst(g, F.base, M.pedraC, BAS);
    inst(g, F.arco, M.pedra, ARC); inst(g, F.chave, M.osso, CHV); inst(g, F.cranio, M.osso, CRA); inst(g, F.osso, M.osso, OSS); inst(g, F.teia, M.teia, TEI); inst(g, F.pedrinha, M.pedraE, PED);
    inst(g, F.suporte, M.ferro, SUP); inst(g, F.copa, M.ferro, COP); const chamas = inst(g, F.chama, M.fogo, CHA);
    // brilho das tochas (um ponto de luz desenhado em cada chama)
    const brilhoGeo = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(tch.flatMap(t => [t.x - A.x, t.y, t.z - A.z]), 3));
    const brilhoM = new THREE.PointsMaterial({ map: texturas().brilho, color: TM.tocha, size: 4.2, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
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
        // 🚪 A PORTA FINAL: dupla, de ferro e osso, na parede norte do salão. Abre quando o Rei cai.
        const pz = sz - 1.5 * CEL + T / 2 + 0.25, pg = new THREE.Group(); pg.position.set(sx, 0, pz); g.add(pg);
        for (const sd of [-1, 1]) { const co = new THREE.Mesh(new THREE.BoxGeometry(1.6, 11, 1.6), M.pedraC); co.position.set(sd * 4.4, 5.5, 0.3); pg.add(co);
          for (let c = 0; c < 4; c++) { const cr = new THREE.Mesh(F.cranio, M.osso); cr.position.set(sd * 4.4, 2 + c * 2.4, 1.15); cr.scale.setScalar(1.4); pg.add(cr); } }
        const verga = new THREE.Mesh(new THREE.BoxGeometry(10.6, 1.6, 1.8), M.pedraC); verga.position.set(0, 10.4, 0.3); pg.add(verga);
        const rei = new THREE.Mesh(F.cranio, M.bronze); rei.position.set(0, 10.4, 1.3); rei.scale.setScalar(3); pg.add(rei);
        const luzP = new THREE.Mesh(new THREE.PlaneGeometry(7, 9.4), new THREE.MeshBasicMaterial({ color: 0xfff4d0, transparent: true, opacity: 0, toneMapped: false })); luzP.position.set(0, 4.7, -0.2); pg.add(luzP);
        const folha = sd => { const fg = new THREE.Group(); fg.position.set(sd * 3.5, 0, 0.1); pg.add(fg);
          const t = new THREE.Mesh(new THREE.BoxGeometry(3.5, 9.4, 0.45), M.pedraE); t.position.set(-sd * 1.75, 4.7, 0); fg.add(t);
          for (const y of [1.2, 4.7, 8.2]) { const fx = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.3, 0.55), M.ferro); fx.position.set(-sd * 1.75, y, 0); fg.add(fx); }
          for (let q = 0; q < 12; q++) { const ri = new THREE.Mesh(new THREE.SphereGeometry(0.09, 6, 4), M.bronze); ri.position.set(-sd * (0.4 + (q % 4) * 0.9), 1.2 + Math.floor(q / 4) * 3.5, 0.3); fg.add(ri); }
          const ar = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.07, 6, 14), M.bronze); ar.position.set(-sd * 0.6, 4.4, 0.35); fg.add(ar);
          return fg; };
        const fe = folha(-1), fd = folha(1);
        obsAdd(sx - 1.75, pz + 0.2, 1.8); obsAdd(sx + 1.75, pz + 0.2, 1.8);
        portaFinal = { esq: fe, dir: fd, luz: luzP, x: A.x + sx, z: A.z + pz + 2.2, aberta: 0 };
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
    // ================= detalhes que fazem a catacumba parecer de verdade =================
    const ex = TM.extra, livreCel = (i, j) => !(Math.abs(i - E.i) + Math.abs(j - E.j) < 2) && !(i === L.F.i && j === L.F.j) && !L.sala[i][j];
    const LIG = [], GAN = [], LIG2 = [];
    // ⛓️ correntes penduradas do teto (algumas com gancho), mais nos andares de correntes, gaiolas e forja
    const nCor = ex === 'correntes' || ex === 'gaiolas' || ex === 'lava' ? 26 : 10, elo = new THREE.TorusGeometry(0.16, 0.045, 5, 10);
    for (let n = 0; n < nCor; n++) { const i = Math.floor(rnd() * GN), j = Math.floor(rnd() * GN); if (!livreCel(i, j)) continue;
      const x = cx(i) + (rnd() - 0.5) * 9, z = cx(j) + (rnd() - 0.5) * 9, len = 10 + Math.floor(rnd() * 14);
      for (let e = 0; e < len; e++) LIG.push(mat4(x, H - 0.2 - e * 0.27, z, 0, e % 2 ? Math.PI / 2 : 0, Math.PI / 2));
      if (rnd() < 0.5) GAN.push(mat4(x, H - 0.4 - len * 0.27, z, 0, rnd() * 6, 0)); }
    inst(g, elo, M.ferro, LIG); inst(g, new THREE.TorusGeometry(0.28, 0.06, 5, 12, Math.PI * 1.3), M.ferro, GAN);
    // 🦴 esqueleto (para as gaiolas e as paredes): crânio, costelas, coluna, braços e pernas
    const esqueleto = (par, preso) => { const s = new THREE.Group(); par.add(s);
      const cr = new THREE.Mesh(F.cranio, M.osso); cr.position.y = 1.55; cr.scale.setScalar(0.9); s.add(cr);
      for (const sd of [-1, 1]) { const ol = new THREE.Mesh(new THREE.SphereGeometry(0.06, 5, 4), M.negro); ol.position.set(sd * 0.09, 1.57, 0.2); s.add(ol); }
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.75, 5), M.osso); col.position.y = 1.0; s.add(col);
      for (let c = 0; c < 4; c++) { const ct = new THREE.Mesh(new THREE.TorusGeometry(0.17 - c * 0.012, 0.022, 4, 12, Math.PI * 1.5), M.osso); ct.position.set(0, 1.28 - c * 0.1, 0.02); ct.rotation.set(Math.PI / 2, 0, Math.PI * 0.75); s.add(ct); }
      const bac = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.04, 4, 10), M.osso); bac.position.y = 0.66; bac.rotation.x = Math.PI / 2; bac.scale.set(1, 0.7, 1); s.add(bac);
      for (const sd of [-1, 1]) {
        const br = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.62, 4), M.osso); br.position.set(sd * 0.26, preso ? 1.55 : 1.08, 0); br.rotation.z = preso ? sd * 2.6 : sd * 0.2; s.add(br);
        const pe = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.66, 4), M.osso); pe.position.set(sd * 0.1, 0.32, 0.04); pe.rotation.z = sd * 0.08; s.add(pe);
        if (preso) { const al = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.025, 4, 8), M.ferro); al.position.set(sd * 0.4, 1.83, -0.02); s.add(al); } }
      return s; };
    // 🔗 esqueletos acorrentados nas paredes, braços para cima
    const nEsq = ex === 'ossos' || ex === 'gaiolas' ? 22 : 10;
    for (let n = 0; n < nEsq && FACES.length; n++) { const f = FACES[Math.floor(rnd() * FACES.length)]; const s2 = esqueleto(g, true);
      s2.position.set(f.x + f.nx * (T / 2 + 0.12), 1.4 + rnd() * 0.6, f.z + f.nz * (T / 2 + 0.12)); s2.rotation.y = Math.atan2(f.nx, f.nz); s2.scale.setScalar(1.3); }
    // 🪤 gaiolas penduradas com um prisioneiro que nunca saiu
    const nGai = ex === 'gaiolas' ? 12 : ex === 'lava' || ex === 'correntes' ? 4 : 2;
    for (let n = 0; n < nGai; n++) { const i = Math.floor(rnd() * GN), j = Math.floor(rnd() * GN); if (!livreCel(i, j)) continue;
      const gg = new THREE.Group(), y0 = 3.2 + rnd() * 2.5; gg.position.set(cx(i) + (rnd() - 0.5) * 7, y0, cx(j) + (rnd() - 0.5) * 7); gg.rotation.set((rnd() - 0.5) * 0.15, rnd() * 6, (rnd() - 0.5) * 0.15); g.add(gg);
      for (let b = 0; b < 12; b++) { const a = b / 12 * Math.PI * 2, bar = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.4, 4), M.ferro); bar.position.set(Math.cos(a) * 0.7, 1.2, Math.sin(a) * 0.7); gg.add(bar); }
      for (const y of [0, 2.4]) { const an = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.05, 5, 18), M.ferro); an.rotation.x = Math.PI / 2; an.position.y = y; gg.add(an); }
      const tp = new THREE.Mesh(new THREE.ConeGeometry(0.75, 0.6, 12, 1, true), M.ferro); tp.position.y = 2.7; gg.add(tp);
      const pr = esqueleto(gg, false); pr.position.y = 0.05; pr.scale.setScalar(0.95); pr.rotation.z = 0.25;
      for (let e = 0; e < Math.ceil((H - y0 - 3) / 0.27); e++) LIG2.push(mat4(gg.position.x, y0 + 3 + e * 0.27, gg.position.z, 0, e % 2 ? Math.PI / 2 : 0, Math.PI / 2));
      gg.userData.balanço = rnd() * 6; }
    inst(g, elo, M.ferro, LIG2);
    // ☀️ fachos de luz que descem por grades no teto dos salões (e grade de ferro lá em cima)
    const fachoM = new THREE.MeshBasicMaterial({ map: texturas().facho, color: TM.tocha, transparent: true, opacity: 0.22, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false });
    for (const sl of L.salas) for (const [ox, oz] of [[-7, -7], [7, 7]]) {
      const fx = cx(sl.i) + ox, fz = cx(sl.j) + oz, fa = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 3.6, H, 16, 1, true), fachoM); fa.position.set(fx, H / 2, fz); fa.userData.facho = rnd() * 6; g.add(fa);
      const gr = new THREE.Mesh(new THREE.TorusGeometry(1.4, 0.12, 5, 20), M.ferro); gr.rotation.x = Math.PI / 2; gr.position.set(fx, H - 0.05, fz); g.add(gr);
      for (let b = -2; b <= 2; b++) { const bar = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.1, 0.1), M.ferro); bar.position.set(fx, H - 0.05, fz + b * 0.5); g.add(bar); }
      const poça = new THREE.Mesh(new THREE.CircleGeometry(3.4, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: texturas().brilho, color: TM.tocha, transparent: true, opacity: 0.35, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); poça.position.set(fx, 0.03, fz); g.add(poça); }
    // ---------------- o enfeite de cada tema
    const brilhoTema = [];
    if (ex === 'agua') {
      // 💧 o andar alagado: água escura que reflete as tochas (os pés ficam dentro dela)
      const agua = new THREE.Mesh(new THREE.PlaneGeometry(MEIO * 2, MEIO * 2).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x0a1c28, roughness: 0.06, metalness: 0.65, transparent: true, opacity: 0.78, depthWrite: false }));
      agua.position.y = 0.22; agua.userData.agua = true; g.add(agua);
    }
    if (ex === 'cristais') {
      // 💎 cristais roxos crescendo das bases das paredes e dos pilares, com luz própria
      const crM = new THREE.MeshStandardMaterial({ color: 0x9a5aff, emissive: 0x6a2acc, emissiveIntensity: 0.9, roughness: 0.15, metalness: 0.1, transparent: true, opacity: 0.88 }), oct = new THREE.OctahedronGeometry(0.5, 0), CR = [];
      for (let n = 0; n < 90; n++) { const f = FACES[Math.floor(rnd() * FACES.length)]; const bx = f.x + f.nx * (T / 2 + 0.3) + (rnd() - 0.5) * 8 * Math.abs(f.nz), bz = f.z + f.nz * (T / 2 + 0.3) + (rnd() - 0.5) * 8 * Math.abs(f.nx);
        for (let c = 0; c < 4; c++) CR.push(mat4(bx + (rnd() - 0.5) * 1.2, 0.4 + rnd() * 0.5, bz + (rnd() - 0.5) * 1.2, (rnd() - 0.5) * 0.8, rnd() * 6, (rnd() - 0.5) * 0.8, 0.6 + rnd() * 0.8, 1.6 + rnd() * 2.6, 0.6 + rnd() * 0.8));
        if (n % 6 === 0) brilhoTema.push({ x: A.x + bx, z: A.z + bz, y: 1.2 }); }
      inst(g, oct, crM, CR);
    }
    if (ex === 'raizes') {
      // 🌳 raízes mortas que furaram o teto e escorrem pelas paredes
      const rz = new THREE.MeshStandardMaterial({ color: 0x4a3a26, roughness: 0.9, emissive: 0x0a0604 });
      for (let n = 0; n < 34; n++) { const f = FACES[Math.floor(rnd() * FACES.length)], pts = [];
        for (let q = 0; q <= 6; q++) { const t = q / 6; pts.push(new THREE.Vector3(f.x + f.nx * (T / 2 + 0.2 + Math.sin(t * 3) * 0.4) + (rnd() - 0.5) * 2, H - t * (H - 0.3), f.z + f.nz * (T / 2 + 0.2 + Math.sin(t * 3) * 0.4) + (rnd() - 0.5) * 2)); }
        const tb = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 18, 0.12 + rnd() * 0.18, 6), rz); g.add(tb); }
    }
    if (ex === 'gelo') {
      // ❄️ pingentes de gelo no teto e nos arcos, e geada no chão
      const icM = new THREE.MeshStandardMaterial({ color: 0xcfeaff, emissive: 0x2a5a7a, emissiveIntensity: 0.6, roughness: 0.1, metalness: 0.2, transparent: true, opacity: 0.85 }), cone = new THREE.ConeGeometry(0.18, 1, 6), IC = [];
      for (let n = 0; n < 420; n++) { const x = (rnd() - 0.5) * MEIO * 2, z = (rnd() - 0.5) * MEIO * 2, l = 0.6 + rnd() * 2.2; IC.push(mat4(x, H - l / 2, z, Math.PI, 0, 0, 0.7 + rnd() * 0.8, l, 0.7 + rnd() * 0.8)); }
      inst(g, cone, icM, IC);
    }
    if (ex === 'lava') {
      // 🔥 rachaduras de lava brilhando no chão e brasas subindo
      const lvM = new THREE.MeshBasicMaterial({ map: texturas().rachas, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
      for (let n = 0; n < 40; n++) { const i = Math.floor(rnd() * GN), j = Math.floor(rnd() * GN); const pl = new THREE.Mesh(new THREE.PlaneGeometry(9, 9).rotateX(-Math.PI / 2), lvM); pl.position.set(cx(i) + (rnd() - 0.5) * 4, 0.04 + n * 0.0005, cx(j) + (rnd() - 0.5) * 4); pl.rotation.y = rnd() * 6; g.add(pl);
        if (n % 4 === 0) brilhoTema.push({ x: A.x + pl.position.x, z: A.z + pl.position.z, y: 0.6 }); }
    }
    // 📜 runas brilhando na parede em volta da escada (ou da porta final)
    { const rnM = new THREE.MeshBasicMaterial({ map: cv(256, 64, (g2) => { g2.font = 'bold 44px Georgia, serif'; g2.fillStyle = '#ffffff'; g2.textAlign = 'center'; g2.fillText('ᛟ ᚦ ᛉ ᚱ ᛞ ᛗ ᛟ', 128, 46); }), color: TM.tocha, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
      for (let n = 0; n < 18 && FACES.length; n++) { const f = FACES[Math.floor(rnd() * FACES.length)]; const rn = new THREE.Mesh(new THREE.PlaneGeometry(5, 1.25), rnM); rn.position.set(f.x + f.nx * (T / 2 + 0.03), 7.6, f.z + f.nz * (T / 2 + 0.03)); rn.rotation.y = Math.atan2(f.nx, f.nz); g.add(rn); } }
    for (const b of brilhoTema) vrd.push(b);
    inst(g, F.vela, M.vela, VEL); inst(g, F.chamaP, M.fogo, CHP);
    // ---------------- escada para cima (entrada): degraus subindo até a porta de luz na parede sul
    { const c = { x: cx(E.i), z: cx(E.j) }, eg = new THREE.Group(); eg.position.set(c.x, 0, c.z + CEL / 2 - T / 2); g.add(eg);
      const pN = txMat('pedra_necropole.jpg', [3, 1], { color: TM.tint ? 0xd8d0c4 : 0xffffff }), pNw = txMat('pedra_necropole.jpg', [2, 1.4]), frC = txMat('friso_caveiras.jpg', [2, 1]);   // 🎨 pedra e friso da arte do Rone
      for (let d = 0; d < 8; d++) { const st = new THREE.Mesh(new THREE.BoxGeometry(7, 0.5 + d * 0.55, 1.1), pN); st.position.set(0, (0.5 + d * 0.55) / 2, -8.2 + d * 1.0); eg.add(st); }
      for (const sd of [-1, 1]) { const mu = new THREE.Mesh(new THREE.BoxGeometry(0.8, 5.5, 9), pNw); mu.position.set(sd * 3.9, 2.75, -4.4); eg.add(mu);
        // corrimão de pedra entalhada com o friso de caveiras (virado para dentro da escada) e uma tocha em cada lado
        const fr = new THREE.Mesh(new THREE.PlaneGeometry(9, 1.1), frC); fr.position.set(sd * 3.48, 4.6, -4.4); fr.rotation.y = -sd * Math.PI / 2; eg.add(fr);
        const tp = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.35, 9.4), pN); tp.position.set(sd * 3.9, 5.65, -4.4); eg.add(tp);
        const su = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.8, 0.2), M.ferro); su.position.set(sd * 3.4, 3.4, -8.6); eg.add(su);
        const fg = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 6), M.fogo); fg.position.set(sd * 3.4, 3.95, -8.6); fg.userData.dança = 1; eg.add(fg); }
      const luz = new THREE.Mesh(new THREE.PlaneGeometry(6, 7.5), new THREE.MeshBasicMaterial({ color: 0xfff2c8, transparent: true, opacity: 0.85, toneMapped: false })); luz.position.set(0, 8.2, -0.3); luz.rotation.y = Math.PI; eg.add(luz);
      const ar = new THREE.Mesh(new THREE.TorusGeometry(3.4, 0.5, 6, 16, Math.PI), pN); ar.position.set(0, 8.4, -0.5); eg.add(ar);
      const fa = new THREE.Mesh(new THREE.PlaneGeometry(8.4, 1.2), frC); fa.position.set(0, 11.0, -1.1); fa.rotation.y = Math.PI; eg.add(fa);
      for (let d = 0; d < 8; d++) for (let q = -3.9; q <= 3.9; q += 1.3) obsAdd(c.x + q, c.z + CEL / 2 - 1.2 - 7.4 + d, 0.75); }   // a escadaria é sólida (o personagem e a câmera não entram nela)
    // 🗿 salão do Porteiro (só no 1º andar; ideia do Lineage): duas estátuas gigantes de guardiões segurando a espada para baixo
    // dos lados da escada, e grades de ferro nas saídas da sala de entrada, que só sobem quando o Porteiro deixa passar
    if (k === 0) { const c = { x: cx(E.i), z: cx(E.j) }, PE = new THREE.MeshLambertMaterial({ color: 0xd8d0bc, emissive: 0x4a4232 }), PE2 = new THREE.MeshLambertMaterial({ color: 0xb8ae98, emissive: 0x3a3426 });   // pedra clara e acesa: as estátuas aparecem no escuro
      for (const sd of [-1, 1]) { const st = new THREE.Group(); st.position.set(c.x + sd * 5.0, 0, c.z - 3.6); st.rotation.y = -sd * 1.25; st.userData.gira = 0; g.add(st); (portao.est = portao.est || []).push(st);   /* fora do bloco fundido */
        const pe = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.0, 1.9), PE); pe.position.y = 0.5; st.add(pe);
        const pr = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.12, 2.0), M.runa); pr.position.y = 1.02; st.add(pr);
        const manto = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 1.05, 4.6, 10), PE2); manto.position.y = 3.3; st.add(manto);
        const peito = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.6, 1.4, 10), PE); peito.position.y = 5.9; st.add(peito);
        const ombro = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.45, 0.8), PE); ombro.position.y = 6.6; st.add(ombro);
        const cab = new THREE.Mesh(new THREE.SphereGeometry(0.48, 10, 8), PE); cab.position.y = 7.3; st.add(cab);
        const elmo = new THREE.Mesh(new THREE.ConeGeometry(0.55, 0.9, 8), PE2); elmo.position.y = 7.85; st.add(elmo);
        const olhos = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.08, 0.05), M.runa); olhos.position.set(0, 7.35, 0.46); st.add(olhos);
        for (const bx of [-0.95, 0.95]) { const br = new THREE.Mesh(new THREE.BoxGeometry(0.35, 2.4, 0.35), PE2); br.position.set(bx * 0.55, 5.2, 0.55); br.rotation.x = -0.25; br.rotation.z = -bx * 0.25; st.add(br); }
        const lam = new THREE.Mesh(new THREE.BoxGeometry(0.22, 4.4, 0.08), M.ferro); lam.position.set(0, 2.6, 1.0); st.add(lam);
        const guar = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.18, 0.18), M.bronze); guar.position.set(0, 4.85, 1.0); st.add(guar);
        const cabo = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.8, 6), M.bronze); cabo.position.set(0, 5.35, 1.0); st.add(cabo);
        const aura = new THREE.Sprite(new THREE.SpriteMaterial({ map: texturas().brilho, color: 0x6aff9a, transparent: true, opacity: 0.35, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); aura.scale.set(4, 9, 1); aura.position.y = 4.2; st.add(aura);
        obsAdd(c.x + sd * 5.0, c.z - 3.6, 1.2); }
      // grades (sobem quando o Porteiro abre): uma em cada saída aberta da sala de entrada
      const gr = new THREE.Group(); g.add(gr); gr.userData.gira = 0; portao.g = gr; portao.grades = [];
      for (const [l, dx, dz, rot] of [['o', -CEL / 2 + T / 2 + 0.2, 0, Math.PI / 2], ['l', CEL / 2 - T / 2 - 0.2, 0, Math.PI / 2], ['n', 0, -CEL / 2 + T / 2 + 0.2, 0]]) {
        if (L.parede(E.i, E.j, l)) continue;
        const gg = new THREE.Group(); gg.position.set(c.x + dx, 0, c.z + dz); gg.rotation.y = rot; gr.add(gg); portao.grades.push(gg);
        for (let b = -5; b <= 5; b++) { const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 7, 6), M.ferro); bar.position.set(b * 0.95, 3.5, 0); gg.add(bar);
          const ponta = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.4, 6), M.ferro); ponta.position.set(b * 0.95, 0.15, 0); ponta.rotation.x = Math.PI; gg.add(ponta); }
        for (const yy of [1.6, 4.2, 6.6]) { const tr = new THREE.Mesh(new THREE.BoxGeometry(10.6, 0.18, 0.18), M.ferro); tr.position.y = yy; gg.add(tr); } } }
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
    // ⚡ desempenho (revisão geral): o andar tinha uns 540 desenhos por quadro, um para cada sarcófago, braseiro, gaiola...
    // As peças paradas viram um bloco só por material (fundir); o que se mexe fica separado
    if (typeof fundir === 'function') {
      const vivo = new THREE.Group(); vivo.position.copy(g.position); scene.add(vivo); g.updateMatrixWorld(true);
      const mexe = []; g.traverse(o => { const u = o.userData; if (o !== g && (u.dança !== undefined || u.gira !== undefined || u.facho !== undefined || u.balanço !== undefined)) mexe.push(o); });
      if (portaFinal && k === N - 1) mexe.push(portaFinal.esq.parent);
      if (k === 0 && portao.g) mexe.push(portao.g);
      for (const o of mexe) if (!mexe.includes(o.parent)) vivo.attach(o);
      fundir(g); g.add(vivo); vivo.position.set(0, 0, 0);
    }
    G[k] = { g, chamas, brilhoM, tch, vrd };
    g.visible = false;
    return G[k];
  }
  // tirar um andar da memória (só fica montado o andar em que você está)
  function desmontar(k) { const o = G[k]; if (!o) return; if (k === N - 1) portaFinal = null; scene.remove(o.g); o.g.traverse(m => { if (m.isInstancedMesh) m.dispose(); else if (m.isMesh && m.geometry && !Object.values(GG || {}).includes(m.geometry)) m.geometry.dispose(); if (m.isPoints) m.geometry.dispose(); }); delete G[k]; }

  // ---------------------------------------------------------------- luzes: 8 tochas mais perto e 2 fogos verdes acendem de verdade
  let luzes = null, luzT = 0;
  function luzesCriar() { if (luzes) return; luzes = { q: [], v: [] }; for (let i = 0; i < (TOUCH ? 5 : 8); i++) { const l = new THREE.PointLight(0xff9440, 0, 24, 1.6); scene.add(l); luzes.q.push(l); } for (let i = 0; i < 2; i++) { const l = new THREE.PointLight(0x6aff8a, 0, 30, 1.5); scene.add(l); luzes.v.push(l); } }
  function luzesAtualizar(dt) {
    if (!luzes) return; const o = G[atual]; if (!o) return;
    if (luzes.k !== atual) { luzes.k = atual; const TM = TEMAS[atual]; luzes.q.forEach(l => l.color.setHex(TM.tocha)); luzes.v.forEach(l => l.color.setHex(TM.extra === 'cristais' ? 0xa060ff : TM.extra === 'lava' ? 0xff5a18 : TM.extra === 'gelo' ? 0x9ae0ff : 0x6aff8a)); }
    if ((luzT -= dt) <= 0) { luzT = 0.4;
      const perto = l => l.slice().sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z));
      const t = perto(o.tch); luzes.perto = t.slice(0, 8).concat(perto(o.vrd).slice(0, 3)); luzes.q.forEach((l, i) => { const s = t[i]; l.userData.s = s; if (s) l.position.set(s.x, s.y, s.z); });
      const v = perto(o.vrd); luzes.v.forEach((l, i) => { const s = v[i]; l.userData.s = s; if (s) l.position.set(s.x, s.y, s.z); }); }
    const tt = performance.now() / 1000;
    luzes.q.forEach((l, i) => { l.intensity = l.userData.s ? 2.1 + Math.sin(tt * 9 + i * 1.7) * 0.25 + Math.sin(tt * 23 + i) * 0.12 : 0; });
    luzes.v.forEach((l, i) => { l.intensity = l.userData.s ? 2.4 + Math.sin(tt * 5 + i) * 0.4 : 0; });
    o.brilhoM.size = 4.2 + Math.sin(tt * 11) * 0.3;
    o.g.traverse(m => { if (m.userData.facho !== undefined) m.material.opacity = 0.16 + Math.sin(tt * 0.8 + m.userData.facho) * 0.06; if (m.userData.balanço !== undefined) m.rotation.z = Math.sin(tt * 0.7 + m.userData.balanço) * 0.06; if (m.userData.dança !== undefined) { m.scale.y = 1 + Math.sin(tt * 10 + m.userData.dança * 2) * 0.18; } if (m.userData.gira !== undefined) m.rotation.y += m.userData.gira * dt; if (m.userData.anel) m.userData.anel.material.opacity = 0.45 + Math.sin(tt * 3) * 0.25; });
  }
  function luzesApagar() { particulasEsconder(); if (!luzes) return; for (const l of [...luzes.q, ...luzes.v]) { l.intensity = 0; l.userData.s = null; } }

  // ---------------------------------------------------------------- monstros
  // 💀 dificuldade (pedido do Rone, 30/11): base de 350 mil; o 1º andar é ×4 em vida e dano e cada andar soma +1× (10º = ×13)
  const MULT = k => k + 4;
  const VIDA1 = 350000, DANO1 = 900;
  const TIPOS = {
    cataOssudo: { name: 'Esqueleto do Ossário', v: 1, d: 1, def: 220, speed: 3.0, aggro: 15 },
    cataCavaleiro: { name: 'Cavaleiro Sepulcral', v: 1.15, d: 1.05, def: 260, speed: 2.6, aggro: 16 },
    cataCarrasco: { name: 'Carrasco do Sepulcro', v: 1.3, d: 1.2, def: 240, speed: 2.4, aggro: 14 },
    cataSacerdote: { name: 'Sacerdote sem Pele', v: 0.9, d: 1.15, def: 200, speed: 2.8, aggro: 18 },
    cataEspectro: { name: 'Lamento do Sepulcro', v: 0.8, d: 1.1, def: 180, speed: 3.6, aggro: 17 },
    cataVerme: { name: 'Verme de Ossos', v: 1.05, d: 1, def: 280, speed: 2.8, aggro: 13 },
    cataGuardiao: { name: 'Guardião do Ossuário', v: 14, d: 1.4, def: 320, speed: 2.4, aggro: 20, mini: true },
    cataRei: { name: 'Rei das Catacumbas', v: 18, d: 1.6, def: 380, speed: 2.6, aggro: 24, mini: true },
  };
  for (const [t, o] of Object.entries(TIPOS)) MOBDEF[t] = { name: o.name, lv: 110, hp: Math.round(VIDA1 * o.v), atk: Math.round(DANO1 * o.d), def: o.def, speed: o.speed, aggro: o.aggro, xp: 40000, zeny: [1500, 2600], respawn: 1e9, drops: [], ...(o.mini ? { mini: true } : {}) };
  Object.assign(SPR_MOBS, { cataOssudo: { img: 'e_sentinela', h: 2.6 }, cataCavaleiro: { img: 'e_semRosto', h: 3.4 }, cataCarrasco: { img: 'e_semRosto', h: 3.8 }, cataSacerdote: { img: 'e_semRosto', h: 3.2 },
    cataEspectro: { img: 'e_eco', h: 2.8, float: true }, cataVerme: { img: 'e_larvaLonga', h: 2.8 }, cataGuardiao: { img: 'e_semRosto', h: 5.6 }, cataRei: { img: 'e_semRosto', h: 7 } });
  const TRI = ['tri_vermelho', 'tri_verde', 'tri_amarelo'];
  // 🔺 como as Seal Stones do Lineage (pedido do Rone): amarelo comum, verde médio e vermelho raro (cai 1/4 do amarelo)
  const CHANCE = { tri_vermelho: 0.25, tri_verde: 0.55, tri_amarelo: 1 };
  function escalar(m, k, chefe) {
    const L = LV[k], mult = MULT(k), d0 = m.d, xpB = typeof Tower !== 'undefined' && Tower.xpCampo ? Tower.xpCampo(L) : 60000, rei = m.type === 'cataRei';
    const p = Math.min(0.85, 0.35 + 0.05 * k), drops = [];
    if (chefe) { const n = rei ? 60 : 6 + 2 * k; for (const t of TRI) for (let q = 0; q < Math.max(1, Math.round(n * CHANCE[t])); q++) drops.push([t, 1]); drops.push(['fragmento_dourado', rei ? 3 : 0.6], ['red_g', 1], ['blue_m', 1]); if (rei) drops.push(['fragmento_dourado', 1], ['fragmento_dourado', 1]); }
    else { for (const t of TRI) { const c = CHANCE[t]; drops.push([t, p * c]); if (k >= 3) drops.push([t, p * 0.5 * c]); if (k >= 6) drops.push([t, p * 0.5 * c]); } drops.push(['red_g', 0.25], ['blue_m', 0.25]); }
    // 💀 Conjunto Sepulcral (10/12): Guardiões do 5º ao 9º andar (cada peça 0,4% no 5º até 2% no 9º), o Rei (cada peça 4%) e, bem raro, os bichos do 8º ao 10º
    const SEP = ['foice_sepulcral', 'coroa_sepulcral', 'couraca_sepulcral', 'manoplas_sepulcrais', 'grevas_sepulcrais', 'anel_sepulcral', 'relicario_sepulcral'].filter(id => ITEMS[id]);
    const chSep = chefe ? (rei ? 0.04 : k >= 4 ? 0.004 * (k - 3) : 0) : k >= 7 ? 0.0004 : 0;
    if (chSep) for (const id of SEP) drops.push([id, id === 'foice_sepulcral' ? chSep * 0.75 : chSep]);   // a foice é a mais difícil
    m.d = { ...d0, lv: L, hp: Math.round(d0.hp * mult), atk: Math.round(d0.atk * mult), def: Math.round(d0.def * (1 + 0.12 * k)),
      xp: Math.round(xpB * 6 * mult * (chefe ? (rei ? 60 : 15) : 1)), zeny: [Math.round(d0.zeny[0] * mult), Math.round(d0.zeny[1] * mult)], drops };
    m.hp = m.maxHp = m.d.hp; m.towerFloor = 'cata' + k; m.noRespawn = true; m.cata = k + 1;
    if (chefe) m.model.g.scale.multiplyScalar(rei ? 2.0 : 1.5);
    const sp = m.lab && m.lab.querySelector('span'); if (sp) sp.innerHTML = `${m.d.name} <small>Nv ${L} · ${mult}×</small>`;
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
        v.push({ x, z, tipo: TEMAS[k].mobs[Math.floor(rnd() * TEMAS[k].mobs.length)], m: null, t: 0 }); }
    }
    // o chefe do andar: guarda a escada (no último andar, o Rei no salão do trono)
    const c = centro(A, L.F.i, L.F.j);
    v.push(k === N - 1 ? { x: c.x, z: c.z - 6, tipo: 'cataRei', chefe: true, m: null, t: 0, volta: 600 } : { x: c.x + 2, z: c.z + 5.4, tipo: 'cataGuardiao', chefe: true, m: null, t: 0, volta: 300 });
    v.forEach((s, i) => { s.vi = i; });
    return (VAGAS[k] = v);
  }
  // 👥 monstros DIVIDIDOS (pedido do Rone: "vamos caçar e upar juntos lá"): cada monstro tem um nome no servidor
  // (dg:cata:*c<andar>:<vaga>:<geração>), e o servidor guarda a vida, soma o dano de todos e diz quem matou, igual às masmorras.
  // Quem está mais perto controla o monstro; nos outros jogos ele só segue a posição. Sem internet, cada um tem os seus.
  const online = () => typeof Net !== 'undefined' && Net.connected && Net.me && typeof Partilha !== 'undefined';
  const pref = k => `dg:cata:*c${k}:`;
  function nascer(k, s) {
    const m = spawnMob(s.tipo, null, { x: s.x, z: s.z }); escalar(m, k, !!s.chefe); m.sx = s.x; m.sz = s.z; s.m = m;
    if (online()) { const id = pref(k) + s.vi + ':' + Math.floor(Date.now() / 30000) + (s.chefe ? ':chefe' : '');   // mesma geração para quem renascer ao mesmo tempo: o servidor fica com um só
      m.nid = id; m.dg = 'cata'; m.dono = Net.me; m.nx = m.x; m.nz = m.z;
      Net.send({ t: 'semente+', l: [{ id, type: m.type, max: m.maxHp, hp: m.hp, resp: 3600, x: +m.x.toFixed(2), z: +m.z.toFixed(2) }] }); }
    return m;
  }
  // monstro que outro jogador fez nascer (chega pelo servidor)
  function criarRemoto(o) {
    const p = String(o.id).split(':'), k = +String(p[2] || '').slice(2), s = (VAGAS[k] || [])[+p[3]];
    if (o.vivo === false || k !== atual || !s) return null;
    if (s.m && !s.m.dead) { if (s.m.nid === o.id) return s.m; if (s.m.nid && s.m.hp < s.m.maxHp) return null;   // o meu já está em luta: fica o meu
      s.m.dead = true; mobs = mobs.filter(x => x !== s.m); scene.remove(s.m.model.g); s.m.lab.remove(); }   // tinha nascido igual no meu jogo: fica o do servidor
    const m = spawnMob(o.type, null, { x: o.x, z: o.z }); escalar(m, k, !!s.chefe); m.sx = s.x; m.sz = s.z;
    m.nid = o.id; m.dg = 'cata'; m.dono = o.dono; m.nx = o.x; m.nz = o.z; m.maxHp = Math.max(m.maxHp, o.max || 1); m.hp = Math.min(m.maxHp, o.hp ?? m.maxHp); s.m = m; s.t = 0;
    return m;
  }
  function limparMobs() { for (const m of mobs.filter(m => m.cata)) { m.dead = true; scene.remove(m.model.g); m.lab.remove(); } mobs = mobs.filter(m => !m.cata); for (const v of VAGAS) if (v) for (const s of v) { s.m = null; s.t = 0; } }
  const chefeVivo = k => { const s = (VAGAS[k] || []).find(s => s.chefe); return !!(s && s.m && !s.m.dead); };

  // ---------------------------------------------------------------- ✨ partículas: poeira no ar à sua volta e brasas subindo das tochas
  let PT = null;
  function particulas() {
    if (PT) return PT;
    const n = TOUCH ? 220 : 420, pos = new Float32Array(n * 3), vel = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { pos[i * 3] = (Math.random() - 0.5) * 44; pos[i * 3 + 1] = 0.3 + Math.random() * 10; pos[i * 3 + 2] = (Math.random() - 0.5) * 44; vel[i * 3] = (Math.random() - 0.5) * 0.25; vel[i * 3 + 1] = (Math.random() - 0.5) * 0.12; vel[i * 3 + 2] = (Math.random() - 0.5) * 0.25; }
    const g1 = new THREE.BufferGeometry(); g1.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const pm = new THREE.PointsMaterial({ map: texturas().brilho, size: 0.18, color: 0xffe2b0, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
    const pts = new THREE.Points(g1, pm); pts.frustumCulled = false; pts.visible = false; scene.add(pts);
    const nb = TOUCH ? 70 : 140, pb = new Float32Array(nb * 3), cb = new Float32Array(nb * 3), vb = new Float32Array(nb * 4);
    const g2 = new THREE.BufferGeometry(); g2.setAttribute('position', new THREE.BufferAttribute(pb, 3)); g2.setAttribute('color', new THREE.BufferAttribute(cb, 3));
    const bm = new THREE.PointsMaterial({ map: texturas().brilho, size: 0.3, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
    const bra = new THREE.Points(g2, bm); bra.frustumCulled = false; bra.visible = false; scene.add(bra);
    return (PT = { pts, pos, vel, n, pm, bra, pb, cb, vb, nb, cor: new THREE.Color() });
  }
  function particulasAtualizar(dt) {
    const p = particulas(), TM = TEMAS[atual], o = G[atual]; if (!o) return; p.pts.visible = p.bra.visible = true;
    const neve = TM.extra === 'gelo', fogoso = TM.extra === 'lava';
    if (p.k !== atual) { p.k = atual; p.pm.color.setHex(neve ? 0xf0f8ff : fogoso ? 0xffa060 : TM.extra === 'cristais' ? 0xd0b0ff : 0xffe2b0); p.pm.size = neve ? 0.26 : 0.18; p.cor.setHex(TM.tocha); }
    for (let i = 0; i < p.n; i++) { const j = i * 3;
      p.pos[j] += p.vel[j] * dt; p.pos[j + 1] += (neve ? -0.6 : fogoso ? 0.35 : p.vel[j + 1]) * dt; p.pos[j + 2] += p.vel[j + 2] * dt;
      if (Math.abs(p.pos[j] - P.x) > 22) p.pos[j] = P.x - Math.sign(p.pos[j] - P.x) * 21.5; if (Math.abs(p.pos[j + 2] - P.z) > 22) p.pos[j + 2] = P.z - Math.sign(p.pos[j + 2] - P.z) * 21.5;
      if (p.pos[j + 1] < 0.2) p.pos[j + 1] = 10.5; if (p.pos[j + 1] > 11) p.pos[j + 1] = 0.4; }
    p.pts.geometry.attributes.position.needsUpdate = true;
    const fontes = (luzes && luzes.perto) || [];
    for (let i = 0; i < p.nb; i++) { const j = i * 3, v = i * 4;
      p.vb[v + 3] -= dt;
      if (p.vb[v + 3] <= 0 && fontes.length) { const f = fontes[Math.floor(Math.random() * Math.min(6, fontes.length))]; p.pb[j] = f.x + (Math.random() - 0.5) * 0.4; p.pb[j + 1] = f.y; p.pb[j + 2] = f.z + (Math.random() - 0.5) * 0.4;
        p.vb[v] = (Math.random() - 0.5) * 0.5; p.vb[v + 1] = 0.8 + Math.random() * 1.4; p.vb[v + 2] = (Math.random() - 0.5) * 0.5; p.vb[v + 3] = 1.2 + Math.random() * 1.8; }
      p.pb[j] += p.vb[v] * dt + Math.sin(time * 3 + i) * 0.01; p.pb[j + 1] += p.vb[v + 1] * dt; p.pb[j + 2] += p.vb[v + 2] * dt;
      const a = Math.max(0, Math.min(1, p.vb[v + 3] / 1.5)); p.cb[j] = p.cor.r * a; p.cb[j + 1] = p.cor.g * a * 0.8; p.cb[j + 2] = p.cor.b * a * 0.6; }
    p.bra.geometry.attributes.position.needsUpdate = true; p.bra.geometry.attributes.color.needsUpdate = true;
  }
  function particulasEsconder() { if (PT) PT.pts.visible = PT.bra.visible = false; }
  // ---------------------------------------------------------------- 🎬 abertura de cada andar (como filme)
  function abertura(k) {
    let el = document.getElementById('cata-titulo'); if (!el) { el = document.createElement('div'); el.id = 'cata-titulo'; document.body.appendChild(el); }
    el.innerHTML = `<small>${k + 1}º ANDAR · NÍVEL ${LV[k]} · VIDA E DANO ${MULT(k)}×</small><b>${TEMAS[k].nome}</b><i>“${TEMAS[k].frase}”</i>`;
    el.classList.remove('on'); void el.offsetWidth; el.classList.add('on'); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('on'), 4600);
  }
  // ---------------------------------------------------------------- 👑 o fim do jogo: os agradecimentos subindo na tela
  const AMIGOS = ['Ludivicki', 'Imperyon', 'Balhulk', 'Rivas', 'Wesley', 'Nosferatur', 'Skye', 'Michel Temmer', 'Will Sacer', 'Urakin Star'];
  let creditosVistos = false;
  function creditos() {
    if (document.getElementById('cata-creditos')) return;
    creditosVistos = true; const primeira = !P.cataZerou; P.cataZerou = P.cataZerou || Date.now(); try { save(); } catch (e) { }
    if (typeof autoStop === 'function') autoStop(''); P.protT = time + 120;
    if (primeira && typeof Anuncio !== 'undefined' && Anuncio.global) Anuncio.global({ ic: '👑', cor: 'ouro', tag: 'O FIM DO JOGO', titulo: `${P.name} terminou o Reino Quebrado!`, sub: 'Derrotou o Rei das Catacumbas e abriu a Porta Final do Ossário.', seg: 12 });
    const sec = (t, l) => `<div class="cc-sec"><h3>${t}</h3>${l.map(x => `<p>${x}</p>`).join('')}</div>`;
    const el = document.createElement('div'); el.id = 'cata-creditos';
    el.innerHTML = `<div class="cc-rolo">
      <div class="cc-logo"><small>REINO QUEBRADO</small><b>ONLINE</b><span>— fim —</span></div>
      <p class="cc-intro">O Rei das Catacumbas caiu.<br>A última porta do Ossário se abriu,<br>e a luz que ninguém via há mil anos voltou a tocar o Reino.</p>
      ${sec('A quem devemos gratidão', ['Este Reino só existe porque alguém sonhou com ele.'])}
      ${sec('Criado por', ['<b>Rone</b>', '<small>a Lady Ingrid, guardiã da [FH]</small>'])}
      ${sec('Aos amigos que deram vida a este Reino', AMIGOS.map(n => `<b>${n}</b>`))}
      ${sec('Os heróis do livro', ['Kravenox · Thornox · Lyra', 'Seraphyne · Erya · a Mãe'])}
      ${sec('Baseado no universo de', ['<b>KRAVENOX</b>', '<small>o livro é o cânone</small>'])}
      ${sec('Escrito, desenhado e programado junto com', ['Claude'])}
      ${sec('E principalmente a você', [`<b>${P.name}</b>`, 'que desceu os dez andares,', 'enfrentou os mortos', 'e chegou até o fim.'])}
      <div class="cc-fim"><b>Obrigado por jogar.</b><p>O Reino continua… e os mortos lá embaixo também.</p></div>
    </div><button class="cc-pular">Pular ⏭</button>`;
    document.body.appendChild(el); Audio8.sfx('level');
    const fim = () => { el.classList.add('fim'); setTimeout(() => el.remove(), 1400); log('👑 <b>Você terminou o Reino Quebrado.</b> Obrigado por jogar! As Catacumbas continuam abertas: o Rei volta em 10 minutos.', 'gold'); };
    el.querySelector('.cc-pular').onclick = fim; el.querySelector('.cc-rolo').addEventListener('animationend', () => setTimeout(fim, 2500));
  }
  // ---------------------------------------------------------------- entrar, descer, subir e sair
  let atual = -1, armado = false, avisoT = 0, dentro = false; const FOG0 = [scene.fog.near, scene.fog.far];
  // onde fica a escada, em palavras (o jogador do 4º andar não achava a escada: agora o aviso diz o lado)
  function lado(c) { const v = c.j <= 3 ? 'norte' : c.j >= 7 ? 'sul' : '', h = c.i <= 3 ? 'oeste' : c.i >= 7 ? 'leste' : '';
    const canto = { norteleste: 'nordeste', norteoeste: 'noroeste', sulleste: 'sudeste', suloeste: 'sudoeste' }[v + h];
    return canto ? 'no canto ' + canto : v ? 'ao ' + v : h ? 'a ' + h : 'no meio do andar'; }
  function irPara(k, onde) {
    if (atual !== k) { if (atual >= 0 && G[atual]) G[atual].g.visible = false; limparMobs(); for (const kk in G) if (+kk !== k) desmontar(+kk); }
    const A = ANDARES[k], L = LAB[k], o = montar(k); o.g.visible = true; atual = k; luzesCriar(); luzT = 0;
    const c = onde === 'cima' ? centro(A, L.F.i, L.F.j) : centro(A, E.i, E.j);
    P.x = c.x; P.z = onde === 'cima' ? c.z + 6.5 : c.z - (k === 0 && portao.fechado ? 2.5 : 6);   /* com as grades fechadas, chega no meio do salão, de frente para as estátuas */ P.y = 0; P.vy = 0; P.face = Math.PI; camS.yaw = 0; camS.x = P.x; camS.z = P.z; camS.y = P.y; camS.dist = Math.min(camS.dist || 9, 10);
    P.protT = time + 3; armado = false; dentro = true; Audio8.sfx('warp');
    if (typeof autoStop === 'function') autoStop('');
    const povoar = () => { if (atual !== k) return; for (const s of vagas(k)) { if (s.m && !s.m.dead) continue; if (Math.hypot(s.x - P.x, s.z - P.z) > 14) nascer(k, s); else s.t = time + 20; } };
    vagas(k);
    // online: primeiro pega os monstros que os amigos já têm nesse andar; só depois cria os que faltam
    if (online()) { Net.send({ t: 'dgver', pref: pref(k) }); setTimeout(povoar, 1500); } else povoar();
    P.cataFundo = Math.max(P.cataFundo || 0, k + 1);
    abertura(k);
    log(`💀 <b>${k + 1}º andar das Catacumbas</b> (${NOME_ANDAR[k]}): monstros do <b>nível ${LV[k]}</b>, força <b>${MULT(k)}×</b>. ${k < N - 1 ? 'A escada para baixo fica no ponto mais longe da entrada (<b>' + lado(LAB[k].F) + '</b>, o ponto verde no minimapa), guardada pelo <b>Guardião do Ossuário</b>.' : 'No salão do trono espera o <b>Rei das Catacumbas</b>. Atrás dele, a <b>Porta Final</b>.'}`, 'gold');
  }
  function entrar() {
    if (P.lv < LV[0]) { log(`💀 As Catacumbas são para o <b>nível ${LV[0]}</b> em diante. Lá embaixo os mortos não perdoam.`, 'bad'); Audio8.sfx('miss'); return; }
    if (typeof fecharJanelas === 'function') fecharJanelas(null);
    // 🌊 mergulho (como a entrada das necrópoles do Lineage): a tela fica azul, sobem bolhas e você aparece no salão do Porteiro
    const v = document.createElement('div'); v.id = 'cata-mergulho';
    v.innerHTML = Array.from({ length: 28 }, () => `<i style="left:${(Math.random() * 100).toFixed(1)}%;--t:${(0.8 + Math.random() * 1.2).toFixed(2)}s;--a:${(Math.random() * 0.6).toFixed(2)}s;--s:${(6 + Math.random() * 18).toFixed(0)}px"></i>`).join('') + '<b>Descendo para o Ossário…</b>';
    document.body.appendChild(v); Audio8.sfx('warp');
    setTimeout(() => { portao.fechado = true; portao.ab = 0; portao.falouT = time + 2.6; irPara(0); }, 900);
    setTimeout(() => { v.classList.add('sai'); setTimeout(() => v.remove(), 700); }, 1700);
  }
  function sair() {
    limparMobs(); if (atual >= 0 && G[atual]) G[atual].g.visible = false; for (const kk in G) desmontar(+kk); atual = -1; dentro = false; luzesApagar(); scene.fog.near = FOG0[0]; scene.fog.far = FOG0[1];
    const h = hoje(); P.x = h.x + 2.5; P.z = h.z + 2.5; P.y = groundY(P.x, P.z); P.vy = 0; camS.x = P.x; camS.z = P.z; camS.y = P.y; Audio8.sfx('warp');
    log(`☀️ Você subiu das Catacumbas e saiu em <b>${h.nome}</b>, ao lado do Mórbio.`, 'sys');
  }
  function update(dt) {
    npcUpdate(dt);
    const f = inTower(P.z) ? floorAt(P.x, P.z) : null;
    if (f && f.lim) { limiarUpdate(dt); return; } else if (limG && limG.visible) { limG.visible = false; scene.fog.near = FOG0[0]; scene.fog.far = FOG0[1]; }
    const aqui = f && f.cata ? f.andar : -1;
    if (aqui < 0) { if (dentro) { dentro = false; scene.fog.near = FOG0[0]; scene.fog.far = FOG0[1]; limparMobs(); for (const kk in G) desmontar(+kk); atual = -1; luzesApagar(); } return; }
    if (aqui !== atual) { irPara(aqui, 'cima'); return; }   // voltou depois de morrer/recarregar dentro de um andar
    // escuro de catacumba: só as tochas e os fogos verdes iluminam
    const TM = TEMAS[atual]; sun.intensity = 0.1; hemi.intensity = 0.38; hemi.color.setHex(TM.tint).multiplyScalar(0.55); hemi.groundColor.setRGB(0.1, 0.08, 0.06); scene.fog.color.setHex(TM.nevoa); scene.fog.near = 12; scene.fog.far = 88;
    luzesAtualizar(dt); particulasAtualizar(dt);
    // 🚪 a Porta Final (10º andar): abre quando o Rei cai; entrar nela mostra os agradecimentos
    if (atual === N - 1 && portaFinal) { const pf = portaFinal, vivo = chefeVivo(atual);
      if (!vivo && pf.aberta < 1) { if (pf.aberta === 0) { banner('🚪 A PORTA FINAL SE ABRIU'); log('🚪 <b>O Rei das Catacumbas caiu.</b> Atrás do trono, a <b>Porta Final</b> está se abrindo...', 'gold'); Audio8.sfx('boom'); } pf.aberta = Math.min(1, pf.aberta + dt / 3.5); }
      if (vivo && pf.aberta > 0) pf.aberta = Math.max(0, pf.aberta - dt / 2);
      pf.esq.rotation.y = -pf.aberta * 1.5; pf.dir.rotation.y = pf.aberta * 1.5; pf.luz.material.opacity = pf.aberta * 0.95;
      const dP = Math.hypot(P.x - pf.x, P.z - pf.z);
      if (pf.aberta > 0.9 && dP < 3 && !creditosVistos && !P.dead) creditos();
      if (dP > 8) creditosVistos = false; }
    // 🗿 o Porteiro de Pedra: "Deseja entrar?" (como o Gatekeeper das catacumbas do Lineage)
    if (atual === 0) {
      portao.ab += ((portao.fechado ? 0 : 1) - portao.ab) * Math.min(1, dt * 1.5);
      for (const gg of portao.grades) gg.position.y = portao.ab * 7.4;
      if (portao.fechado && !P.dead && !dialogOpen && time > portao.falouT) { portao.falouT = time + 6; perguntaPorteiro(); }
    }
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
    // escada: ponto maior que pisca, com anel e seta, para não passar despercebida
    const pul = 0.5 + 0.5 * Math.sin(time * 4), cor = k < N - 1 ? '#7dff8a' : '#ffd040';
    mg.fillStyle = cor; mg.beginPath(); mg.arc(X(dn.x), Z(dn.z), 6, 0, 7); mg.fill();
    mg.strokeStyle = cor; mg.lineWidth = 2; mg.globalAlpha = 1 - pul * 0.7; mg.beginPath(); mg.arc(X(dn.x), Z(dn.z), 8 + pul * 6, 0, 7); mg.stroke(); mg.globalAlpha = 1;
    if (k < N - 1) { mg.fillStyle = '#0a0806'; mg.font = 'bold 10px sans-serif'; mg.textAlign = 'center'; mg.fillText('▼', X(dn.x), Z(dn.z) + 3.5); mg.textAlign = 'left'; }
    for (const m of mobs) if (m.cata && !m.dead) { mg.fillStyle = m.d.mini ? '#ff3030' : '#ff8a8a'; const r = m.d.mini ? 4 : 2; mg.fillRect(X(m.x) - r / 2, Z(m.z) - r / 2, r, r); }
    mg.fillStyle = '#fff'; mg.beginPath(); mg.arc(X(P.x), Z(P.z), 3.5, 0, 7); mg.fill();
    mg.fillStyle = '#e8d8a0'; mg.font = 'bold 11px sans-serif'; mg.textAlign = 'center'; mg.fillText(`💀 ${k + 1}º andar`, W / 2, H2 - 8); mg.textAlign = 'left';
  }

  // ---------------------------------------------------------------- 🔺 os triângulos e as 8 peças de cada classe
  // 🔺 ícone desenhado de cada triângulo (pedido do Rone: "triângulos são triângulos, não quadrados"): pedra lapidada em
  // 3 facetas com luz de cima, borda dourada e brilho. O emoji 🔺 fica só nos textos.
  function triIcone(cor) {
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), col = new THREE.Color(cor);
    const tom = k => { const o = col.clone().multiplyScalar(k); return `rgb(${Math.min(255, o.r * 255) | 0},${Math.min(255, o.g * 255) | 0},${Math.min(255, o.b * 255) | 0})`; };
    const A = [64, 10], B = [118, 108], C = [10, 108], M = [64, 76];
    g.shadowColor = tom(1.2); g.shadowBlur = 18;
    g.beginPath(); g.moveTo(...A); g.lineTo(...B); g.lineTo(...C); g.closePath(); g.fillStyle = '#d8b860'; g.fill(); g.shadowBlur = 0;   // moldura dourada
    const A2 = [64, 22], B2 = [106, 101], C2 = [22, 101];
    const face = (p, q, k1, k2) => { const gr = g.createLinearGradient(p[0], p[1], M[0], M[1]); gr.addColorStop(0, tom(k1)); gr.addColorStop(1, tom(k2)); g.beginPath(); g.moveTo(...p); g.lineTo(...q); g.lineTo(...M); g.closePath(); g.fillStyle = gr; g.fill(); };
    face(A2, B2, 1.55, 1.0); face(B2, C2, 0.55, 0.8); face(C2, A2, 1.15, 0.9);                         // três facetas: luz, sombra, meio-tom
    g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 2; g.beginPath(); g.moveTo(...A2); g.lineTo(...M); g.lineTo(...B2); g.moveTo(...M); g.lineTo(...C2); g.stroke();
    g.beginPath(); g.moveTo(...A2); g.lineTo(...B2); g.lineTo(...C2); g.closePath(); g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 3; g.stroke();
    g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.ellipse(52, 46, 7, 3, -1, 0, 7); g.fill();          // reflexo
    g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.arc(90, 30, 4, 0, 7); g.fill(); g.fillRect(89, 22, 2, 16); g.fillRect(82, 29, 16, 2);   // brilho em estrela
    return c.toDataURL();
  }
  Object.assign(ITEMS, {
    tri_vermelho: { name: 'Triângulo Vermelho', ic: '🔺', tri: 0xff2a2a, kind: 'mat', sell: 300, price: 0, desc: 'O mais raro das Catacumbas do Ossário (vale 10). O Mórbio troca por peças da 4ª classe.' },
    tri_verde: { name: 'Triângulo Verde', ic: '🔺', tri: 0x22e05a, kind: 'mat', sell: 150, price: 0, desc: 'Médio, das Catacumbas do Ossário (vale 5). O Mórbio troca por peças da 4ª classe.' },
    tri_amarelo: { name: 'Triângulo Amarelo', ic: '🔺', tri: 0xffd020, kind: 'mat', sell: 30, price: 0, desc: 'O mais comum das Catacumbas do Ossário (vale 1). O Mórbio troca por peças da 4ª classe.' },
  });
  for (const t of ['tri_vermelho', 'tri_verde', 'tri_amarelo']) try { ITEMS[t].img = triIcone(ITEMS[t].tri); } catch (e) { }
  const triH = t => ITEMS[t].img ? `<img src="${ITEMS[t].img}" alt="" style="height:1.15em;vertical-align:-0.2em">` : ITEMS[t].ic;   // triângulo desenhado no meio do texto
  // ordem das peças, ícone, atributos base e quanto custa (vermelho, verde, amarelo, coroas)
  const PECAS = [
    ['arma', 'arma', '⚔️', { pow: 150, crit: 0.1, hp: 400 }, [260, 380, 800, 600000]],
    ['capacete', 'capacete', '🪖', { def: 55, hp: 800, pow: 30 }, [160, 320, 850, 450000]],
    ['armadura', 'armadura', '🛡️', { def: 110, hp: 1600, pow: 30 }, [200, 550, 800, 600000]],
    ['luvas', 'luvas', '🧤', { pow: 60, crit: 0.08, def: 30, hp: 400 }, [190, 320, 650, 450000]],
    ['botas', 'botas', '👢', { spd: 0.14, def: 45, hp: 600, crit: 0.04 }, [160, 380, 650, 450000]],
    ['anel_s', 'anel', '💍', { pow: 45, hp: 500, sp: 200, crit: 0.05 }, [150, 280, 780, 400000]],
    ['anel_c', 'anel', '💍', { def: 35, hp: 650, sp: 260, pow: 20 }, [190, 280, 600, 400000]],
    ['colar', 'colar', '📿', { hp: 900, sp: 350, pow: 40, crit: 0.06 }, [230, 430, 900, 700000]],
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
  // 🎨 texturas da arte do Rone (Gemini): pedra da necrópole, friso de caveiras e água funda
  const TXM = {};
  function txMat(n, rep, o = {}) { const k = n + rep + JSON.stringify(o); if (TXM[k]) return TXM[k]; const t = photo(n, rep);
    return (TXM[k] = new THREE.MeshLambertMaterial({ map: t, ...o })); }
  function entradaModelo() {
    // 🌊 entrada das necrópoles do Lineage (pedido do Rone: "parecia piscina de bebê"): um TANQUE grande de pedra entalhada,
    // borda com friso de caveiras, água funda e azul com a escada sumindo lá embaixo, e atrás um portal maciço com tochas
    const g = new THREE.Group(), W = 8, D = 6.4, H = 1.0, B = 0.7;
    const pedra = txMat('pedra_necropole.jpg', [2, 1]), pedraP = txMat('pedra_necropole.jpg', [1, 3]), friso = txMat('friso_caveiras.jpg', [2, 1]), frisoC = txMat('friso_caveiras.jpg', [1, 1]);
    const caixa = (w, h, d, m, x, y, z) => { const me = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); me.position.set(x, y, z); g.add(me); return me; };
    // base do tanque (degrau largo em volta) e a borda com o friso de caveiras por fora
    caixa(W + 1.6, 0.25, D + 1.6, pedra, 0, 0.12, 0);
    for (const [x, z, w, d] of [[0, -D / 2 + B / 2, W, B], [0, D / 2 - B / 2, W, B], [-W / 2 + B / 2, 0, B, D - 2 * B], [W / 2 - B / 2, 0, B, D - 2 * B]]) caixa(w, H, d, pedra, x, H / 2 + 0.25, z);
    for (const [x, z, w, ry] of [[0, -D / 2 - 0.01, W, Math.PI], [0, D / 2 + 0.01, W, 0], [-W / 2 - 0.01, 0, D, -Math.PI / 2], [W / 2 + 0.01, 0, D, Math.PI / 2]]) {
      const f = new THREE.Mesh(new THREE.PlaneGeometry(w, H * 0.8), w > 7 ? friso : frisoC); f.position.set(x, H / 2 + 0.25, z); f.rotation.y = ry; g.add(f); }
    // água funda (a arte já tem a escada afundando no escuro) com brilho que ondula
    const tAgua = photo('agua_funda.jpg', [1, 1]).clone(); tAgua.needsUpdate = true; tAgua.wrapS = tAgua.wrapT = THREE.RepeatWrapping;
    const agua = new THREE.Mesh(new THREE.PlaneGeometry(W - 2 * B, D - 2 * B).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: tAgua, toneMapped: false }));
    agua.position.y = H + 0.05; g.add(agua); g.userData.agua = agua; g.userData.tAgua = tAgua;
    const reflexo = new THREE.Mesh(new THREE.PlaneGeometry(W - 2 * B, D - 2 * B).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: texturas().brilho, color: 0x7ff4ff, transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
    reflexo.position.y = H + 0.08; g.add(reflexo); g.userData.reflexo = reflexo;
    // escada larga na frente: sobe até a borda e afunda na água
    for (let d = 0; d < 4; d++) caixa(3.6, 0.25 + d * 0.25, 0.55, pedra, 0, (0.25 + d * 0.25) / 2 + 0.25, D / 2 + 1.35 - d * 0.5);
    for (let d = 0; d < 3; d++) { const st = caixa(3.4, 0.2, 0.6, pedra, 0, H - 0.1 - d * 0.28, D / 2 - B - 0.3 - d * 0.6); st.material = pedra; }
    // portal maciço atrás do tanque: pilares com base larga e capitel, viga com o friso, estandarte e tochas
    const zp = -D / 2 - 1.2;
    for (const sd of [-1, 1]) { const x = sd * 3.3;
      caixa(2.3, 0.9, 2.3, pedra, x, 0.45, zp); caixa(1.6, 7.4, 1.6, pedraP, x, 4.6, zp); caixa(2.1, 0.7, 2.1, pedra, x, 8.6, zp);
      const fr = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.5), frisoC); fr.position.set(x, 7.6, zp + 0.81); g.add(fr);
      // tocha presa no pilar, virada para o tanque
      caixa(0.18, 0.7, 0.18, M_ferro(), x - sd * 0.0, 3.2, zp + 1.0);
      const fogo = new THREE.Sprite(new THREE.SpriteMaterial({ map: texturas().brilho, color: 0xffa040, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); fogo.position.set(x, 3.75, zp + 1.0); fogo.scale.setScalar(1.3); g.add(fogo); (g.userData.fogos = g.userData.fogos || []).push(fogo); }
    caixa(8.6, 1.3, 1.9, pedra, 0, 9.55, zp);
    const frv = new THREE.Mesh(new THREE.PlaneGeometry(8.6, 1.0), friso); frv.position.set(0, 9.55, zp + 0.96); g.add(frv);
    // caveira coroada do Ossário entre os pilares, em 3D (antes era um estandarte pintado; Rone 05/12: "aquela faixa é feia")
    const osso = new THREE.MeshLambertMaterial({ color: 0xd8ccb0, emissive: 0x2a2418 }), oco = new THREE.MeshBasicMaterial({ color: 0x080608 }), ouro = new THREE.MeshPhongMaterial({ color: 0xd8a840, specular: 0xfff0c0, shininess: 80, emissive: 0x3a2800 });
    const olhoM = new THREE.MeshBasicMaterial({ color: 0x7aff9a, toneMapped: false });
    const cav = new THREE.Group(); cav.position.set(0, 5.6, zp + 0.4); g.add(cav); g.userData.est = cav;
    const cranio = new THREE.Mesh(new THREE.SphereGeometry(1.25, 24, 18), osso); cranio.scale.set(1, 1.05, 0.95); cav.add(cranio);
    const face = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.9, 1.3), osso); face.position.set(0, -0.85, 0.35); cav.add(face);
    const queixo = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.45, 1.0), osso); queixo.position.set(0, -1.5, 0.45); cav.add(queixo);
    for (const sx of [-0.48, 0.48]) { const ol = new THREE.Mesh(new THREE.SphereGeometry(0.34, 14, 10), oco); ol.position.set(sx, -0.25, 1.0); ol.scale.z = 0.6; cav.add(ol);
      const br = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), olhoM); br.position.set(sx, -0.25, 1.16); cav.add(br); }
    const nariz = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.36, 3), oco); nariz.position.set(0, -0.75, 1.02); nariz.rotation.x = Math.PI; cav.add(nariz);
    for (let k = -2; k <= 2; k++) { const d2 = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.26, 0.12), osso); d2.position.set(k * 0.22, -1.22, 1.0); cav.add(d2); }
    const aro = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.2, 0.35, 24, 1, true), ouro); aro.position.y = 0.95; cav.add(aro);
    for (let k = 0; k < 7; k++) { const an = (k / 7 - 0.5) * Math.PI * 1.3, pt = new THREE.Mesh(new THREE.ConeGeometry(0.2, k % 2 ? 0.55 : 0.85, 6), ouro); pt.position.set(Math.sin(an) * 1.15, 1.35 + (k % 2 ? 0 : 0.15), Math.cos(an) * 1.15); cav.add(pt); }
    const joia = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), olhoM); joia.position.set(0, 1.0, 1.22); cav.add(joia);
    /* ossos cruzados atrás da caveira */
    for (const sd of [-1, 1]) { const os = new THREE.Group(); os.rotation.z = sd * 0.8; os.position.z = -0.5; cav.add(os);
      const haste = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 4.2, 8), osso); os.add(haste);
      for (const yy of [-2.1, 2.1]) for (const xx of [-0.17, 0.17]) { const n = new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 8), osso); n.position.set(xx, yy, 0); os.add(n); } }
    /* placa de pedra na viga com o nome gravado */
    const pc = document.createElement('canvas'); pc.width = 1024; pc.height = 128; const px = pc.getContext('2d');
    px.fillStyle = '#1a1820'; px.fillRect(0, 0, 1024, 128); px.strokeStyle = '#8a7a50'; px.lineWidth = 8; px.strokeRect(6, 6, 1012, 116);
    px.textAlign = 'center'; px.fillStyle = '#e8dcb8'; px.font = 'bold 70px Cinzel, Georgia, serif'; px.shadowColor = '#7aff9a'; px.shadowBlur = 4; px.lineWidth = 6; px.strokeStyle = '#000'; px.strokeText('CATACUMBAS DO OSSÁRIO', 512, 90); px.fillText('CATACUMBAS DO OSSÁRIO', 512, 90);   /* brilho menor e contorno: antes borrava */
    const ptx = new THREE.CanvasTexture(pc); ptx.encoding = THREE.sRGBEncoding;   /* anisotropia padrão do jogo (8): a 4 ficava borrada vista de baixo */
    const plq = new THREE.Mesh(new THREE.PlaneGeometry(8.2, 1.02), new THREE.MeshBasicMaterial({ map: ptx, toneMapped: false })); plq.position.set(0, 9.55, zp + 1.1); plq.rotation.x = 0.3; g.add(plq);   /* inclinada para quem olha de baixo (Rone 06/12: nome ilegível) */
    return g;
  }
  function M_ferro() { return materiais().ferro; }
  let limG = null, limEnt = null, limArmado = true, limVoltaArm = true;
  const ANEXOS = [];   /* áreas andáveis fora do círculo do Limiar: f(lx, lz, r) → true se cabe ali */
  const EXTRAS = [];   /* outras masmorras montadas no Limiar (central.js): { montar(g), update(dt, lx, lz), bloq(lx, lz, r) } */
  function limiarMontar() {
    if (limG) return; limG = new THREE.Group(); limG.position.set(LIM.x, 0, LIM.z); scene.add(limG);
    const topo = new THREE.Mesh(new THREE.CircleGeometry(LIM.r, 96).rotateX(-Math.PI / 2), txMat('pedra_necropole.jpg', [30, 30])); topo.position.y = 0.01; topo.material.polygonOffset = true; topo.material.polygonOffsetFactor = 2; topo.material.polygonOffsetUnits = 2; limG.add(topo);   /* o chão fica atrás do que encosta nele (a ponte piscava, Rone 07/12) */
    const beira = new THREE.Mesh(new THREE.CylinderGeometry(LIM.r, LIM.r * 0.4, 60, 80, 1, true), txMat('pedra_necropole.jpg', [36, 6], { side: THREE.DoubleSide, color: 0x8a8090 })); beira.position.y = -30; limG.add(beira);
    const cri = new THREE.MeshBasicMaterial({ color: 0x9a6aff, transparent: true, opacity: 0.85, toneMapped: false }), roc = txMat('pedra_necropole.jpg', [1, 1], { color: 0x6a6070 });
    for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2 + Math.random() * 0.2, rr = LIM.r + 20 + Math.random() * 70, y = -10 + Math.random() * 45;
      const o = new THREE.Mesh(i % 3 ? new THREE.DodecahedronGeometry(1.5 + Math.random() * 4, 0) : new THREE.OctahedronGeometry(1 + Math.random() * 2, 0), i % 3 ? roc : cri);
      o.position.set(Math.cos(a) * rr, y, Math.sin(a) * rr); o.userData.f = Math.random() * 6; limG.add(o); }
    const pts = new Float32Array(900); for (let i = 0; i < 300; i++) { const a = Math.random() * Math.PI * 2, rr = 250 + Math.random() * 200; pts.set([Math.cos(a) * rr, -60 + Math.random() * 160, Math.sin(a) * rr], i * 3); }
    const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pts, 3));
    limG.add(new THREE.Points(pg, new THREE.PointsMaterial({ color: 0xc8b0ff, size: 1.4, fog: false })));
    limEnt = entradaModelo(); limEnt.scale.setScalar(ESC); limEnt.position.set(ENT.x, 0.73 - 1.05 * ESC, ENT.z); limG.add(limEnt);   /* a água fica na altura da canela: dá para entrar andando */
    /* o portal amarelo de volta (onde se nascia antes) saiu (Rone 08/12): para voltar à cidade, o botão Sair */
    const c = document.createElement('canvas'); c.width = 512; c.height = 128; const x = c.getContext('2d'); x.font = 'bold 54px Cinzel, Georgia, serif'; x.textAlign = 'center'; x.lineWidth = 8; x.strokeStyle = '#000'; x.strokeText('Limiar do Ossário', 256, 60); x.fillStyle = '#d8c8ff'; x.fillText('Limiar do Ossário', 256, 60);
    x.font = 'bold 30px Nunito, sans-serif'; x.strokeText('☀️ voltar à cidade: botão Sair', 256, 108); x.fillStyle = '#ffe9a0'; x.fillText('☀️ voltar à cidade: botão Sair', 256, 108);
    const pl = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, toneMapped: false })); pl.scale.set(16, 4, 1); pl.position.set(ENT.x, 12.4 * ESC, ENT.z - 6); limG.add(pl);
    if (typeof Valdora !== 'undefined' && Valdora.FEIXE) { const fx = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 3.6, 90, 14, 1, true), new THREE.MeshBasicMaterial({ map: Valdora.FEIXE, color: 0x6aff9a, transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, fog: false })); fx.position.set(ENT.x, 10.6 * ESC + 45, ENT.z - 5.2 * ESC); limG.add(fx);
      Valdora.PORTAIS.push({ x: LIM.x + ENT.x, z: LIM.z + ENT.z, r: 4 * ESC + 14, d: [null, 'Catacumbas do Ossário', 'Nv 110–140', `${N} andares · fale com o Guardião`, 0x6aff9a] }); }
    for (const e of EXTRAS) e.montar(limG);
  }
  function irLimiar(via) {
    if (typeof fecharJanelas === 'function') fecharJanelas(null); if (typeof closeDialog === 'function') closeDialog();
    limiarMontar(); limG.visible = true; P.x = LIM.x; P.z = LIM.z + 8;   /* nasce no meio da Central, com os portais em volta (Rone 06/12) */ P.y = 0; P.vy = 0; P.face = Math.PI; camS.x = P.x; camS.z = P.z; camS.y = 0; camS.yaw = 0; camS.pitch = 0.32; camS.dist = 12;
    limArmado = false; limVoltaArm = false; if (typeof blackout === 'function') blackout(); Audio8.sfx('warp');
    P.qGo = { x: LIM.x + ENT.x, z: LIM.z + ENT.z + 12, name: 'a entrada do Ossário' };   // a seta mostra o caminho na ilha grande
    if (typeof autoStop === 'function') autoStop('');
    if (via !== 'central') log('🌀 O Mórbio ergue a lanterna verde e o chão some. Você está no <b>Limiar do Ossário</b>, uma ilha de pedra perdida no <b>Vazio</b>. Fale com o <b>Guardião do Limiar</b>, na beira da grande entrada, para descer às Catacumbas.', 'gold');
  }
  function limiarUpdate(dt) {
    limiarMontar(); limG.visible = true;
    sun.intensity = 0.25; hemi.intensity = 0.55; hemi.color.setHex(0x9a80ff); hemi.groundColor.setRGB(0.12, 0.08, 0.2); scene.fog.color.setHex(0x14082a); scene.fog.near = 60; scene.fog.far = 420;
    const t = performance.now() / 1000; for (const o of limG.children) if (o.userData.f !== undefined) { o.position.y += Math.sin(t * 0.6 + o.userData.f) * dt * 0.4; o.rotation.y += dt * 0.15; }
    if (limEnt && limEnt.userData.agua) { const u = limEnt.userData; u.tAgua.offset.set(Math.sin(t * 0.13) * 0.04, t * 0.012); for (const f of u.fogos || []) f.material.opacity = 0.75 + Math.sin(t * 13 + f.position.x) * 0.2; }
    const lx = P.x - LIM.x, lz = P.z - LIM.z, naAgua = Math.abs(lx - ENT.x) < (4 - 0.7) * ESC - 0.6 && Math.abs(lz - ENT.z) < (3.2 - 0.7) * ESC - 0.6;
    if (Math.abs(lx - ENT.x) < 4 * ESC && Math.abs(lz - ENT.z) < 3.2 * ESC && !P.dead && !dialogOpen) margem();   /* caiu dentro do tanque (antes era só andar): volta para a margem */
    guardiaoLim();
    for (const e of EXTRAS) e.update(dt, lx, lz);
    const dv = 99; if (dv > 5) limVoltaArm = true; else if (limVoltaArm && dv < 2.4) {   /* portal amarelo removido (08/12) */ limVoltaArm = false; limG.visible = false; const vt = P.voltaLim; P.voltaLim = null; if (vt) { P.x = vt.x; P.z = vt.z; P.y = groundY(P.x, P.z); P.vy = 0; camS.x = P.x; camS.z = P.z; camS.y = P.y; Audio8.sfx('warp'); log('☀️ Você voltou para a cidade.', 'sys'); } else sair(); }   /* quem veio pela Central volta para onde estava */
  }
  // 🗿 Guardião do Limiar (criado pelo jogo, não é do livro): fica na beira da água e pergunta se quer descer
  let gLim = null;
  const margem = () => { P.x = LIM.x + ENT.x; P.z = LIM.z + ENT.z + 3.2 * ESC + 4; P.y = 0; P.vy = 0; P.face = Math.PI; };
  function guardiaoLim() {
    if (gLim || typeof NPCS === 'undefined') return;
    gLim = { id: 'cataLim', name: 'Guardião do Limiar', x: LIM.x + ENT.x + 7, z: LIM.z + ENT.z + 3.2 * ESC + 3 };
    let g; if (typeof npcModelo === 'function') { g = npcModelo(); g.scale.setScalar(1.35); } else g = new THREE.Group();
    g.position.set(gLim.x, 0, gLim.z); g.rotation.y = Math.PI; limG.add(g); gLim.g = g;
    if (typeof bangSprite === 'function') { const b = bangSprite(); b.position.y = 2.5; g.add(b); gLim.bang = b; } else gLim.bang = new THREE.Object3D();
    const c = document.createElement('canvas'); c.width = 512; c.height = 96; const x = c.getContext('2d'); x.textAlign = 'center'; x.lineWidth = 7; x.strokeStyle = '#000';
    x.font = 'bold 40px Nunito, sans-serif'; x.strokeText('Guardião do Limiar', 256, 44); x.fillStyle = '#bff4ff'; x.fillText('Guardião do Limiar', 256, 44);
    x.font = 'bold 28px Nunito, sans-serif'; x.strokeText('💀 descer às Catacumbas', 256, 84); x.fillStyle = '#e8d8a0'; x.fillText('💀 descer às Catacumbas', 256, 84);
    const pl = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, toneMapped: false })); pl.scale.set(3.6, 0.68, 1); pl.position.y = 3.2; g.add(pl);
    NPCS.push(gLim);
  }
  function perguntaLim() {
    if (P.lv < LV[0]) { margem(); dialog('🗿 Guardião do Limiar', `A água é escura e fria, viajante. Lá embaixo os mortos não perdoam: as Catacumbas são para o <b>nível ${LV[0]}</b> em diante. Volte quando estiver pronta(o).`, [{ label: 'Entendi' }]); Audio8.sfx('miss'); return; }
    dialog('🗿 Guardião do Limiar', `Deseja descer às <b>Catacumbas do Ossário</b>? São <b>${N} andares</b> de galerias, com monstros do <b>nível ${LV[0]} ao ${LV[N - 1]}</b>, cada andar mais forte que o outro, e o trono no fundo. Lá embaixo não há volta fácil.<br><br>Entradas: <b>sem limite</b>. Desça quantas vezes tiver coragem.`, [
      { label: '💀 Sim, descer', fn: () => { entrar(); } }, { label: 'Agora não', fn: () => { margem(); } }]);
  }
  function npcCriar() {
    if (npc || typeof NPCS === 'undefined' || !running) return;
    const h = hoje(); npc = { id: 'cata', name: 'Mórbio, o Coveiro', x: h.x, z: h.z };
    // desenho igual ao dos outros moradores (pedido do Rone: o boneco de cones "parecia desenho de escola"): coveiro de capuz,
    // rosto pálido, barba branca, olhos verdes e a lanterna verde (sprites-extra.js); o jogo anima e vira ele para quem chega
    let g;
    if (typeof SpriteKit !== 'undefined' && SpriteKit.ready && SpriteKit.has('s_morbio_down_0')) {
      g = new THREE.Group(); const a = SpriteKit.actor({ kind: 'dir', base: 's_morbio' }); g.add(a.root); npc.spr = a; npc.face0 = 0;
      const brilho = new THREE.Sprite(new THREE.SpriteMaterial({ map: texturas().brilho, color: 0x7dff8a, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); brilho.scale.setScalar(1.1); brilho.position.set(0.42, 0.75, 0.15); g.add(brilho); g.userData.lant = brilho;
    } else { g = npcModelo(); g.scale.setScalar(1.25); }
    g.position.set(h.x, groundY(h.x, h.z), h.z); scene.add(g); npc.g = g;
    if (typeof bangSprite === 'function') { const b = bangSprite(); b.position.y = 2.5; g.add(b); npc.bang = b; }
    // placa com o nome (o NPC não está na lista de rótulos desenhados no começo)
    const c = document.createElement('canvas'); c.width = 512; c.height = 96; const x = c.getContext('2d'); x.font = 'bold 40px Nunito, sans-serif'; x.textAlign = 'center'; x.lineWidth = 7; x.strokeStyle = '#000'; x.strokeText('Mórbio, o Coveiro', 256, 44); x.fillStyle = '#9affb0'; x.fillText('Mórbio, o Coveiro', 256, 44);
    x.font = 'bold 28px Nunito, sans-serif'; x.strokeText('💀 Catacumbas', 256, 84); x.fillStyle = '#e8d8a0'; x.fillText('💀 Catacumbas', 256, 84);
    const pl = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, toneMapped: false })); pl.scale.set(3.2, 0.6, 1); pl.position.y = 2.9; g.add(pl);
    entrada = new THREE.Group(); scene.add(entrada); NPCS.push(npc); posicionar();   // a entrada agora fica no Limiar (na cidade fica só o Mórbio)
  }
  function posicionar() {
    const h = hoje(); npc.x = h.x; npc.z = h.z; npc.city = h.city; npc.g.position.set(h.x, groundY(h.x, h.z), h.z);
    const ex = h.x + 5.6, ez = h.z + 0.8; entrada.position.set(ex, groundY(ex, ez) - 0.05, ez); entrada.rotation.y = -Math.PI / 2;   /* a escada da frente fica virada para o Mórbio, o portal atrás */
    npc.entrada = { x: ex, z: ez };
    npc.g.rotation.y = Math.atan2(VIL.x - h.x, VIL.z - h.z) * 0;
  }
  let npcT = 0, perto = false, avisoDia = 0;
  function irAteMorbio() { if (!npc) return; P.qGo = { x: npc.x, z: npc.z + 1.5, name: 'Mórbio, o Coveiro' }; if (typeof autoStart === 'function') autoStart(); log(`🧭 Indo até o <b>Mórbio, o Coveiro</b> (${hojeC.nome}).`, 'sys'); }
  function npcUpdate(dt) {
    if (!npc) { npcCriar(); avisoDia = 9; return; }
    // 📣 toda vez que entra no jogo: "o Mórbio está em tal cidade hoje" (pedido do Rone: senão ninguém vai procurar)
    if (avisoDia > 0 && (avisoDia -= dt) <= 0 && typeof Anuncio !== 'undefined') {
      const h = hoje(); log(`💀 <b>O Mórbio, o Coveiro, está on-line!</b> Hoje ele está em <b>${h.nome}</b>, ao lado do Guia de Viagem, com a entrada das <b>Catacumbas do Ossário</b> (nível ${LV[0]}+). Amanhã estará em outra cidade.`, 'gold');
      Anuncio.mostrar({ ic: '💀', cor: 'verde', tag: 'CATACUMBAS DO OSSÁRIO', titulo: `O Mórbio está em ${h.nome} hoje`, sub: `Ache o coveiro da lanterna verde perto do Guia de Viagem: ele abre a passagem para o Limiar do Ossário, a entrada das Catacumbas (nível ${LV[0]}+). Amanhã ele muda de cidade.`, botao: '🧭 Ir até ele', acao: irAteMorbio, seg: 9, som: 'level' }); }
    if ((npcT -= dt) <= 0) { npcT = 20; if (new Date().getDay() !== diaC) { hoje(); posicionar(); log(`💀 O <b>Mórbio, o Coveiro</b> mudou de lugar: hoje ele está em <b>${hojeC.nome}</b>.`, 'sys'); } }
    const tt = performance.now() / 1000; const ln = npc.g.userData.lant; if (ln) { if (ln.isSprite) ln.material.opacity = 0.55 + Math.sin(tt * 4) * 0.25; else ln.rotation.z = Math.sin(tt * 1.6) * 0.15; } if (entrada.userData.agua) { const u = entrada.userData; u.tAgua.offset.set(Math.sin(tt * 0.13) * 0.04, tt * 0.012); u.reflexo.material.opacity = 0.22 + Math.sin(tt * 2.3) * 0.1; u.reflexo.rotation.y = tt * 0.1; u.est.rotation.y = Math.sin(tt * 0.9) * 0.04; for (const f of u.fogos || []) { f.material.opacity = 0.75 + Math.sin(tt * 13 + f.position.x) * 0.2; f.scale.setScalar(1.2 + Math.sin(tt * 9 + f.position.x) * 0.12); } } if (entrada.userData.nv) entrada.userData.nv.rotation.y += dt * 0.2;
    npc.g.visible = entrada.visible = !inTower(P.z) && Math.hypot(P.x - npc.x, P.z - npc.z) < 140;
    // virar para quem chega perto
    const d = Math.hypot(P.x - npc.x, P.z - npc.z); if (d < 8 && !npc.spr) npc.g.rotation.y = Math.atan2(P.x - npc.x, P.z - npc.z);
    // pisar nos degraus da entrada também desce
    const de = Math.hypot(P.x - npc.entrada.x, P.z - npc.entrada.z);
    if (false) { if (de > 4.2) perto = false; else if (de < 2.4 && !perto) { perto = true; if (P.lv >= LV[0]) entrar(); else { log(`💀 Os degraus descem para o escuro… as Catacumbas são para o <b>nível ${LV[0]}</b> em diante.`, 'bad'); } } }
  }
  function perguntaPorteiro() {
    dialog('🗿 Porteiro de Pedra', `<i>As duas estátuas abrem os olhos. A pedra fala…</i><br><br>
      Este é o <b>Ossário Proibido</b>. Eu guardo esta passagem há mais tempo do que o Reino tem nome. Ninguém passa sem a minha permissão.<br><br>
      Lá dentro são <b>${N} andares</b>, cada um mais cruel que o de cima. Os mortos guardam os triângulos: ${triH('tri_amarelo')} comuns, ${triH('tri_verde')} raros e ${triH('tri_vermelho')} raríssimos.<br><br><b>Deseja entrar?</b>`, [
      { label: '⚔️ Sim, quero entrar!', fn: () => { portao.fechado = false; Audio8.sfx('boom'); banner('🗿 O PORTEIRO DEIXOU PASSAR'); log('🗿 As grades de ferro sobem rangendo. <b>O Ossário está aberto.</b>', 'gold'); } },
      { label: '☀️ Ainda não (voltar para a superfície)', fn: () => { portao.fechado = false; sair(); } }]);
  }
  function falar(n) {
    const eu = P.name, h = hoje(), q = typeof Renascer !== 'undefined' && Renascer.QUARTA ? Renascer.QUARTA[P.cls] : null;
    const tri = TRI.map(t => `${triH(t)} <b>${(P.inv[t] || 0).toLocaleString('pt-BR')}</b>`).join(' · ');
    dialog('💀 Mórbio, o Coveiro', `Shhh… ouviu? São eles, <b>${eu}</b>. Debaixo de cada cidade do Reino passam as galerias do <b>Ossário</b>, e eu tenho a chave. Hoje abri a entrada aqui em <b>${h.nome}</b>; amanhã estarei em outro lugar.<br><br>Lá embaixo são <b>${N} andares</b> de corredores sem fim, monstros do <b>nível ${LV[0]} ao ${LV[N - 1]}</b>, e cada andar é mais cruel que o de cima (1º ×4, 2º ×5… 10º ×13). O XP é o melhor do Reino, e os mortos guardam <b>triângulos</b> de três cores.<br><br>Você tem: ${tri}`, [
      { label: '🌀 Atravessar para o Limiar do Ossário (a entrada das Catacumbas)', fn: () => { closeDialog(); irLimiar(); } },
      { label: `🔺 Trocar triângulos pelas peças${q ? ' de ' + q : ''}`, fn: () => { troca(); return true; } },
      { label: '📜 O que você faz, Mórbio?', fn: () => { sobre(); return true; } },
      { label: '⚠️ Aviso: dificuldade extrema', fn: () => { perigo(); return true; } },
      { label: '🗓️ Onde você vai estar nos outros dias?', fn: () => { agenda(); return true; } },
      { label: 'Até mais' }]);
  }
  function sobre() {
    dialog('📜 O Coveiro do Ossário', `Eu enterro quem ninguém quis enterrar, <b>${P.name}</b>. Faz tanto tempo que nem lembro do meu primeiro morto.<br><br>
      Debaixo do Reino existe o <b>Ossário</b>: ${N} andares de galerias cavadas antes do Cisma. Cada dia eu abro a entrada numa cidade diferente, porque os mortos não gostam de ser visitados sempre pelo mesmo lado.<br><br>
      <b>O que tem lá:</b> monstros do nível ${LV[0]} ao ${LV[N - 1]} que dão muito mais XP que qualquer lugar do Reino; um <b>Guardião do Ossuário</b> em cada escada; do <b>5º andar</b> para baixo eles guardam as peças do <b>💀 Conjunto Sepulcral do Rei</b> (Nv 125, qualquer classe), mais fáceis quanto mais fundo; e, no fundo, o <b>Rei das Catacumbas</b> e a <b>Porta Final</b>, o fim de tudo.<br><br>
      <b>O que eu faço:</b> os mortos deixam <b>triângulos</b> ${triH('tri_vermelho')}${triH('tri_verde')}${triH('tri_amarelo')}. Com bastante deles eu forjo as <b>peças Primordiais da 4ª classe</b>, uma por semana, feitas só para a sua classe.`,
      [{ label: '← Voltar', fn: () => { falar(npc); return true; } }]);
  }
  function perigo() {
    dialog('⚠️ Dificuldade EXTREMA', `<b style="color:#ff6a5a">Leia antes de descer.</b><br><br>
      • No <b>1º andar</b> um monstro comum já tem <b>1,4 milhão de vida</b> (4 vezes a base) e bate 4 vezes mais forte.<br>
      • A cada andar soma mais 1 vez: 2º ×5, 3º ×6… até o <b>10º ×13</b> (4,5 milhões de vida num bicho comum).<br>
      • Os <b>Guardiões</b> têm 14 vezes a vida de um comum do andar; o <b>Rei</b> tem 18 vezes, com a força do 10º andar.<br>
      • Sozinho, só os mais fortes passam do 2º andar. Do meio para baixo é coisa de <b>grupo</b>, com a <b>4ª classe</b>, o equipamento refinado e muitas poções.<br>
      • Morrer lá embaixo é como em qualquer lugar: você volta para a cidade onde o Mórbio está.<br><br>
      <small>Os triângulos e o XP crescem junto com o perigo. Quanto mais fundo, mais vale.</small>`,
      [{ label: '← Voltar', fn: () => { falar(npc); return true; } }]);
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
      <small>Conjunto: ${cnt} de 8 · bônus com 2, 4, 6 e 8 peças · você tem ${TRI.map(t => `${triH(t)} ${(P.inv[t] || 0).toLocaleString('pt-BR')}`).join(' ')}</small>`;
    dialog(`🔺 Peças do Ossário · ${o.q}`, txt, [...PECAS.map(([p, , , , custo]) => { const id = idPeca(c, p), I = ITEMS[id], tem = tenho(id);
      const ok = !tem && quarta && !ja && TRI.every((t, i) => (P.inv[t] || 0) >= custo[i]) && P.zeny >= custo[3];
      return { label: `${I.name}`, html: `${tem ? '✅' : ok ? '🔨' : '🔒'} ${I.ic} ${I.name} — ${triH('tri_vermelho')}${custo[0]} ${triH('tri_verde')}${custo[1]} ${triH('tri_amarelo')}${custo[2]} 💰${(custo[3] / 1000) | 0} mil`, fn: () => { verPeca(id, custo); return true; } }; }),
      { label: '← Voltar', fn: () => { falar(npc); return true; } }]);
  }
  function verPeca(id, custo) {
    const I = ITEMS[id], tem = tenho(id), quarta = (P.tier || 0) >= 3, ja = trocouSemana();
    const falta = TRI.map((t, i) => ({ t, f: custo[i] - (P.inv[t] || 0) })).filter(x => x.f > 0);
    const mods = Object.entries(I.mods).map(([k, v]) => `${{ pow: '⚔️ Força', def: '🛡️ Defesa', hp: '❤️ Vida', sp: '💧 SP', crit: '🎯 Crítico', spd: '💨 Velocidade' }[k] || k} +${k === 'crit' || k === 'spd' ? Math.round(v * 100) + '%' : v}`).join('<br>');
    const pode = !tem && quarta && !ja && !falta.length && P.zeny >= custo[3];
    dialog(`${I.ic} ${I.name}`, `<b style="color:#3dffd2">Primordial</b> · só ${typeof className === 'function' ? className(I.cls, P.gender) : I.cls} com a 4ª classe<br><br>${mods}<br><br>Custo: ${triH('tri_vermelho')} ${custo[0]} · ${triH('tri_verde')} ${custo[1]} · ${triH('tri_amarelo')} ${custo[2]} · 💰 ${custo[3].toLocaleString('pt-BR')} cr
      ${tem ? '<br><br>✅ Você já tem esta peça.' : ''}${!quarta ? '<br><br>🔒 Precisa da 4ª classe.' : ''}${ja && !tem ? '<br><br>⏳ A peça desta semana já foi forjada.' : ''}${falta.length ? `<br><br>Falta: ${falta.map(x => `${triH(x.t)} ${x.f.toLocaleString('pt-BR')}`).join(' · ')}` : ''}${P.zeny < custo[3] ? `<br>Falta 💰 ${(custo[3] - P.zeny).toLocaleString('pt-BR')} cr` : ''}`,
      [...(pode ? [{ label: '🔨 Forjar esta peça (a desta semana)', fn: () => {
        TRI.forEach((t, i) => { P.inv[t] -= custo[i]; }); P.zeny -= custo[3]; P.inv[id] = (P.inv[id] || 0) + 1; P.cataTroca = { w: semana(), id };
        try { save(); } catch (e) { } Audio8.sfx('level'); banner(`💀 ${I.name.toUpperCase()}`);
        log(`💀 O Mórbio forjou <b style="color:#3dffd2">[Primordial] ${I.ic} ${I.name}</b>! Ela está na sua mochila. Próxima peça: semana que vem.`, 'gold');
        if (typeof Anuncio !== 'undefined' && Anuncio.global) Anuncio.global({ ic: I.ic, cor: 'verde', tag: 'CATACUMBAS', titulo: `${P.name} recebeu ${I.name}`, sub: 'Peça Primordial forjada pelo Mórbio, o Coveiro, com os triângulos das Catacumbas.', seg: 7 });
        verPeca(id, custo); return true; } }] : []), { label: '← Voltar', fn: () => { troca(); return true; } }]);
  }
  function camFora(x, z, y) { const A = andarEm(x, z); if ((!A || A.lim) && Math.hypot(x - LIM.x, z - LIM.z) < LIM.r + 500) return EXTRAS.some(e => e.cam && e.cam(x - LIM.x, z - LIM.z, y));   /* Limiar e anexos (arena): só o que o anexo disser */ return !!(A && (y > H - 0.8 || bloqueia(A, x, z, 0.35))); }
  const api = { update, minimap, criarRemoto, pres: () => null, get saida() { return npc ? { x: npc.x + 2.5, z: npc.z + 2.5 } : { x: VIL.x, z: VIL.z + 10 }; }, sair };
  MASMORRAS.cata = api;
  return { EXTRAS, ANEXOS, irLimiar, LIM, _portao: portao, lugarDo, camFora, andarEm, bloqueia, npc: falar, perguntaLim, entrar, sair, irPara, update, ANDARES, LAB, LV, hoje, get atual() { return atual; } };
})();
