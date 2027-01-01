// =====================================================================
//  🏰 Castelo da Guilda e as Brincadeiras das 21h (ideia do Rone, inspirada no Ragnarok Origin).
//  - No painel 🛡️ Guilda → "Entrar no castelo": vai para o saguão do castelo. Cada guilda só vê os
//    próprios membros lá dentro (os estandartes têm o emblema e a sigla da sua guilda).
//  - De segunda a sexta, das 21h às 21h30, acontece uma brincadeira no saguão (sábado às 20h já desce o
//    Primeiro Silêncio, no topo da Torre, e domingo às 18h tem a Guerra de Guildas):
//      seg: ⚔️ Caçada no Saguão (ondas de invasores; a cada 5, um capitão)
//      ter: 🐉 Chefe da Guilda (um chefe só para a guilda inteira; fica até 21h30)
//    O Bobo da Corte joga jokenpô a qualquer hora (NPC, não é mais brincadeira: pedido do Rone)
//      qua: 🎁 Baús Escondidos (baús pelo saguão; cuidado, alguns são mímicos!)
//      qui: 🗡️ Duelo da Guilda (PvP em rodadas de 5 min; quem cai volta no saguão)
//      sex: 🎯 Desafio dos Bonecos (um boneco acende por vez: correr até ele e bater até a luz quebrar)
//    Os pontos dão prêmios e também viram XP para a guilda.
// =====================================================================
'use strict';
const Castelo = (() => {
  // K: o castelo inteiro (paredes, móveis, salas, rotas) fica K vezes maior, inclusive a altura; as pessoas continuam do mesmo
  // tamanho. Pedido do Rone: "muito, mas muito maior, para a gente poder correr dentro dele na hora das brincadeiras" (27/11)
  const K = 2.4;
  const C = CASTELO, R = C.r, INI = 21 * 60, DUR = 30;               // 21:00 às 21:30 (minutos do dia) — passou das 20h para as 21h (pedido do Rone, 26/11)
  ZONES.castelo = { name: 'Castelo da Guilda', music: 'm_castelo' };
  // cada dia uma brincadeira DIFERENTE (pedido do Rone: tinha repetida)
  const TIPOS = { 1: 'monstros', 2: 'chefe', 3: 'baus', 4: 'pvp', 5: 'bonecos' };
  const NOME = { monstros: '⚔️ Caçada no Saguão', chefe: '🐉 Chefe da Guilda', baus: '🎁 Baús Escondidos', pvp: '🗡️ Duelo da Guilda (PvP)', bonecos: '🎯 Desafio dos Bonecos' };
  const DESC = { monstros: 'invasores entram no castelo em ondas: cada onda vencida vale 1 ponto, e a cada 5 vem o Capitão dos Invasores, que vale 3', chefe: 'o Campeão Sombrio invade o saguão às 21h e fica até 21h30, um só por noite. A guilda inteira enfrenta o mesmo chefe, cada um no seu nível: cada pedaço da vida que cai enquanto você luta vale ponto, e a queda vale 12. Quem ajudou leva 3 Emblemas do Campeão e concorre às peças do conjunto; a Carta do Campeão Sombrio é uma só por vitória, na sorte',
    baus: 'sempre há 6 baús escondidos pelas salas, e cada um que se abre faz nascer outro. Baú vale 2 pontos, baú nobre vale 4, e o mímico morde, mas vale 3',
    pvp: 'duelo entre os membros dentro do castelo, com todos iguais (nível 100, mesmos atributos, sem equipamento, habilidades no nível 10). São 3 rodadas (21h00, 21h10 e 21h20): 2 minutos para arrumar a barra, depois 5 de luta. Cada derrubada vale 2 pontos, e lutar a rodada inteira também vale 2. Sozinho, você duela com as Armaduras Vivas do arsenal', bonecos: 'um boneco do arsenal acende por vez: corra até ele e bata até a luz quebrar. Cada um vale 1 ponto, e o boneco MVP vale 3' };
  /* o desenho de cada brincadeira (agenda, painel da guilda, anúncio e placar) */
  const IMG = { monstros: 'ic_caveira', chefe: 'icones/elmo_campeao', baus: 'icones/an_bau', pvp: 'ic_espadas', bonecos: 'ic_boneco' };
  const semEmoji = t => String(t).replace(/^[^\p{L}\d]+/u, ''), maiuscula = t => t[0].toUpperCase() + t.slice(1);
  const DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
  let forcado = null;   // só para teste: Castelo._forcar('baus')
  function agora() { if (forcado) return { tipo: forcado, ativo: true, falta: 0, resta: 30, dia: new Date().toLocaleDateString('pt-BR') }; const d = new Date(), min = d.getHours() * 60 + d.getMinutes(), tipo = TIPOS[d.getDay()] || null; return { tipo, ativo: !!tipo && min >= INI && min < INI + DUR, falta: (INI - min), resta: INI + DUR - min, dia: d.toLocaleDateString('pt-BR') }; }
  /* para a Agenda (agenda.js): as brincadeiras entre dois instantes */
  function ocasioes(a, b) { const L = []; for (const d = new Date(a); d.setHours(0, 0, 0, 0), +d < b; d.setDate(d.getDate() + 1)) { const tipo = TIPOS[d.getDay()], t = new Date(d); t.setMinutes(INI); if (tipo && +t < b && +t + DUR * 60e3 > a) L.push({ t0: +t, t1: +t + DUR * 60e3, tipo }); } return L; }
  const E = () => { const a = agora(); if (!P.gEv || P.gEv.dia !== a.dia) P.gEv = { dia: a.dia, pts: 0, prem: 0, jk: 0, seq: 0, baus: [] }; return P.gEv; };
  const dentro = () => inTower(P.z) && zoneOf(P.x, P.z) === 'castelo';

  // ---------------- o castelo (vários cômodos; pedido do Rone: maior, com salas e gente andando,
  // e com mais acabamento: pedra com rejunte, madeira, tapetes e tapeçarias desenhados, vitrais, lustres)
  // Planta (x para o leste, z para o sul; o centro do castelo é o meio do saguão):
  //   Biblioteca (norte, atrás do trono) · Arsenal (oeste) · SAGUÃO · Banquete (leste) · Vestíbulo (sul, com a saída)
  const g = new THREE.Group(); g.position.set(C.x, 0, C.z); g.scale.setScalar(K); g.visible = false; scene.add(g);
  const SALAS = { saguao: [-11, 11, -9, 9], vest: [-6, 6, 9, 19], arsenal: [-25, -11, -7, 7], banquete: [11, 25, -7, 7], biblio: [-8, 8, -22, -9] };
  const PORTAS = [['x', -11, 0, 3.8], ['x', 11, 0, 3.8], ['z', 9, 0, 4.2], ['z', -9, 5.5, 3.4]];   // portas mais largas   // eixo, posição, centro, largura (a da biblioteca fica ao lado do trono)
  const tex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
  const L = (c, o = {}) => new THREE.MeshLambertMaterial({ color: c, ...o }), PH = (c, e = 0, sh = 60) => new THREE.MeshPhongMaterial({ color: c, emissive: e, shininess: sh });
  const ouro = PH(0xd9a63a, 0x2a1800, 90), ferro = PH(0x4a4a52, 0, 50);
  const madeira = c => PM('madeira.jpg', [1, 1], new THREE.Color(c));

  const box = (w, h, d, mat, x, y, z, par = g, ry = 0) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); o.position.set(x, y, z); o.rotation.y = ry; o.castShadow = o.receiveShadow = true; par.add(o); return o; };
  const ob = (x, z, r) => addOb(C.x + K * x, C.z + K * z, r * K);
  // 🪑 móveis em TAMANHO DE GENTE (pedido do Rone: "aumentou o lugar mas aumentou os móveis também"): o castelo é K vezes
  // maior, mas mesas, cadeiras, estantes e bonecos ficam do tamanho certo para o personagem (ESC metros por unidade)
  const ESC = 1.2;
  const nat = (x, z, ry = 0, esc = ESC) => { const o = new THREE.Group(); o.position.set(x, 0, z); o.rotation.y = ry; o.scale.setScalar(esc / K); g.add(o); return o; };
  const obN = (x, z, r) => addOb(C.x + K * x, C.z + K * z, r);
  /* peças do ateliê (moveis3d.js) no espaço do castelo; esc: tamanho dentro dele (1 = ampliada junto com o castelo) */
  const p3 = (tipo, x, y, z, ry = 0, ...r) => { const m = Moveis3D.pecaL(tipo, ...r); m.position.set(x, y, z); m.rotation.y = ry; g.add(m); return m; };
  const p3n = (tipo, x, z, ry = 0, esc = ESC, ...r) => { const o = nat(x, z, ry, esc), m = Moveis3D.pecaL(tipo, ...r); o.add(m); return m; };
  let mapaMundoMat = null;   // o mapa do mundo desenhado na mesa do banquete (feito na 1ª entrada, para não atrasar o começo do jogo)
  const tapete = (w, d, x, z, cor) => d > w ? p3('tapete', x, 0.03, z, Math.PI / 2, cor, d, w) : p3('tapete', x, 0.03, z, 0, cor, w, d);
  // paredes: aqui só a planta e o que é sólido; o desenho (castelo_pecas.js) é feito na primeira visita, em monta()
  const colunas = [], LINHAS = [], MUROS = [];
  function parede(x0, z0, x1, z1) {
    const len = Math.hypot(x1 - x0, z1 - z0); MUROS.push([x0, z0, x1, z1]);
    for (let t = 0.3; t <= len - 0.3; t += 0.7) ob(x0 + (x1 - x0) * t / len, z0 + (z1 - z0) * t / len, 0.45);   // (antes a ponta da parede comia a porta e o pessoal enroscava)
  }
  // contorno de uma sala com os vãos das portas
  function sala([x0, x1, z0, z1]) {
    const lados = [['z', z0, x0, x1], ['z', z1, x0, x1], ['x', x0, z0, z1], ['x', x1, z0, z1]];
    for (const [eixo, pos, a, b2] of lados) {
      const vaos = PORTAS.filter(p => p[0] === eixo && Math.abs(p[1] - pos) < 0.01 && p[2] > a && p[2] < b2).map(p => [p[2] - p[3] / 2, p[2] + p[3] / 2]).sort((u, v) => u[0] - v[0]);
      let ini = a; for (const [v0, v1] of vaos) { if (v0 > ini) eixo === 'z' ? parede(ini, pos, v0, pos) : parede(pos, ini, pos, v0); ini = v1; }
      if (b2 > ini) eixo === 'z' ? parede(ini, pos, b2, pos) : parede(pos, ini, pos, b2);
    }
  }
  const feitas = new Set(); const paredeUnica = (k, fn) => { if (!feitas.has(k)) { feitas.add(k); fn(); } };
  // pisos e tetos de cada sala
  for (const [k, [x0, x1, z0, z1]] of Object.entries(SALAS)) {
    const w = x1 - x0, d = z1 - z0, [cor, jeito] = { saguao: [0x7a6a58, 'real'], vest: [0x8a7c6a, 'pedra'], arsenal: [0x77706a, 'pedra'], banquete: [0x8a5c38, 'pisoTabuas'], biblio: [0x6a4630, 'pisoTabuas'] }[k]; jeito === 'real' || jeito === 'pisoTabuas' ? p3(jeito === 'real' ? 'pisoReal' : jeito, (x0 + x1) / 2, 0, (z0 + z1) / 2, 0, cor, w, d) : p3('pisoSalao', (x0 + x1) / 2, 0, (z0 + z1) / 2, 0, cor, w, d, jeito);
    // sem teto nem vigas: a câmera fica de longe, por cima, como numa casa de bonecas (pedido do Rone: a câmera presa na sala atrapalhava a luta)
  }
  // paredes (cada parede compartilhada só uma vez)
  sala([-11, 11, -9, 9]);
  for (const [k, r] of Object.entries(SALAS)) if (k !== 'saguao') {
    const [x0, x1, z0, z1] = r;
    for (const [eixo, pos, a, b2] of [['z', z0, x0, x1], ['z', z1, x0, x1], ['x', x0, z0, z1], ['x', x1, z0, z1]]) {
      const encostada = (eixo === 'x' && Math.abs(Math.abs(pos) - 11) < 0.01 && z0 >= -9 && z1 <= 9) || (eixo === 'z' && ((Math.abs(pos - 9) < 0.01 && k === 'vest') || (Math.abs(pos + 9) < 0.01 && k === 'biblio')));
      if (encostada) continue;                                              // essa já é a parede do saguão
      const vaos = PORTAS.filter(p => p[0] === eixo && Math.abs(p[1] - pos) < 0.01).map(p => [p[2] - p[3] / 2, p[2] + p[3] / 2]);
      let ini = a; for (const [v0, v1] of vaos.sort((u, v) => u[0] - v[0])) { if (v0 > ini && v0 < b2) eixo === 'z' ? parede(ini, pos, v0, pos) : parede(pos, ini, pos, v0); ini = Math.max(ini, v1); }
      if (b2 > ini) eixo === 'z' ? parede(ini, pos, b2, pos) : parede(pos, ini, pos, b2);
    }
  }
  // o que vai na frente da parede e atrapalha a passagem: os guardiões, o altar da relíquia
  for (const [k, L] of Object.entries(CasteloPecas.VAOS)) for (const [lado, V] of Object.entries(L)) for (const [a, b, tipo] of V) { const r = tipo === 'N' ? .5 : 0, m = (a + b) / 2, S = SALAS[k], f = .34 + .3; if (r) lado === 'n' ? ob(m, S[2] + f, r) : lado === 's' ? ob(m, S[3] - f, r) : lado === 'o' ? ob(S[0] + f, m, r) : ob(S[1] - f, m, r); if (tipo === 'C') for (const q of [-.8, 0, .8]) ob(S[0] + .7, m + q, .5); }
  { const fora = new THREE.Mesh(new THREE.PlaneGeometry(90, 90).rotateX(-Math.PI / 2), L(0x241c16)); fora.position.y = -0.02; g.add(fora); }   // fora das salas: chão escuro (antes aparecia o vazio preto)
  // ----- SAGUÃO: colunas, tapete até o trono, trono, mesa de guerra, lustres, vitrais e tapeçarias
  for (const x of [-7.5, 7.5]) for (const z of [-5, 0, 5]) { const c = p3('colunas', x, 0, z, 0, 0xd8ccb8, 1); c.scale.set(1.15, 0.94, 1.15); c.userData.bx = new THREE.Box3(new THREE.Vector3(C.x + K * (x - .8), 0, C.z + K * (z - .8)), new THREE.Vector3(C.x + K * (x + .8), 6 * K, C.z + K * (z + .8))); colunas.push(c); ob(x, z, 0.8); }
  tapete(3.2, 17.6, 0, 0, 0x8a1424);   // termina na porta (antes invadia o tapete do vestíbulo e os dois piscavam)
  p3('trono', 0, 0, -7.35, 0, 0xd9a63a); ob(0, -7.6, 1.4);
  { const mesa = nat(5, 2.3);   /* ao lado do tapete: antes ficava no caminho do trono */ mesa.add(Moveis3D.pecaL('mesaRedonda'));
    const mapaT = tex(256, 256, (x, w) => { x.fillStyle = '#d8c8a0'; x.beginPath(); x.arc(128, 128, 126, 0, 7); x.fill(); x.strokeStyle = '#6a4a2a'; x.lineWidth = 3; for (let k = 0; k < 6; k++) { x.beginPath(); x.moveTo(40 + k * 30, 60); x.quadraticCurveTo(128, 30 + k * 30, 210, 90 + k * 18); x.stroke(); } x.fillStyle = '#a8182a'; for (let k = 0; k < 7; k++) { x.beginPath(); x.arc(60 + Math.random() * 140, 60 + Math.random() * 140, 6, 0, 7); x.fill(); } });
    const mp = new THREE.Mesh(new THREE.CircleGeometry(1.5, 28).rotateX(-Math.PI / 2), L(0xffffff, { map: mapaT })); mp.position.y = 1.055; mesa.add(mp);
    obN(5, 2.3, 3.4); }
  // lustres (com velas que brilham)
  const velas = [];
  function lustre(x, z, r = 1.1) { const l = p3('lustreFerro', x, 5, z); l.scale.setScalar(r / 0.85); for (let k = 0; k < 8; k += 2) { const a = k / 8 * Math.PI * 2, f = new THREE.Sprite(new THREE.SpriteMaterial({ map: brilhoT, color: 0xffc060, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); f.position.set(Math.cos(a) * 0.84, 0.34, Math.sin(a) * 0.84); f.scale.setScalar(0.42); l.add(f); velas.push(f); } }
  const brilhoT = tex(64, 64, (x) => { const r = x.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,250,220,1)'); r.addColorStop(0.3, 'rgba(255,190,90,.7)'); r.addColorStop(1, 'rgba(255,120,0,0)'); x.fillStyle = r; x.fillRect(0, 0, 64, 64); });
  lustre(0, -3); lustre(0, 5);
  // estandartes da guilda: nas paredes (vãos B) e nas colunas do saguão, todos com o mesmo desenho
  const bandMat = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, transparent: true, alphaTest: 0.5 }); let bandKey = '';
  /* pano com ondas: lista de [x, y, z, giro, largura, altura], tudo numa malha */
  function panos(L) { const G = [], pos = [], nor = [], uv = [], ind = []; for (const [x, y, z, ry, w, h] of L) { const p = new THREE.PlaneGeometry(w, h, 8, 10), P2 = p.attributes.position, b = pos.length / 3; for (let i = 0; i < P2.count; i++) { const u = P2.getX(i) / w, v = .5 - P2.getY(i) / h; P2.setZ(i, (Math.sin(u * 15) * .045 + Math.sin(u * 7 + v * 3) * .03) * (.35 + v)); } p.computeVertexNormals(); p.rotateY(ry); p.translate(x, y, z); pos.push(...p.attributes.position.array); nor.push(...p.attributes.normal.array); uv.push(...p.attributes.uv.array); for (const k of p.index.array) ind.push(k + b); p.dispose(); } const g2 = new THREE.BufferGeometry(); g2.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g2.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g2.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g2.setIndex(ind); return new THREE.Mesh(g2, bandMat); }
  bandMat.color.set(0x7a0e1c);   /* até o desenho da guilda ficar pronto (antes ficava branco) */
  function estandarte() {
    const G = typeof Guilda !== 'undefined' ? Guilda.info() : null, k = G ? G.emblema + G.sigla : '';
    if (k === bandKey) return; bandKey = k;
    const c = document.createElement('canvas'); c.width = 256; c.height = 512; const x = c.getContext('2d'); x.scale(2, 2);
    const forma = () => { x.beginPath(); x.moveTo(3, 0); x.lineTo(125, 0); x.lineTo(125, 246); x.lineTo(64, 216); x.lineTo(3, 246); x.closePath(); }, gr = x.createLinearGradient(0, 0, 128, 0); [[0, '#5a0a16'], [.2, '#94182a'], [.45, '#7c1020'], [.7, '#a01c30'], [1, '#560914']].forEach(([a, b]) => gr.addColorStop(a, b)); forma(); x.fillStyle = gr; x.fill(); x.save(); forma(); x.clip();
    /* adamascado bem leve, moldura de ouro dupla e a faixa de cima */
    x.fillStyle = 'rgba(255,200,120,.10)'; for (let j = 0; j < 9; j++) for (let i = 0; i < 5; i++) { const X = i * 32 + (j % 2) * 16, Y = 22 + j * 27; for (let k = 0; k < 4; k++) { x.save(); x.translate(X, Y); x.rotate(k * Math.PI / 2); x.beginPath(); x.ellipse(0, -7, 3.4, 7, 0, 0, 7); x.fill(); x.restore(); } }
    x.restore(); x.lineJoin = 'miter'; x.strokeStyle = '#e8b84a'; x.lineWidth = 3.5; x.beginPath(); x.moveTo(11, 20); x.lineTo(117, 20); x.lineTo(117, 229); x.lineTo(64, 203); x.lineTo(11, 229); x.closePath(); x.stroke(); x.strokeStyle = 'rgba(255,226,150,.55)'; x.lineWidth = 1; x.beginPath(); x.moveTo(16, 25); x.lineTo(112, 25); x.lineTo(112, 221); x.lineTo(64, 197); x.lineTo(16, 221); x.closePath(); x.stroke();
    x.fillStyle = '#d9a63a'; x.fillRect(3, 0, 122, 13); x.fillStyle = '#8a5a14'; for (let i = 0; i < 12; i++) x.fillRect(5 + i * 10.4, 4, 6, 5); x.strokeStyle = '#e8b84a'; x.lineWidth = 1.6; for (let i = 0; i < 31; i++) { const X = 4 + i * 4, Y = X < 64 ? 246 - (X - 3) * 30 / 61 : 216 + (X - 64) * 30 / 61; x.beginPath(); x.moveTo(X, Y - 1); x.lineTo(X, Y + 9); x.stroke(); }
    x.fillStyle = 'rgba(20,0,4,.35)'; x.beginPath(); x.arc(64, 80, 41, 0, 7); x.fill(); x.strokeStyle = '#e8b84a'; x.lineWidth = 2.5; x.beginPath(); x.arc(64, 80, 41, 0, 7); x.stroke();
    x.textAlign = 'center'; Brasoes.pinta(x, G ? G.emblema : '🛡️', 32, 48, 64); x.lineWidth = 5; x.strokeStyle = '#3a040c'; x.fillStyle = '#ffe080'; const sg = G ? G.sigla : ''; x.font = 'bold ' + (sg.length > 4 ? 25 : 34) + 'px Georgia'; x.strokeText(sg, 64, 166); x.fillText(sg, 64, 166);
    const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; if (bandMat.map) bandMat.map.dispose(); bandMat.map = t; bandMat.color.set(0xffffff); bandMat.needsUpdate = true;
  }
  // tochas nas paredes (fogo de sprite)
  const fogoT = tex(64, 64, (x) => { const r = x.createRadialGradient(32, 40, 2, 32, 36, 30); r.addColorStop(0, 'rgba(255,250,200,1)'); r.addColorStop(0.35, 'rgba(255,170,60,.9)'); r.addColorStop(1, 'rgba(255,60,0,0)'); x.fillStyle = r; x.fillRect(0, 0, 64, 64); });
  g.userData.fogos = [];
  function tocha(x, z, ry) { const t = new THREE.Group(); t.position.set(x, 2.6, z); t.rotation.y = ry; g.add(t); t.add(Moveis3D.pecaL('tochaParede')); const f = new THREE.Sprite(new THREE.SpriteMaterial({ map: fogoT, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); f.position.set(0, 0.65, 0.2); f.scale.set(0.6, 0.9, 1); t.add(f); g.userData.fogos.push(f); }
  /* sempre num pilar (a parede de cada sala tem os seus em castelo_pecas.js) */
  for (const s of [-1, 1]) { const V = s < 0 ? Math.PI / 2 : -Math.PI / 2; for (const z of [-5.45, 5.45]) tocha(s * 10.32, z, V); for (const z of [12.33, 15.67]) tocha(s * 5.32, z, V); for (const z of [-2.33, 2.33]) tocha(s * 24.38, z, V); tocha(s * 7.32, -15.5, V); tocha(s * 18, -6.38, 0); }
  tocha(-3.7, -8.32, 0); tocha(3.42, -8.32, 0);
  // ----- ARSENAL (oeste): armaduras, suportes de lanças e espadas, escudos na parede, barris
  for (const z of [-5, -1.6, 1.6, 5]) { p3n('armadura', -22.4, z, Math.PI / 2, 1.35, 0x9aa8c0); obN(-22.4, z, 0.7); }   /* no mesmo lugar do alvo do boneco (BONECOS) */
  for (const x of [-20, -16]) { p3n('lancas', x, -6.5); obN(x, -6.6, 1.5); }
  for (const [x, z] of [[-13, -5.6], [-13.6, -5.1]]) { nat(x, z).add(Casas3D.peca('barril', o => Casas3D.barril(o, 1.15))); obN(x, z, 0.6); }
  tapete(8, 4, -18, 0, 0x24408e);
  // ----- BANQUETE (leste): mesa comprida com toalha, cadeiras, pratos e velas, lareira, barris
  { const m2 = nat(18, 0); m2.add(Moveis3D.pecaL('mesaCastelo')); const mp = new THREE.Mesh(new THREE.PlaneGeometry(2.9, 1.63).rotateX(-Math.PI / 2), L(0xd8c8a0)); mp.position.set(0, 1.1, 0); m2.add(mp); g.userData.mapaMesa = mp; box(3.02, 0.03, 1.75, madeira(0x7a5234), 0, 1.078, 0, m2);   /* 🗺️ mapa do mundo, com moldura, no meio da mesa */
    for (let t = -2; t <= 2; t += 0.5) obN(18 + t, 0, 1.7); }
  { const lr = p3('lareira', 24.05, 0, 0, -Math.PI / 2), f = new THREE.Sprite(new THREE.SpriteMaterial({ map: fogoT, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); f.position.set(0, 0.95, 0.5); f.scale.set(1.3, 1.4, 1); lr.add(f); g.userData.fogos.push(f); ob(24.2, 0, 1.2); }
  p3n('barris', 13.4, -6.2, 0, 1.25, 0x7a4a26); obN(13.1, -6.2, 0.95); obN(13.8, -6.2, 0.95);
  lustre(18, 0, 1.4);
  // ----- BIBLIOTECA (norte): estantes, mesa de estudo, globo, velas

  const estante = (x, z, ry) => p3n('estante', x, z, ry, 1.45, [0x5a3a24, 0x4a2e1c, 0x63402a, 0x523422, 0x5e3c20][Math.abs(Math.round(x * 3 + z * 5)) % 5]);   /* cada cor traz os livros em outra ordem */
  // (pedido do Rone: "na biblioteca encha de livros") estantes nas três paredes, livros empilhados e mesas de leitura
  for (let x = -6.2; x <= 6.3; x += 1.78) { estante(x, -21.6, 0); obN(x, -21.6, 1.3); }
  for (let z = -19.8; z <= -10.5; z += 1.78) { estante(-7.6, z, Math.PI / 2); obN(-7.6, z, 1.3); }
  for (let z = -19.8; z <= -13; z += 1.78) { estante(7.6, z, -Math.PI / 2); obN(7.6, z, 1.3); }
  { const pilha = (x, z, n) => p3n('pilhaChao', x, z, 0, 1.25, 0, n);
    for (const [x, z, n] of [[-5.6, -19.6, 7], [-5.2, -19.9, 4], [5.4, -19.6, 6], [6.2, -11.8, 5], [-6.4, -11.2, 8], [-6.1, -10.9, 3]]) pilha(x, z, n); }
  for (const [mx, mz] of [[-1, -15.5], [2.5, -12.4], [-5.2, -15.8]]) { p3n('mesaleitura', mx, mz, 0, 1.2, 0x6a4630); obN(mx, mz, 1.7); }
  // (o globo azul num pino foi tirado: pedido do Rone)
  tapete(6, 4, 0, -16, 0x4a2f6a);
  if (typeof Livros !== 'undefined') { Livros.pulpito(nat(4.4, -17.6, -0.5)); obN(4.4, -17.6, 0.6); Livros.ponto(C.x + K * 4.4, C.z + K * -17.6, () => dentro()); }   // 📚 os dois livros de verdade (pedido do Rone)
  lustre(0, -15.5, 1);
  // ----- VESTÍBULO (sul): bancos, armaduras de guarda, o quadro das brincadeiras e o portal de saída
  for (const x of [-4.9, 4.9]) { p3n('bancoSala', x, 13.75, x > 0 ? -Math.PI / 2 : Math.PI / 2, 1.5); ob(x, 13, 0.6); ob(x, 14.5, 0.6); }
  tapete(3, 9, 0, 14, 0x8a1424);
  const SAIDA_IN = { x: C.x, z: C.z + K * 18.2 };
  const portal = new THREE.Mesh(new THREE.PlaneGeometry(3, 3.8), new THREE.MeshBasicMaterial({ color: 0xfff0c0, transparent: true, opacity: 0.55, toneMapped: false, side: THREE.FrontSide, depthWrite: false })); portal.rotation.y = Math.PI;   /* só se vê de dentro (de fora deixava o personagem 'fantasma') */ portal.position.set(0, 1.9, 18.75); g.add(portal);
  const QUADRO = { x: C.x - K * 4.6, z: C.z + K * 10.4 };
  const quadroMat = new THREE.MeshBasicMaterial({ toneMapped: false, side: THREE.DoubleSide });
  { const q = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.8), quadroMat); q.position.set(-4.6, 1.9, 9.46); g.add(q); box(2.8, 2, 0.12, madeira(0x6a4a2a), -4.6, 1.9, 9.36); }   // encostada na parede
  let quadroKey = '';
  function quadro() {
    const a = agora(), k = a.tipo + a.ativo + new Date().getDay(); if (k === quadroKey) return; quadroKey = k;
    const c = document.createElement('canvas'); c.width = 1024; c.height = 704; const x = c.getContext('2d'); x.scale(2, 2);   // o dobro de resolução (estava desfocada)
    x.fillStyle = '#2a2018'; x.fillRect(0, 0, 512, 352); x.strokeStyle = '#d9a63a'; x.lineWidth = 8; x.strokeRect(4, 4, 504, 344);
    x.fillStyle = '#ffd860'; x.font = 'bold 30px Georgia'; x.textAlign = 'center'; x.fillText('Brincadeiras das 21h', 256, 46); x.font = '22px Georgia'; x.textAlign = 'left';
    const hoje = new Date().getDay();
    [1, 2, 3, 4, 5].forEach((d, i) => { x.fillStyle = d === hoje ? '#7dff6a' : '#f0e2c0'; x.fillText(`${DIAS[d].padEnd(8)} ${NOME[TIPOS[d]]}`, 26, 92 + i * 40); });
    x.fillStyle = '#b0a080'; x.font = '18px Georgia'; x.fillText('dom. 18h: Guerra de Guildas · sáb. 20h: Primeiro Silêncio', 26, 316);
    const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; if (quadroMat.map) quadroMat.map.dispose(); quadroMat.map = t; quadroMat.needsUpdate = true;
  }
  // luzes (só acesas com você lá dentro: o castelo inteiro some quando você sai)
  for (const [x, z, c, i] of [[0, 0, 0xffd8a0, 1.2], [-18, 0, 0xc8d8ff, 0.9], [18, 0, 0xffb070, 1.1], [0, -15.5, 0xffe0b0, 1], [0, 14, 0xffd8a0, 0.9]]) { const l = new LuzP(c, i, 30); l.position.set(x, 5, z); g.add(l); }
  // candelabros em pé: dos dois lados do trono e da porta, e no vestíbulo
  for (const [x, z] of [[-2.9, -6.2], [2.9, -6.2], [-2.7, 8.1], [2.7, 8.1], [-2.6, 10.2], [2.6, 10.2]]) { p3n('candelabro', x, z); obN(x, z, 0.45); const f = new THREE.Sprite(new THREE.SpriteMaterial({ map: brilhoT, color: 0xffc060, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); f.position.set(x, .92, z); f.scale.set(1.1, .8, 1); g.add(f); velas.push(f); }
  // ----- o desenho das paredes, portas, estandartes e da luz dos vitrais: feito quando o castelo aparece pela primeira vez
  let montado = false;
  function monta() {
    if (montado) return; montado = true; const Q = CasteloPecas, PI = Math.PI, linha = (eixo, pos, a, b) => { let L = LINHAS.find(l => l.eixo === eixo && Math.abs(l.pos - pos) < .01 && a < l.b + 4.4 && b > l.a - 4.4); if (!L) LINHAS.push(L = { eixo, pos, a, b, pecas: [] }); L.a = Math.min(L.a, a); L.b = Math.max(L.b, b); return L; };   /* pedaços da mesma parede, com a porta no meio, somem juntos */
    const luzes = [];   /* [x, z, para dentro x, z, cor] de cada vitral */
    for (const [x0, z0, x1, z1] of MUROS) {
      const eixo = Math.abs(z0 - z1) < .01 ? 'z' : 'x', pos = eixo === 'z' ? z0 : x0, a = eixo === 'z' ? Math.min(x0, x1) : Math.min(z0, z1), b = eixo === 'z' ? Math.max(x0, x1) : Math.max(z0, z1), c = (a + b) / 2, lados = [null, null], faixas = [];
      for (const [k, S] of Object.entries(SALAS)) for (const [q, lado, na, r0, r1] of eixo === 'z' ? [[0, 's', S[3], S[0], S[1]], [1, 'n', S[2], S[0], S[1]]] : [[0, 'o', S[0], S[2], S[3]], [1, 'l', S[1], S[2], S[3]]]) {
        if (Math.abs(na - pos) > .01 || Math.min(b, r1) - Math.max(a, r0) < .05) continue; const V = (Q.VAOS[k][lado] || []).filter(v => v[0] > a - .3 && v[1] < b + .3), u = q ? v => v - c : v => c - v, ab = [u(Math.max(a, r0)), u(Math.min(b, r1))].sort((m, n) => m - n);
        lados[q] = { tema: Q.TEMA[k], a: ab[0], b: ab[1], vaos: V.map(v => [...[u(v[0]), u(v[1])].sort((m, n) => m - n), v[2]]) };
        for (const [p, r, tipo] of V) { const m = (p + r) / 2, d = q ? 1 : -1, [x, z, nx, nz] = eixo === 'z' ? [m, pos + d * .3, 0, d] : [pos - d * -.3 * -1, m, -d, 0]; faixas.push([tipo, x, z, nx, nz, Q.TEMA[k]]); }
      }
      if (!lados[0] && !lados[1]) continue; const w = Q.parede(+(b - a).toFixed(2), lados), L = linha(eixo, pos, a, b); w.rotation.y = eixo === 'z' ? PI / 2 : 0; w.position.set(eixo === 'z' ? c : pos, 0, eixo === 'z' ? pos : c); g.add(w); L.pecas.push(w);
      const B = []; for (const [tipo, x, z, nx, nz, tema] of faixas) { const ry = Math.atan2(nx, nz); if (tipo === 'B') B.push([x + nx * .24, 3.2, z + nz * .24, ry, 1.55, 3.0]); if (tipo === 'J' || tipo === 'F') luzes.push([x, z, nx, nz, tipo === 'F' ? 'armas' : tema, L]); } if (B.length) { const p = panos(B); g.add(p); L.pecas.push(p); }
    }
    const dono = (x, z) => Object.entries(SALAS).find(([, S]) => x > S[0] && x < S[1] && z > S[2] && z < S[3])[0];
    for (const [eixo, pos, c, larg] of PORTAS) { const A = eixo === 'x' ? dono(pos + .5, c) : dono(c, pos - .5), D = eixo === 'x' ? dono(pos - .5, c) : dono(c, pos + .5), m = Q.arco(larg, [[Q.TEMA[A], D], [Q.TEMA[D], A]]), L = linha(eixo, pos, c - larg / 2, c + larg / 2); m.rotation.y = eixo === 'z' ? PI / 2 : 0; m.position.set(eixo === 'z' ? c : pos, 0, eixo === 'z' ? pos : c); g.add(m); L.pecas.push(m); }
    for (const c of colunas) { const s = c.position.x > 0 ? -1 : 1, p = panos([[c.position.x + s * .92, 3.1, c.position.z, s * PI / 2, 1.15, 2.3]]), v = box(.05, .05, 1.35, ouro, c.position.x + s * .92, 4.27, c.position.z), h = box(.55, .05, .05, ouro, c.position.x + s * .62, 4.27, c.position.z); g.add(p); c.userData.extras = [p, v, h]; }
    /* luz colorida: o feixe que desce da janela (some junto com a parede) e a mancha macia no chão (fica) */
    const COR = { nobre: [[1, .30, .25], [1, .78, .35], [.35, .5, 1]], armas: [[.55, .75, 1], [.6, .8, 1], [.5, .7, 1]], festa: [[1, .5, .2], [1, .82, .4], [1, .42, .3]], livros: [[.6, .4, 1], [1, .8, .45], [.4, .65, 1]] }, soma = o => new THREE.MeshBasicMaterial({ transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, fog: false, ...o }), mFeixe = soma({ vertexColors: true, opacity: .8 });
    for (const L of LINHAS) { const pos = [], cor = [], v = (p, c, k) => { pos.push(...p); cor.push(c[0] * k, c[1] * k, c[2] * k); }, quad = (a, b, c, d, k0, k1, k2, k3, C) => { v(a, C, k0); v(b, C, k1); v(c, C, k2); v(a, C, k0); v(c, C, k2); v(d, C, k3); };
      for (const [x, z, nx, nz, tema, dona] of luzes) { if (dona !== L) continue; const lx = nz, lz = -nx, f = tema === 'armas', P2 = (u, y, d) => [x + lx * u + nx * d, y, z + lz * u + nz * d], y0 = f ? 2.4 : 1.9, y1 = f ? 4.3 : 4.5; for (let q = 0; q < 3; q++) { const u = f ? (q - 1) * .2 : (q - 1) * .52; quad(P2(u, y0, .12), P2(u, y1, .12), P2(u * 1.3, .1, 4.3), P2(u * 1.2, .1, 1.0), .13, .13, 0, .03, COR[tema][q]); } quad(P2(f ? -.3 : -.75, y1, .12), P2(f ? .3 : .75, y1, .12), P2(f ? .4 : 1.0, .1, 4.3), P2(f ? -.4 : -1.0, .1, 4.3), .10, .10, 0, 0, COR[tema][1]); }
      if (!pos.length) continue; const gl = new THREE.BufferGeometry(); gl.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); gl.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3)); const ml = new THREE.Mesh(gl, mFeixe); ml.renderOrder = 3; g.add(ml); L.pecas.push(ml); }
    for (const tema of Object.keys(COR)) { const Z = luzes.filter(l => l[4] === tema); if (!Z.length) continue; const f = tema === 'armas', pos = [], uv = [], ind = [];
      for (const [x, z, nx, nz] of Z) { const b = pos.length / 3, w = f ? .55 : 1.15; for (const [u, d, a, c] of [[-1, 1.0, 0, 1], [1, 1.0, 1, 1], [1.2, 4.6, 1, 0], [-1.2, 4.6, 0, 0]]) { pos.push(x + nz * u * w + nx * d, .075, z - nx * u * w + nz * d); uv.push(a, c); } ind.push(b, b + 1, b + 2, b, b + 2, b + 3); }
      const T2 = tex(96, 192, (q, W, H) => { const bola = (X, Y, R, c, a) => { const gr = q.createRadialGradient(X, Y, 0, X, Y, R), s = c.map(n => Math.round(n * 255)).join(); gr.addColorStop(0, `rgba(${s},${a})`); gr.addColorStop(1, `rgba(${s},0)`); q.fillStyle = gr; q.fillRect(X - R, Y - R, R * 2, R * 2); }; q.fillStyle = '#000'; q.fillRect(0, 0, W, H); q.globalCompositeOperation = 'lighter'; for (let j = 0; j < 5; j++) for (const s of [-1, 1]) bola(48 + s * (f ? 9 : 21), 34 + j * 28, 25, COR[tema][(j + (s > 0)) % 3], .62 - j * .02); bola(48, 162, 24, COR[tema][1], .5); bola(48, 96, 60, COR[tema][1], .12); });
      const gm = new THREE.BufferGeometry(); gm.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); gm.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); gm.setIndex(ind); const mm = new THREE.Mesh(gm, soma({ map: T2, opacity: .55, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); mm.renderOrder = 2; g.add(mm); }
  }
  // pontos de onde saem os monstros da Caçada e onde ficam os baús (atrás dos móveis, em todas as salas)
  const SPAWNS = [[-9, -7], [9, -7], [-9, 7], [9, 7], [-20, 0], [20, -5], [0, -12], [0, 16]];
  const ESCONDERIJOS = [[-22.5, -6], [-23.5, 6], [-12.5, 5.5], [-16, 6], [13, 5.8], [22, -6], [23, 5.5], [15.5, -5.8], [-6.8, -20.5], [5.8, -19], [6.6, -10], [-6.8, -11], [-5.1, 15.9], [5.1, 15.9], [-10.2, -8.2], [10.2, 8.2]];
  // ----- gente que anda pelo castelo
  const NPCS_C = [
    { base: 's_aldeao', nome: 'Guarda Bertoldo', fala: 'Ronda no saguão, como sempre. Ninguém entra sem ser da guilda!', pts: [[-9, 7.5], [-9, -3.2], [9, -3.2], [9, 7.5]], vel: 1.4, ic: '🛡️' },
    { base: 's_estranho', nome: 'Capitão da Guarda de Auren', fala: 'Servi na guarda de Auren no dia em que o céu rachou. Hoje cuido do arsenal da guilda e das relíquias do Campeão Sombrio.', pts: [[-13, 0], [-21, -3], [-21, 3], [-13, 2]], vel: 1.2, ic: '⚔️' },
    { base: 's_senhora', nome: 'Criada Matilde', fala: 'Ai, essa poeira não acaba! Toda noite alguém derruba coisa no banquete.', pts: [[13, -4], [22, -4], [22, 4], [13, 4], [12.5, 0], [9.5, 0], [4, 6], [-4, 6], [4, 6], [9.5, 0], [12.5, 0]], vel: 1, ic: '🧹' },
    { base: 's_mascate', nome: 'Cozinheiro Godofredo', fala: 'Hoje tem javali assado! Se a guilda vencer a guerra, tem dobrado.', pts: [[20, -5.5], [23, 4], [16, 5], [14.2, 0]], vel: 0.9, ic: '🍗' },
    { base: 's_bibliotecario', nome: 'Bibliotecário Anselmo', fala: 'Silêncio, por favor. Os livros desta biblioteca contam a história de cada guilda do Reino.', pts: [[-4, -19], [3, -19], [5, -14], [-4, -13]], vel: 0.7, ic: '📚' },
  ].map(n => ({ ...n, g: new THREE.Group(), act: null, i: 0, x: n.pts[0][0], z: n.pts[0][1], para: 0, face: 0 }));
  for (const n of NPCS_C) { n.g.position.set(C.x + K * n.x, 0, C.z + K * n.z); n.g.visible = false; scene.add(n.g); }
  // o Bobo da Corte (jokenpô), perto do trono
  const bobo = { g: new THREE.Group(), act: null, x: C.x - K * 4.5, z: C.z - K * 2.5 };   /* fora do estrado do trono (ficava encavalado na beirada) */ bobo.g.position.set(bobo.x, 0, bobo.z); scene.add(bobo.g); bobo.g.visible = false; addOb(bobo.x, bobo.z, 0.6);
  // paredes que tapam a câmera ficam quase transparentes
  const _ray = new THREE.Ray(), _cam = new THREE.Vector3(), _alvo = new THREE.Vector3(), _hit = new THREE.Vector3();
  // (antes as paredes ficavam meio transparentes e o castelo parecia bugado; agora a câmera não sai da sala,
  // ver camFora; se mesmo assim uma parede tapar, ela some inteira em vez de ficar "fantasma")
  /* some a parede inteira que está entre a câmera e o herói (a linha toda, com a porta e os panos), e cada coluna que tapar */
  function paredesNaFrente() {
    if (typeof camera === 'undefined') return; camera.getWorldPosition(_cam); _alvo.set(P.x, P.y + 1.2, P.z); const ax = (_cam.x - C.x) / K, az = (_cam.z - C.z) / K, ay = _cam.y / K, bx = (P.x - C.x) / K, bz = (P.z - C.z) / K, by = _alvo.y / K;
    /* f: face da parede do lado do herói (com a grossura dos pilares), para a câmera nunca ficar dentro dela */
    for (const L of LINHAS) { const X = L.eixo === 'x', p0 = (X ? bx : bz) - L.pos, lado = p0 < 0 ? -1 : 1, p = p0 * lado - .8, c = ((X ? ax : az) - L.pos) * lado - .8; let tapa = false; if (c < 0 && c < p) { const u = p > 0 ? c / (c - p) : 0, q = X ? az + (bz - az) * u : ax + (bx - ax) * u; tapa = q > L.a - 1.5 && q < L.b + 1.5 && ay + (by - ay) * u < 6.8; } for (const m of L.pecas) m.visible = !tapa; }
    const dist = _cam.distanceTo(_alvo); _ray.origin.copy(_cam); _ray.direction.subVectors(_alvo, _cam).normalize();
    for (const w of colunas) { const hit = _ray.intersectBox(w.userData.bx, _hit), tapa = hit && _cam.distanceTo(_hit) < dist - 0.3; w.visible = !tapa; for (const e of w.userData.extras || []) e.visible = !tapa; }
  }
  // a câmera fica dentro da sala onde você está e abaixo do teto (usada no updateCamera)
  function salaDe(lx, lz, m) { for (const r of Object.values(SALAS)) if (lx > r[0] - m && lx < r[1] + m && lz > r[2] - m && lz < r[3] + m) return r; return null; }
  function camFora() { return false; }                     // (a câmera não fica mais presa na sala; as paredes da frente somem)

  // ---------------- entrar e sair
  function entrar() {
    g.visible = true; monta(); Casas3D.agora(g);   /* as peças do castelo são feitas na primeira visita */
    if (typeof Guilda === 'undefined' || !Guilda.minha()) { log('🏰 Só quem é de uma guilda entra no castelo.', 'bad'); Audio8.sfx('miss'); return; }
    if (inTower(P.z) && !dentro()) { log('🏰 Saia da masmorra (ou da Torre, ou da casa) antes de ir para o castelo.', 'bad'); Audio8.sfx('miss'); return; }
    if (P.dead) return;
    if (!dentro()) P.castVolta = { x: P.x, z: P.z };
    if (!mapaMundoMat && g.userData.mapaMesa) { try { const t = new THREE.TextureLoader().load((window.GAME_BASE || '') + 'arte/mapas/mundo.webp'); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; mapaMundoMat = new THREE.MeshLambertMaterial({ map: t }); g.userData.mapaMesa.material = mapaMundoMat; } catch (e) { } }   // 🗺️ mapa do mundo na mesa do banquete (pedido do Rone)
    if (typeof autoStop === 'function') autoStop(''); if (P.montado && typeof Montaria !== 'undefined') Montaria.descer();
    P.x = SAIDA_IN.x; P.z = SAIDA_IN.z - 3; P.y = 0; P.face = Math.PI; P.vy = 0; camS.yaw = 0; camS.pitch = 0.30; camS.x = P.x; camS.z = P.z; camS.y = 0;
    Audio8.sfx('warp'); banner('CASTELO DA GUILDA'); armada = false;
    const a = agora(); log(`🏰 <b>Castelo da guilda.</b> ${a.ativo ? `Agora: <b>${semEmoji(NOME[a.tipo])}</b>. ${maiuscula(DESC[a.tipo])}.` : a.tipo ? `Hoje às 21h: <b>${semEmoji(NOME[a.tipo])}</b>.` : 'Hoje não tem brincadeira (às 20h é dia de chefe).'} Saia pelo portal ao sul.`, 'gold');
  }
  let armada = false;
  function sair() {
    limpar(); const v = P.castVolta || { x: VIL.x, z: VIL.z + 4 }; const q = typeof pontoLivre === 'function' ? pontoLivre(v.x, v.z) : v;
    P.x = q.x; P.z = q.z; P.y = groundY(P.x, P.z); P.vy = 0; camS.x = P.x; camS.z = P.z; Audio8.sfx('warp'); log('🏰 Você saiu do castelo.', 'sys');
  }

  // ---------------- brincadeiras
  const vivos = () => mobs.filter(o => o.castelo && !o.dead);
  function limpar() { for (const o of mobs.filter(o => o.castelo)) { o.dead = true; scene.remove(o.model.g); if (o.corpoB) scene.remove(o.corpoB.g); o.lab.remove(); } mobs = mobs.filter(o => !o.castelo); limpaBaus(); ondaVale = 0; ondaT = 1; chefe = armaV = null; chefeChk = ''; chefeT = 0; }
  const BASE = () => Forca.tipos(P.lv);
  /* um invasor no nível de quem joga, saindo de um ponto do castelo */
  function invasor(tipo, [px, pz], o) {
    let x = C.x + K * px, z = C.z + K * pz; for (let t = 0; t < 14; t++) { const x2 = C.x + K * px + rand(-2.2, 2.2), z2 = C.z + K * pz + rand(-2.2, 2.2); if (!blocked(x2, z2, .8)) { x = x2; z = z2; break; } }
    const m = spawnMob(tipo, null, { x, z }); Forca.veste(m, Math.max(3, P.lv), o); m.castelo = m.evento = true; m.towerFloor = 'castelo'; m.state = 'chase'; burst(new THREE.Vector3(x, .9, z), 0x8a5aff, 12, 4, .6); return m;
  }
  const portas = n => SPAWNS.map(p => { const x = C.x + K * p[0], z = C.z + K * p[1], d = Math.hypot(x - P.x, z - P.z); return [d < 5 ? 1e9 : d + (linhaLivre(P.x, P.z, x, z) ? 0 : 60), p]; }).filter(q => q[0] < 1e9).sort((a, b) => a[0] - b[0]).slice(0, 4).sort(() => Math.random() - .5).slice(0, n).map(q => q[1]);
  /* ⚔️ Caçada em ondas (01/01). Antes eram 3 bichos soltos a cada 6 segundos, presos no nível 120, um ponto por bicho: no nível alto os 30 pontos saíam em um
     minuto e a noite acabava. Agora vale a onda inteira, e a cada 5 vem o capitão dos invasores, que vale 3. */
  let onda = 0, ondaT = 0, ondaVale = 0, longeT = 0;
  const invasores = () => mobs.filter(o => o.invasorC && !o.dead);
  function caçada(dt) {
    const V = invasores();
    if (V.length) { ondaT = 2.2; if ((longeT -= dt) < 0) { longeT = 6; for (const m of V) { if (Math.hypot(m.x - P.x, m.z - P.z) < 13) { m.state = 'chase'; continue; } const p = portas(1)[0]; if (p) { m.x = C.x + K * p[0]; m.z = C.z + K * p[1]; m.state = 'chase'; } } } return; }   /* quem ficou para trás volta pela porta mais perto */
    if (ondaVale) { const n = ondaVale; ondaVale = 0; ponto(n); }
    if (P.dead || (ondaT -= dt) > 0) return;
    onda++; longeT = 9; const cap = onda % 5 === 0, T3 = BASE().slice(0, 3), Q = portas(2); if (!Q.length) return;
    for (let k = 0; k < (cap ? 2 : 4); k++) invasor(T3[k % T3.length], Q[k % Q.length], { nome: 'Invasor do Castelo', seg: 1.8 }).invasorC = true;
    if (cap) { invasor(T3[0], Q[0], { nome: 'Capitão dos Invasores', seg: 15, fere: .07, escala: 1.55, xp: 6 }).invasorC = true; banner('O CAPITÃO DOS INVASORES!'); Audio8.sfx('boom'); }
    ondaVale = cap ? 3 : 1;
  }
  // 🐉 saque do Campeão Sombrio: cada um que ajudou sorteia o seu (peças do conjunto e a carta só caem dele)
  const SAQUE_CHEFE = [['lamina_campeao', 0.04], ['elmo_campeao', 0.06], ['couraca_campeao', 0.05], ['manoplas_campeao', 0.06], ['grevas_campeao', 0.06]];
  /* o que todo mundo que ajudou leva (01/01: era 1 fragmento de cada e uma poção para qualquer nível; é chefe de uma vez por semana, tem que valer) */
  const levaChefe = L => { const c = L >= 100, d = L >= 200, [r, b] = Premios.pot(L); return { cr: 3000 * L, emblema_campeao: 3, frag_carta: c ? 14 : 8, frag_cisma: c ? 10 : 5, nucleo_abismo: d ? 4 : 2, ...(c ? { frag_fenda: d ? 5 : 3, fragmento_dourado: 1 } : { tempera: 5 }), ...(Math.random() < (c ? 1 : .5) ? { selo_forja: 1 } : {}), [r]: 5, [b]: 5 }; };
  // 🃏 a carta é UMA só por vitória e na sorte (pedido do Rone): o sorteio usa o nome do chefe, então dá o mesmo resultado
  // no jogo de todo mundo: cai ou não cai (8%) e, se cair, para quem (entre os que bateram)
  const CHANCE_CARTA = 0.08;
  const hashS = t => { let h = 2166136261; for (const c of String(t)) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; return h; };
  function cartaChefe(mob) {
    const quem = Object.keys(mob.danoPor || {}).filter(p => (mob.danoPor[p] || 0) > 0).sort(); if (!quem.length || !mob.nid) return;
    if ((hashS(mob.nid) % 10000) / 10000 >= CHANCE_CARTA) { log('Desta vez a <b>Carta do Campeão Sombrio</b> não caiu para ninguém.', 'sys'); return; }
    const ganhador = quem[hashS(mob.nid + '#carta') % quem.length], nome = ganhador === Net.me ? P.name : ((Net.peers().find(r => r.peer === ganhador) || {}).n || 'alguém da guilda');
    if (ganhador === Net.me) { const id = typeof Vida !== 'undefined' && Vida.tierCarta ? Vida.tierCarta('carta_campeao') : 'carta_campeao'; P.inv[id] = (P.inv[id] || 0) + 1; Audio8.sfx('level'); log(`${Premios.ico(id)} A <b>${ITEMS[id].name}</b> caiu para <b>você</b>! Só uma por vitória.`, 'gold');
      if (typeof Anuncio !== 'undefined' && Anuncio.global) Anuncio.global({ ic: '🃏', cor: 'ouro', tag: 'CARTA RARA · MVP DA GUILDA', titulo: `${P.name} pegou a ${ITEMS[id].name}!`, sub: 'Só uma por vitória sobre o Campeão Sombrio, na sorte.' }); try { save(); } catch (e) { } }
    else { log(`${Premios.ui('inv_cartas')} A <b>Carta do Campeão Sombrio</b> caiu para <b>${nome}</b>!`, 'gold'); }
  }
  function saqueChefe() {
    const o = levaChefe(P.lv); log(`Do <b>Campeão Sombrio</b>: ${Premios.da(o)}.`, 'gold'); Premios.aviso({ img: IMG.chefe, tag: 'CHEFE DA GUILDA', titulo: 'O Campeão Sombrio caiu!', seg: 8 }, o);
    for (const [id, ch] of SAQUE_CHEFE) if (ITEMS[id] && Math.random() < ch) { Premios.da({ [id]: 1 }); log(`${Premios.ico(id)} <b>${ITEMS[id].name}</b>! Peça do Conjunto do Campeão Sombrio.`, 'gold'); banner(ITEMS[id].name.toUpperCase()); Audio8.sfx('level'); }
    if (typeof Arsenal !== 'undefined' && Arsenal) Arsenal.brasas(4, 'Do Campeão Sombrio'); if (typeof Reliquias !== 'undefined') setTimeout(() => Reliquias.ganha('estandarte_campeao', 2), 3500);
    try { buildHotbar(); save(); } catch (e) { }
  }
  // 🎖️ Capitão da Guarda de Auren troca Emblemas do Campeão: a carta e as peças também saem por esforço, não só por sorte
  const TROCA = [['lamina_campeao', 25], ['couraca_campeao', 20], ['elmo_campeao', 15], ['manoplas_campeao', 15], ['grevas_campeao', 15]];
  function troca() {
    const n = P.inv.emblema_campeao || 0;
    dialog('⚔️ Capitão da Guarda de Auren', `Trago as relíquias do <b>Campeão Sombrio</b>. Cada vez que a guilda derruba ele (terça, 21h), quem ajudou ganha 3 ${Premios.ico('emblema_campeao')} <b>Emblemas do Campeão</b>; quem fecha os 6 prêmios de uma noite de brincadeira ou luta na Guerra de Guildas também leva. Junte e troque comigo pelas peças do conjunto. <small>(A carta não se troca: é uma só por vitória, na sorte.)</small><br><small>Seus emblemas: <b>${n}</b></small>`,
      [...TROCA.map(([id, c]) => ({ label: `${icoTxt(id)} ${ITEMS[id].name}: ${c} emblemas${n >= c ? '' : ` (faltam ${c - n})`}`, fn: () => {
        if ((P.inv.emblema_campeao || 0) < c) { Audio8.sfx('miss'); log(`Faltam ${c - (P.inv.emblema_campeao || 0)} emblemas.`, 'bad'); return; }
        P.inv.emblema_campeao -= c; P.inv[id] = (P.inv[id] || 0) + 1; Audio8.sfx('level'); banner(ITEMS[id].name.toUpperCase()); log(`Você trocou ${c} emblemas por ${Premios.ico(id)} <b>${ITEMS[id].name}</b>!`, 'gold'); try { buildHotbar(); save(); } catch (e) { } } })),
      { label: 'Até mais' }]);
  }
  function onKill(mob) {
    if (!mob.castelo) return;
    if (mob.chefeG) { chefe = null; caiuC = true; ponto(12); log('A guilda derrubou o <b>Campeão Sombrio</b>! Mais 12 pontos para quem ajudou.', 'gold'); saqueChefe(); cartaChefe(mob); return; }
    if (mob.mimico) { ponto(3); log('Você derrotou o <b>mímico</b>!', 'gold'); return; }
    if (mob === armaV) { armaT = 4; ponto(1); return; }
  }
  // prêmios por pontos: a cada 5 pontos um prêmio (até 6 prêmios por noite)
  /* 01/01 (o Rone: "veja as recompensas elas podem estar ultrapassado"): a lista era a mesma do nível 10 ao 300, com poção que o nível baixo não podia
     beber, e a noite inteira valia menos que um Devorador. Agora segue o nível de quem joga, com o que o Doran e a Zaíra pedem naquela faixa, e quem fecha os
     6 prêmios leva um Emblema do Campeão (antes ele só vinha na terça). Nenhuma faixa recebe menos do que recebia. */
  function premiosDe(L) {
    const [r, b] = Premios.pot(L), c = L >= 100, d = L >= 200, m = L < 60;
    return [{ frag_carta: 3, [r]: 5 }, { frag_cisma: c ? 5 : 2, [b]: 3, ...(m ? { minerio: 3, tempera: 3 } : {}) }, { frag_carta: c ? 8 : 5, po_forja: m ? 10 : 20, [r]: 5 }, { nucleo_abismo: d ? 3 : c ? 2 : 1, [b]: 3, ...(m ? { minerio: 3, tempera: 3 } : {}) },
      { frag_carta: 8, frag_cisma: c ? 8 : 4, ...(c ? { frag_fenda: d ? 4 : 2 } : {}) }, { selo_forja: 1, frag_carta: 10, ...(c ? { brasa_ancestral: d ? 2 : 1, fragmento_dourado: 1 } : {}), emblema_campeao: 1 }];
  }
  /* no Duelo todo mundo vira nível 100: o prêmio é o do nível de verdade, e o XP espera o herói voltar a ser ele */
  const nv = () => P._duelo ? P._duelo.lv : P.lv;
  const NP = 6, crDe = L => Math.max(3000, 500 * L);
  function ponto(n) {
    const e = E(), a = agora(); e.pts += n; floater(P.x, P.y + 2.4, P.z, `+${n} ponto${n > 1 ? 's' : ''}`, 'zeny');
    if (typeof Guilda !== 'undefined' && Guilda.contribuir) Guilda.contribuir(2000 * n);                 // a guilda também ganha
    while (e.prem < NP && e.pts >= (e.prem + 1) * 5) {
      const L = nv(), o = { cr: crDe(L), xp: P._duelo ? 0 : Premios.xp(L, 2), ...premiosDe(L)[e.prem++] }, t = Premios.da(o); if (P._duelo) P._duelo.xpPremio = (P._duelo.xpPremio || 0) + (L >= LV_MAX ? 0 : Math.round(xpNeed(L) * .02));
      banner(`PRÊMIO ${e.prem} DE ${NP}`); log(`🏰 <b>Prêmio ${e.prem} de ${NP}</b> na brincadeira da guilda (${e.pts} pontos): ${t}.`, 'gold');
      Premios.aviso({ img: IMG[a.tipo] || 'npc/castelo', tag: `PRÊMIO ${e.prem} DE ${NP}`, titulo: a.tipo ? semEmoji(NOME[a.tipo]) : 'Castelo da Guilda', seg: 5 }, o);
      if (e.prem === NP) log('🏰 Você fechou os <b>6 prêmios</b> da noite! Os pontos seguem contando para a guilda e para a colocação.', 'gold');
    }
    try { save(); } catch (er) { }
  }
  /* quem está no castelo manda os seus pontos na presença: sai daqui a colocação do placar */
  const pres = () => agora().ativo && dentro() ? { cg: E().pts } : {};
  const colocacao = () => { const eu = typeof Guilda !== 'undefined' && Guilda.minha(), L = (typeof Net !== 'undefined' && Net.peers ? Net.peers() : []).filter(r => r.s && r.s.gid === eu && r.s.cg >= 0 && inTower(r.z) && zoneOf(r.x, r.z) === 'castelo').map(r => [r.n, r.s.cg]); return L.length ? [...L, [P.name, E().pts]].sort((a, b) => b[1] - a[1]).slice(0, 3) : null; };
  let plT = 0;
  function placar(dt) {
    const a = agora(); if (!a.ativo) { Placar.some(); return; } if ((plT -= dt) > 0) return; plT = .25;
    const e = E(), f = a.tipo === 'pvp' ? fase() : null, L = premiosDe(nv())[e.prem];
    Placar.mostra({ img: IMG[a.tipo], titulo: a.tipo === 'monstros' && onda ? `Caçada · onda ${onda}` : a.tipo === 'chefe' && chefe ? `Chefe · ${Math.min(100, Math.ceil(chefe.hp / chefe.maxHp * 100))}%` : a.tipo === 'chefe' && caiuC ? 'O Campeão caiu!' : semEmoji(NOME[a.tipo]).replace(/ \(PvP\)/, ''), valor: `${e.pts} ponto${e.pts === 1 ? '' : 's'}`, p: L ? e.pts - e.prem * 5 : 1, n: L ? 5 : 1, linha: (L ? `Prêmio ${e.prem + 1}: ${Premios.curto(L)}` : 'Os 6 prêmios da noite são seus') + `<span>· ${f === 'prep' ? 'preparação' : f === 'pausa' ? 'intervalo' : a.resta > 1 ? `faltam ${a.resta} min` : 'último minuto'}</span>`, rank: colocacao() });
  }
  // jokenpô com o Bobo
  const JK = [['pedra', '✊'], ['papel', '✋'], ['tesoura', '✌️']], MAX_JK = 20;
  // 🃏 jokenpô com o Bobo: NPC, joga a qualquer hora (até 20 partidas por dia); vitória dá coroas, 3 seguidas dão um fragmento
  function jokenpo() {
    const e = E();
    if (e.jk >= MAX_JK) { dialog('🃏 Bobo da Corte Pipo', `Chega por hoje, você já jogou ${MAX_JK} vezes! Hihi. Volte amanhã.`, [{ label: 'Tchau' }]); return; }
    dialog('🃏 Bobo da Corte Pipo', `Hihi! Pedra, papel ou tesoura? Ganhou, leva coroas; <b>3 vitórias seguidas</b> valem um 🧩 fragmento de carta.<br><small>Partidas hoje: ${e.jk}/${MAX_JK} · vitórias seguidas: ${e.seq}</small>`,
      [...JK.map(([n, ic], i) => ({ label: `${ic} ${n[0].toUpperCase() + n.slice(1)}`, fn: () => { jogar(i); return true; } })), { label: 'Parar' }]);
  }
  function jogar(i) {
    const e = E(), b = Math.floor(Math.random() * 3), r = (i - b + 3) % 3; e.jk++;
    let t = `Você: ${JK[i][1]} · Pipo: ${JK[b][1]} → `;
    if (r === 0) { t += '<b>empate</b>!'; Audio8.sfx('click'); }
    else if (r === 1) { e.seq++; const cr = 15 * Math.max(10, P.lv); P.zeny += cr; t += `<b>você ganhou!</b> +${cr.toLocaleString('pt-BR')} cr`; Audio8.sfx('coin'); if (e.seq % 3 === 0) { t += ' · <b>3 seguidas: +1 🧩</b>'; P.inv.frag_carta = (P.inv.frag_carta || 0) + 1; } }
    else { e.seq = 0; t += 'o <b>Pipo ganhou</b>. Hihi!'; Audio8.sfx('miss'); }
    log('🃏 ' + t, 'sys'); try { save(); } catch (er) { }
    setTimeout(jokenpo, 30);
  }
  /* 🎁 Baús Escondidos (01/01). Antes eram 12 baús e mais nada: achando todos dava 22 pontos, e os dois últimos prêmios da noite não saíam para ninguém. Agora ficam 6
     escondidos por vez, e cada um que se abre faz nascer outro em outro canto. Um em cada cinco é nobre, e o mímico é um baú de verdade, com dentes. */
  const NB = 6; let baus = [], usados = [], nasceB = 0, brilhoB = 0;
  const pecaB = (n, v) => Casas3D.peca(n + v, o => Props.PECA[n](o, v)), DENTE = new THREE.ConeGeometry(.055, .17, 4);
  function corpoBau(v, mim) {
    const b = new THREE.Group(), tampa = new THREE.Group(), ouroB = pecaB('bauOuro', 0); b.add(pecaB('bau', v), ouroB, tampa); tampa.add(pecaB('bauTampa', v)); tampa.position.set(0, .58, -.37); ouroB.position.y = .56; ouroB.visible = false;
    if (mim) { const md = new THREE.MeshPhongMaterial({ color: 0xf4ead2, shininess: 70 }), mo = new THREE.MeshBasicMaterial({ color: 0xff4a2a, toneMapped: false }), ml = new THREE.MeshPhongMaterial({ color: 0xb02838, shininess: 40 }); for (let k = 0; k < 7; k++) { const x = (k - 3) * .145, d1 = new THREE.Mesh(DENTE, md), d2 = new THREE.Mesh(DENTE, md); d1.position.set(x, .64, .31); d2.position.set(x + .07, -.06, .69); d2.rotation.x = Math.PI; b.add(d1); tampa.add(d2); }
      for (const q of [-1, 1]) { const o = new THREE.Mesh(new THREE.SphereGeometry(.075, 10, 8), mo); o.position.set(q * .2, .1, .7); tampa.add(o); } const l = new THREE.Mesh(new THREE.BoxGeometry(.34, .05, .7), ml); l.position.set(0, .58, .28); l.rotation.x = .25; b.add(l); }
    b.scale.setScalar(1.3); return { g: b, tampa, ouroB };
  }
  function poeBau() {
    const livres = [...ESCONDERIJOS.keys()].filter(k => !baus.some(b => b.k === k) && !usados.slice(-4).includes(k) && Math.hypot(C.x + K * ESCONDERIJOS[k][0] - P.x, C.z + K * ESCONDERIJOS[k][1] - P.z) > 9); if (!livres.length) return;
    const k = livres[Math.floor(Math.random() * livres.length)], [lx, lz] = ESCONDERIJOS[k], x = C.x + K * lx, z = C.z + K * lz, r = salaDe(lx, lz, .5), nobre = Math.random() < .2, q = corpoBau(nobre ? 2 : 0); usados.push(k);
    q.g.position.set(x, 0, z); q.g.rotation.y = r ? Math.atan2((r[0] + r[1]) / 2 - lx, (r[2] + r[3]) / 2 - lz) : 0; scene.add(q.g); baus.push({ k, ...q, x, z, nobre, mimico: !nobre && Math.random() < .2, ab: 0 });
  }
  function bausTick(dt) {
    const fechados = baus.filter(b => !b.ab).length; if (fechados < NB && (nasceB -= dt) <= 0) { nasceB = baus.length < NB && !usados.length ? 0 : 1.2; poeBau(); if (usados.length < NB) nasceB = 0; }
    for (const b of [...baus]) if (b.ab) { const t = time - b.ab; b.tampa.rotation.x = -1.75 * Math.min(1, t * 2.6); if (t > .25) b.ouroB.visible = true; if (t > 2.4) { scene.remove(b.g); baus = baus.filter(o => o !== b); } }
    /* um lampejo de ouro entrega o baú para quem já está perto */
    if ((brilhoB -= dt) < 0) { brilhoB = 1.3; for (const b of baus) if (!b.ab && Math.hypot(b.x - P.x, b.z - P.z) < 11) burst(new THREE.Vector3(b.x, 1.1, b.z), b.nobre ? 0xff7a9a : 0xffd060, 4, 1.4, .6); }
    for (const m of mobs) if (m.mimico && !m.dead) { const q = m.corpoB, a = Math.abs(Math.sin(time * 6)); q.g.position.set(m.x, m.moving ? a * .45 : 0, m.z); q.g.rotation.y = m.face; q.tampa.rotation.x = -.25 - (m.swing > 0 ? .9 : .35) * Math.abs(Math.sin(time * 9)); }
  }
  function limpaBaus() { for (const b of baus) scene.remove(b.g); baus = []; usados = []; nasceB = 0; }
  function abrirBau(b) {
    if (b.ab) return;
    if (b.mimico) {
      scene.remove(b.g); baus = baus.filter(o => o !== b); const o = spawnMob(BASE()[0], null, { x: b.x, z: b.z }); scene.remove(o.model.g); Forca.veste(o, Math.max(3, P.lv), { nome: 'Mímico', seg: 6, fere: .06, xp: 3 });
      o.castelo = o.evento = o.mimico = true; o.towerFloor = 'castelo'; o.state = 'chase'; o.corpoB = corpoBau(0, true); o.corpoB.g.position.set(b.x, 0, b.z); scene.add(o.corpoB.g); o.aoMorrer = () => { scene.remove(o.corpoB.g); burst(new THREE.Vector3(o.x, .9, o.z), 0xffd060, 30, 5, .9); };
      Audio8.sfx('boom'); log('O baú mostrou os dentes: é um <b>mímico</b>! Derrotar vale 3 pontos.', 'bad'); nasceB = 4; return;
    }
    b.ab = time; nasceB = 4; const L = P.lv, [r, a] = Premios.pot(L), S = [{ frag_carta: 2 }, { [r]: 2 }, { [a]: 2 }, { po_forja: 3 }, { minerio: 2 }, { frag_cisma: 1 }], o = b.nobre ? { cr: 300 * L, frag_carta: 2, frag_cisma: 2 } : { cr: 100 * L, ...S[Math.floor(Math.random() * S.length)] };
    Audio8.sfx('coin'); burst(new THREE.Vector3(b.x, 1, b.z), b.nobre ? 0xff8aa8 : 0xffd060, b.nobre ? 36 : 20, 4, .9); log(`${b.nobre ? 'No <b>baú nobre</b>' : 'No baú'}: ${Premios.da(o)}.`, b.nobre ? 'gold' : 'item'); ponto(b.nobre ? 4 : 2);
  }
  // ---------------- 🐉 Chefe da Guilda (terça): o MESMO chefe para todos da guilda (vai para o servidor como dg:castelo:#<guilda>:...)
  // uma rodada a cada 10 min (21h00, 21h10, 21h20); quem derrubar não vê ele voltar na mesma rodada
  const ymd = () => { const d = new Date(); return '' + d.getFullYear() + (d.getMonth() + 1) + d.getDate(); };
  const rodada = () => forcado ? 'T' + Math.floor(Date.now() / 600000) : 'd';                          // um só por noite (pedido do Rone): se não cair até 21h30, vai embora
  let chefeChk = '', chefeT = 0;
  /* 01/01: a vida era conta fechada do nível de quem chegava primeiro (até o 150): para um nível 200 caía num golpe, para um 15 não caía nunca. Agora ela é uma só no
     servidor, contada em segundos de luta, e cada jogo mostra o chefe no nível da sua pessoa. Quanto mais gente da guilda no castelo, mais ele aguenta. */
  const UNC = 4.2e6, TEMPO = 600, medC = Forca.medidor({ pot: .5, min: .4, max: 3.5 }), FALAS_C = ['"Esta guilda ainda não me provou nada."', '"Levantem as espadas!"', '"Eu já defendi um castelo maior que este."'];
  let chefe = null, caiuC = false, pendC = 0, mandaC = 0, parteC = 20, golC = 8, giroC = 0;
  const prefC = () => `dg:castelo:#${Guilda.minha()}:${ymd()}${rodada()}`;
  const daGuilda = () => { const eu = typeof Guilda !== 'undefined' && Guilda.minha(); return eu && typeof Net !== 'undefined' && Net.peers ? Net.peers().filter(r => r.s && r.s.gid === eu && inTower(r.z) && zoneOf(r.x, r.z) === 'castelo') : []; };
  function vesteChefe(m, hp) {
    const L = Math.max(5, P.lv); Forca.veste(m, L, { nome: 'Campeão Sombrio', seg: TEMPO, fere: .065, def: 1.15, xp: 25, escala: 1.45, cr: 400 }); m.castelo = m.evento = m.chefeG = m.inv = true; m.towerFloor = 'castelo'; m.fracao = UNC / m.maxHp; m.leva = v => medC.leva(v);
    m.hp = m.hpV = Math.max(1, Math.min(m.maxHp, (hp == null ? UNC : hp) / m.fracao)); chefe = m; chefeChk = prefC(); chefeT = 0; medC.zera(); pendC = 0; golC = 7; parteC = Math.ceil(m.hp / m.maxHp * 20); return m;
  }
  function criarRemoto(o) {
    const p = String(o.id).split(':'); if (p[1] !== 'castelo' || typeof Guilda === 'undefined' || p[2] !== '#' + Guilda.minha() || !dentro() || (chefe && !chefe.dead)) return null;
    const m = spawnMob(o.type, null, { x: o.x, z: o.z }); vesteChefe(m, o.hp); m.nid = o.id; m.dg = p.slice(0, 4).join(':'); m.dono = o.dono; m.nx = o.x; m.nz = o.z; return m;
  }
  /* os golpes dele: todos avisam no chão antes */
  function golpesChefe(m, dt) {
    if (P.dead || Math.hypot(P.x - m.x, P.z - m.z) > 40 || (golC -= dt) > 0) return; golC = 5 + Math.random() * 2.5; const q = giroC++ % 3, bum = (x, z, r, k) => () => { if (m.dead) return; if (typeof VFX !== 'undefined') VFX.wave(x, z, r * 1.15, 0x9a5aff, .45); Audio8.sfx('hit'); if (!P.dead && Math.hypot(P.x - x, P.z - z) < r) hurtPlayer(m, k); };
    if (q === 0) { const x = P.x, z = P.z; for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + Math.random(), d = k ? 3.6 : 0, x2 = x + Math.sin(a) * d, z2 = z + Math.cos(a) * d; Chefes.aviso(x2, z2, 2.4, 1.15 + k * .25, bum(x2, z2, 2.4, 3), m); } }
    else if (q === 1) { const x = m.x, z = m.z; Chefes.aviso(x, z, 6, 1.5, bum(x, z, 6, 5), m); m.stun = Math.max(m.stun, 1.4); }
    else { const x = P.x, z = P.z, x0 = m.x, z0 = m.z; for (let k = 1; k <= 5; k++) { const u = k / 5, x2 = x0 + (x - x0) * u, z2 = z0 + (z - z0) * u; Chefes.aviso(x2, z2, 1.9, .9 + k * .13, k < 5 ? bum(x2, z2, 1.9, 2.5) : () => { bum(x2, z2, 2.2, 4)(); if (!m.dead && Partilha.meu(m) && !blocked(x2, z2, .8)) { m.x = x2; m.z = z2; } }, m); } }
    if (Math.random() < .3) floater(m.x, m.model.h * 1.45 + .6, m.z, FALAS_C[Math.floor(Math.random() * 3)], 'zeny');
  }
  function chefeTick(dt) {
    if (typeof Net === 'undefined' || !Net.connected || typeof Guilda === 'undefined' || !Guilda.minha()) return;
    if (chefe && (chefe.dead || !mobs.includes(chefe))) chefe = null;
    if (chefe) {
      const m = chefe; m.hp = m.hpV; m.morrendo = 0; pendC += medC.passo(dt) * UNC / TEMPO / (1 + .6 * daGuilda().length); if ((mandaC -= dt) <= 0) { mandaC = .4; const v = Math.round(pendC); if (v > 0) { pendC = 0; Net.send({ t: 'd', id: m.nid, v }); } }
      const k = Math.ceil(m.hp / m.maxHp * 20); if (k < parteC) { const caiu = parteC - k; for (const q of [13, 6]) if (parteC > q && k <= q) { banner('ELE CHAMOU REFORÇOS!'); const T3 = BASE().slice(0, 3); portas(3).forEach((p, i) => invasor(T3[i % T3.length], p, { nome: 'Guarda Sombrio', seg: 2 })); } parteC = k; if (medC.parado < 12 && k > 0) ponto(caiu); }
      golpesChefe(m, dt); return;
    }
    const pref = prefC(); if (chefeChk === pref) return;
    if (!chefeT) { Net.send({ t: 'dgver', pref: pref + ':' }); chefeT = time + 1.5; return; }
    if (time < chefeT) return;
    chefeChk = pref; chefeT = 0;
    if (mobs.some(m => m.chefeG && !m.dead)) return;
    if ([...Partilha.dgMortos].some(id => id.startsWith(pref))) { caiuC = true; log('O <b>Campeão Sombrio</b> já caiu hoje. Ele volta na terça que vem.', 'sys'); return; }
    const id = `${pref}:0:chefe`, m = vesteChefe(spawnMob('guardiao', null, { x: C.x, z: C.z - K * 3 })); m.nid = id; m.dg = pref; m.dono = Net.me; m.nx = m.x; m.nz = m.z; caiuC = false;
    Net.send({ t: 'semente+', l: [{ id, type: m.type, max: UNC, hp: UNC, resp: 3600, x: +m.x.toFixed(2), z: +m.z.toFixed(2) }] });
    Partilha.confere(pref + ':'); banner('O CAMPEÃO SOMBRIO INVADIU O CASTELO!'); Audio8.sfx('boom'); log('<b>O Campeão Sombrio</b> invadiu o saguão! A guilda inteira enfrenta o <b>mesmo</b> chefe, cada um no seu nível: chame todo mundo!', 'bad');
  }
  // ---------------- 🎯 bonecos de treino do arsenal (pedido do Rone): dá para bater, mostram o dano, nunca caem
  const BONECOS = [[-22.4, -5], [-22.4, -1.6], [-22.4, 1.6], [-22.4, 5]];
  // o primeiro é o boneco MVP (defesa e vida de chefe); os outros são bicho comum. Você escolhe o nível de cada tipo
  // (pedido do Rone: todos iguais e sem defesa ficava fácil demais)
  let bonecos = [], dpsT = 0;
  const cfgB = () => (P.bonecoLv = P.bonecoLv || { n: Math.max(10, P.lv), mvp: Math.max(10, P.lv) });
  /* a defesa de um bicho daquele nível, pela mesma conta do Devorador; o boneco MVP tem 30% a mais, como um chefe. Antes ela saía do chefe de nível mais perto, e no
     nível 200 o "MVP" ficava com menos defesa que o boneco comum */
  const defDe = (L, mvp) => Math.round(Devorador.conta(Math.max(1, L), 3) * (mvp ? 1.3 : 1));
  function ajustarBoneco(o, L = cfgB()[o.mvp ? 'mvp' : 'n']) {
    o.d = { ...o.d, lv: L, def: defDe(L, o.mvp) };   // (sem marcar como chefe: senão aparecia a barra de vida de 1 bilhão)
    o.janela = []; o.titulo = `${o.mvp ? 'Boneco MVP' : 'Boneco'} Nv ${L}`; rotulo(o);
  }
  function escolherNivelBoneco(o) {
    const C2 = cfgB(), k = o.mvp ? 'mvp' : 'n', NIV = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 120, 150, 180, 200, 230, 260, 300];
    dialog(o.mvp ? 'Boneco MVP' : 'Boneco de treino', `${o.mvp ? 'Tem a <b>defesa de um chefe (MVP)</b> do nível escolhido.' : 'Tem a <b>defesa de um bicho comum</b> do nível escolhido.'} Escolha o nível para testar o seu dano de verdade.<br><small>Agora: <b>Nv ${C2[k]}</b> · defesa ${defDe(C2[k], o.mvp)}</small>`,
      [...NIV.map(L => ({ label: `${L === C2[k] ? '✅ ' : ''}Nível ${L}`, fn: () => { C2[k] = L; for (const b of bonecos) if (!!b.mvp === !!o.mvp) ajustarBoneco(b); Audio8.sfx('click'); try { save(); } catch (e) { } } })), { label: 'Fechar' }]);
  }
  function criarBonecos() {
    if (bonecos.length) return;
    const t = BASE()[0]; if (!t) return;
    BONECOS.forEach(([bx, bz], i) => {
      const o = spawnMob(t, null, { x: C.x + K * bx, z: C.z + K * bz }); scene.remove(o.model.g);   // o boneco é o manequim do arsenal; o bicho por baixo some
      o.d = { ...o.d, name: 'Boneco de Treino', hp: 1e9, atk: 0, xp: 0, zeny: [0, 0], aggro: 0, speed: 0, respawn: 1e9, drops: [] }; o.hp = o.maxHp = 1e9;
      o.boneco = true; o.mvp = i === 0; o.noRespawn = true; o.bx = o.x; o.bz = o.z; o.dano = 0; o.janela = [];
      ajustarBoneco(o); bonecos.push(o);
    });
  }
  function tirarBonecos() { apaga(); for (const o of bonecos) { o.dead = true; scene.remove(o.model.g); o.lab.remove(); } mobs = mobs.filter(o => !o.boneco); bonecos = []; desafio = false; }
  /* 🎯 o Desafio dos Bonecos, refeito em 01/01. Antes valia o dano (nível x 120 por ponto): do nível 110 para cima o primeiro golpe já dava os 12 pontos, e o
     evento acabava ali, com 2 dos 6 prêmios. Agora um boneco acende por vez, com uma coluna de luz: é correr até ele e bater até a luz quebrar. A força conta,
     mas pela régua do nível: quem bate forte quebra em 4 segundos, quem está começando em até 15. De cada 5, um é o boneco MVP (vale 3, dura o dobro). */
  const regua = Forca.regua;
  const CHEIO = 1e12, RAPIDO = 4, LENTO = 15;
  let desafio = false, aceso = null, luzP = 0, folego = 0, bateu = -9, quebrados = 0, luzB = null;
  function rotulo(o) {
    const sp = o.lab.querySelector('span'); if (!sp) return; const dps = Math.round(o.janela.reduce((s2, [, v]) => s2 + v, 0) / 5);
    const t = desafio ? (o === aceso ? `<b style="position:static;background:none;width:auto;height:auto;color:#ffe08a">${o.mvp ? 'Boneco MVP: 3 pontos' : 'Bata neste!'}</b>` : `${o.mvp ? 'Boneco MVP' : 'Boneco'} <small>apagado</small>`) : `${o.titulo} <small>${dps ? dps.toLocaleString('pt-BR') + ' de dano/s' : 'bata em mim!'}</small>`;
    if (sp._t !== t) { sp._t = t; sp.innerHTML = t; }
  }
  function coluna() {   /* a luz em cima do boneco da vez */
    if (luzB) return luzB; const geo = new THREE.CylinderGeometry(1.0, 1.25, 8, 26, 6, true).translate(0, 4, 0), y = geo.attributes.position, c = []; for (let i = 0; i < y.count; i++) { const k = Math.pow(1 - y.getY(i) / 8, 1.6); c.push(k, k * .8, k * .36); } geo.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
    const soma = o => new THREE.MeshBasicMaterial({ transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, fog: false, ...o }); luzB = new THREE.Group(); luzB.add(new THREE.Mesh(geo, soma({ vertexColors: true, opacity: .8 })), new THREE.Mesh(new THREE.RingGeometry(1.35, 1.62, 48).rotateX(-Math.PI / 2).translate(0, .14, 0), soma({ color: 0xffc84a, opacity: .9 })));
    const seta = new THREE.Mesh(new THREE.ConeGeometry(.42, .85, 4).rotateX(Math.PI), new THREE.MeshPhongMaterial({ color: 0xffb428, emissive: 0xa86a08, shininess: 90, flatShading: true })); luzB.add(seta); luzB.visible = false;   /* seta dourada: a coluna some na luz dos vitrais */ scene.add(luzB); return luzB;
  }
  function acende() {
    const L = bonecos.filter(o => o !== aceso && !o.mvp), o = quebrados % 5 === 4 && aceso !== bonecos[0] ? bonecos[0] : L[Math.floor(Math.random() * L.length)]; aceso = o; luzP = folego = 0; bateu = -9; for (const q of bonecos) q.apagado = q !== o;
    const c = coluna(); c.position.set(o.bx, 0, o.bz); c.visible = true; c.scale.setScalar(o.mvp ? 1.35 : 1); Audio8.sfx('buff'); if (P.caca && P.caca.boneco) P.caca = o; if (P.alvo && P.alvo.boneco) P.alvo = o;
  }
  function apaga() { aceso = null; luzP = folego = 0; if (luzB) luzB.visible = false; for (const q of bonecos) q.apagado = false; }
  function bonecosTick(dt) {
    criarBonecos(); const a = agora(), des = a.ativo && a.tipo === 'bonecos';
    if (des !== desafio) { desafio = des; quebrados = 0; for (const o of bonecos) { o.evento = des; o.maxHp = o.hp = o.hp0 = des ? CHEIO : 1e9; ajustarBoneco(o, des ? Math.max(1, P.lv) : undefined); } if (des) { acende(); banner('BATA NO BONECO ACESO!'); } else apaga(); }
    for (const o of bonecos) {
      o.x = o.bx; o.z = o.bz; o.state = 'idle'; o.stun = 0;
      const perdeu = (o.hp0 || o.maxHp) - o.hp; if (perdeu > 0) { o.dano += perdeu; o.janela.push([time, perdeu]); if (o === aceso) { folego = Math.min(1, folego + perdeu / (regua(P.lv) * RAPIDO * (o.mvp ? 2 : 1))); bateu = time; } }
      o.janela = o.janela.filter(([t2]) => time - t2 < 5);
    }
    if (aceso) {
      const k = aceso.mvp ? 2 : 1; if (time - bateu < 2) { const forte = Math.min(folego, dt / (RAPIDO * k)); folego -= forte; luzP += Math.max(forte, dt / (LENTO * k)); }
      { const q = luzB.children[2]; q.position.y = 3.75 + Math.sin(time * 4) * .18; q.rotation.y = time * 2.2; }
      luzB.children[0].material.opacity = (.55 + .25 * Math.sin(time * 5)) * (1 - luzP * .6);
      if (luzP >= 1) { const o = aceso, p = new THREE.Vector3(o.bx, 1.6, o.bz); quebrados++; burst(p, 0xffd060, 30, 6, .9); if (typeof VFX !== 'undefined') VFX.wave(o.bx, o.bz, o.mvp ? 5 : 3.2, 0xffc84a, .6); Audio8.sfx('coin'); ponto(o.mvp ? 3 : 1); acende(); }
    }
    for (const o of bonecos) o.hp = o.hp0 = o === aceso ? o.maxHp * (.03 + .97 * (1 - luzP)) : o.maxHp;
    if ((dpsT -= dt) <= 0) { dpsT = 0.5; for (const o of bonecos) rotulo(o); }
  }
  // ---------------- 🗡️ Duelo da Guilda: PvP dentro do castelo em rodadas de 5 minutos (21h00, 21h10, 21h20)
  // rodada de 10 min: 2 de preparação (sem PvP) + 5 de luta + 3 de intervalo (21h00, 21h10, 21h20)
  let faseTeste = null;
  function fase() { const a = agora(); if (!a.ativo || a.tipo !== 'pvp') return null; if (forcado) return faseTeste || 'luta'; const m = new Date().getMinutes() % 10; return m < 2 ? 'prep' : m < 7 ? 'luta' : 'pausa'; }
  function pvpAtivo() { return dentro() && fase() === 'luta'; }
  // ⚖️ no Duelo todo mundo fica IGUAL (pedido do Rone): nível 100, os mesmos atributos (o principal da classe mais alto),
  // sem equipamento nem carta e com TODAS as habilidades no máximo. A barra de atalhos do duelo é separada e fica guardada.
  // O personagem de verdade nunca é salvo assim (save() usa P._duelo).
  const DUELO_K = ['lv', 'str', 'agi', 'vit', 'int', 'dex', 'luk', 'equip', 'cards', 'skillLv', 'tier', 'statPts', 'skillPts', 'bar', 'bars', 'barIdx'];
  function igualar() {
    if (P._duelo) return; const o = {}; for (const k of DUELO_K) o[k] = P[k]; o.hp = P.hp; o.sp = P.sp; P._duelo = o;
    const c = CLS(), prin = c.magic ? 'int' : c.dmg === 'dex' ? 'dex' : 'str';
    Object.assign(P, { lv: 100, str: 40, agi: 50, vit: 70, int: 40, dex: 50, luk: 25, equip: {}, cards: {}, tier: 2, statPts: 0, skillPts: 0 }); P[prin] = 110;
    P.skillLv = {}; for (const sk of SKILLS) P.skillLv[sk.id] = SK_MAX;
    P.bars = Array.isArray(P.dueloBars) && P.dueloBars.length === 3 ? P.dueloBars : [Array(BAR_N).fill(null), Array(BAR_N).fill(null), Array(BAR_N).fill(null)]; P.barIdx = 0; P.bar = P.bars[0];
    P.hp = stats.maxHp(); P.sp = stats.maxSp();
    try { buildHotbar(); } catch (e) { }
    banner('DUELO: TODOS IGUAIS'); log('<b>Duelo da Guilda:</b> aqui todo mundo fica <b>igual</b>: nível 100, os mesmos atributos, <b>sem equipamento</b> e com <b>todas as habilidades no nível 10</b>. Use a preparação para pôr as habilidades na barra (no lápis) e separar as poções. Ao sair, tudo volta ao normal.', 'gold');
  }
  function restaurar() {
    if (!P._duelo) return; P.dueloBars = P.bars; const o = P._duelo; delete P._duelo;
    for (const k of DUELO_K) P[k] = o[k]; P.hp = Math.min(o.hp, stats.maxHp()); P.sp = Math.min(o.sp, stats.maxSp());
    try { buildHotbar(); save(); } catch (e) { } log('Seu personagem voltou ao normal.', 'sys'); if (o.xpPremio) { gainXp(o.xpPremio); log(`Dos prêmios do Duelo: <b>${Premios.num(o.xpPremio)}</b> XP.`, 'xp'); }
  }
  function pvpKill(nome) { ponto(2); log(`Você derrubou <b>${nome}</b> no Duelo da Guilda! 2 pontos.`, 'gold'); }
  /* 01/01: quem chegava sozinho ao Duelo passava a noite sem ganhar um ponto. Enquanto não tem outro da guilda no castelo, uma armadura do arsenal acorda e duela
     (é um monstro, com nome de monstro: não finge ser jogador). Criado para o jogo, não está no livro. */
  let armaV = null, armaT = 2, tempoL = 0, comGente = false;
  function dueloTick(dt, f) {
    const gente = daGuilda().length; if (f === 'luta') { tempoL += dt; if (gente) comGente = true; } else { if (f === 'pausa' && comGente && tempoL > 180) { ponto(2); log('Você lutou a rodada inteira: 2 pontos.', 'gold'); } tempoL = 0; comGente = false; }
    if (armaV && (armaV.dead || f !== 'luta' || gente)) { if (!armaV.dead) { armaV.dead = true; scene.remove(armaV.model.g); armaV.lab.remove(); mobs = mobs.filter(o => o !== armaV); } armaV = null; armaT = 4; }
    if (f !== 'luta' || gente || armaV || P.dead || (armaT -= dt) > 0) return;
    const p = [[-9, 0], [9, 0], [0, 6], [0, -5]].sort(() => Math.random() - .5).find(q => Math.hypot(C.x + K * q[0] - P.x, C.z + K * q[1] - P.z) > 8) || [0, 6]; armaV = invasor('soldadoMemoria', p, { nome: 'Armadura Viva', seg: 1, fere: .05, xp: 0, cr: 0 });
    armaV.d.hp = armaV.hp = armaV.maxHp = VIDA_ARMA; armaV.d.def = 90; if (!avisouArma) { avisouArma = true; log('Ninguém mais da guilda chegou: uma <b>Armadura Viva</b> desceu do arsenal para duelar com você. Cada uma vale 1 ponto.', 'gold'); }
  }
  const VIDA_ARMA = 300000; let avisouArma = false;
  const volta = () => ({ x: C.x + K * rand(-6, 6), z: C.z + K * rand(-2, 5) });
  let rodadaAvisada = '';
  // ---------------- laço
  let avisou = '', estava = false;
  function update(dt) {
    const den = dentro(); if (den) monta(); g.visible = den; bobo.g.visible = den; for (const n of NPCS_C) n.g.visible = den;
    const a = agora(), e = typeof Guilda !== 'undefined' && Guilda.minha();
    // avisos para a guilda (em qualquer lugar do mapa)
    if (e && a.tipo && running) { const k = a.dia + (a.ativo ? 'on' : a.falta <= 5 && a.falta > 0 ? 'pre' : ''); if (k !== avisou && (a.ativo || (a.falta <= 5 && a.falta > 0))) { avisou = k; typeof Anuncio !== 'undefined' && Anuncio.mostrar({ img: `${window.GAME_BASE || ''}arte/${IMG[a.tipo].includes('/') ? IMG[a.tipo] : 'ui/' + IMG[a.tipo]}.webp`, cor: a.ativo ? 'verde' : 'ouro', tag: a.ativo ? 'BRINCADEIRA DA GUILDA · ATÉ 21H30' : 'EM ' + a.falta + ' MINUTOS · GUILDA', titulo: semEmoji(NOME[a.tipo]), sub: maiuscula(DESC[a.tipo]) + '.', botao: 'Ir ao castelo', acao: () => entrar(), seg: 10 }); log(a.ativo ? `🏰 <b>Brincadeira da guilda começou: ${semEmoji(NOME[a.tipo])}!</b> ${maiuscula(DESC[a.tipo])}. Entre pelo 🛡️ Guilda → Castelo (até 21h30).` : `🏰 Em ${a.falta} min, no castelo da guilda: <b>${semEmoji(NOME[a.tipo])}</b>.`, 'gold'); Audio8.sfx('buff'); } }
    if (!den) { if (estava) { estava = false; Placar.some(); } if (baus.length || vivos().length) limpar(); if (bonecos.length) tirarBonecos(); if (P._duelo) restaurar(); return; }
    estava = true; bonecosTick(dt); placar(dt);
    { const f = den ? fase() : null; if (f === 'prep' || f === 'luta') igualar(); else if (P._duelo) restaurar();
      if (f) { const k = a.dia + f + Math.floor(new Date().getMinutes() / 10); if (k !== rodadaAvisada) { rodadaAvisada = k;
        if (f === 'prep') { banner('PREPARAÇÃO: 2 MINUTOS'); Audio8.sfx('buff'); log('<b>Preparação (2 minutos):</b> arrume as habilidades na barra e as poções. Depois a luta vale por 5 minutos.', 'gold'); }
        else if (f === 'luta') { banner('DUELO DA GUILDA: VALENDO!'); Audio8.sfx('boom'); log('<b>Valendo por 5 minutos!</b> Todo mundo da guilda aqui dentro pode se atacar. Quem cai volta no saguão, sem perder nada.', 'gold'); }
        else { banner('INTERVALO'); log('Fim da rodada. A próxima começa às 21h10 / 21h20 (com 2 minutos de preparação).', 'sys'); } } } }
    if (!g.userData.luzK) { g.userData.luzK = 1; g.traverse(o => { if (o.isLight && o.distance) { o.distance *= K; o.intensity *= 1.15; } }); }   // as luzes alcançam o castelo maior
    estandarte(); quadro(); paredesNaFrente();
    if (camS.pitch < 0.16) camS.pitch += (0.16 - camS.pitch) * Math.min(1, dt * 3);   /* antes era presa em 0,6, olhando para o chão: agora dá para ver as paredes, porque a que estiver na frente some inteira */
    if (camS.dist > 11) camS.dist = 11;   // com o castelo maior, a câmera muito longe saía da sala e a parede tapava tudo   // câmera um pouco por cima: vê a sala inteira
    for (const v of velas) v.material.opacity = 0.75 + Math.sin(time * 9 + v.position.x * 3) * 0.2;
    if (g.userData.globo) g.userData.globo.rotation.y += dt * 0.3;
    // gente andando pelo castelo (param um pouco em cada ponto e olham para você quando passa perto)
    for (const n of NPCS_C) {
      if (!n.act && typeof SpriteKit !== 'undefined' && SpriteKit.ready) { n.act = SpriteKit.actor({ kind: 'dir', base: n.base, nome: n.nome }); n.g.add(n.act.root); }
      if (!n.act) continue;
      const perto = Math.hypot(P.x - (C.x + K * n.x), P.z - (C.z + K * n.z)) < 2.4;
      let anda = false;
      if (n.para > 0) n.para -= dt;
      else if (!perto) { const [tx, tz] = n.pts[n.i], dx = tx - n.x, dz = tz - n.z, d = Math.hypot(dx, dz); if (d < 0.2) { n.i = (n.i + 1) % n.pts.length; n.para = rand(1, 3.5); } else { n.x += dx / d * Math.min(d, n.vel / K * dt); n.z += dz / d * Math.min(d, n.vel / K * dt); n.face = Math.atan2(dx, dz); anda = true; } }
      n.g.position.set(C.x + K * n.x, 0, C.z + K * n.z);
      n.act.update(dt, { face: perto && !anda ? Math.atan2(P.x - (C.x + K * n.x), P.z - (C.z + K * n.z)) : n.face, moving: anda });
    }
    for (const f of g.userData.fogos) f.scale.set(1.1 + Math.sin(time * 11 + f.position.x) * 0.1, 1.5 + Math.sin(time * 8 + f.position.z) * 0.15, 1);
    brilhoArco(portal, 0.4, 2.5);
    if (!bobo.act && typeof SpriteKit !== 'undefined' && SpriteKit.ready) { bobo.act = SpriteKit.actor({ kind: 'dir', base: 's_menino', nome: 'Bobo da Corte' }); bobo.g.add(bobo.act.root); const ch = typeof iconeSprite === 'function' ? iconeSprite('🃏') : null; if (ch) { ch.position.y = 2.4; bobo.g.add(ch); } }
    if (bobo.act) bobo.act.update(dt, { face: Math.atan2(P.x - bobo.x, P.z - bobo.z), moving: false });
    if (a.ativo && a.tipo === 'monstros') caçada(dt);
    if (a.ativo && a.tipo === 'chefe') chefeTick(dt);
    if (a.ativo && a.tipo === 'baus') bausTick(dt); else if (baus.length) limpaBaus();
    if (a.tipo === 'pvp') dueloTick(dt, fase());
    if (!a.ativo && vivos().length) { if (chefe) log('Deu 21h30 e o <b>Campeão Sombrio</b> foi embora. Ele volta na terça que vem.', 'sys'); limpar(); }
    // portal de saída
    const d = Math.hypot(P.x - SAIDA_IN.x, P.z - SAIDA_IN.z); if (d > 3) armada = true; if (armada && d < 1.4 && !P.dead) sair();
  }
  function nearest() {
    if (!dentro()) return null;
    if (Math.hypot(P.x - bobo.x, P.z - bobo.z) < 2.6) return { label: '🃏 Jogar jokenpô com o Bobo', fn: () => jokenpo() };
    for (const n of NPCS_C) if (Math.hypot(P.x - (C.x + K * n.x), P.z - (C.z + K * n.z)) < 2.4) return n.nome === 'Capitão da Guarda de Auren' ? { label: 'Trocar emblemas com o Capitão da Guarda de Auren', fn: () => troca() } : { label: `💬 Falar com ${n.nome}`, fn: () => dialog(`${n.ic} ${n.nome}`, n.fala, [{ label: 'Até mais' }]) };
    for (const b of baus) if (!b.ab && Math.hypot(P.x - b.x, P.z - b.z) < 2.4) return { label: 'Abrir o baú', fn: () => abrirBau(b) };
    if (!desafio) for (const o of bonecos) if (Math.hypot(P.x - o.x, P.z - o.z) < 2.6) return { label: `⚙️ Nível do ${o.mvp ? 'boneco MVP' : 'boneco'} (Nv ${o.d.lv})`, fn: () => escolherNivelBoneco(o) };
    if (Math.hypot(P.x - QUADRO.x, P.z - QUADRO.z) < 2.6) return { label: '📜 Brincadeiras das 21h', fn: () => info(true) };
    return null;
  }
  const figura = (n, k = 24) => `<img src="${window.GAME_BASE || ''}arte/${n.includes('/') ? n : 'ui/' + n}.webp" alt="" style="width:${k}px;height:${k}px;object-fit:contain;border-radius:${Math.round(k / 4)}px;flex:none">`;
  /* o painel das brincadeiras (janela da guilda e quadro do vestíbulo): hoje, os 6 prêmios do nível de quem olha e a semana. Não pode mudar sozinho de uma hora para outra: a janela da guilda se refaz */
  function info(dlg) {
    const a = agora(), e = E(), d = new Date().getDay(), lin = (i, t) => `<div style="display:flex;align-items:center;gap:8px;margin:3px 0">${i}<span>${t}</span></div>`;
    const hoje = a.tipo ? `<div style="display:flex;gap:10px;align-items:flex-start">${figura(IMG[a.tipo], 46)}<div><b>${a.ativo ? 'Agora' : a.falta > 0 ? 'Hoje às 21h' : 'Hoje já foi'}: ${semEmoji(NOME[a.tipo])}</b>${a.ativo ? ' (até 21h30)' : ''}<br><small>${maiuscula(DESC[a.tipo])}.</small></div></div>` : d ? 'Hoje não tem brincadeira no castelo: sábado é noite de a guilda subir a Torre do Cisma. Às 20h desce o <b>Primeiro Silêncio</b>.' : 'Hoje não tem brincadeira no castelo: domingo é dia da <b>Guerra de Guildas</b>, das 18h às 19h, na Fortaleza das Bandeiras.';
    const pr = premiosDe(nv()).map((o, i) => `<div style="display:flex;align-items:center;gap:8px;margin:2px 0;${i < e.prem ? 'opacity:.55' : ''}"><small style="flex:none;width:74px">${i < e.prem ? 'já ganhou' : `${(i + 1) * 5} pontos`}</small><span class="pm-l">${Premios.curto(o)}</span></div>`).join('');
    const txt = `${hoje}<div style="margin-top:10px"><b>Seus pontos hoje: ${e.pts}</b> <small>Um prêmio a cada 5 pontos, mais ${crDe(nv()).toLocaleString('pt-BR')} coroas em cada um.</small></div>${pr}<div style="margin-top:10px">${[1, 2, 3, 4, 5].map(k => lin(figura(IMG[TIPOS[k]]), `${k === d ? '<b>' : ''}${maiuscula(DIAS[k])}: ${semEmoji(NOME[TIPOS[k]])}${k === d ? '</b>' : ''}`)).join('')}</div>`;
    if (dlg) dialog('Brincadeiras da Guilda', txt, [{ label: 'Fechar' }]);
    return txt;
  }
  if (typeof MASMORRAS !== 'undefined') MASMORRAS.castelo = { criarRemoto, morreu() { P.voltaCastelo = true; P.deadT = 2.5; log('Você caiu. Volta no saguão em 2 segundos, sem perder nada.', 'sys'); }, update: () => { }, minimap: (mg) => { const W = mg.canvas.width, H = mg.canvas.height; mg.fillStyle = '#2a2014'; mg.fillRect(0, 0, W, H); mg.textAlign = 'center'; mg.fillStyle = '#ffd860'; mg.font = 'bold 13px Georgia'; mg.fillText('Castelo', W / 2, H / 2 - 6); mg.fillStyle = '#f0e2c0'; mg.font = 'bold 11px sans-serif'; mg.fillText(`${E().pts} pts`, W / 2, H / 2 + 12); mg.textAlign = 'left'; }, pres: () => null, saida: { x: VIL.x, z: VIL.z + 4 } };
  /* o automático pergunta: tem evento aqui agora? (auto.js) */
  const brinca = () => { const a = agora(); return a.ativo && dentro() ? { nome: semEmoji(NOME[a.tipo]).replace(/ \(PvP\)/, ''), img: IMG[a.tipo] } : null; };
  return { brinca, IMG, pres, premiosDe, entrar, sair, update, nearest, onKill, info, agora, ocasioes, pontos: () => E().pts, NOME, DESC, camFora, pvpAtivo, pvpKill, volta, igualar, restaurar, _forcar: t => { forcado = t; }, _fase: f => { faseTeste = f; }, _baus: () => baus };
})();
