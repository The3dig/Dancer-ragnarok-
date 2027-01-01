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
  const N = 10, GN = 9, { CEL, MC, T, PIL, LIVRE } = Cata3D, MEIO = GN * CEL / 2, ZC = 1700;   /* 24/12: corredor de 23 m (era 13) e retas compridas */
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
  const ENT = { x: 0, z: -88 }, POCO = Cata3D.poco;   /* o Poço do Ossário, ao norte da ilha (cata_poco.js) */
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
    const vis = new Set([E.i + ',' + E.j]), pilha = [{ i: E.i, j: E.j, a: 0, b: -1 }];
    while (pilha.length) {
      const c = pilha[pilha.length - 1], viz = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => ({ i: c.i + a, j: c.j + b, a, b })).filter(v => v.i >= 0 && v.j >= 0 && v.i < GN && v.j < GN && !vis.has(v.i + ',' + v.j));
      if (!viz.length) { pilha.pop(); continue; }
      const reto = viz.find(v => v.a === c.a && v.b === c.b), v = reto && rnd() < 0.68 ? reto : viz[Math.floor(rnd() * viz.length)]; vis.add(v.i + ',' + v.j);
      if (v.a === 1) hw[c.i][c.j] = false; else if (v.a === -1) hw[v.i][v.j] = false; else if (v.b === 1) vw[c.i][c.j] = false; else vw[v.i][v.j] = false;
      pilha.push({ i: v.i, j: v.j, a: v.a, b: v.b });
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
    if (A.lim) { const d = Math.hypot(x - A.x, z - A.z); if (d > A.r - 1 - r && !ANEXOS.some(f => f(x - A.x, z - A.z, r))) return true; const lx0 = x - A.x, lz = z - A.z;
      const px = lx0 - ENT.x, pz = lz - ENT.z; if (px * px + pz * pz < 700) { if (typeof Nado !== 'undefined' && (Nado.ativo || P.y < -0.9) && Math.abs(x - P.x) + Math.abs(z - P.z) < 3) { if (POCO.bate(px, pz, P.y, r)) return true; } else if (POCO.muroSeco(px, pz, r)) return true; }
      if (LimiarIlha.bloq(x - A.x, lz, r)) return true;
      for (const e of EXTRAS) if (e.bloq(x - A.x, lz, r)) return true;
      return false; }
    if (muroDe(A, x, z, r)) return true;
    const lx = x - x0(A), lz = z - z0(A), k = A.andar, L = LAB[k], i = Math.floor(lx / CEL), j = Math.floor(lz / CEL), fx = lx - i * CEL, fz = lz - j * CEL;
    if (k === 0 && i === E.i && j === E.j && P.y < -0.7 && Math.abs(x - P.x) + Math.abs(z - P.z) < 3 && Math.abs(fx - MC) > 5.9 - r && Math.abs(P.x - x0(A) - i * CEL - MC) < 6) return true;   /* dentro da piscina: a borda segura */
    if (k === 0 && portao.fechado && i === E.i && j === E.j && (fx < 0.7 + r || fx > CEL - 0.7 - r || fz < 0.7 + r)) return true;   // 🗿 grades fechadas
    if (k < N - 1 && i === L.F.i && j === L.F.j && Math.abs(fx - MC) < 4.8 && Math.abs(fz - MC - 3.4) < 0.45 + r && chefeVivo(k)) return true;   // a grade da descida só abre quando o Guardião cai
    const ob = L.obs[i + ',' + j]; if (ob) for (const o of ob) if (Math.hypot(x - o.x, z - o.z) < o.r + r) return true;
    return false;
  }
  /* só parede e pilar (a câmera também usa) */
  function muroDe(A, x, z, r) {
    const lx = x - x0(A), lz = z - z0(A), PL = plano(A.andar), L = PL.L, lim = 2 * MEIO, W = T / 2 + r;
    if (lx < W || lz < W || lx > lim - W || lz > lim - W) return true;
    const i = Math.floor(lx / CEL), j = Math.floor(lz / CEL), fx = lx - i * CEL, fz = lz - j * CEL, cx = fx < MC ? 0 : 1, cz = fz < MC ? 0 : 1, dx = cx ? CEL - fx : fx, dz = cz ? CEL - fz : fz;
    if (dx < PIL + r && dz < PIL + r) { const p = (Cata3D.solto(PL, i + cx, j + cz) ? LIVRE : PIL) + r; if (dx < p && dz < p && dx + dz < 2 * p - 0.8) return true; }   /* pilares nos cantos, com a quina cortada */
    return (fx < W && L.parede(i, j, 'o')) || (fx > CEL - W && L.parede(i, j, 'l')) || (fz < W && L.parede(i, j, 'n')) || (fz > CEL - W && L.parede(i, j, 's'));
  }
  /* a planta do andar (o que vai em cada parede) e os obstáculos dela: iguais para todos */
  const PLANOS = [];
  function plano(k) {
    if (PLANOS[k]) return PLANOS[k]; const PL = PLANOS[k] = Cata3D.planta(k, LAB[k], GN, E, TEMAS[k], k === N - 1), A = ANDARES[k];
    for (const [x, z, r] of PL.obs) obst(k, A.x + x, A.z + z, r); return PL;
  }
  /* chão que sobe e desce: a escadaria de chegada, a piscina do 1º andar e a boca da descida */
  ANDARES.forEach((A, k) => {
    A.ext = (x, z) => {
      const e = centro(A, E.i, E.j), ex = Math.abs(x - e.x), ez = z - e.z;
      if (ex < 14 && Math.abs(ez) < 14) { if (k) return ex < 4.2 && ez > 1.5 ? Math.min(1, (ez - 1.5) / 8) * 4.8 : 0; return ex < 6 && ez > 1.2 && ez < 11.5 ? (ez < 5.5 ? -(ez - 1.2) * 0.5 : -6.4) : 0; }
      if (k < N - 1) { const L = LAB[k], f = centro(A, L.F.i, L.F.j), fz = z - f.z; if (Math.abs(x - f.x) < 4.6 && fz > -9.2 && fz < 3.2) return Math.max(-7, (fz - 3.2) * 0.625); }
      return 0; };
  });

  // ---------------------------------------------------------------- texturas pintadas (uma vez só)
  const cv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; return t; };
  let MT = null; const materiais = () => MT || (MT = { ferro: new THREE.MeshLambertMaterial({ color: 0x4a4440 }), madeira: new THREE.MeshLambertMaterial({ color: 0x5a4028 }), osso: new THREE.MeshLambertMaterial({ color: 0xd8c8a0 }), fogoV: new THREE.MeshBasicMaterial({ color: 0x7dff8a, toneMapped: false }) });
  let BRI = null; const brilhoTex = () => BRI || (BRI = cv(64, 64, g => { const q = g.createRadialGradient(32, 32, 1, 32, 32, 31); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(0.3, 'rgba(255,255,255,.5)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); }));

  // ---------------------------------------------------------------- o andar em 3D (cata_pecas, cata_formas, cata_celas e cata_andar)
  let andar3 = null, portaFinal = null, espelho = null;            // só fica montado o andar em que você está
  const portao = { fechado: false, ab: 1, g: null, grades: [], falouT: 0 }, boca = { g: null, ab: 0 };   // 🗿 grades do salão do Porteiro (1º andar) e a grade da descida
  const mold = (peca, x, y, z, ry = 0, k = 1) => { const m = new THREE.Mesh(peca, Pintura3D.LITM); m.position.set(x, y, z); m.rotation.y = ry; m.scale.setScalar(k); return m; };
  function montar(k) {
    if (andar3 && andar3.k === k) return andar3; desmontar(); const A = ANDARES[k], L = LAB[k], PL = plano(k), a = Cata3D.andar(PL); a.k = k; a.G.position.set(A.x, 0, A.z); scene.add(a.G); andar3 = a;
    const e = centro(A, E.i, E.j), f = centro(A, L.F.i, L.F.j); e.x -= A.x; e.z -= A.z; f.x -= A.x; f.z -= A.z;
    /* grades do Porteiro: uma em cada arco aberto da sala de chegada */
    if (k === 0) { const g = new THREE.Group(); a.G.add(g); portao.g = g; portao.grades = []; for (const [l, dx, dz, ry] of [['o', -MC, 0, Math.PI / 2], ['l', MC, 0, Math.PI / 2], ['n', 0, -MC, 0]]) if (!L.parede(E.i, E.j, l)) { const m = mold(Cata3D.forma('gradao', 0), e.x + dx, 0, e.z + dz, ry); m.userData._nc = false; g.add(m); portao.grades.push(m); } }
    const corA = new THREE.Color(TEMAS[k].tocha); espelho = null;
    if (k === 0) { espelho = Cata3D.tanque(new THREE.PlaneGeometry(12, 10.3).rotateX(-Math.PI / 2), { ceuA: [0.03, 0.05, 0.035], ceuB: [0.02, 0.03, 0.025], cor: [0.25, 0.9, 0.45], luzes: [[-8.6, 2.9, -5.9], [8.6, 2.9, -5.9], [-7.6, 5.6, 4.0], [7.6, 5.6, 4.0]] }); espelho.position.set(e.x, -0.35, e.z + 6.35); a.G.add(espelho); }
    if (TEMAS[k].extra === 'agua') { espelho = Cata3D.tanque(new THREE.PlaneGeometry(MEIO * 2, MEIO * 2).rotateX(-Math.PI / 2), { ceuA: [0.012, 0.03, 0.045], ceuB: [0.006, 0.014, 0.022], cor: [corA.r ** 1.5, corA.g ** 1.5, corA.b ** 1.5], al: 0.62 }); espelho.position.y = 0.17; espelho.userData.segue = true; a.G.add(espelho); }   /* o andar alagado: um palmo de água */
    if (k < N - 1) { boca.g = mold(Cata3D.forma('gradinha', 0), f.x, 0, f.z + 3.4); a.G.add(boca.g); boca.ab = 0; } else boca.g = null;
    /* 🚪 a Porta Final: duas folhas de ferro e osso na parede norte do salão do trono. Abre quando o Rei cai */
    if (k === N - 1) { const z = f.z - CEL - Cata3D.FACE, pg = new THREE.Group(); pg.position.set(f.x, 0, z); a.G.add(pg); const folha = sd => { const h = new THREE.Group(); h.position.set(sd * 3.55, 0, -0.35); h.add(mold(Cata3D.forma('folha', sd > 0 ? 1 : 0), 0, 0, 0)); pg.add(h); return h; }, luz = new THREE.Mesh(new THREE.PlaneGeometry(7.1, 9.6), new THREE.MeshBasicMaterial({ color: 0xfff4d0, transparent: true, opacity: 0, toneMapped: false, fog: false })); luz.position.set(0, 4.8, -2); pg.add(luz); portaFinal = { esq: folha(-1), dir: folha(1), luz, x: A.x + f.x, z: A.z + z + 1.6, aberta: 0 }; }
    return a;
  }
  function desmontar() { if (!andar3) return; if (andar3.k === N - 1) portaFinal = null; portao.g = null; portao.grades = []; boca.g = null; scene.remove(andar3.G); andar3.fim(); andar3 = null; if (nevoa) nevoa.m.visible = false; }

  // ---------------------------------------------------------------- luzes: as tochas mais perto acendem de verdade (tremem e iluminam os bichos); as outras já estão assadas na pedra
  let luzes = null, luzT = 0, nevoa = null; const NV = { x: 0, z: 0 };
  function luzesCriar() { if (luzes) return; luzes = { q: [] }; for (let i = 0; i < (TOUCH ? 4 : 6); i++) { const l = new LuzP(0xff9440, 0, 24, 1.6); scene.add(l); luzes.q.push(l); }
    nevoa = Neblina.lencol(scene, { altura: () => 0, dens: (x, z) => { const A = andarEm(x, z); return !A || A.lim || muroDe(A, x, z, 0.2) ? 0 : 1; }, Y: TOUCH ? [0.35, 0.9] : [0.3, 0.7, 1.2], cor: 'mix(hor * .30, hor, b)', forca: 0.5 }); nevoa.m.userData._nc = false; nevoa.U.hor = nevoa.m.material.uniforms.hor = { value: new THREE.Color() }; }
  function luzesAtualizar(dt) {
    if (!luzes || !andar3) return; const TM = TEMAS[atual], A = ANDARES[atual];
    if (luzes.k !== atual) { luzes.k = atual; luzes.q.forEach(l => l.color.setHex(TM.tocha)); const c = new THREE.Color(TM.tocha); nevoa.U.hor.value.setRGB(0.012 + c.r * c.r * 0.05, 0.012 + c.g * c.g * 0.05, 0.013 + c.b * c.b * 0.05); Cata3D.U.uHC.value.setRGB(0.5 + c.r * 0.5, 0.5 + c.g * 0.5, 0.5 + c.b * 0.5); Cata3D.U.uMol.value = TM.extra === 'agua' ? 1 : TM.extra === 'lava' ? 0.2 : 0.75; }
    if ((luzT -= dt) <= 0) { luzT = 0.4; const px = P.x - A.x, pz = P.z - A.z, t = andar3.tochas().slice().sort((a, b) => Math.hypot(a.x - px, a.z - pz) - Math.hypot(b.x - px, b.z - pz)).slice(0, 8); luzes.perto = t.map(s => ({ x: A.x + s.x, y: s.y, z: A.z + s.z })); luzes.q.forEach((l, i) => { const s = luzes.perto[i]; l.userData.s = s; if (s) l.position.set(s.x, s.y, s.z); }); }
    if (espelho) { const u = espelho.material.uniforms, px = P.x - A.x - espelho.position.x, pz = P.z - A.z - espelho.position.z; u.h.value.set(px, pz, P.y < 0.4 ? (P.moving ? 1 : 0.25) : 0, 0); u.sob.value = typeof Nado !== 'undefined' && Nado.camSob ? 1 : 0; if (espelho.userData.segue && luzes.perto) luzes.perto.slice(0, 4).forEach((s, i) => u.L.value[i].set(s.x - A.x, s.y - 0.17, s.z - A.z, 1)); }
    const tt = performance.now() / 1000; luzes.q.forEach((l, i) => { l.intensity = l.userData.s ? 2.1 + Math.sin(tt * 9 + i * 1.7) * 0.25 + Math.sin(tt * 23 + i) * 0.12 : 0; });
    Neblina.TEMPO.value = time; nevoa.m.visible = true; nevoa.poe();
  }
  let semCeu = false;   /* lá embaixo não há céu: onde ainda não tem pedra fica o escuro da névoa */
  function luzesApagar() { if (semCeu) { sky.visible = true; semCeu = false; if (POST) POST.frio.value = 1; } particulasEsconder(); if (nevoa) nevoa.m.visible = false; if (!luzes) return; for (const l of luzes.q) { l.intensity = 0; l.userData.s = null; } }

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
  /* o que cada morto solta no andar k (0 a 9): usado na luta e na janela dos chefes (mvp.js) */
  function quedas(k, chefe, rei) {
    const p = Math.min(0.85, 0.35 + 0.05 * k), drops = [];
    if (chefe) { const n = rei ? 60 : 6 + 2 * k; for (const t of TRI) for (let q = 0; q < Math.max(1, Math.round(n * CHANCE[t])); q++) drops.push([t, 1]); drops.push(['fragmento_dourado', rei ? 3 : 0.6], ['red_g', 1], ['blue_m', 1]); if (rei) drops.push(['fragmento_dourado', 1], ['fragmento_dourado', 1], ...(ITEMS.mestre_catarei ? [['mestre_catarei', .002]] : [])); }
    else { for (const t of TRI) { const c = CHANCE[t]; drops.push([t, p * c]); if (k >= 3) drops.push([t, p * 0.5 * c]); if (k >= 6) drops.push([t, p * 0.5 * c]); } drops.push(['red_g', 0.25], ['blue_m', 0.25]); }
    // 💀 Conjunto Sepulcral (10/12): Guardiões do 5º ao 9º andar (cada peça 0,4% no 5º até 2% no 9º), o Rei (cada peça 4%) e, bem raro, os bichos do 8º ao 10º
    const SEP = ['foice_sepulcral', 'coroa_sepulcral', 'couraca_sepulcral', 'manoplas_sepulcrais', 'grevas_sepulcrais', 'anel_sepulcral', 'relicario_sepulcral'].filter(id => ITEMS[id]);
    const chSep = chefe ? (rei ? 0.04 : k >= 4 ? 0.004 * (k - 3) : 0) : k >= 7 ? 0.0004 : 0;
    if (chSep) for (const id of SEP) drops.push([id, id === 'foice_sepulcral' ? chSep * 0.75 : chSep]);   // a foice é a mais difícil
    return drops;
  }
  function escalar(m, k, chefe) {
    const L = LV[k], mult = MULT(k), d0 = m.d, xpB = typeof Tower !== 'undefined' && Tower.xpCampo ? Tower.xpCampo(L) : 60000, rei = m.type === 'cataRei';
    const drops = quedas(k, chefe, rei);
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
      const salao = L.sala[i][j], q = salao ? (rnd() < 0.5 ? 1 : 0) : rnd() < 0.46 ? 1 + (rnd() < 0.3 ? 1 : 0) : 0;   /* ~40 por andar (68 pesava no celular) */
      for (let n = 0; n < q; n++) { const c = centro(A, i, j); let x = c.x + (rnd() - 0.5) * 14, z = c.z + (rnd() - 0.5) * 14; for (let t = 0; t < 14 && bloqueia(A, x, z, 1.2); t++) { x = c.x + (rnd() - 0.5) * 17; z = c.z + (rnd() - 0.5) * 17; }
        v.push({ x, z, tipo: TEMAS[k].mobs[Math.floor(rnd() * TEMAS[k].mobs.length)], m: null, t: 0 }); }
    }
    // o chefe do andar: guarda a escada (no último andar, o Rei no salão do trono)
    const c = centro(A, L.F.i, L.F.j);
    v.push(k === N - 1 ? { x: c.x, z: c.z + 1, tipo: 'cataRei', chefe: true, m: null, t: 0, volta: 600 } : { x: c.x + 0.5, z: c.z + 8.4, tipo: 'cataGuardiao', chefe: true, m: null, t: 0, volta: 300 });
    v.forEach((s, i) => { s.vi = i; });
    return (VAGAS[k] = v);
  }
  // 👥 monstros DIVIDIDOS (pedido do Rone: "vamos caçar e upar juntos lá"): cada monstro tem um nome no servidor
  // (dg:cata:*c<andar>:<vaga>:<geração>), e o servidor guarda a vida, soma o dano de todos e diz quem matou, igual às masmorras.
  // Quem está mais perto controla o monstro; nos outros jogos ele só segue a posição. Sem internet, cada um tem os seus.
  const online = () => typeof Net !== 'undefined' && Net.connected && Net.me && typeof Partilha !== 'undefined';
  const pref = k => `dg:cata:*c${k}:`;
  /* 👁️ 25/12: quem ainda não tem nível entra de VISITA (o Rone, com a Lady no 51: "não consegui nadar pra baixo na catacumba"). Desce, vê o 1º andar, os mortos
     não o enxergam, ele não bate e não ganha nada; os monstros da visita são só dele (não vão para o servidor) e a grade do 2º andar continua fechada */
  const visita = () => P.lv < LV[0], naRede = () => online() && !visita();
  function nascer(k, s) {
    const m = spawnMob(s.tipo, null, { x: s.x, z: s.z }); escalar(m, k, !!s.chefe); m.sx = s.x; m.sz = s.z; s.m = m;
    if (naRede()) { const id = pref(k) + s.vi + ':' + Math.floor(Date.now() / 30000) + (s.chefe ? ':chefe' : '');   // mesma geração para quem renascer ao mesmo tempo: o servidor fica com um só
      m.nid = id; m.dg = 'cata'; m.dono = Net.me; m.nx = m.x; m.nz = m.z;
      Net.send({ t: 'semente+', l: [{ id, type: m.type, max: m.maxHp, hp: m.hp, resp: 3600, x: +m.x.toFixed(2), z: +m.z.toFixed(2) }] }); }
    return m;
  }
  // monstro que outro jogador fez nascer (chega pelo servidor)
  function criarRemoto(o) {
    const p = String(o.id).split(':'), k = +String(p[2] || '').slice(2), s = (VAGAS[k] || [])[+p[3]];
    if (o.vivo === false || k !== atual || !s || visita()) return null;
    if (s.m && !s.m.dead) { if (s.m.nid === o.id) return s.m; if (s.m.nid && s.m.hp < s.m.maxHp) return null;   // o meu já está em luta: fica o meu
      s.m.dead = true; mobs = mobs.filter(x => x !== s.m); scene.remove(s.m.model.g); s.m.lab.remove(); }   // tinha nascido igual no meu jogo: fica o do servidor
    const pr = bloqueia(ANDARES[k], o.x, o.z, 0.4), m = spawnMob(o.type, null, { x: pr ? s.x : o.x, z: pr ? s.z : o.z }); escalar(m, k, !!s.chefe);   /* posição que ficou dentro da parede (mapa antigo): nasce no lugar dele */ m.sx = s.x; m.sz = s.z;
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
    const pm = new THREE.PointsMaterial({ map: brilhoTex(), size: 0.18, color: 0xffe2b0, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
    const pts = new THREE.Points(g1, pm); pts.frustumCulled = false; pts.visible = false; scene.add(pts);
    const nb = TOUCH ? 70 : 140, pb = new Float32Array(nb * 3), cb = new Float32Array(nb * 3), vb = new Float32Array(nb * 4);
    const g2 = new THREE.BufferGeometry(); g2.setAttribute('position', new THREE.BufferAttribute(pb, 3)); g2.setAttribute('color', new THREE.BufferAttribute(cb, 3));
    const bm = new THREE.PointsMaterial({ map: brilhoTex(), size: 0.3, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
    const bra = new THREE.Points(g2, bm); bra.frustumCulled = false; bra.visible = false; scene.add(bra);
    return (PT = { pts, pos, vel, n, pm, bra, pb, cb, vb, nb, cor: new THREE.Color() });
  }
  function particulasAtualizar(dt) {
    const p = particulas(), TM = TEMAS[atual]; if (!andar3) return; p.pts.visible = p.bra.visible = true;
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
  function lado(c) { const v = c.j <= 2 ? 'norte' : c.j >= 6 ? 'sul' : '', h = c.i <= 2 ? 'oeste' : c.i >= 6 ? 'leste' : '';
    const canto = { norteleste: 'nordeste', norteoeste: 'noroeste', sulleste: 'sudeste', suloeste: 'sudoeste' }[v + h];
    return canto ? 'no canto ' + canto : v ? 'ao ' + v : h ? 'a ' + h : 'no meio do andar'; }
  function irPara(k, onde) {
    if (atual !== k) limparMobs();
    const A = ANDARES[k], L = LAB[k], o = montar(k); atual = k; luzesCriar(); luzT = 0;
    const c = onde === 'cima' ? centro(A, L.F.i, L.F.j) : centro(A, E.i, E.j);
    const nada = k === 0 && onde !== 'cima';   /* 1º andar: chega nadando, do fundo da piscina */
    P.x = c.x; P.z = onde === 'cima' ? c.z + 7.6 : nada ? c.z + 6.6 : c.z - (L.parede(E.i, E.j, 'n') ? 5 : 9.4); if (!nada) for (let q = 0; q < 12 && bloqueia(A, P.x, P.z, 0.5); q++) P.z += onde === 'cima' ? 0.5 : 0.6;   /* nunca nasce dentro de um enfeite da parede */ P.y = nada ? -4.6 : 0; P.vy = 0; if (nada && typeof Nado !== 'undefined') Nado.impulso(1.7); P.face = Math.PI; camS.yaw = 0; camS.x = P.x; camS.z = P.z; camS.y = P.y; camS.cur = undefined; camS.dist = Math.max(9, Math.min(camS.dist || 9, 14)); camS.pitch = Math.max(0.16, Math.min(0.34, camS.pitch));
    o.agora(P.x - A.x, P.z - A.z);
    P.protT = time + 3; armado = false; dentro = true; Audio8.sfx('warp');
    if (typeof autoStop === 'function') autoStop('');
    const povoar = () => { if (atual !== k) return; for (const s of vagas(k)) { if (s.m && !s.m.dead) continue; if (Math.hypot(s.x - P.x, s.z - P.z) > 14) nascer(k, s); else s.t = time + 20; } };
    vagas(k);
    // online: primeiro pega os monstros que os amigos já têm nesse andar; só depois cria os que faltam
    if (naRede()) { Net.send({ t: 'dgver', pref: pref(k) }); setTimeout(povoar, 1500); } else povoar();
    if (!visita()) P.cataFundo = Math.max(P.cataFundo || 0, k + 1);
    abertura(k);
    log(`💀 <b>${k + 1}º andar das Catacumbas</b> (${NOME_ANDAR[k]}): monstros do <b>nível ${LV[k]}</b>, força <b>${MULT(k)}×</b>. ${k < N - 1 ? 'A escada para baixo fica no ponto mais longe da entrada (<b>' + lado(LAB[k].F) + '</b>, o ponto verde no minimapa), guardada pelo <b>Guardião do Ossuário</b>.' : 'No salão do trono espera o <b>Rei das Catacumbas</b>. Atrás dele, a <b>Porta Final</b>.'}`, 'gold');
  }
  function entrar() {
    if (entrando) return; entrando = 1; if (P.qGo && ['a entrada do Ossário', 'a porta das Catacumbas'].includes(P.qGo.name)) P.qGo = null; if (typeof autoStop === 'function') autoStop(''); if (typeof fecharJanelas === 'function') fecharJanelas(null);
    // 🌊 mergulho (como a entrada das necrópoles do Lineage): a tela fica azul, sobem bolhas e você aparece no salão do Porteiro
    const v = document.createElement('div'); v.id = 'cata-mergulho';
    v.innerHTML = Array.from({ length: 28 }, () => `<i style="left:${(Math.random() * 100).toFixed(1)}%;--t:${(0.8 + Math.random() * 1.2).toFixed(2)}s;--a:${(Math.random() * 0.6).toFixed(2)}s;--s:${(6 + Math.random() * 18).toFixed(0)}px"></i>`).join('') + '<b>O portão se abre no escuro…</b>';
    document.body.appendChild(v); Audio8.sfx('warp');
    setTimeout(() => { portao.fechado = true; portao.ab = 0; portao.falouT = time + 4.5; irPara(0); entrando = 0; }, 900);
    setTimeout(() => { v.classList.add('sai'); setTimeout(() => v.remove(), 700); }, 1700);
  }
  function sair() {
    limparMobs(); desmontar(); atual = -1; dentro = false; luzesApagar(); scene.fog.near = FOG0[0]; scene.fog.far = FOG0[1];
    const h = hoje(); P.x = h.x + 2.5; P.z = h.z + 2.5; P.y = groundY(P.x, P.z); P.vy = 0; camS.x = P.x; camS.z = P.z; camS.y = P.y; Audio8.sfx('warp');
    log(`☀️ Você subiu das Catacumbas e saiu em <b>${h.nome}</b>, ao lado do Mórbio.`, 'sys');
  }
  function update(dt) {
    npcUpdate(dt);
    const f = inTower(P.z) ? floorAt(P.x, P.z) : null;
    if (f && f.lim) { limiarUpdate(dt); return; } else if (limG && limG.visible) { limG.visible = false; sky.visible = true; Cata3D.U.uCau.value = 0; scene.fog.near = FOG0[0]; scene.fog.far = FOG0[1]; }
    const aqui = f && f.cata ? f.andar : -1;
    P.visita = aqui >= 0 && visita(); if (P.visita) P.protT = Math.max(P.protT || 0, time + .5);   /* game3d.js: monstro não persegue nem fere, e o golpe dele não vale */
    if (aqui < 0) { if (dentro) { dentro = false; scene.fog.near = FOG0[0]; scene.fog.far = FOG0[1]; limparMobs(); desmontar(); atual = -1; luzesApagar(); } return; }
    if (aqui !== atual) { irPara(aqui, 'cima'); return; }   // voltou depois de morrer/recarregar dentro de um andar
    // escuro de catacumba: só as tochas e os fogos verdes iluminam
    const TM = TEMAS[atual]; sun.intensity = 0.1; hemi.intensity = 0.38; hemi.color.setHex(TM.tint).multiplyScalar(0.55); hemi.groundColor.setRGB(0.1, 0.08, 0.06); scene.fog.color.setHex(TM.nevoa); scene.fog.near = 16; scene.fog.far = 104; if (sky.visible) { sky.visible = false; semCeu = true; } renderer.setClearColor(scene.fog.color, 1); if (POST) POST.frio.value = 0.12;
    { const A = ANDARES[atual]; andar3.update(dt, P.x - A.x, P.z - A.z, camera.position.x - A.x, camera.position.z - A.z, camS.yaw + Math.PI, camera.fov * Math.PI / 180 * camera.aspect); }
    { const s = typeof Nado !== 'undefined' && Nado.camSob; Cata3D.U.uCau.value = s ? 0.8 : 0; if (s) { scene.fog.color.setRGB(0.010, 0.070, 0.066); scene.fog.near = 1; scene.fog.far = 20; } }
    Cata3D.U.uHL.value = 0.85; luzesAtualizar(dt); particulasAtualizar(dt);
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
      for (const gg of portao.grades) gg.position.y = portao.ab * 14.5;
      if (portao.fechado && !P.dead && !dialogOpen && time > portao.falouT) { portao.falouT = time + 6; perguntaPorteiro(); }
    }
    // monstros voltam depois de 30 s (o chefe em 5 min, o Rei em 10), longe de você
    const k = atual; for (const s of vagas(k)) { if (s.m && !s.m.dead) continue; if (!s.t) s.t = time + (s.volta || 30); else if (time > s.t && Math.hypot(s.x - P.x, s.z - P.z) > 26) { s.t = 0; nascer(k, s); } }
    // escadas
    const A = ANDARES[k], L = LAB[k], ent = centro(A, E.i, E.j), dn = centro(A, L.F.i, L.F.j), noAlto = k ? Math.abs(P.x - ent.x) < 4.4 && P.z > ent.z + 6.4 && P.z < ent.z + 14 : Math.abs(P.x - ent.x) < 6 && P.z > ent.z + 1 && P.y < -3.1, naBoca = k < N - 1 && Math.abs(P.x - dn.x) < 4.6 && P.z < dn.z + 3 && P.z > dn.z - 9.4;
    if (boca.g) { const v = chefeVivo(k); boca.ab += ((v ? 0 : 1) - boca.ab) * Math.min(1, dt * 1.4); boca.g.position.y = -boca.ab * 5.2; if (v && !P.dead && time > avisoT && Math.hypot(P.x - dn.x, P.z - dn.z - 4.6) < 3.2) { avisoT = time + 6; log('🛡️ O <b>Guardião do Ossuário</b> ainda guarda a descida. Derrube-o e a grade se abre.', 'bad'); Audio8.sfx('miss'); } }
    if (!armado && (k ? P.z < ent.z + 5 : P.y > -0.6 || P.z < ent.z) && !naBoca) armado = true;
    if (!armado || P.dead) return;
    if (noAlto) { armado = false; if (typeof blackout === 'function') blackout(); if (k === 0) sair(); else irPara(k - 1, 'cima'); return; }
    if (naBoca && P.z < dn.z - 3.2) { armado = false; if (typeof blackout === 'function') blackout(); irPara(k + 1); }
  }
  // ---------------- minimapa: o andar visto de cima
  let mmCv = null, mmK = -1;
  function minimap(mg) {
    const W = mg.canvas.width, H2 = mg.canvas.height, k = atual;
    if (k < 0) {   /* 24/12: o Limiar visto de cima, com você no meio (antes ficava o mapa de fora) */
      const m = LimiarIlha.mapa(); if (!m) return; const vis = 200, e = W / vis, lx = P.x - LIM.x, lz = P.z - LIM.z, meia = LimiarIlha.LADO / 2, cxm = Math.max(-meia + vis / 2, Math.min(meia - vis / 2, lx)), czm = Math.max(-meia + vis * H2 / W / 2, Math.min(430 - vis * H2 / W / 2, lz)), X = v => (v - cxm) * e + W / 2, Z = v => (v - czm) * e + H2 / 2;
      mg.fillStyle = '#120a22'; mg.fillRect(0, 0, W, H2); mg.drawImage(m, X(-meia), Z(-meia), LimiarIlha.LADO * e, LimiarIlha.LADO * e);
      if (typeof ArenaFac !== 'undefined' && ArenaFac && lz > 40) { const q = (a, b) => { const [x, z] = ArenaFac.doQuadro(a, b); return [X(x), Z(z)]; }, c = q(ArenaFac.AC.x, 0), an = Math.atan2(q(ArenaFac.AC.x + 9, 0)[1] - c[1], q(ArenaFac.AC.x + 9, 0)[0] - c[0]); mg.strokeStyle = '#8f7fb8'; mg.lineWidth = 11 * e; mg.beginPath(); mg.moveTo(...q(-142, 0)); mg.lineTo(...q(ArenaFac.AC.x + 80, 0)); mg.stroke(); for (const [r, a, b] of [[97, '#2c2246', '#6a5836'], [70, '#5a3c8c', '#b89a5c']]) { mg.fillStyle = a; mg.beginPath(); mg.arc(c[0], c[1], r * e, an + Math.PI, an + Math.PI * 2); mg.fill(); mg.fillStyle = b; mg.beginPath(); mg.arc(c[0], c[1], r * e, an, an + Math.PI); mg.fill(); } for (const [P0, k] of [[ArenaFac.NORTE, '#c090ff'], [ArenaFac.SUL, '#ffd860']]) { mg.fillStyle = k; mg.beginPath(); mg.arc(...q(P0.x, P0.z), 9 * e, 0, 7); mg.fill(); } } if (typeof Net !== 'undefined' && Net.peers) for (const r of Net.peers()) if (Math.hypot(r.x - LIM.x, r.z - LIM.z) < LIM.r + 40) { mg.fillStyle = '#7dffb0'; mg.fillRect(X(r.x - LIM.x) - 1.5, Z(r.z - LIM.z) - 1.5, 3, 3); }
      mg.save(); mg.translate(X(lx), Z(lz)); mg.rotate(Math.PI - P.face); mg.fillStyle = '#fff'; mg.strokeStyle = '#000'; mg.lineWidth = 1.5; mg.beginPath(); mg.moveTo(0, -6); mg.lineTo(4.2, 5); mg.lineTo(0, 2.6); mg.lineTo(-4.2, 5); mg.closePath(); mg.stroke(); mg.fill(); mg.restore(); return;
    }
    if (mmK !== k) { mmK = k; mmCv = document.createElement('canvas'); mmCv.width = mmCv.height = 220; const g = mmCv.getContext('2d'), s = 220 / (GN * CEL), L = LAB[k];
      g.fillStyle = '#0a0806'; g.fillRect(0, 0, 220, 220); g.fillStyle = '#4a4034';
      for (let i = 0; i < GN; i++) for (let j = 0; j < GN; j++) g.fillRect((i * CEL + T / 2) * s, (j * CEL + T / 2) * s, (CEL - T) * s, (CEL - T) * s);
      for (let i = 0; i < GN; i++) for (let j = 0; j < GN; j++) { if (i < GN - 1 && !L.parede(i, j, 'l')) g.fillRect(((i + 1) * CEL - T / 2 - 0.4) * s, (j * CEL + PIL) * s, (T + 0.8) * s, (CEL - 2 * PIL) * s); if (j < GN - 1 && !L.parede(i, j, 's')) g.fillRect((i * CEL + PIL) * s, ((j + 1) * CEL - T / 2 - 0.4) * s, (CEL - 2 * PIL) * s, (T + 0.8) * s); }
      g.fillStyle = '#e8d8a0'; g.fillRect((E.i * CEL + 10) * s, ((E.j + 1) * CEL - 7) * s, 8 * s, 4 * s); }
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
  const tenho = id => Pecas.tem(id);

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
  let limG = null, poco = null, obraP = null, limArmado = true, limVoltaArm = true;
  const ANEXOS = [];   /* áreas andáveis fora do círculo do Limiar: f(lx, lz, r) → true se cabe ali */
  const EXTRAS = [];   /* outras masmorras montadas no Limiar (central.js): { montar(g), update(dt, lx, lz), bloq(lx, lz, r) } */
  function limiarMontar() {
    if (limG) return; limG = new THREE.Group(); limG.position.set(LIM.x, 0, LIM.z); scene.add(limG);
    LimiarIlha.monta(limG, { ENT, anexos: ANEXOS, x: LIM.x, z: LIM.z, portais: typeof Central !== 'undefined' && Central ? Central.DG : [] });   /* 24/12: praça, ruas, canteiros, beirada, ilhotas e o céu do Vazio (limiar_ilha.js) */
    const pg3 = new THREE.Group(); pg3.position.set(ENT.x, 0, ENT.z); limG.add(pg3); obraP = POCO.monta(pg3); obrasPoco(90);   /* levanta aos poucos */
    /* o portal amarelo de volta (onde se nascia antes) saiu (Rone 08/12): para voltar à cidade, o botão Sair */
    const c = document.createElement('canvas'); c.width = 512; c.height = 128; const x = c.getContext('2d'); x.font = 'bold 54px Cinzel, Georgia, serif'; x.textAlign = 'center'; x.lineWidth = 8; x.strokeStyle = '#000'; x.strokeText('Limiar do Ossário', 256, 60); x.fillStyle = '#d8c8ff'; x.fillText('Limiar do Ossário', 256, 60);
    x.font = 'bold 30px Nunito, sans-serif'; x.strokeText('☀️ voltar à cidade: botão Sair', 256, 108); x.fillStyle = '#ffe9a0'; x.fillText('☀️ voltar à cidade: botão Sair', 256, 108);
    const pl = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, toneMapped: false })); pl.scale.set(14, 3.5, 1); pl.position.set(ENT.x, 19.6, ENT.z - 14); limG.add(pl);
    if (typeof Valdora !== 'undefined' && Valdora.FEIXE) { const fx = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 3.6, 90, 14, 1, true), new THREE.MeshBasicMaterial({ map: Valdora.FEIXE, color: 0x6aff9a, transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, fog: false })); fx.position.set(ENT.x, 47, ENT.z - 23); limG.add(fx);
      Valdora.PORTAIS.push({ x: LIM.x + ENT.x, z: LIM.z + ENT.z, r: 30, d: [null, 'Catacumbas do Ossário', 'Nv 110–140', `${N} andares · a entrada fica no fundo do poço`, 0x6aff9a] }); }
    for (const e of EXTRAS) e.montar(limG);
    const e0 = LIM.ext; LIM.ext = (x, z) => { const y = POCO.chao(x - LIM.x - ENT.x, z - LIM.z - ENT.z); return y === null ? (e0 ? e0(x, z) : 0) : y; };   /* a escada desce para dentro do poço */
  }
  const obrasPoco = ms => { const t0 = performance.now(); while (obraP && performance.now() - t0 < ms) { const r = obraP.next(); if (r.done) { poco = r.value; obraP = null; } } };
  /* as duas águas fundas das Catacumbas (nado.js) */
  if (typeof Nado !== 'undefined') {
    const w = q => [LIM.x + ENT.x + q[0], q[1], LIM.z + ENT.z + q[2], q[3], q[4]];
    Nado.aguas.push({ sup: POCO.SUP, folego: 42, dentro: (x, z) => { const px = x - LIM.x - ENT.x, pz = z - LIM.z - ENT.z; return px * px + pz * pz < 330 && POCO.chao(px, pz) !== null; }, fundo: (x, z) => POCO.chao(x - LIM.x - ENT.x, z - LIM.z - ENT.z) ?? 0,
      tampa: (x, z, y, ny) => { return POCO.tampa(x - LIM.x - ENT.x, z - LIM.z - ENT.z, y, ny); },
      ar: POCO.AR.map(w), rota: POCO.ROTA.map(w), margem: () => margem() });
    const A0 = ANDARES[0], e = centro(A0, E.i, E.j); Nado.aguas.push({ sup: -0.35, folego: 40, dica: 'Nade até os degraus para sair da água', dentro: (x, z) => atual === 0 && Math.abs(x - e.x) < 6 && z > e.z + 1.2 && z < e.z + 11.5, fundo: (x, z) => A0.ext(x, z), margem: () => { P.x = e.x; P.z = e.z - 1; P.y = 0; P.vy = 0; } });
  }
  function irLimiar(via) {
    if (typeof fecharJanelas === 'function') fecharJanelas(null); if (typeof closeDialog === 'function') closeDialog();
    limiarMontar(); limG.visible = true; P.x = LIM.x; P.z = LIM.z + 8;   /* nasce no meio da Central, com os portais em volta (Rone 06/12) */ P.y = 0; P.vy = 0; P.face = Math.PI; camS.x = P.x; camS.z = P.z; camS.y = 0; camS.yaw = 0; camS.pitch = 0.32; camS.dist = 12;
    limArmado = false; limVoltaArm = false; if (typeof blackout === 'function') blackout(); Audio8.sfx('warp');
    P.qGo = { x: LIM.x + ENT.x, z: LIM.z + ENT.z + 8, name: 'a entrada do Ossário', clique: true };   // a seta mostra o caminho na ilha grande (com o AUTO ele anda até lá e já entra nadando)
    if (typeof autoStop === 'function') autoStop('');
    if (typeof GuardiaoLimiar !== 'undefined' && GuardiaoLimiar) GuardiaoLimiar.chega(via);   /* 25/12: ele sobe da praça, pergunta o que a pessoa quer e mostra as portas */
    if (via !== 'central') log('🌀 O Mórbio ergue a lanterna verde e o chão some. Você está no <b>Limiar do Ossário</b>, uma ilha de pedra perdida no <b>Vazio</b>. No norte da ilha abre-se o <b>Poço do Ossário</b>: a entrada das Catacumbas está <b>no fundo da água</b>. Desça a escada e mergulhe.', 'gold');
  }
  function limiarUpdate(dt) {
    limiarMontar(); limG.visible = true;
    LimiarIlha.update(dt);
    const lx = P.x - LIM.x, lz = P.z - LIM.z, px = lx - ENT.x, pz = lz - ENT.z, dP = Math.hypot(px, pz);
    if (obraP) obrasPoco(dP < 34 ? 14 : TOUCH ? 4 : 7); if (poco) poco.update(dt, px, pz);
    const fundo = typeof Nado !== 'undefined' && Nado.camSob; Cata3D.U.uCau.value = fundo ? 1.1 : 0; Cata3D.U.uMol.value = 0; Cata3D.U.uHC.value.setRGB(0.55, 0.9, 1); Cata3D.U.uHL.value = fundo ? 0.5 : 0.12; sky.visible = false; LimiarIlha.luz(fundo);
    if (fundo) { const f = Math.max(0, Math.min(1, -camera.position.y / 40)); scene.fog.color.setRGB(0.010 - f * 0.006, 0.080 - f * 0.058, 0.105 - f * 0.078); scene.fog.near = 3; scene.fog.far = 40 - f * 6; renderer.setClearColor(scene.fog.color, 1); sun.intensity = 0.05; hemi.intensity = 0.5; hemi.color.setRGB(0.35, 0.8, 0.95); hemi.groundColor.setRGB(0.05, 0.16, 0.18); }
    if (P.y < -38.8 && pz < -7.2 && Math.abs(px) < 3.4 && !P.dead && !entrando) entrar();   /* passou pelo portão afundado */
    guardiaoLim(); if (gLim && dP < 90) { const dx = P.x - gLim.x, dz = P.z - gLim.z, a = gLim.g.rotation.y, c = Math.cos(a), s = Math.sin(a); gLim.q.update(dt, dx * c - dz * s, dx * s + dz * c, Math.hypot(camera.position.x - gLim.x, camera.position.z - gLim.z) + .1); }
    for (const e of EXTRAS) e.update(dt, lx, lz);
    const dv = 99; if (dv > 5) limVoltaArm = true; else if (limVoltaArm && dv < 2.4) {   /* portal amarelo removido (08/12) */ limVoltaArm = false; limG.visible = false; const vt = P.voltaLim; P.voltaLim = null; if (vt) { P.x = vt.x; P.z = vt.z; P.y = groundY(P.x, P.z); P.vy = 0; camS.x = P.x; camS.z = P.z; camS.y = P.y; Audio8.sfx('warp'); log('☀️ Você voltou para a cidade.', 'sys'); } else sair(); }   /* quem veio pela Central volta para onde estava */
  }
  // 🗿 Guardião do Limiar (criado pelo jogo, não é do livro): fica na beira da água e pergunta se quer descer
  let gLim = null;
  let entrando = 0; const margem = () => { P.x = LIM.x + ENT.x; P.z = LIM.z + ENT.z + 21; P.y = 0; P.vy = 0; P.face = Math.PI; };
  function guardiaoLim() {
    if (gLim || typeof NPCS === 'undefined') return;
    gLim = { id: 'cataLim', name: 'Guardião do Limiar', x: LIM.x + ENT.x + 9.4, z: LIM.z + ENT.z + 21.4 };
    const q = Gente3D.cria('cataLim'), g = q.g; g.scale.setScalar(1.3); gLim.q = q;   /* 24/12: o barqueiro do Poço (gente3d.js) */
    g.position.set(ENT.x + 9.4, 0, ENT.z + 21.4); limG.add(g);   /* medida da ilha: antes somava a posição duas vezes e ele nunca aparecia */ gLim.g = g;
    if (typeof bangSprite === 'function') { const b = bangSprite(); b.position.y = q.alt + 1.15; g.add(b); gLim.bang = b; gLim.bangY = q.alt + 1.15; } else gLim.bang = new THREE.Object3D();
    const c = document.createElement('canvas'); c.width = 512; c.height = 96; const x = c.getContext('2d'); x.textAlign = 'center'; x.lineWidth = 7; x.strokeStyle = '#000';
    x.font = 'bold 40px Nunito, sans-serif'; x.strokeText('Guardião do Limiar', 256, 44); x.fillStyle = '#bff4ff'; x.fillText('Guardião do Limiar', 256, 44);
    x.font = 'bold 28px Nunito, sans-serif'; x.strokeText('💀 descer às Catacumbas', 256, 84); x.fillStyle = '#e8d8a0'; x.fillText('💀 descer às Catacumbas', 256, 84);
    const pl = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, toneMapped: false })); pl.scale.set(3.4, 0.64, 1); pl.position.y = q.alt + .6; g.add(pl);
    NPCS.push(gLim);
  }
  function perguntaLim() {
    dialog('🗿 Guardião do Limiar', `Este é o <b>Poço do Ossário</b>. A porta das Catacumbas ficou <b>no fundo</b>, a quarenta metros daqui, desde que a água subiu.<br><br>Desça a escada e <b>mergulhe</b>. Dois pisos desabaram lá dentro: ache o buraco de cada um. As <b>colunas de bolhas</b> enchem os pulmões, e as <b>almas</b> conhecem o caminho: siga as luzes verdes.<br><br>São <b>${N} andares</b>, do <b>nível ${LV[0]} ao ${LV[N - 1]}</b>, cada um mais forte que o outro. Entradas: <b>sem limite</b>.${visita() ? `<br><br>👁️ Você está no <b>nível ${P.lv}</b>: por enquanto entra <b>de visita</b> no 1º andar. Os mortos não te enxergam, e você não luta nem ganha nada. A caçada começa no <b>nível ${LV[0]}</b>.` : ''}`, [
      { label: '🌊 Me leve até o fundo (nado sozinho)', fn: () => { P.qGo = { x: LIM.x + ENT.x, z: LIM.z + ENT.z + 8, name: 'a entrada do Ossário', clique: true }; if (typeof autoStart === 'function') autoStart(true); } }, { label: 'Eu mergulho por conta própria' }]); if (typeof Central !== 'undefined' && Central && Central.veste) Central.veste('cata');
  }
  function npcCriar() {
    if (npc || typeof NPCS === 'undefined' || !running) return;
    const h = hoje(); npc = { id: 'cata', name: 'Mórbio, o Coveiro', x: h.x, z: h.z };
    // desenho igual ao dos outros moradores (pedido do Rone: o boneco de cones "parecia desenho de escola"): coveiro de capuz,
    // rosto pálido, barba branca, olhos verdes e a lanterna verde (sprites-extra.js); o jogo anima e vira ele para quem chega
    let g;
    if (typeof SpriteKit !== 'undefined' && SpriteKit.ready && SpriteKit.has('s_morbio_down_0')) {
      g = new THREE.Group(); const a = SpriteKit.actor({ kind: 'dir', base: 's_morbio' }); g.add(a.root); npc.spr = a; npc.face0 = 0;
      const brilho = new THREE.Sprite(new THREE.SpriteMaterial({ map: brilhoTex(), color: 0x7dff8a, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); brilho.scale.setScalar(1.1); brilho.position.set(0.42, 0.75, 0.15); g.add(brilho); g.userData.lant = brilho;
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
      Lá dentro são <b>${N} andares</b>, cada um mais cruel que o de cima. Os mortos guardam os triângulos: ${triH('tri_amarelo')} comuns, ${triH('tri_verde')} raros e ${triH('tri_vermelho')} raríssimos.<br><br>${visita() ? `<i>"Você ainda não tem força para eles, nem eles olhos para você."</i> No <b>nível ${P.lv}</b> dá para <b>visitar o 1º andar</b>: os mortos não te enxergam, e você não luta nem ganha nada. A caçada começa no <b>nível ${LV[0]}</b>.<br><br>` : ''}<b>Deseja entrar?</b>`, [
      { label: visita() ? '👁️ Sim, quero visitar!' : '⚔️ Sim, quero entrar!', fn: () => { portao.fechado = false; Audio8.sfx('boom'); banner(visita() ? '👁️ VISITA ÀS CATACUMBAS' : '🗿 O PORTEIRO DEIXOU PASSAR'); log('🗿 As grades de ferro sobem rangendo. <b>O Ossário está aberto.</b>', 'gold'); } },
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
  function camFora(x, z, y) { const A = andarEm(x, z); if ((!A || A.lim) && Math.hypot(x - LIM.x, z - LIM.z) < LIM.r + 500) { const px = x - LIM.x - ENT.x, pz = z - LIM.z - ENT.z; if (y < -0.4 && px * px + pz * pz < 700) return Math.hypot(px, pz) > POCO.raio(y) - 0.7 || POCO.bate(px, pz, y - 0.8, 0.2); if (y < 14 && y > -0.4 && Math.abs(px) < 11.6 && pz < -15.6 && pz > -20.4) return true; return EXTRAS.some(e => e.cam && e.cam(x - LIM.x, z - LIM.z, y)); }   /* Limiar e anexos (arena): só o que o anexo disser; no poço, a parede e os pisos desabados */ if (!A) return false; const u = v => ((v % CEL) + CEL) % CEL - MC; return y > Cata3D.teto(u(x - x0(A)), u(z - z0(A))) - 0.75 || y < A.ext(x, z) + 0.35 || muroDe(A, x, z, 0.4) || (y < 8.5 && (LAB[A.andar].obs[Math.floor((x - x0(A)) / CEL) + ',' + Math.floor((z - z0(A)) / CEL)] || []).some(o => o.r > 2.4 && Math.hypot(x - o.x, z - o.z) < o.r - 0.4)); }   /* estátua grande e trono também seguram a câmera */
  const api = { update, minimap, criarRemoto, pres: () => null, get saida() { return npc ? { x: npc.x + 2.5, z: npc.z + 2.5 } : { x: VIL.x, z: VIL.z + 10 }; }, sair };
  MASMORRAS.cata = api;
  return { quedas, DIAS_MORBIO: AGENDA, EXTRAS, ANEXOS, irLimiar, LIM, _portao: portao, lugarDo, camFora, andarEm, bloqueia, npc: falar, perguntaLim, entrar, sair, irPara, update, ANDARES, LAB, LV, hoje, get atual() { return atual; }, _planos: PLANOS, get _andar() { return andar3; } };
})();
