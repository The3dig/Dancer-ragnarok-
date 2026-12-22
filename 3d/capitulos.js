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
  const PORTAL = { x: 100, z: -40 };   /* vaga livre na fileira de fora da Central */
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
    { k: 'cprisao', rom: 'I', nome: 'A Prisão entre Mundos', ref: 'Livro II, cap. 11', lv: 200, musica: 'entre', cor: 0x6a9aff, css: '#8ab0ff',
      frase: '"Não havia chão nem céu, apenas milhares de correntes, cada uma presa a algo que Kravenox não conseguia compreender."',
      ceu: ['#02030a', '#0c1430', '#1a2a5a'], luz: [0x8aa8ff, 0x0a0c18, 0.75],
      bichos: [['elo', 'Elo Vivo', 0, null, 0x9ab0d0], ['prisioneiro', 'Prisioneiro do Entre', 4, 'soldadoMemoria', 0x8aa0ff], ['sentinela', 'Sentinela das Correntes', 8, 'sentinelaMuralha', 0x3a4a7a], ['sussurro', 'Voz Presa', 12, 'sussurro', 0x6a8aff]],
      chefe: ['Sombra de Seis Asas', 'cataRei', 0x2a2a4a, 2.3] },
    { k: 'cespinhos', rom: 'II', nome: 'A Cidade dos Espinhos', ref: 'Livro II, cap. 16', lv: 220, musica: 'espinhos', cor: 0xff5a5a, css: '#ff8a7a',
      frase: '"A cada curva da montanha, novas construções apareciam. O símbolo dos Espinhos estava em toda parte."',
      ceu: ['#1a0608', '#5a1a1a', '#c8704a'], luz: [0xffc0a0, 0x2a0a0a, 0.85],
      bichos: [['estatua', 'Estátua que Pisca', 2, 'sentinelaMuralha', 0x9a9088], ['devoto', 'Devoto dos Espinhos', 6, 'damaSemOlhos', 0xa02a2a], ['guardatemplo', 'Guarda do Templo', 10, 'guardaEspinhos', 0x6a1a1a], ['espinho', 'Espinho Andante', 14, 'raizNegra', 0x3a0a10]],
      chefe: ['Guardião do Livro Vazio', 'primeiroGuardiao', 0x8a2a2a, 2.0] },
    { k: 'cbiblio', rom: 'III', nome: 'A Biblioteca do Fim', ref: 'Livro II, cap. 21', lv: 240, musica: 'escolha', cor: 0xe0b060, css: '#f2c86a',
      frase: '"As estantes começaram a se mover, livros caíram, portas apareceram."',
      ceu: ['#0a0604', '#2a1a0e', '#4a3018'], luz: [0xffd8a0, 0x1a0e06, 0.7],
      bichos: [['livro', 'Livro que Voa', 0, null, 0x7a2a1a], ['tinta', 'Leitor de Tinta', 6, 'sombraVale', 0x1a1a3a], ['pagina', 'Página Rasgada', 10, 'ecoCidade', 0xe8dcc0], ['corredor', 'Guarda do Corredor', 14, 'guardaOssos', 0x5a4a3a]],
      chefe: ['O Bibliotecário', 'cataGuardiao', 0x3a2a1a, 2.0] },
    { k: 'cestrada', rom: 'IV', nome: 'A Estrada entre as Estrelas', ref: 'Livro II, cap. 27', lv: 260, musica: 'estrelas', cor: 0xb0a0ff, css: '#c8b8ff',
      frase: '"Do outro lado havia uma cidade construída sobre o céu. E todas as pessoas tinham algo em comum: nenhuma possuía rosto."',
      ceu: ['#000004', '#0a0628', '#2a1a5a'], luz: [0xc8c0ff, 0x08061a, 0.8],
      bichos: [['semrosto', 'Sem-Rosto', 2, 'soldadoMemoria', 0xe8e8f0], ['espelho', 'Portador de Espelho', 6, 'damaSemOlhos', 0xc0c8e0], ['estrela', 'Estrela Caída', 10, 'lumeErrante', 0xffe08a], ['vigia', 'Vigia das Torres', 14, 'guardaOssos', 0x6a6a9a]],
      chefe: ['Estátua do Rei do Último Mundo', 'cataRei', 0xa0a0b0, 2.4] },
    { k: 'csemnome', rom: 'V', nome: 'Um Mundo sem Nome', ref: 'Livro II, cap. 32', lv: 280, musica: 'semNome', cor: 0xe8f0ff, css: '#e8f0ff',
      frase: '"Aquela cidade não tinha nome; aquele mundo não tinha história. E, mesmo assim, havia pessoas vivendo, escolhendo, amando, construindo."',
      ceu: ['#c8d0e0', '#e8ecf4', '#ffffff'], luz: [0xffffff, 0x9aa0b0, 1.0],
      bichos: [['porta', 'Porta Errante', 0, null, 0xf0ece0], ['possib', 'Possibilidade', 6, 'memoriaAfogada', 0x9ae8ff], ['ecosem', 'Eco sem História', 10, 'ecoCinza', 0xf4f4f8], ['sombrasem', 'Sombra sem Nome', 14, 'sombraVale', 0x8a8a98]],
      chefe: ['O Que Não Foi Escrito', 'guardiaoBrancoRio', 0xf8f8ff, 2.1] },
  ];
  CAP.forEach((C, i) => { C.i = i; C.x = 2550 + i * 200; C.topo = C.lv + 20; });

  // ---------------- modelos: os de sempre com outra cor e alguns feitos só para os capítulos
  function tingir(r, cor, k = 0.6, brilho = 0) {
    const c = new THREE.Color(cor), troca = new Map();
    r.g.traverse(o => { if (!o.material) return; const L = [].concat(o.material).map(m => { if (!m || !m.color) return m; let n = troca.get(m); if (!n) { n = m.clone(); n.color.lerp(c, k); if (n.emissive && brilho) { n.emissive.setHex(brilho); n.userData.em = brilho; } troca.set(m, n); } return n; }); o.material = Array.isArray(o.material) ? L : L[0]; });
    if (r.mats) r.mats = r.mats.map(m => troca.get(m) || m);
    return r;
  }
  const PROPRIO = {
    elo: (r, mt, cor) => {   /* três elos de corrente flutuando, com um olho no do meio */
      const m = mt(cor), olho = new THREE.MeshBasicMaterial({ color: 0xff4040, toneMapped: false }), corpo = new THREE.Group(); r.g.add(corpo); r.corpo = corpo;
      const geo = new THREE.TorusGeometry(0.42, 0.11, 8, 18);
      for (let k = 0; k < 3; k++) { const e = new THREE.Mesh(geo, m); e.position.y = 0.6 + k * 0.62; e.rotation.y = k % 2 ? Math.PI / 2 : 0; e.castShadow = true; corpo.add(e); }
      const o = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), olho); o.position.set(0, 1.22, 0); corpo.add(o);
      r.h = 2.4; r.anim = (mb, t) => { corpo.position.y = Math.sin(t * 2.4 + mb.seed) * 0.15; corpo.rotation.y = t * 0.8 + mb.seed; corpo.children.forEach((e, k) => { e.rotation.z = Math.sin(t * 3 + k) * 0.25; }); };
    },
    livro: (r, mt, cor) => {   /* livro voando: capas batendo como asas, páginas claras */
      const capa = mt(cor), pag = mt(0xe8dcb8), corpo = new THREE.Group(); corpo.position.y = 1.3; r.g.add(corpo); r.corpo = corpo;
      const lombo = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.9, 0.12), capa); corpo.add(lombo);
      r.capas = [-1, 1].map(s => { const p = new THREE.Group(); corpo.add(p); const c = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.9, 0.05), capa); c.position.x = s * 0.36; c.castShadow = true; p.add(c); const f = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.8, 0.08), pag); f.position.set(s * 0.33, 0, 0.05); p.add(f); return { p, s }; });
      const olho = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffe060, toneMapped: false })); olho.position.set(0, 0.1, 0.1); corpo.add(olho);
      r.h = 2.0; r.anim = (mb, t) => { const a = 0.5 + Math.sin(t * (mb.moving ? 9 : 4) + mb.seed) * 0.45; for (const { p, s } of r.capas) p.rotation.y = s * a; corpo.position.y = 1.3 + Math.sin(t * 2 + mb.seed) * 0.18; corpo.rotation.x = 0.35; };
    },
    porta: (r, mt, cor) => {   /* porta andante: batente, folha que abre e fecha, olho na fechadura */
      const mad = mt(cor), bat = mt(0xb8b0a0), corpo = new THREE.Group(); r.g.add(corpo); r.corpo = corpo;
      for (const [w, h, x, y] of [[0.16, 2.4, -0.62, 1.2], [0.16, 2.4, 0.62, 1.2], [1.4, 0.18, 0, 2.45]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.22), bat); b.position.set(x, y, 0); b.castShadow = true; corpo.add(b); }
      const dob = new THREE.Group(); dob.position.set(-0.54, 0, 0); corpo.add(dob); r.folha = dob;
      const f = new THREE.Mesh(new THREE.BoxGeometry(1.08, 2.3, 0.1), mad); f.position.set(0.54, 1.15, 0); f.castShadow = true; dob.add(f);
      const olho = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), new THREE.MeshBasicMaterial({ color: 0x40d0ff, toneMapped: false })); olho.position.set(0.9, 1.1, 0.08); dob.add(olho);
      r.h = 2.8; r.anim = (mb, t) => { dob.rotation.y = -0.25 - Math.max(0, Math.sin(t * 1.6 + mb.seed)) * 0.9; corpo.position.y = mb.moving ? Math.abs(Math.sin(t * 7 + mb.seed)) * 0.2 : 0; };
    },
  };
  const TIPO = {};   /* tipo do monstro → capítulo */
  for (const C of CAP) {
    C.tipos = [];
    C.bichos.forEach(([id, nome, dl, molde, cor]) => {
      const t = 'cap_' + C.k + '_' + id, lv = C.lv + dl; C.tipos.push(t); TIPO[t] = C;
      const base = molde && MOBDEF[molde] ? molde : molde ? 'soldadoMemoria' : null;
      MOBDEF[t] = { name: nome, lv, hp: vida(lv), atk: dano(lv), def: defesa(lv), xp: xpDe(lv), zeny: [lv * 30, lv * 55], speed: 2.8, aggro: 14, respawn: 1e9, drops: DROPS(), capitulo: C.k,
        modelo: base ? (() => tingir(mobModel(base), cor, 0.6)) : ((r, mt) => { PROPRIO[id](r, mt, cor); return r; }) };
    });
    const [nome, molde, cor, esc] = C.chefe, t = 'cap_' + C.k + '_chefe', lv = C.topo; C.tipoChefe = t; TIPO[t] = C;
    const base = MOBDEF[molde] ? molde : 'cataRei';
    MOBDEF[t] = { name: nome, lv, hp: vida(lv) * 14, atk: Math.round(dano(lv) * 1.4), def: defesa(lv) + 40, xp: xpDe(lv) * 22, zeny: [lv * 600, lv * 900], speed: 2.6, aggro: 22, respawn: 1e9, mini: true, base: C.tipos[1], drops: DROPS_CHEFE(), capitulo: C.k,
      modelo: () => { const r = tingir(mobModel(base), cor, 0.55, 0x100810); r.g.scale.multiplyScalar(esc); r.h = (r.h || 2) * esc; return r; } };
  }

  // ---------------- texturas desenhadas no jogo
  const tex = (w, h, f, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); } t.anisotropy = 4; return t; };
  const ceuTex = cs => tex(4, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, cs[2]); g.addColorStop(0.55, cs[1]); g.addColorStop(1, cs[0]); x.fillStyle = g; x.fillRect(0, 0, w, h); });
  const brilhoTex = tex(64, 64, (x) => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,255,255,.4)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); });
  const CHAO = {
    cprisao: () => tex(512, 512, (x, w, h) => { x.fillStyle = '#0a0e1c'; x.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(${40 + Math.random() * 40},${50 + Math.random() * 40},${90 + Math.random() * 60},.5)`; x.fillRect(Math.random() * w, Math.random() * h, 3 + Math.random() * 10, 2 + Math.random() * 6); }
      x.strokeStyle = 'rgba(120,170,255,.55)'; x.lineWidth = 2; for (let i = 0; i < 14; i++) { x.beginPath(); let px = Math.random() * w, py = Math.random() * h; x.moveTo(px, py); for (let k = 0; k < 6; k++) { px += (Math.random() - 0.5) * 120; py += (Math.random() - 0.5) * 120; x.lineTo(px, py); } x.stroke(); } }, 10),
    cespinhos: () => tex(512, 512, (x, w, h) => { x.fillStyle = '#5a4a44'; x.fillRect(0, 0, w, h); for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) { const v = 70 + Math.random() * 40; x.fillStyle = `rgb(${v + 20},${v},${v - 6})`; x.fillRect(c * 64 + (r % 2) * 32 + 2, r * 64 + 2, 60, 60); } x.fillStyle = 'rgba(120,20,20,.35)'; for (let i = 0; i < 40; i++) x.fillRect(Math.random() * w, Math.random() * h, 2, 14); }, 12),
    cbiblio: () => tex(512, 512, (x, w, h) => { for (let i = 0; i < 16; i++) { const v = 60 + Math.random() * 30; x.fillStyle = `rgb(${v + 40},${v + 14},${v - 10})`; x.fillRect(0, i * 32, w, 31); x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect((i * 137) % w, i * 32, 3, 32); } x.fillStyle = 'rgba(10,10,30,.55)'; for (let i = 0; i < 6; i++) { x.beginPath(); x.ellipse(Math.random() * w, Math.random() * h, 20 + Math.random() * 30, 10 + Math.random() * 16, 0, 0, TAU); x.fill(); } }, 10),
    cestrada: () => tex(512, 512, (x, w, h) => { x.fillStyle = '#06041a'; x.fillRect(0, 0, w, h); for (let i = 0; i < 700; i++) { const a = Math.random(); x.fillStyle = `rgba(${200 + a * 55},${200 + a * 40},255,${0.2 + a * 0.7})`; x.fillRect(Math.random() * w, Math.random() * h, a > 0.95 ? 3 : 1.5, a > 0.95 ? 3 : 1.5); } }, 8),
    csemnome: () => tex(512, 512, (x, w, h) => { x.fillStyle = '#e4e6ec'; x.fillRect(0, 0, w, h); for (let i = 0; i < 500; i++) { x.fillStyle = `rgba(180,186,200,${Math.random() * 0.25})`; x.beginPath(); x.arc(Math.random() * w, Math.random() * h, 4 + Math.random() * 20, 0, TAU); x.fill(); } }, 8),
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
      else if (!dentro && g.parent) { scene.remove(g); g.traverse(o => { if (o.geometry) o.geometry.dispose(); for (const m of [].concat(o.material || [])) { for (const k of ['map', 'emissiveMap']) if (m[k] && m[k] !== brilhoTex) m[k].dispose(); m.dispose(); } }); }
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
  function instancias(geo, mat, lista, sombra = true) {   /* lista: [x, y, z, ry, sx, sy, sz] */
    const im = new THREE.InstancedMesh(geo, mat, lista.length), o = new THREE.Object3D();
    lista.forEach(([x, y, z, ry = 0, sx = 1, sy = 1, sz = 1, rx = 0, rz = 0], i) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.scale.set(sx, sy, sz); o.updateMatrix(); im.setMatrixAt(i, o.matrix); });
    im.castShadow = sombra; im.receiveShadow = true; return im;
  }
  function montar(S) {
    const { C, g } = S; S.feito = true;
    const chao = new THREE.Mesh(new THREE.CircleGeometry(R + 1, 64).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ map: CHAO[C.k](), color: 0xffffff })); chao.receiveShadow = true; g.add(chao);
    const ceu = new THREE.Mesh(new THREE.SphereGeometry(R + 90, 24, 12), new THREE.MeshBasicMaterial({ map: ceuTex(C.ceu), side: THREE.BackSide, fog: false, depthWrite: false })); g.add(ceu);
    g.add(new THREE.HemisphereLight(C.luz[0], C.luz[1], C.luz[2]));
    const sol = new THREE.PointLight(C.luz[0], 0.8, 140, 1.2); sol.position.set(0, 30, 0); g.add(sol);
    /* beira: anel de luz no chão e, por fora, o vazio de cada capítulo */
    const anel = new THREE.Mesh(new THREE.RingGeometry(R - 0.6, R + 0.2, 96).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: C.cor, transparent: true, opacity: 0.55, toneMapped: false, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); anel.position.y = 0.03; g.add(anel);
    CENA[C.k](S);
    /* arco de saída, perto de onde se chega */
    const pedra = typeof PM === 'function' ? PM('pedra_templo.jpg', [1, 1], new THREE.Color(0.75, 0.7, 0.8)) : new THREE.MeshLambertMaterial({ color: 0x8a8090 });
    const zl = R - 3;
    for (const x of [-1.6, 1.6]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.55, 3.8, 0.55), pedra); p.position.set(x, 1.9, zl); p.castShadow = true; g.add(p); }
    const t = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.55, 0.65), pedra); t.position.set(0, 3.8, zl); g.add(t);
    S.luz = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 3.4), new THREE.MeshBasicMaterial({ color: C.cor, transparent: true, opacity: 0.6, toneMapped: false, side: THREE.DoubleSide })); S.luz.position.set(0, 1.7, zl - 0.1); g.add(S.luz);
    S.saidaIn = { x: S.M.x, z: S.M.z + zl + 0.5 };
  }
  const CENA = {
    cprisao(S) {   /* correntes que descem do nada, gaiolas e pedras soltas flutuando no vazio */
      const { g } = S, ferro = new THREE.MeshPhongMaterial({ color: 0x5a6a8a, specular: 0x9ab0ff, shininess: 50 }), elos = [];
      for (let k = 0; k < 18; k++) { const [x, z] = lugarLivre(R - 6); ob(S, x, z, 0.7); for (let j = 0; j < 34; j++) elos.push([x, 0.3 + j * 0.62, z, j % 2 ? Math.PI / 2 : 0]); }
      g.add(instancias(new THREE.TorusGeometry(0.32, 0.08, 6, 14), ferro, elos));
      const gaiola = new THREE.MeshPhongMaterial({ color: 0x3a4460, specular: 0x6a80c0 }), barras = [];
      for (let k = 0; k < 7; k++) { const [x, z] = lugarLivre(R - 8, 14), y = 6 + Math.random() * 6; for (let b = 0; b < 10; b++) { const a = b / 10 * TAU; barras.push([x + Math.sin(a) * 1.1, y, z + Math.cos(a) * 1.1]); } elos.length = 0; }
      g.add(instancias(new THREE.CylinderGeometry(0.05, 0.05, 2.6, 5), gaiola, barras));
      const ilhas = []; for (let k = 0; k < 40; k++) { const a = Math.random() * TAU, r = R + 8 + Math.random() * 50; ilhas.push([Math.sin(a) * r, -6 + Math.random() * 30, Math.cos(a) * r, Math.random() * 3, 2 + Math.random() * 5, 1 + Math.random() * 2, 2 + Math.random() * 5]); }
      g.add(instancias(new THREE.DodecahedronGeometry(1, 0), new THREE.MeshLambertMaterial({ color: 0x1a2038 }), ilhas, false));
      S.anima = t => { };
    },
    cespinhos(S) {   /* templos de pedra, espinhos negros em feixes de três e as estátuas que piscam */
      const { g } = S, pedra = typeof PM === 'function' ? PM('pedra.jpg', [2, 2], new THREE.Color(0.8, 0.72, 0.68)) : new THREE.MeshLambertMaterial({ color: 0x8a7a70 }), telha = new THREE.MeshLambertMaterial({ color: 0x5a1a1a });
      const casas = [], tetos = [];
      for (let k = 0; k < 16; k++) { const a = k / 16 * TAU + 0.1, r = R - 7, w = 5 + Math.random() * 3, h = 5 + Math.random() * 5, x = Math.sin(a) * r, z = Math.cos(a) * r; if (Math.hypot(x, z - (R - 8)) < 14) continue; casas.push([x, h / 2, z, a, w, h, w]); tetos.push([x, h + 2, z, a + Math.PI / 4, w * 0.78, 4, w * 0.78]); ob(S, x, z, w * 0.62); }
      g.add(instancias(new THREE.BoxGeometry(1, 1, 1), pedra, casas)); g.add(instancias(new THREE.ConeGeometry(1, 1, 4), telha, tetos));
      const espinho = new THREE.MeshPhongMaterial({ color: 0x1a0a0e, specular: 0x8a2a3a, shininess: 60 }), esp = [];
      for (let k = 0; k < 22; k++) { const [x, z] = lugarLivre(R - 12, 10); ob(S, x, z, 1.1); for (const s of [-1, 0, 1]) esp.push([x + s * 0.5, 1.6 + (s ? 0 : 0.6), z, 0, 0.35, 3.2 + (s ? 0 : 1.2), 0.35, 0, -s * 0.35]); }
      g.add(instancias(new THREE.ConeGeometry(1, 1, 6), espinho, esp));
      /* altar no meio com o livro que se abre sozinho */
      const alt = new THREE.Mesh(new THREE.BoxGeometry(3, 1.1, 2), pedra); alt.position.y = 0.55; g.add(alt); ob(S, 0, 0, 1.9);
      const livro = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.12, 1), new THREE.MeshLambertMaterial({ color: 0xf0e8d0, emissive: 0x3a2a10 })); livro.position.y = 1.2; g.add(livro);
      const luz = new THREE.Mesh(new THREE.PlaneGeometry(3, 3), new THREE.MeshBasicMaterial({ map: brilhoTex, color: 0xffd080, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); luz.position.y = 2.2; g.add(luz); S.olha = luz;
      const pl = new THREE.PointLight(0xff9a50, 1.2, 30, 1.5); pl.position.set(0, 4, 0); g.add(pl);
      S.anima = t => { if (S.olha) S.olha.quaternion.copy(camera.quaternion); };
    },
    cbiblio(S) {   /* corredores de estantes em anéis, livros voando em roda e velas */
      const { g } = S, madeira = new THREE.MeshLambertMaterial({ color: 0x5a3a22 });
      const lombos = tex(256, 256, (x, w, h) => { x.fillStyle = '#2a1a10'; x.fillRect(0, 0, w, h); for (let r = 0; r < 4; r++) { let cx = 4; while (cx < w - 4) { const bw = 8 + Math.random() * 14, cs = ['#7a2a1a', '#2a4a6a', '#3a5a2a', '#6a5a2a', '#4a2a5a', '#8a6a3a']; x.fillStyle = cs[Math.floor(Math.random() * cs.length)]; x.fillRect(cx, r * 64 + 8, bw - 2, 52 - Math.random() * 10); x.fillStyle = 'rgba(255,220,140,.35)'; x.fillRect(cx + 1, r * 64 + 16, bw - 4, 2); cx += bw; } x.fillStyle = '#3a2414'; x.fillRect(0, r * 64 + 60, w, 6); } });
      const est = new THREE.MeshLambertMaterial({ map: lombos }), estantes = [];
      for (const [rr, n, gap] of [[20, 14, 2], [34, 22, 3], [48, 30, 4]]) for (let k = 0; k < n; k++) { if (k % (n / gap | 0) === 0) continue; const a = k / n * TAU, x = Math.sin(a) * rr, z = Math.cos(a) * rr, comp = rr * TAU / n * 0.86; if (Math.hypot(x, z - (R - 8)) < 10) continue; estantes.push([x, 2.6, z, a + Math.PI / 2, comp, 5.2, 1]); for (let s = -1; s <= 1; s++) ob(S, x + Math.cos(a) * s * comp / 3, z - Math.sin(a) * s * comp / 3, 0.9); }
      g.add(instancias(new THREE.BoxGeometry(1, 1, 1), [madeira, madeira, madeira, madeira, est, est], estantes));
      const voando = new THREE.Group(); g.add(voando); const capa = new THREE.MeshLambertMaterial({ color: 0x7a2a1a }), lv = [];
      for (let k = 0; k < 60; k++) { const a = Math.random() * TAU, r = 6 + Math.random() * (R - 10); lv.push([Math.sin(a) * r, 5 + Math.random() * 9, Math.cos(a) * r, Math.random() * TAU, 1, 1, 1, Math.random(), Math.random()]); }
      voando.add(instancias(new THREE.BoxGeometry(0.7, 0.12, 0.5), capa, lv, false));
      const vela = new THREE.MeshBasicMaterial({ map: brilhoTex, color: 0xffb060, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }), vs = [];
      for (let k = 0; k < 40; k++) { const a = Math.random() * TAU, r = 8 + Math.random() * (R - 12); vs.push(new THREE.Vector3(Math.sin(a) * r, 5.6, Math.cos(a) * r)); }
      const pts = new THREE.Points(new THREE.BufferGeometry().setFromPoints(vs), new THREE.PointsMaterial({ size: 1.2, map: brilhoTex, color: 0xffb060, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); g.add(pts);
      for (const [x, z] of [[0, 0], [-26, -20], [26, -20]]) { const pl = new THREE.PointLight(0xffb060, 0.9, 34, 1.6); pl.position.set(x, 6, z); g.add(pl); }
      S.anima = t => { voando.rotation.y = t * 0.05; voando.position.y = Math.sin(t * 0.6) * 0.4; };
    },
    cestrada(S) {   /* estrada de estrelas atravessando, torres soltas no céu e a estátua do rei na praça */
      const { g } = S, est = tex(64, 512, (x, w, h) => { const gr = x.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, 'rgba(160,140,255,0)'); gr.addColorStop(0.5, 'rgba(220,210,255,.85)'); gr.addColorStop(1, 'rgba(160,140,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, w, h); for (let i = 0; i < 160; i++) { x.fillStyle = '#fff'; x.fillRect(Math.random() * w, Math.random() * h, 2, 2); } });
      est.wrapT = THREE.RepeatWrapping; est.repeat.set(1, 6); S.estrada = est;
      for (const ry of [0, Math.PI / 2]) { const e = new THREE.Mesh(new THREE.PlaneGeometry(7, R * 2).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: est, transparent: true, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -1 })); e.rotation.y = ry; e.position.y = 0.05 + ry * 0.01; g.add(e); }
      const torre = new THREE.MeshLambertMaterial({ color: 0x3a3460, emissive: 0x0a0820 }), ts = [];
      for (let k = 0; k < 26; k++) { const a = Math.random() * TAU, r = R + 10 + Math.random() * 40, h = 10 + Math.random() * 22; ts.push([Math.sin(a) * r, 4 + Math.random() * 20, Math.cos(a) * r, a, 4 + Math.random() * 4, h, 4 + Math.random() * 4]); }
      g.add(instancias(new THREE.BoxGeometry(1, 1, 1), torre, ts, false));
      const janela = new THREE.PointsMaterial({ size: 0.6, color: 0xffe0a0, transparent: true, opacity: 0.9 }), jv = [];
      for (const [x, y, z, , w, h, d] of ts) for (let i = 0; i < 8; i++) jv.push(new THREE.Vector3(x + (Math.random() - 0.5) * w, y + (Math.random() - 0.5) * h, z + (Math.random() - 0.5) * d));
      g.add(new THREE.Points(new THREE.BufferGeometry().setFromPoints(jv), janela));
      const sv = []; for (let i = 0; i < 700; i++) { const a = Math.random() * TAU, b = Math.random() * 1.3, r = R + 80; sv.push(new THREE.Vector3(Math.sin(a) * Math.cos(b) * r, Math.sin(b) * r, Math.cos(a) * Math.cos(b) * r)); }
      g.add(new THREE.Points(new THREE.BufferGeometry().setFromPoints(sv), new THREE.PointsMaterial({ size: 1.6, map: brilhoTex, color: 0xffffff, transparent: true, depthWrite: false, fog: false })));
      /* estátua do Rei do Último Mundo (o livro: "era ele, o Kravenox do trono") */
      const pedra = new THREE.MeshLambertMaterial({ color: 0x8a8aa0 }), est2 = new THREE.Group(); est2.position.set(0, 0, -14); g.add(est2); ob(S, 0, -14, 2.4);
      const pe = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.6, 1.4, 16), pedra); pe.position.y = 0.7; est2.add(pe);
      const corpo = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 1.2, 3.6, 10), pedra); corpo.position.y = 3.2; est2.add(corpo);
      const cab = new THREE.Mesh(new THREE.SphereGeometry(0.7, 12, 10), pedra); cab.position.y = 5.5; est2.add(cab);
      for (let k = 0; k < 7; k++) { const e = new THREE.Mesh(new THREE.ConeGeometry(0.16, 1.1, 6), pedra); const a = -1.2 + k * 0.4; e.position.set(Math.sin(a) * 0.6, 6.1 + Math.cos(a) * 0.3, 0); e.rotation.z = -a * 0.8; est2.add(e); }
      const pl = new THREE.PointLight(0xb0a0ff, 1.0, 40, 1.5); pl.position.set(0, 8, -10); g.add(pl);
      S.anima = t => { if (S.estrada) S.estrada.offset.y = -t * 0.15; };
    },
    csemnome(S) {   /* campo branco cheio de portas soltas (sem parede nenhuma) e folhas em branco no ar */
      const { g } = S, bat = new THREE.MeshLambertMaterial({ color: 0x6a5a48 }), folha = new THREE.MeshLambertMaterial({ color: 0xb89a70 }), b1 = [], b2 = [], fs = [];
      for (let k = 0; k < 30; k++) { const [x, z] = lugarLivre(R - 6, 10), a = Math.random() * TAU, c = Math.cos(a), s = Math.sin(a); ob(S, x, z, 1.1);
        for (const d of [-0.75, 0.75]) b1.push([x + c * d, 1.4, z - s * d, a, 0.2, 2.8, 0.26]); b1.push([x, 2.9, z, a, 1.7, 0.2, 0.26]);
        const ab = Math.random() * 1.4; b2.push([x - c * 0.65 + Math.cos(a + ab) * 0.65, 1.35, z + s * 0.65 - Math.sin(a + ab) * 0.65, a + ab, 1.28, 2.7, 0.1]); }
      g.add(instancias(new THREE.BoxGeometry(1, 1, 1), bat, b1)); g.add(instancias(new THREE.BoxGeometry(1, 1, 1), folha, b2));
      const luzPorta = []; for (const [x, , z] of b2) luzPorta.push(new THREE.Vector3(x, 1.4, z));
      g.add(new THREE.Points(new THREE.BufferGeometry().setFromPoints(luzPorta), new THREE.PointsMaterial({ size: 3, map: brilhoTex, color: 0xa0e8ff, transparent: true, opacity: 0.6, depthWrite: false, blending: THREE.AdditiveBlending })));
      const papel = new THREE.Group(); g.add(papel);
      for (let k = 0; k < 50; k++) { const a = Math.random() * TAU, r = 4 + Math.random() * (R - 8); fs.push([Math.sin(a) * r, 3 + Math.random() * 10, Math.cos(a) * r, Math.random() * TAU, 1, 1, 1, Math.random(), Math.random()]); }
      papel.add(instancias(new THREE.PlaneGeometry(0.5, 0.7), new THREE.MeshLambertMaterial({ color: 0xffffff, side: THREE.DoubleSide }), fs, false));
      S.anima = t => { papel.rotation.y = -t * 0.03; papel.position.y = Math.sin(t * 0.5) * 0.5; };
    },
  };

  // ---------------- monstros: aparecem quando você entra, renascem enquanto você está lá
  const QUANTOS = 34, RENASCE = 10, CHEFE_VOLTA = 480;
  const meus = S => mobs.filter(m => !m.dead && m.capS === S);
  function poe(S, tipo, x, z) {
    const m = spawnMob(tipo, null, { x: S.M.x + x, z: S.M.z + z }); m.noRespawn = true; m.capS = S;
    m.aoMorrer = mb => { if (mb.chefe) S.chefeT = time + CHEFE_VOLTA; else S.fila.push({ t: time + RENASCE, tipo: mb.type }); };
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
  function limpar(S) {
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
      if (!dentro) { if (estava) { estava = false; limpar(S); } return; }
      if (!S.feito) montar(S);
      if (!estava) { estava = true; povoar(S); }
      if (S.anima) S.anima(time);
      /* quem morreu volta depois de um tempo, num lugar longe de você */
      for (let i = S.fila.length - 1; i >= 0; i--) if (S.fila[i].t <= time) { const p = pontoMob(S); if (p) { poe(S, S.fila[i].tipo, p[0], p[1]); S.fila.splice(i, 1); } }
      if (S.chefeT && S.chefeT <= time && !meus(S).some(m => m.chefe)) { S.chefeT = 0; const m = poe(S, C.tipoChefe, 0, -R * 0.45); m.chefe = true; log(`📖 <b>${C.chefe[0]}</b> voltou ao ${C.nome}.`, 'gold'); }
      /* saída */
      S.leaveT -= dt; if (S.luz) S.luz.material.opacity = 0.45 + Math.sin(time * 2) * 0.15;
      const d = Math.hypot(P.x - S.saidaIn.x, P.z - S.saidaIn.z); if (d > 4) S.armada = true;
      if (S.leaveT <= 0 && S.armada && !P.dead && d < 1.6) sair(S, `📖 Você fechou o Capítulo ${C.rom}.`);
    }
    function minimap(mg) {
      const W = mg.canvas.width, H = mg.canvas.height, s = Math.min(W, H) / (2 * R + 6), cx = W / 2, cz = H / 2;
      mg.fillStyle = C.ceu[0]; mg.fillRect(0, 0, W, H); mg.strokeStyle = C.css; mg.lineWidth = 2; mg.beginPath(); mg.arc(cx, cz, R * s, 0, TAU); mg.stroke();
      for (const m of meus(S)) { mg.fillStyle = m.chefe ? '#ffd040' : '#ff6060'; mg.beginPath(); mg.arc(cx + (m.x - S.M.x) * s, cz + (m.z - S.M.z) * s, m.chefe ? 4.5 : 2.5, 0, TAU); mg.fill(); }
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
    if (typeof Audio8 !== 'undefined') Audio8.sfx('warp');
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
      fala: eu => `📖 <b>Bem-vindo, ${eu}.</b> Eu guardo os capítulos do segundo livro, <i>O Reino da Escolha</i>. Cada capítulo é um lugar onde Kravenox e Thornox passaram, e os monstros de lá não acabam nunca: é onde se caça do <b>nível 200 ao 300</b>.<br><br>${CAP.map(C => `${P.lv >= Math.min(C.lv, lvMax()) ? '🔓' : '🔒'} <b>Cap. ${C.rom} · ${C.nome}</b> <small>Nv ${C.lv}–${C.topo}</small>`).join('<br>')}<br><br><small>Ninguém divide os monstros com você aqui: o capítulo é só seu (o grupo divide o XP como sempre). Os bichos voltam ${RENASCE} s depois de cair e o chefe de cada capítulo, a cada ${CHEFE_VOLTA / 60} min.</small>`,
      ops: () => CAP.map(C => P.lv >= Math.min(C.lv, lvMax())
        ? { label: `📖 Cap. ${C.rom} · ${C.nome} (Nv ${C.lv}–${C.topo})`, fn: () => entrar(SALAS[C.i]) }
        : { label: `🔒 Cap. ${C.rom} · ${C.nome} · nível ${C.lv}`, fn: () => { log(`📖 O Capítulo ${C.rom} pede <b>nível ${C.lv}</b>.`, 'bad'); return true; } }) },
  };
  return { DG, PREG, CAP, SALAS, entrar: i => entrar(SALAS[i]), vida, dano, xpDe };
})();
