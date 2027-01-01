// =====================================================================
//  📖 CAPÍTULOS DO LIVRO: 5 mapas de caça do nível 200 ao 300 (pedido do Rone, 22/12:
//  "baseado no livro faz uns 5 mapas novos, pode chamar de capítulos, tudo pra farmar no
//  lvl 200 pra frente"). A entrada é um portal na Central das Masmorras do Limiar.
//
//  Os lugares são do livro II (O Reino da Escolha):
//   I   · A Prisão entre Mundos (cap. 11): "não havia chão nem céu, apenas milhares de correntes".
//   II  · A Cidade dos Espinhos (cap. 16): cidade na montanha; "o símbolo dos Espinhos estava em
//         toda parte"; a estátua que pisca; o livro que se abre sozinho no altar do templo.
//   III · A Biblioteca do Fim (cap. 21): estantes que se movem, livros que voam, tinta escorrendo.
//   IV  · A Estrada entre as Estrelas (cap. 27): cidade sobre o céu, gente sem rosto, a estátua
//         do Rei do Último Mundo na praça.
//   V   · Um Mundo sem Nome (cap. 32): "aquela cidade não tinha nome; aquele mundo não tinha história".
//  Criado para o jogo, não está no livro: os monstros, a Cronista Ilda (a pregoeira do portal),
//  os chefes de cada capítulo e os prêmios.
//
//  Como as salas de jogo (jogos.js): fora do mapa (z = TZ), cada capítulo é uma área redonda grande.
//  Os monstros são só deste aparelho (não passam pelo servidor) e renascem enquanto você está lá.
//  A sala só entra na cena quando o herói está dentro (memória do celular, 21/12).
// =====================================================================
'use strict';
const Capitulos = (() => {
  if (typeof MASMORRAS === 'undefined' || typeof ZONAS_EXTRA === 'undefined') return null;
  const LIM = typeof Catacumba !== 'undefined' && Catacumba && Catacumba.LIM ? Catacumba.LIM : { x: 2080, z: 1700 };
  const PORTAL = { x: 96, z: 64 };   /* vaga livre na fileira de fora da Central */
  const R = 62;                        /* raio de cada capítulo */
  const num = n => Math.round(n).toLocaleString('pt-BR');
  const lvMax = () => typeof LV_MAX !== 'undefined' ? LV_MAX : 300;

  // ---------------- contas (perto do que as Fendas pedem, mas para caçar sozinho sem parar)
  const vida = lv => Math.round(3.2e6 * Math.pow(lv / 200, 2.2));
  const dano = lv => Math.round(8500 * Math.pow(lv / 200, 1.6));
  const defesa = lv => Math.round(460 + (lv - 200) * 2.2);
  const xpDe = lv => Math.max(1, Math.round((typeof xpNeed === 'function' ? xpNeed(Math.min(lv, lvMax() - 1)) : 3e7) / 170));   /* ~170 bichos do mesmo nível por nível */
  const tem = id => typeof ITEMS !== 'undefined' && ITEMS[id];
  const DROPS = () => [['red_g', 0.12], ['blue_m', 0.1], ['frag_fenda', 0.02], ['fragmento_dourado', 0.004]].filter(([id]) => tem(id));
  const DROPS_CHEFE = () => [['frag_fenda', 1], ['frag_fenda', 0.6], ['fragmento_dourado', 0.25], ['red_g', 1], ['blue_m', 1]].filter(([id]) => tem(id));

  // ---------------- os 5 capítulos
  const CAP = [
    { k: 'cprisao', nevoa: 0x0c1630, rom: 'I', nome: 'A Prisão entre Mundos', ref: 'Livro II, cap. 11', lv: 200, musica: 'm_prisao', cor: 0x6a9aff, css: '#8ab0ff',
      frase: '"Não havia chão nem céu, apenas milhares de correntes, cada uma presa a algo que Kravenox não conseguia compreender."',
      ceu: ['#02030a', '#0c1430', '#1a2a5a'], luz: [0xa8c4ff, 0x28345c, 1.15],
      bichos: [['elo', 'Elo Vivo', 0, 'cp_elo'], ['prisioneiro', 'Prisioneiro do Entre', 4, 'cp_prisioneiro'], ['sentinela', 'Sentinela das Correntes', 8, 'cp_sentinela'], ['sussurro', 'Voz Presa', 12, 'cp_voz']],
      chefe: ['Sombra de Seis Asas', 'ch_seisasas'] },
    { k: 'cespinhos', nevoa: 0x7a3428, rom: 'II', nome: 'A Cidade dos Espinhos', ref: 'Livro II, cap. 16', lv: 220, musica: 'm_espinhos', cor: 0xff5a5a, css: '#ff8a7a',
      frase: '"A cada curva da montanha, novas construções apareciam. O símbolo dos Espinhos estava em toda parte."',
      ceu: ['#1a0608', '#5a1a1a', '#c8704a'], luz: [0xffd0b0, 0x4a2420, 1.0],
      bichos: [['estatua', 'Estátua que Pisca', 2, 'cp_estatua'], ['devoto', 'Devoto dos Espinhos', 6, 'cp_devoto'], ['guardatemplo', 'Guarda do Templo', 10, 'cp_guarda'], ['espinho', 'Espinho Andante', 14, 'cp_espinho']],
      chefe: ['Guardião do Livro Vazio', 'ch_golem'] },
    { k: 'cbiblio', nevoa: 0x2a180c, rom: 'III', nome: 'A Biblioteca do Fim', ref: 'Livro II, cap. 21', lv: 240, musica: 'm_biblioteca', cor: 0xe0b060, css: '#f2c86a',
      frase: '"As estantes começaram a se mover, livros caíram, portas apareceram."',
      ceu: ['#0a0604', '#2a1a0e', '#4a3018'], luz: [0xffe0b0, 0x3a2412, 0.8],
      bichos: [['livro', 'Livro que Voa', 0, 'cp_livro'], ['tinta', 'Leitor de Tinta', 6, 'cp_leitor'], ['pagina', 'Página Rasgada', 10, 'cp_pagina'], ['corredor', 'Guarda do Corredor', 14, 'cp_corredor']],
      chefe: ['O Escriba de Tinta', 'ch_escriba'] },   /* era "O Bibliotecário", mas no livro ele ajuda os irmãos: não podia ser caçado */
    { k: 'cestrada', nevoa: 0x140c34, rom: 'IV', nome: 'A Estrada entre as Estrelas', ref: 'Livro II, cap. 27', lv: 260, musica: 'm_estrada', cor: 0xb0a0ff, css: '#c8b8ff',
      frase: '"Do outro lado havia uma cidade construída sobre o céu. E todas as pessoas tinham algo em comum: nenhuma possuía rosto."',
      ceu: ['#000004', '#0a0628', '#2a1a5a'], luz: [0xd0c8ff, 0x2a2458, 1.0],
      bichos: [['semrosto', 'Sem-Rosto', 2, 'cp_semrosto'], ['espelho', 'Portador de Espelho', 6, 'cp_espelho'], ['estrela', 'Estrela Caída', 10, 'cp_estrela'], ['vigia', 'Vigia das Torres', 14, 'cp_vigia']],
      chefe: ['Estátua do Rei do Último Mundo', 'ch_estatua'] },
    { k: 'csemnome', nevoa: 0xdfe5f0, rom: 'V', nome: 'Um Mundo sem Nome', ref: 'Livro II, cap. 32', lv: 280, musica: 'm_semnome', cor: 0xe8f0ff, css: '#e8f0ff',
      frase: '"Aquela cidade não tinha nome; aquele mundo não tinha história. E, mesmo assim, havia pessoas vivendo, escolhendo, amando, construindo."',
      ceu: ['#dfe5f0', '#c8d4e8', '#8fa6cc'], luz: [0xf4f8ff, 0x8a94ac, .8],
      bichos: [['porta', 'Porta Errante', 0, 'cp_porta'], ['possib', 'Possibilidade', 6, 'cp_possib'], ['ecosem', 'Eco sem História', 10, 'cp_ecosem'], ['sombrasem', 'Sombra sem Nome', 14, 'cp_sombrasem']],
      chefe: ['O Que Não Foi Escrito', 'ch_reigelo'] },
  ];
  CAP.forEach((C, i) => { C.i = i; C.x = 2550 + i * 200; C.topo = C.lv + 20; });

  // ---------------- monstros: cada um com o modelo dele (chefes3d.js), carta própria e lugar no Bestiário
  const TIPO = {};   /* tipo do monstro → capítulo */
  for (const C of CAP) {
    C.tipos = [];
    const lugar = `Capítulo ${C.rom} · ${C.nome}`;
    C.bichos.forEach(([id, nome, dl, visual]) => {
      const t = 'cap_' + C.k + '_' + id, lv = C.lv + dl; C.tipos.push(t); TIPO[t] = C;
      MOBDEF[t] = { name: nome, lv, hp: vida(lv), atk: dano(lv), def: defesa(lv), xp: xpDe(lv), zeny: [lv * 30, lv * 55], speed: 2.8, aggro: 14, respawn: 1e9, drops: DROPS(), capitulo: C.k, modelo: r => Modelos3D.mob(t, r, visual) };
      if (typeof cartaDeMonstro === 'function') cartaDeMonstro(t, lugar);
    });
    const [nome, visual] = C.chefe, t = 'cap_' + C.k + '_chefe', lv = C.topo; C.tipoChefe = t; TIPO[t] = C;
    MOBDEF[t] = { name: nome, lv, hp: vida(lv) * 14, atk: Math.round(dano(lv) * 1.4), def: defesa(lv) + 40, xp: xpDe(lv) * 22, zeny: [lv * 600, lv * 900], speed: 2.6, aggro: 22, respawn: 1e9, mini: true, rad: 2, base: C.tipos[1], drops: DROPS_CHEFE(), capitulo: C.k, modelo: r => Modelos3D.mob(t, r, visual) };
    if (typeof cartaDeMonstro === 'function') cartaDeMonstro(t, lugar);
  }

  // ---------------- 🌀 Caos (livro II, caps. 7 e 8). Não obedece às regras: não tem hora nem lugar. Depois de muitos monstros caídos, o ar
  // racha em qualquer um dos cinco capítulos e ele sai. (Aparecer nos capítulos foi criado para o jogo; no livro, ele nasce na cidade dos irmãos.)
  const CAOS = 'cap_caos', CAOS_FICA = 300;
  const FALA_CAOS = ['"Eu sou o que acontece quando todas elas acontecem ao mesmo tempo."', '"Você ainda está tentando lutar contra uma coisa."', '"Claro que funcionou. Porque você escolheu que funcionaria."'];   /* livro II, cap. 8 */
  MOBDEF[CAOS] = { name: 'Caos', lv: 240, hp: vida(240) * 22, atk: Math.round(dano(240) * 1.45), def: defesa(240) + 60, xp: xpDe(240) * 45, zeny: [240 * 1400, 240 * 2000], speed: 3.0, aggro: 60, respawn: 1e9, mini: true, rad: 2, base: CAP[0].tipos[1],
    drops: [...DROPS_CHEFE(), ...DROPS_CHEFE(), ['fragmento_dourado', 0.6]].filter(([id]) => tem(id)), capitulo: 'caos', modelo: r => Modelos3D.mob(CAOS, r, 'ch_caos') };
  if (typeof cartaDeMonstro === 'function') cartaDeMonstro(CAOS, 'Qualquer Capítulo, pela rachadura');

  // ---------------- texturas desenhadas no jogo
  const tex = (w, h, f, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); } t.anisotropy = 4; return t; };
  const ceuTex = cs => tex(4, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, cs[2]); g.addColorStop(0.55, cs[1]); g.addColorStop(1, cs[0]); x.fillStyle = g; x.fillRect(0, 0, w, h); });
  const brilhoTex = tex(64, 64, (x) => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,255,255,.4)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); });
  /* chão de pedra partida: placas irregulares com fenda entre elas (e, na Prisão, luz dentro da fenda). Emenda nas beiradas */
  function pedraTex(n, base, varia, fenda, brilho, rep) {
    const N = 512, px = [], py = [], tom = [], c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'), im = x.createImageData(N, N), d = im.data, B0 = new THREE.Color(base), F0 = new THREE.Color(fenda), L0 = brilho ? new THREE.Color(brilho) : null, hx = q => [q.r, q.g, q.b].map(v => Math.pow(v, 1 / 2.2) * 255);
    for (let i = 0; i < n * n; i++) { px.push(Math.random()); py.push(Math.random()); tom.push(1 + (Math.random() - .5) * varia); }
    const gr = 24, ru = Array.from({ length: gr * gr }, () => Math.random()), nz = (u, v) => { const a = u * gr, b = v * gr, ia = Math.floor(a), ib = Math.floor(b), s = a - ia, t = b - ib, q = (i, j) => ru[((ib + j) % gr) * gr + (ia + i) % gr]; return (q(0, 0) * (1 - s) + q(1, 0) * s) * (1 - t) + (q(0, 1) * (1 - s) + q(1, 1) * s) * t; }, b = hx(B0), f = hx(F0), l = L0 && hx(L0);
    for (let y = 0; y < N; y++) for (let xx = 0; xx < N; xx++) { const w = (nz(xx / N, y / N) - .5) * .5, fx = xx / N * n + w, fy = y / N * n + w * .7, ix = Math.floor(fx), iy = Math.floor(fy); let a1 = 9, a2 = 9, k1 = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const k = ((iy + j + n) % n) * n + (ix + i + n) % n, dx = ix + i + px[k] - fx, dy = iy + j + py[k] - fy, q = dx * dx + dy * dy; if (q < a1) { a2 = a1; a1 = q; k1 = k; } else if (q < a2) a2 = q; }
      const e = Math.sqrt(a2) - Math.sqrt(a1), m = Math.min(1, Math.max(0, (e - .025) / .06)), luz = Math.min(1, Math.max(0, (e - .06) / .1)), t = tom[k1] * (.82 + luz * .18) * (.86 + nz(xx / N * 3 % 1, y / N * 3 % 1) * .28), o = (y * N + xx) * 4, g = l && k1 % 3 === 0 ? Math.max(0, 1 - e / .05) : 0; for (let q = 0; q < 3; q++) d[o + q] = Math.min(255, (f[q] * (1 - m) + b[q] * t * m) * (1 - g) + (l ? l[q] * g : 0)); d[o + 3] = 255; }
    x.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); t.anisotropy = 4; return t;
  }
  const CHAO = {
    cprisao: () => pedraTex(7, 0x3a4664, .5, 0x080c1a, 0x6ab0ff, 9),
    cespinhos: () => pedraTex(11, 0xa08a78, .45, 0x3a2420, null, 11),
    cbiblio: () => tex(512, 512, (x, w, h) => { for (let i = 0; i < 16; i++) { const v = 60 + Math.random() * 30; x.fillStyle = `rgb(${v + 40},${v + 14},${v - 10})`; x.fillRect(0, i * 32, w, 31); x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect((i * 137) % w, i * 32, 3, 32); for (let k = 0; k < 9; k++) { x.fillStyle = `rgba(${Math.random() < .5 ? '30,14,4' : '190,130,70'},.13)`; x.fillRect(Math.random() * w, i * 32 + Math.random() * 30, 30 + Math.random() * 120, 1 + Math.random() * 2); } } x.fillStyle = 'rgba(10,10,30,.5)'; for (let i = 0; i < 3; i++) { x.beginPath(); x.ellipse(Math.random() * w, Math.random() * h, 14 + Math.random() * 20, 8 + Math.random() * 12, 0, 0, TAU); x.fill(); } }, 12),
    cestrada: () => { const t = pedraTex(6, 0x2e2660, .4, 0x0a0820, 0x8a78ff, 8), x = t.image.getContext('2d'); for (let i = 0; i < 420; i++) { const a = Math.random(); x.fillStyle = `rgba(${220 + a * 35},${215 + a * 30},255,${0.25 + a * 0.7})`; const s = a > .95 ? 3 : 1.4; x.fillRect(Math.random() * 512, Math.random() * 512, s, s); } return t; },
    csemnome: () => pedraTex(6, 0xe2e6f0, .1, 0xa8b2c8, null, 9),
  };

  // ---------------- molde da área (entrada, saída pelo arco de luz, aparece só com você dentro)
  function area(C) {
    const M = { i: C.k, mina: true, zona: C.k, x: C.x, z: TZ, y: 0, r: R };
    ZONAS_EXTRA.push(M);
    if (typeof ZONES !== 'undefined') ZONES[C.k] = { name: `Capítulo ${C.rom} · ${C.nome}`, music: C.musica };
    const g = new THREE.Group(); g.position.set(M.x, 0, M.z); g.visible = false;
    const S = { C, M, g, feito: false, leaveT: 0, armada: false, vivos: [], fila: [], chefeT: 0 };
    S.dentro = () => Math.abs(P.z - M.z) < R + 4 && Math.abs(P.x - M.x) < R + 4;
    S.saida = { x: LIM.x + PORTAL.x - 18, z: LIM.z + PORTAL.z };
    S.mostra = dentro => {
      if (dentro && !g.parent) scene.add(g);
      else if (!dentro && g.parent) { scene.remove(g); g.traverse(o => { if (o.geometry) o.geometry.dispose(); for (const m of [].concat(o.material || [])) { if (m === Pintura3D.LITM) continue;   /* material de todos os monstros: não apagar */ for (const k of ['map', 'emissiveMap']) if (m[k] && m[k] !== brilhoTex) m[k].dispose(); m.dispose(); } }); }
      g.visible = dentro;
    };
    return S;
  }

  // ---------------- cenário de cada capítulo (peças repetidas em instâncias, para o celular)
  const ob = (S, x, z, r) => { if (typeof addOb === 'function') addOb(S.M.x + x, S.M.z + z, r); };
  function lugarLivre(raio, longe = 9) {   /* ponto do cenário longe do meio e da entrada */
    for (let t = 0; t < 40; t++) { const a = Math.random() * TAU, r = longe + Math.random() * (raio - longe); const x = Math.sin(a) * r, z = Math.cos(a) * r; if (Math.hypot(x, z - (R - 12)) > 14) return [x, z]; }
    return [0, -20];
  }
  function montar(S) {
    const { C, g } = S; S.feito = true;
    const chao = new THREE.Mesh(new THREE.CircleGeometry(R + 1, 64).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ map: CHAO[C.k](), color: 0xffffff })); chao.receiveShadow = true; g.add(chao);
    const ceu = new THREE.Mesh(new THREE.SphereGeometry(R + 90, 24, 12), new THREE.MeshBasicMaterial({ map: ceuTex(C.ceu), side: THREE.BackSide, fog: false, depthWrite: false })); g.add(ceu);
    g.add(new LuzC(C.luz[0], C.luz[1], C.luz[2]));
    const sol = new LuzP(C.luz[0], 0.8, 140, 1.2); sol.position.set(0, 30, 0); g.add(sol);
    /* beira: anel de luz no chão e, por fora, o vazio de cada capítulo */
    const anel = new THREE.Mesh(new THREE.RingGeometry(R - 0.6, R + 0.2, 96).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: C.cor, transparent: true, opacity: 0.55, toneMapped: false, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); anel.position.y = 0.03; g.add(anel);
    CenasCapitulos[C.k](S, { ob, R, livre: lugarLivre, tex, brilhoTex });   /* o cenário fica em capitulos_cena.js */
    /* arco de saída, perto de onde se chega */
    const pedra = typeof PM === 'function' ? PM('pedra_templo.jpg', [1, 1], new THREE.Color(0.75, 0.7, 0.8)) : new THREE.MeshLambertMaterial({ color: 0x8a8090 });
    const zl = R - 3;
    for (const x of [-1.6, 1.6]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.55, 3.8, 0.55), pedra); p.position.set(x, 1.9, zl); p.castShadow = true; g.add(p); }
    const t = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.55, 0.65), pedra); t.position.set(0, 3.8, zl); g.add(t);
    S.luz = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 3.4), new THREE.MeshBasicMaterial({ color: C.cor, transparent: true, opacity: 0.6, toneMapped: false, side: THREE.DoubleSide })); S.luz.position.set(0, 1.7, zl - 0.1); g.add(S.luz);
    S.saidaIn = { x: S.M.x, z: S.M.z + zl + 0.5 };
  }
  // ---------------- monstros: aparecem quando você entra, renascem enquanto você está lá
  const NEVOA0 = [scene.fog.near, scene.fog.far];   /* a névoa normal do jogo, para devolver na saída */
  const QUANTOS = 34, RENASCE = 10, CHEFE_VOLTA = 480;
  const meus = S => mobs.filter(m => !m.dead && m.capS === S);
  function poe(S, tipo, x, z) {
    const m = spawnMob(tipo, null, { x: S.M.x + x, z: S.M.z + z }); m.noRespawn = true; m.capS = S;
    m.aoMorrer = mb => { S.caidos = (S.caidos || 0) + 1; if (mb.chefe) S.chefeT = time + CHEFE_VOLTA; else S.fila.push({ t: time + RENASCE, tipo: mb.type }); };
    return m;
  }
  function pontoMob(S) {
    for (let t = 0; t < 60; t++) { const a = Math.random() * TAU, r = 6 + Math.random() * (R - 10), x = Math.sin(a) * r, z = Math.cos(a) * r;
      if (Math.hypot(x, z - (R - 12)) < 16 || blocked(S.M.x + x, S.M.z + z, 1.2) || Math.hypot(S.M.x + x - P.x, S.M.z + z - P.z) < 16) continue; return [x, z]; }
    return null;
  }
  function povoar(S) {
    const { C } = S;
    for (let k = 0; k < QUANTOS; k++) { const p = pontoMob(S); if (p) poe(S, C.tipos[k % C.tipos.length], p[0], p[1]); }
    if (!S.chefeT || S.chefeT <= time) { S.chefeT = 0; const m = poe(S, C.tipoChefe, 0, -R * 0.45); m.chefe = true; }
  }
  /* a rachadura: um raio parado no ar, claro no meio e roxo nas beiradas, que abre, treme e fecha */
  function racha(S, x, z) {
    const g = new THREE.Group(), pts = []; let px = 0; for (let y = 0; y <= 7; y += .7) { pts.push([px, y, y < .1 || y > 6.9 ? 0 : .22 + Math.random() * .5]); px += (Math.random() - .5) * 1.1; }
    for (const [k, cor, op] of [[2.6, 0x7a2aff, .35], [1.5, 0xd070ff, .55], [.7, 0xffffff, 1]]) { const s = new THREE.Shape(); pts.forEach(([a, y, l], i) => i ? s.lineTo(a - l * k, y) : s.moveTo(a, y)); [...pts].reverse().forEach(([a, y, l]) => s.lineTo(a + l * k, y)); const m = new THREE.Mesh(new THREE.ShapeGeometry(s), new THREE.MeshBasicMaterial({ color: cor, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, fog: false })); m.position.z = (3 - k) * .02; g.add(m); }
    g.position.set(x, 0, z); g.scale.set(.02, 1, 1); scene.add(g); return g;
  }
  const claraoCaos = (x, z) => { if (typeof VFX !== 'undefined') { VFX.wave(x, z, 6, 0xb060ff, .6); VFX.flash(new THREE.Vector3(x, 2.5, z), 0xd090ff, 7); } if (typeof burst === 'function') burst(new THREE.Vector3(x, 2.4, z), 0xc080ff, 26, 6, .8); };
  function abreCaos(S) {
    const { C } = S; let q = null; for (let t = 0; t < 60 && !q; t++) { const a = Math.random() * TAU, r = 10 + Math.random() * 6, x = P.x + Math.sin(a) * r, z = P.z + Math.cos(a) * r; if (Math.hypot(x - S.M.x, z - S.M.z) < R - 8 && Math.hypot(x - S.M.x, z - S.M.z - (R - 12)) > 12 && !blocked(x, z, 2)) q = [x, z]; } if (!q) return;
    S.caidos = 0; S.meta = 110 + Math.floor(Math.random() * 60); S.fenda = { g: racha(S, q[0], q[1]), x: q[0], z: q[1], t: 0, saiu: false }; TREMOR = Math.max(TREMOR, .7);
    banner('🌀 O AR SE PARTIU'); log(`🌀 Uma rachadura se abriu no meio do Capítulo ${C.rom}. <b>Alguma coisa está saindo.</b>`, 'bad'); if (typeof Som !== 'undefined' && Som.toca) Som.toca('k_eco', { v: .7, x: q[0], z: q[1] }); else Audio8.sfx('boom');
  }
  function saiCaos(S, F) {
    const { C } = S, lv = C.topo + 5, m = poe(S, CAOS, F.x - S.M.x, F.z - S.M.z); m.caos = true; m.d = { ...m.d, lv, hp: vida(lv) * 22, atk: Math.round(dano(lv) * 1.45), def: defesa(lv) + 60, xp: xpDe(lv) * 45, zeny: [lv * 1400, lv * 2000] }; m.hp = m.maxHp = m.d.hp; m.state = 'chase';
    const sp = m.lab && m.lab.querySelector('span'); if (sp) sp.innerHTML = `Caos <small>Nv ${lv}</small>`; S.caos = m; S.caosFim = time + CAOS_FICA; S.truqueT = 7;
    m.aoMorrer = () => { S.caos = null; banner('🌀 CAOS TOMOU FORMA E CAIU'); log('🌀 <b>Caos</b> caiu. Sem escolhas para devorar, ele encolheu até virar só um homem no chão... e sumiu. <small>(livro II, cap. 8)</small>', 'gold'); };
    TREMOR = Math.max(TREMOR, 1); Audio8.sfx('boom'); claraoCaos(F.x, F.z); banner('🌀 CAOS'); log(`🌀 <b style="color:#d9a0ff">Caos</b> (Nv ${lv}) saiu da rachadura!<br><i>${FALA_CAOS[0]}</i><br>Ele troca de lugar com você e faz tudo acontecer ao mesmo tempo. Fica ${CAOS_FICA / 60} minutos.`, 'gold');
  }
  /* "Nada permanecia igual": de tempos em tempos ele troca de lugar com você, ou faz três golpes caírem juntos */
  function vaiCaos(S, dt) {
    const F = S.fenda; if (F) { F.t += dt; const k = F.t < 2.6 ? Math.min(1, F.t / .5) * (.55 + .45 * Math.min(1, F.t / 2.6)) : Math.max(0, 1 - (F.t - 2.6) / 1.4); F.g.scale.x = Math.max(.02, k * (1 + Math.sin(F.t * 31) * .10)); F.g.rotation.y = Math.atan2(camera.position.x - F.x, camera.position.z - F.z); if (F.t >= 2.6 && !F.saiu) { F.saiu = true; saiCaos(S, F); } if (F.t > 4) { F.g.traverse(o => { if (o.geometry) { o.geometry.dispose(); o.material.dispose(); } }); scene.remove(F.g); S.fenda = null; } }
    const m = S.caos; if (!m) return; if (m.dead) { S.caos = null; return; }
    if (time > S.caosFim && time - (m.lastHit || 0) > 20) { S.caos = null; claraoCaos(m.x, m.z); m.dead = true; scene.remove(m.model.g); if (m.lab) m.lab.remove(); mobs = mobs.filter(q => q !== m); log('🌀 <b>Caos</b> se cansou de você e sumiu por outra rachadura.', 'sys'); return; }
    if (S.troca) { S.troca.t -= dt; if (S.troca.t <= 0) { S.troca = null; const a = [P.x, P.z], b = [m.x, m.z]; if (!P.dead && !blocked(b[0], b[1], .45) && !blocked(a[0], a[1], .8)) { claraoCaos(a[0], a[1]); claraoCaos(b[0], b[1]); P.x = b[0]; P.z = b[1]; m.x = a[0]; m.z = a[1]; camS.x = P.x; camS.z = P.z; Audio8.sfx('warp'); } } return; }
    S.truqueT -= dt; if (S.truqueT > 0 || m.state !== 'chase' || P.dead || m.busy > 0) return; S.truqueT = 9 + Math.random() * 4; const h = (m.model.h || 5) + .8;
    if (Math.random() < .45) { S.troca = { t: .9 }; falaMagia(m.x, h, m.z, '🌀 O seu lugar é o meu!'); }
    else if (typeof Chefes !== 'undefined' && Chefes.aviso) { falaMagia(m.x, h, m.z, '🌀 Tudo ao mesmo tempo!'); for (let i = 0; i < 3; i++) { const a = Math.random() * TAU, r = i ? 2.5 + Math.random() * 4.5 : 0, x = P.x + Math.sin(a) * r, z = P.z + Math.cos(a) * r; Chefes.aviso(x, z, 3, 1.15 + i * .28, () => { if (m.dead) return; claraoCaos(x, z); if (Math.hypot(P.x - x, P.z - z) < 3) hurtPlayer(m, 1.35); }, m); } }
  }
  function limpar(S) {
    if (S.fenda) { scene.remove(S.fenda.g); S.fenda = null; } S.caos = null; S.troca = null;
    for (const m of mobs) if (m.capS === S || (m.invocado && Math.hypot(m.x - S.M.x, m.z - S.M.z) < R + 6)) { m.dead = true; scene.remove(m.model.g); if (m.lab) m.lab.remove(); }
    mobs = mobs.filter(m => !m.dead);
    S.fila = [];
  }

  // ---------------- cada capítulo vira uma "masmorra" (entra no relógio do jogo, no minimapa e na saída)
  const SALAS = CAP.map(C => {
    const S = area(C);
    let estava = false;
    function update(dt) {
      const dentro = S.dentro(); S.mostra(dentro);
      if (!dentro) { if (estava) { estava = false; limpar(S); scene.fog.near = NEVOA0[0]; scene.fog.far = NEVOA0[1]; } return; }
      if (!S.feito) montar(S);
      if (!estava) { estava = true; povoar(S); }
      scene.fog.color.setHex(C.nevoa); scene.fog.near = 34; scene.fog.far = TOUCH ? 150 : 190;   /* cada capítulo tem a névoa dele (a da Central, vermelha, tingia o fundo) */
      if (S.anima) S.anima(time);
      if (!S.meta) S.meta = 45 + Math.floor(Math.random() * 40); if (!S.caos && !S.fenda && S.caidos >= S.meta && !P.dead) abreCaos(S); vaiCaos(S, dt);   /* 🌀 */
      /* quem morreu volta depois de um tempo, num lugar longe de você */
      for (let i = S.fila.length - 1; i >= 0; i--) if (S.fila[i].t <= time) { const p = pontoMob(S); if (p) { poe(S, S.fila[i].tipo, p[0], p[1]); S.fila.splice(i, 1); } }
      if (S.chefeT && S.chefeT <= time && !meus(S).some(m => m.chefe)) { S.chefeT = 0; const m = poe(S, C.tipoChefe, 0, -R * 0.45); m.chefe = true; log(`📖 <b>${C.chefe[0]}</b> voltou ao ${C.nome}.`, 'gold'); }
      /* saída */
      S.leaveT -= dt; if (S.luz) brilhoArco(S.luz);
      const d = Math.hypot(P.x - S.saidaIn.x, P.z - S.saidaIn.z); if (d > 4) S.armada = true;
      if (S.leaveT <= 0 && S.armada && !P.dead && d < 1.6) sair(S, `📖 Você fechou o Capítulo ${C.rom}.`);
    }
    function minimap(mg) {
      const W = mg.canvas.width, H = mg.canvas.height, s = Math.min(W, H) / (2 * R + 6), cx = W / 2, cz = H / 2;
      mg.fillStyle = C.ceu[0]; mg.fillRect(0, 0, W, H); mg.strokeStyle = C.css; mg.lineWidth = 2; mg.beginPath(); mg.arc(cx, cz, R * s, 0, TAU); mg.stroke();
      for (const m of meus(S)) { mg.fillStyle = m.chefe ? '#ffd040' : '#ff6060'; mg.beginPath(); mg.arc(cx + (m.x - S.M.x) * s, cz + (m.z - S.M.z) * s, m.chefe ? 4.5 : 2.5, 0, TAU); mg.fill(); }
      if (typeof Vozes !== 'undefined' && Vozes) Vozes.minimapa(mg, S, s, cx, cz);   /* 📖 o personagem do livro e as pistas da missão */
      mg.fillStyle = '#7ad8ff'; mg.fillRect(cx - 3, cz + (R - 3) * s - 3, 6, 6);
      mg.fillStyle = '#fff'; mg.beginPath(); mg.arc(cx + (P.x - S.M.x) * s, cz + (P.z - S.M.z) * s, 3.5, 0, TAU); mg.fill();
      mg.textAlign = 'center'; mg.fillStyle = C.css; mg.font = 'bold 11px Georgia'; mg.fillText(`📖 Cap. ${C.rom} · ${C.nome}`, W / 2, 14); mg.textAlign = 'left';
    }
    const api = { update, minimap, entrar: () => entrar(S), saida: S.saida, C };
    MASMORRAS[C.k] = api;
    return S;
  });
  function entrar(S) {
    const C = S.C;
    if (P.lv < Math.min(C.lv, lvMax())) { log(`📖 O Capítulo ${C.rom} pede <b>nível ${C.lv}</b>.`, 'bad'); if (typeof Audio8 !== 'undefined') Audio8.sfx('miss'); return; }
    if (typeof closeDialog === 'function') closeDialog();
    if (typeof autoStop === 'function') autoStop('');
    P.x = S.M.x; P.z = S.M.z + R - 18; P.y = 0; P.vy = 0; P.face = Math.PI; camS.yaw = 0; camS.x = P.x; camS.z = P.z; camS.y = 0;
    P.protT = time + 2; S.leaveT = 1.5; S.armada = false;
    if (typeof Audio8 !== 'undefined') Audio8.sfx('warp'); if (typeof Criaturas3D !== 'undefined') setTimeout(() => Criaturas3D.carrega('caos').catch(() => { }), 6000);   /* o Caos já fica pronto para quando a rachadura abrir */
    if (typeof banner === 'function') banner(`📖 CAPÍTULO ${C.rom} · ${C.nome.toUpperCase()}`);
    log(`📖 <b>Capítulo ${C.rom} · ${C.nome}</b> <small>(${C.ref})</small><br><i>${C.frase}</i><br>Monstros do nível ${C.lv} ao ${C.topo}; o chefe, <b>${C.chefe[0]}</b>, volta a cada ${CHEFE_VOLTA / 60} minutos.`, 'gold');
  }
  function sair(S, msg) {
    limpar(S);
    const q = (typeof pontoLivre === 'function' && pontoLivre(S.saida.x, S.saida.z)) || S.saida;
    P.x = q.x; P.z = q.z; P.y = groundY(P.x, P.z); P.vy = 0; P.face = -Math.PI / 2; camS.yaw = 0; if (typeof Audio8 !== 'undefined') Audio8.sfx('warp'); S.leaveT = 1.5;
    if (msg) log(msg, 'sys');
  }

  // ---------------- portal na Central das Masmorras e a pregoeira
  const DG = [{ id: 'capitulos', nome: 'Capítulos do Livro', sub: '5 mapas para caçar · Nv 200 a 300', lv: 'Nv 200+', lugar: 'Livro II · mapas de caça sem fim', x: PORTAL.x, z: PORTAL.z, cor: 0xe8c070, css: '#f2d48a' }];
  const PREG = {
    capitulos: { nome: 'Cronista Ilda',
      fala: eu => `📖 <b>Bem-vindo, ${eu}.</b> Eu guardo os capítulos do segundo livro, <i>O Reino da Escolha</i>. Cada capítulo é um lugar onde Kravenox e Thornox passaram, e os monstros de lá não acabam nunca: é onde se caça do <b>nível 200 ao 300</b>.<br><br>${CAP.map(C => `<img class="ico-in ico-em" src="${window.GAME_BASE || ''}arte/ui/ic_cadeado${P.lv >= Math.min(C.lv, lvMax()) ? '2' : ''}.webp" alt=""> <b>Cap. ${C.rom} · ${C.nome}</b> <small>Nv ${C.lv}–${C.topo}</small>`).join('<br>')}<br><br><small>Ninguém divide os monstros com você aqui: o capítulo é só seu (o grupo divide o XP como sempre). Os bichos voltam ${RENASCE} s depois de cair e o chefe de cada capítulo, a cada ${CHEFE_VOLTA / 60} min.</small>`,
      ops: () => CAP.map(C => P.lv >= Math.min(C.lv, lvMax())
        ? { label: `📖 Cap. ${C.rom} · ${C.nome} (Nv ${C.lv}–${C.topo})`, fn: () => entrar(SALAS[C.i]) }
        : { label: `🔒 Cap. ${C.rom} · ${C.nome} · nível ${C.lv}`, fn: () => { log(`📖 O Capítulo ${C.rom} pede <b>nível ${C.lv}</b>.`, 'bad'); return true; } }).concat(typeof Arsenal !== 'undefined' && Arsenal ? [{ label: '📜 Trocar Páginas Arrancadas por equipamento', fn: () => { Arsenal.troca(() => Central.falar('capitulos')); return true; } }] : []) },
  };
  /* 27/12: leva até o portal dos Capítulos, no Limiar. O Manual do Caçador, a caça automática e as evoluções já chamavam por este nome, mas ele não existia:
     o botão "Ir caçar" dos bichos dos Capítulos não fazia nada. Agora o Ninho também usa */
  function painel(i = 0) {
    if (typeof Central === 'undefined' || !Central || !Central.porta('capitulos')) return; const C = CAP[i] || CAP[0];
    log(`📖 <b>Capítulo ${C.rom} · ${C.nome}</b> <small>(nível ${C.lv} a ${C.topo})</small>: você vai andando até o portal dos <b>Capítulos do Livro</b>. Chegando lá, escolha o capítulo.`, 'sys');
  }
  return { DG, PREG, CAP, SALAS, painel, pedraTex, brilhoTex, entrar: i => entrar(SALAS[i]), vida, dano, xpDe, _caos: i => abreCaos(SALAS[i]) };
})();
