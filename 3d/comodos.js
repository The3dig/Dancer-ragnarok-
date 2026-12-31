// =====================================================================
//  🏗️ Cômodos da casa, móveis de verdade e a governanta (pedido do Rone: "faz valer a pena os móveis
//  da casa"; "a casa pode ficar gigante de cômodos e cheia de móveis"; "uma NPC limpando, igual ao Rag,
//  que vai te falando se dá para comprar os móveis"; "deixa os móveis com muito material").
//  - Mestre de Obras Tibério (do lado de fora da casa) constrói 8 cômodos, cada um mais caro.
//  - Cada cômodo tem 5 móveis que pedem coroas e MUITO material de monstro.
//  - Todo móvel dá CONFORTO. Ao sair de casa você fica 1 hora "🏠 Descansado": bônus de XP, drop e
//    coroas que crescem com o conforto (os móveis antigos da sala também contam).
//  - Governanta Clara varre a casa e diz o que já dá para fazer.
//  Os cômodos ficam lado a lado (fora do mapa, como a casa) e se ligam por portas de luz.
// =====================================================================
'use strict';
const Comodos = (() => {
  // janelas com paisagem (de dia) e céu estrelado (no Observatório), no lugar do azul liso (27/11)
  const JANELA = {};
  function janelaMat(noite) {
    const k = noite ? 'n' : 'd'; if (JANELA[k]) return JANELA[k];
    const c = document.createElement('canvas'); c.width = 128; c.height = 128; const x = c.getContext('2d');
    if (noite) { const g = x.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, '#0a0e2a'); g.addColorStop(1, '#2a3a7a'); x.fillStyle = g; x.fillRect(0, 0, 128, 128);
      for (let i = 0; i < 60; i++) { x.fillStyle = `rgba(255,255,230,${0.4 + Math.random() * 0.6})`; const s = Math.random() < 0.15 ? 2 : 1; x.fillRect(Math.random() * 128, Math.random() * 100, s, s); }
      x.fillStyle = '#f6f0d0'; x.beginPath(); x.arc(92, 30, 12, 0, 7); x.fill(); x.fillStyle = '#0e1430'; x.beginPath(); x.arc(98, 26, 11, 0, 7); x.fill(); }
    else { const g = x.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, '#7ab8e8'); g.addColorStop(0.65, '#d8ecf4'); x.fillStyle = g; x.fillRect(0, 0, 128, 128);
      x.fillStyle = '#fff6c0'; x.beginPath(); x.arc(96, 28, 11, 0, 7); x.fill();
      for (const [y0, cor] of [[84, '#7aa86a'], [100, '#5a8a4a'], [116, '#4a7a3a']]) { x.fillStyle = cor; x.beginPath(); x.moveTo(0, 128); for (let i = 0; i <= 128; i += 8) x.lineTo(i, y0 - Math.sin(i * 0.05 + y0) * 8); x.lineTo(128, 128); x.fill(); }
      x.fillStyle = 'rgba(255,255,255,.85)'; x.beginPath(); x.arc(30, 30, 8, 0, 7); x.arc(40, 33, 7, 0, 7); x.arc(21, 34, 6, 0, 7); x.fill(); }
    const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding;
    return (JANELA[k] = new THREE.MeshBasicMaterial({ map: t, toneMapped: false }));
  }
  const H = 7.6, LAR_MIN = 60;
  const S = () => { const c = (P.casa = P.casa || { mov: {}, bau: {} }); c.salas = c.salas || {}; c.mob = c.mob || {}; return c; };
  const it = id => ITEMS[id] || { name: id, ic: '❔' };
  // ---------------- os 8 cômodos: [nome, ícone, coroas, materiais, piso, parede]
  const SALAS = [
    { id: 'quarto', nome: 'Quarto Real', ic: '🛏️', cr: 60000, mat: { raiz: 80, casca: 60 }, piso: 0x9a6a44, parede: 0xd8c8a8 },
    { id: 'biblio', nome: 'Biblioteca Arcana', ic: '📚', cr: 150000, mat: { fio: 80, cristal: 60 }, piso: 0x6a4a30, parede: 0x5a4a6a },
    { id: 'trofeus', nome: 'Sala de Troféus', ic: '🏆', cr: 300000, mat: { lasca: 120, escama: 80 }, piso: 0x7a6a5a, parede: 0x8a2a2a },
    { id: 'cozinha', nome: 'Cozinha e Adega', ic: '🍷', cr: 500000, mat: { fibra: 120, seiva: 100 }, piso: 0x8a7a6a, parede: 0xc8b090 },
    { id: 'atelie', nome: 'Ateliê do Artesão', ic: '🛠️', cr: 800000, mat: { brasao: 120, placa_vazio: 120 }, piso: 0x6a5a4a, parede: 0x9a8a70 },
    { id: 'jardim', nome: 'Jardim de Inverno', ic: '🌿', cr: 1200000, mat: { membrana: 150, osso_raiz: 150 }, piso: 0x6a8a5a, parede: 0xbfe0c8 },
    { id: 'salao', nome: 'Salão Nobre', ic: '👑', cr: 2000000, mat: { placa_antiga: 200, lembranca: 150 }, piso: 0x3a2a4a, parede: 0xe8d8a8 },
    { id: 'observ', nome: 'Observatório Estelar', ic: '🔭', cr: 3500000, mat: { estilhaco_vivo: 200, eco_cidade: 200 }, piso: 0x1a1a3a, parede: 0x2a2a5a },
  ];
  // ---------------- móveis de cada cômodo: [id, nome, ícone, coroas, materiais, conforto, tipo, x, z, giro, cor]
  const M = (id, nome, ic, cr, mat, conf, tipo, x, z, r = 0, cor = 0x8a5a3a) => ({ id, nome, ic, cr, mat, conf, tipo, x, z, r, cor });
  const MOVEIS = {
    quarto: [M('q_cama', 'Cama de Dossel', '🛏️', 20000, { la: 30, raiz: 60 }, 30, 'dossel', -3.6, -5.2, 0, 0x7a1a2a), M('q_tapete', 'Tapete Bordado', '🟥', 8000, { la: 40, fio: 20 }, 12, 'tapete', 0, 0, 0, 0x6a1a3a), M('q_armario', 'Guarda-Roupa', '🚪', 12000, { raiz: 80, casca: 40 }, 15, 'armario', 4.2, -6.75, 0, 0x5a3a24), M('q_penteadeira', 'Penteadeira com Espelho', '🪞', 15000, { cristal: 20, raiz: 40 }, 15, 'penteadeira', 6.75, 4, -Math.PI / 2, 0x8a5a3a), M('q_lustre', 'Lustre de Velas', '🕯️', 18000, { lasca: 20, gosma: 60 }, 18, 'lustre', 0, 0, 0, 0xd9a63a)],
    biblio: [M('b_estante1', 'Estante Alta', '📚', 30000, { fio: 60, raiz: 100 }, 20, 'estanteAlta', -4.62, -7.07, 0, 0x4e2e1c), M('b_estante2', 'Estante de Grimórios', '📕', 40000, { fio: 80, cristal: 40 }, 25, 'estanteGrim', 4.62, -7.07, 0, 0x452436), M('b_mesa', 'Mesa de Leitura', '🕮', 25000, { raiz: 60, po_eco: 80 }, 18, 'mesaleitura', 0, -5.1, 0, 0x5a3a24), M('b_globo', 'Globo do Reino', '🌐', 35000, { cristal: 60, areia_rubra: 60 }, 22, 'globo', -5.1, 5.1, 0, 0x2a6aa8), M('b_cristal', 'Cristal de Estudo', '💠', 50000, { cristal_puro: 4, cristal: 80 }, 30, 'cristal', 5.1, 5.1, 0, 0x7ae0ff)],
    trofeus: [M('t_armadura', 'Armadura em Pé', '🛡️', 60000, { lasca: 150, escama: 60 }, 30, 'armadura', -5.5, -5.5, 0, 0x9aa8c0), M('t_vitrine', 'Vitrine de Troféus', '🏆', 70000, { cristal: 100, lasca: 80 }, 32, 'vitrine', 0, -6.7, 0, 0xd9a63a), M('t_cabeca', 'Cabeça de Fera', '🐗', 50000, { presa: 80, escama: 80 }, 25, 'cabeca', 5, -7.2, 0, 0x6a4a3a), M('t_espadas', 'Espadas Cruzadas', '⚔️', 55000, { lasca: 100, nucleo_ferro: 3 }, 28, 'espadas', -7.2, 4, Math.PI / 2, 0xdfe6f0), M('t_estandarte', 'Estandartes de Guerra', '🚩', 45000, { fio: 100, veu: 60 }, 22, 'estandartes', 7.1, 4, -Math.PI / 2, 0xa8182a)],
    cozinha: [M('c_fogao', 'Fogão a Lenha', '🔥', 90000, { fibra: 150, cinza: 100 }, 35, 'fogao', -4.6, -6.5, 0, 0x5a5a5a), M('c_mesa', 'Mesa do Banquete', '🍗', 80000, { fibra: 120, raiz: 200 }, 32, 'banquete', 0, 0, 0, 0x6a4a2a), M('c_barris', 'Barris da Adega', '🍷', 70000, { seiva: 150, casca: 150 }, 28, 'barris', 4.6, -6, 0, 0x6a3a1a), M('c_prateleira', 'Prateleira de Potes', '🏺', 60000, { pele_cinza: 100, gosma: 200 }, 25, 'prateleira', -7.05, 3.7, Math.PI / 2, 0x8a6a4a), M('c_caldeirao', 'Caldeirão Borbulhante', '🫕', 100000, { brasa: 120, seiva: 100 }, 38, 'caldeirao', 4.5, 3, 0, 0x3a3a3a)],
    atelie: [M('a_bigorna', 'Bigorna Mestra', '⚒️', 140000, { brasao: 150, aco_valdora: 6 }, 40, 'bigorna', -4.5, -4.5, 0, 0x5a5a66), M('a_bancada', 'Bancada de Ferramentas', '🛠️', 120000, { placa_vazio: 150, fibra: 150 }, 35, 'bancada', 1.6, -6.7, 0, 0x6a4a2a), M('a_tear', 'Tear de Tapeçaria', '🧵', 110000, { fio: 200, la: 80 }, 32, 'tear', 5.9, -3.8, -Math.PI / 2, 0x8a5a3a), M('a_manequim', 'Manequim de Armaduras', '🧍', 100000, { estilhaco: 150, brasao: 100 }, 30, 'armadura', -6, 3, Math.PI / 2, 0xb08a3a), M('a_forno', 'Forno de Vidro', '🏺', 150000, { brasa: 200, cristal: 150 }, 42, 'fogao', 6.5, 4.5, -Math.PI / 2, 0x7a3a2a)],
    jardim: [M('j_fonte', 'Fonte de Pedra', '⛲', 220000, { osso_raiz: 200, membrana: 150 }, 50, 'fonte', 0, 0, 0, 0x9ab0c8), M('j_arvore', 'Árvore Interna', '🌳', 200000, { membrana: 200, muda: 6 }, 48, 'arvore', -4.5, -4, 0, 0x4a8a3a), M('j_flores', 'Canteiros de Flores', '🌸', 150000, { flor: 60, osso_raiz: 150 }, 40, 'flores', 4.5, -4.5, 0, 0xff8ab0), M('j_banco', 'Banco do Jardim', '🪑', 120000, { cristal_carne: 150, raiz: 200 }, 35, 'banco', 4.5, 3.5, 0, 0x8a6a4a), M('j_borboletas', 'Viveiro de Borboletas', '🦋', 250000, { asa_eco: 300, membrana: 150 }, 55, 'viveiro', -4.5, 4, 0, 0x7ae0ff)],
    salao: [M('s_trono', 'Trono Dourado', '👑', 400000, { placa_antiga: 250, lembranca: 150 }, 70, 'trono', 0, -5.6, 0, 0xd9a63a), M('s_tapete', 'Tapete Real', '🟥', 250000, { fio: 300, lembranca: 100 }, 50, 'tapetelongo', 0, 0, 0, 0xa8182a), M('s_lustre', 'Lustre de Cristal', '💎', 350000, { cristal_puro: 12, placa_antiga: 150 }, 65, 'lustre', 0, -1, 0, 0x9ae0ff), M('s_quadros', 'Galeria de Retratos', '🖼️', 300000, { lembranca: 200, veu: 150 }, 55, 'quadros', -7.2, 0, Math.PI / 2, 0x8a5a3a), M('s_colunas', 'Colunas de Mármore', '🏛️', 380000, { placa_antiga: 300, osso_raiz: 150 }, 60, 'colunas', 0, 0, 0, 0xeae2d0)],
    observ: [M('o_telescopio', 'Grande Telescópio', '🔭', 700000, { estilhaco_vivo: 250, nucleo_ferro: 10 }, 90, 'telescopio', 0, -4.5, 0, 0xd9a63a), M('o_esfera', 'Esfera Armilar', '🪐', 600000, { eco_cidade: 250, po_estelar: 6 }, 80, 'esfera', -4.5, 1, 0, 0xd9a63a), M('o_mapa', 'Mapa do Céu', '🗺️', 500000, { placa_submersa: 200, estilhaco_vivo: 150 }, 70, 'mapaceu', -4.4, -7.2, 0, 0x1a2a5a), M('o_cupula', 'Cúpula de Estrelas', '✨', 900000, { po_estelar: 12, eco_cidade: 300 }, 110, 'cupula', 0, 0, 0, 0xfff0a0), M('o_cristal', 'Cristal do Firmamento', '🔮', 800000, { ovo_abismo: 200, olho_vazio: 8 }, 100, 'cristal', 4.5, 3, 0, 0xb46bff)],
  };
  const VELHOS = 8 * 6;                         // os 8 móveis antigos da sala valem 6 de conforto cada
  function conforto() {
    const c = S(); let n = Object.keys(c.mov || {}).length * 6;
    for (const k in MOVEIS) for (const m of MOVEIS[k]) if (c.mob[m.id]) n += m.conf;
    return n;
  }
  const naSala = R => (/^(Biblioteca|Sala|Cozinha)/.test(R.nome) ? 'na ' : 'no ') + R.nome;   /* na Biblioteca, no Quarto */
  const CONF_MAX = VELHOS + Object.values(MOVEIS).flat().reduce((a, m) => a + m.conf, 0);
  // bônus do "🏠 Descansado" (1 hora depois de sair de casa)
  const bonusDe = cf => ({ xp: Math.min(0.30, cf * 0.0002 * 1.5), drop: Math.min(0.15, cf * 0.0001), cr: Math.min(0.20, cf * 0.00012) });
  function bonus(k) { if (!(P.larAte > Date.now())) return 0; return bonusDe(conforto())[k] || 0; }
  const pct = v => Math.round(v * 1000) / 10 + '%';

  // ---------------- os cômodos no mundo (um ao lado do outro, a oeste da casa)
  const ROOMS = SALAS.map((s, k) => ({ ...s, k, f: CASA_SALAS[k], g: null, objs: {} }));
  const PH = (c, e = 0) => new THREE.MeshPhongMaterial({ color: c, emissive: e, shininess: 80 }), B = c => new THREE.MeshBasicMaterial({ color: c, toneMapped: false });
  // 🚪 porta de verdade (pedido do Rone: "a porta não aparece / está zuada"): moldura de madeira com arco, placa com o nome do
  // cômodo do outro lado e, desde 26/12, um corredor de verdade atrás dela (moveis3d.js), no lugar da placa de luz bege
  const soleiras = [];
  function placaNome(txt, w, h, cor = '#ffd860') { const c = document.createElement('canvas'); c.width = 512; c.height = Math.round(512 * h / w); const q = c.getContext('2d'), H2 = c.height; const g = q.createLinearGradient(0, 0, 0, H2); g.addColorStop(0, '#4a3320'); g.addColorStop(1, '#2a1c10'); q.fillStyle = g; q.fillRect(0, 0, 512, H2); q.strokeStyle = '#d9a63a'; q.lineWidth = 6; q.strokeRect(4, 4, 504, H2 - 8); q.lineWidth = 1.5; q.strokeRect(12, 12, 488, H2 - 24); q.fillStyle = cor; q.textAlign = 'center'; q.textBaseline = 'middle'; let f = 44; do q.font = `bold ${f}px Cinzel, Georgia, serif`; while (q.measureText(txt).width > 460 && --f > 16); q.fillText(txt, 256, H2 / 2 + 2);
    const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); }
  function portaBonita(par, x, y, z, ry, nome) {
    const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; par.add(g);
    g.add(Moveis3D.peca('arcoPorta'));
    /* soleira: um brilho no chão mostra que ali se passa */
    const so = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: soleiraTex(), color: 0xffd890, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); so.position.set(0, 0.045, 0.55); g.add(so); soleiras.push(so); g.userData.soleira = so;
    if (nome) { const pl = placaNome(nome, 2.6, 0.5); pl.position.set(0, 4.92, 0.06); g.add(pl); g.userData.placa = pl; }
    return g;
  }
  let _sol = null; function soleiraTex() { if (_sol) return _sol; const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 2, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return (_sol = new THREE.CanvasTexture(c)); }
  /* a porta fechada em arco (ainda não há cômodo do outro lado) */
  function portaoFechado(par, x, z, ry) { const m = Moveis3D.peca('portaoArco'); m.position.set(x, 0, z); m.rotation.y = ry; par.add(m); return m; }
  const ESTILO = {
    quarto: { parede: 0xe2cdb0, lambri: 0x7a4a34, cortina: 0x8a2438, oculos: [[0, -1.4]] },
    biblio: { parede: 0x6e5a80, lambri: 0x5a3a28, vigaC: 0x4a2e1e, portas: [[1, 0, 1.62, 1], [3, 0, 1.62, 1], [2, 0, 1.62, 1]], jan: [], limpa: true, vigas: [-.5, .5], passadeira: 0x4a1a5e },   /* as paredes são estantes: biblioteca.js */
    trofeus: { parede: 0x9a564a, lambri: 0x5e3a26, cortina: 0x2a2a34, chao: 'xadrez', piso: 0x5a4636, piso2: 0xa8957c },
    cozinha: { parede: 0xe8d4b0, lambri: 0x8a6240, cortina: 0xc8803a, chao: 'xadrez', piso: 0x9a5a3e, piso2: 0xd8c4a0 },
    atelie: { parede: 0xc8b48e, lambri: 0x76583a, cortina: 0x4a6a58 },
    jardim: { parede: 0xc6e2c8, lambri: 0x6a8a58, cortina: 0x5a9a5a, chao: 'pedra', piso: 0x74846a, vigaC: 0x6a5a3c, oculos: [[0, -2.2], [0, 2.2]] },
    salao: { parede: 0xf0dfae, lambri: 0x8a6a3a, cortina: 0x8a1c30, chao: 'xadrez', piso: 0x4a3658, piso2: 0xe8dcc4, vigaC: 0x8a6428, oculos: [[0, -4.6], [0, 4.6]] },
    observ: { parede: 0x40426c, lambri: 0x4a3e52, cortina: 0x5a4c98, piso: 0x54465c, vigaC: 0x54424c },
  };
  function montarSala(R) {
    if (R.g) return; const f = R.f, g = new THREE.Group(); g.position.set(f.x, f.y, f.z); g.visible = false; scene.add(g); R.g = g;
    // o cômodo inteiro numa peça só (moveis3d.js): piso, lambri, enxaimel, vigas, janelas; cada um com o seu jeito
    const E = ESTILO[R.id]; g.add(Casas3D.peca('sala_' + R.id, o => { Moveis3D.sala(o, H, { parede: R.parede, piso: R.piso, portas: [...(SALAS[R.k + 1] ? [[1, 0, 1.62, 1]] : []), [3, 0, 1.62, 1]], jan: [[2, -3.6], [2, 3.6]], ...E }); if (CasaDecor.SALA[R.id]) CasaDecor.SALA[R.id](o); }, { luz: .2, fiel: 1.25 }));   /* as peças de apoio (casa_decor.js) vão na mesma malha */
    for (const [x, z, r] of CasaDecor.OBS[R.id] || []) addOb(f.x + x, f.z + z, r); if (R.id === 'observ') { R.relogio = CasaDecor.relogio(g); CasaDecor.medalhao(g); }
    if (R.id !== 'biblio') for (const x of [-3.6, 3.6]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.8), janelaMat(R.id === 'observ')); w.position.set(x, 2.3, H - 0.26); w.rotation.y = Math.PI; g.add(w); }
    // placa com o nome
    { const pl = placaNome(R.nome, 3.4, 0.64); pl.position.set(0, 4.75, -H + 0.62); g.add(pl); R.placaNome = pl; }
    R.lustre = tetoCasa(g, H, R.id === 'observ' ? 0x3a3a6a : 0xa0704a);
    const luz = new LuzP(R.id === 'observ' ? 0xa0b0ff : 0xffd8a0, 1.8, 28); luz.position.set(0, 4.4, 0); g.add(luz); R.luz = luz;
    // portas: leste (volta) e oeste (próximo cômodo; enquanto ele não existe, a porta fica fechada)
    const kk = R.k, prox = SALAS[kk + 1];
    R.portaL = portaBonita(g, H - 0.32, 0, 0, -Math.PI / 2, kk === 0 ? 'Sala da casa' : SALAS[kk - 1].nome);
    if (prox) { R.portaO = portaBonita(g, -H + 0.32, 0, 0, Math.PI / 2, prox.nome); R.portaFechada = portaoFechado(g, -H + 0.12, 0, Math.PI / 2); }
    mobiliar(R);
    if (R.id === 'biblio') Biblioteca.monta(R);   // 📚 os dois livros de verdade, no centro (pedidos do Rone: 27/11 e 26/12)
  }
  // [x, z, raio] de cada parte do móvel, no lugar dele: antes dava para atravessar tudo
  const COLIDE = { dossel: [[0, -0.9, 1.35], [0, 0.9, 1.35]], armario: [[-0.6, 0, 0.6], [0.6, 0, 0.6]], penteadeira: [[-0.4, 0, 0.55], [0.4, 0, 0.55], [0, 0.95, 0.35]], estante: [[-0.75, 0, 0.5], [0.75, 0, 0.5]], mesaleitura: [[-0.6, 0, 0.8], [0.6, 0, 0.8]], globo: [[0, 0, 0.75]], cristal: [[0, 0, 0.65]], armadura: [[0, 0, 0.6]],
    vitrine: [[-0.75, 0, 0.6], [0.75, 0, 0.6]], fogao: [[-0.6, 0, 0.75], [0.6, 0, 0.75]], banquete: [[-1.9, 0, 1], [-0.65, 0, 1.1], [0.65, 0, 1.1], [1.9, 0, 1]], barris: [[-0.6, 0, 0.75], [0.6, 0, 0.75]], prateleira: [[-0.8, 0, 0.35], [0.8, 0, 0.35]], caldeirao: [[0, 0, 1.05]], bigorna: [[0, 0, 0.7], [1.05, 0.55, 0.35]], bancada: [[-1, 0, 0.65], [0, 0, 0.65], [1, 0, 0.65]],
    tear: [[-0.6, 0, 0.65], [0.6, 0, 0.65]], fonte: [[0, 0, 1.95]], arvore: [[0, 0, 1.1]], flores: [[-0.7, 0, 0.8], [0.7, 0, 0.8]], banco: [[-0.55, 0, 0.5], [0.55, 0, 0.5], [1.75, 0.1, 0.35]], viveiro: [[0, 0, 1.25]], trono: [[0, -0.3, 1.1]], colunas: [[-5.2, -4, 0.55], [5.2, -4, 0.55], [-5.2, 4, 0.55], [5.2, 4, 0.55]], telescopio: [[0, 0, 0.95], [1.5, 0.5, 0.5]], esfera: [[0, 0, 0.95]] };
  function mobiliar(R) {
    for (const m of MOVEIS[R.id]) { if (!S().mob[m.id] || R.objs[m.id]) continue; const p = new THREE.Group(); p.position.set(m.x, 0, m.z); p.rotation.y = m.r; R.g.add(p); try { CONSTR[m.tipo](p, m.cor); } catch (e) { console.error('móvel', m.tipo, e); } R.objs[m.id] = p;
      if (m.tipo === 'lustre' && R.lustre) R.lustre.visible = false;   /* o lustre comprado toma o lugar do de ferro */
      for (const [x, z, r] of COLIDE[m.tipo] || []) addOb(R.f.x + m.x + x * Math.cos(m.r) + z * Math.sin(m.r), R.f.z + m.z - x * Math.sin(m.r) + z * Math.cos(m.r), r); }
    if (inTower(P.z) && Math.hypot(P.x - R.f.x, P.z - R.f.z) < 9 && blocked(P.x, P.z)) { const q = pontoLivre(P.x, P.z); P.x = q.x; P.z = q.z; }   /* o móvel novo não prende quem estava ali */
  }
  // ---------------- construtores: a forma vem de moveis3d.js; aqui entra só o que se mexe (a 'animação dos móveis' está no laço)
  const poe = (p, tipo, x, y, z, ...r) => { const m = Moveis3D.peca(tipo, ...r); m.position.set(x, y, z); p.add(m); return m; };
  const CONSTR = {
    estanteAlta(p, c) { Biblioteca.estante(p, c, 5.2, 5.15, 31, 0, 0, 0); },
    estanteGrim(p, c) { Biblioteca.estante(p, c, 5.2, 5.15, 33, 0, 0, 0); const g = Biblioteca.grimorios(); p.add(g); p.userData.grim = g; },
    lustre(p, c) { poe(p, 'lustre', 0, 0, 0, c); p.userData.brilha = true; },
    globo(p) { poe(p, 'globo', 0, 0, 0); const s = new THREE.Mesh(new THREE.SphereGeometry(0.56, 24, 16), globoMat()); s.position.y = 1.5; s.rotation.order = 'ZXY'; s.rotation.z = 0.35; p.add(s); p.userData.gira = s; },
    cristal(p, c) { poe(p, 'cristal', 0, 0, 0, c); const s = poe(p, 'cristalG', 0, 1.75, 0, c); p.userData.gira = s; p.userData.flutua = s; },
    vitrine(p, c) { poe(p, 'vitrine', 0, 0, 0, c); const v = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.34, 0.78), new THREE.MeshPhongMaterial({ color: 0xdff4ff, transparent: true, opacity: 0.16, shininess: 120, depthWrite: false })); v.position.y = 1.63; p.add(v); },
    fogao(p, c) { poe(p, 'fogao', 0, 0, 0, c); const mt = B(0xff8a30); for (const x of [0, -0.2, 0.2]) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.1 - Math.abs(x) * 0.12, 0.42 - Math.abs(x) * 0.7, 6), mt); f.position.set(x, 0.56 - Math.abs(x) * 0.35, 0.6); p.add(f); p.userData.fogo = f; } },
    caldeirao(p, c) { poe(p, 'caldeirao', 0, 0, 0, c); const s = new THREE.Mesh(new THREE.CircleGeometry(0.64, 20).rotateX(-Math.PI / 2), B(0x6ae05a)); s.position.y = 1.36; p.add(s); for (let k = 0; k < 6; k++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.05 + (k % 3) * 0.025, 7, 5), B(0xa0ff8a)); b.position.set(Math.cos(k * 2.3) * 0.4, 0.01, Math.sin(k * 2.3) * 0.4); s.add(b); } p.userData.bolha = s; },
    fonte(p, c) { poe(p, 'fonte', 0, 0, 0, c); const ag = new THREE.Mesh(new THREE.CircleGeometry(1.52, 28).rotateX(-Math.PI / 2), PH(0x3a8ac8, 0x0a2a4a)); ag.position.y = 0.66; p.add(ag); p.userData.agua = ag; },
    viveiro(p, c) { poe(p, 'viveiro', 0, 0, 0); p.userData.borb = []; const asa = new THREE.Shape(); for (const s of [1, -1]) { asa.moveTo(0, 0); asa.quadraticCurveTo(s * 0.06, 0.16, s * 0.17, 0.12); asa.quadraticCurveTo(s * 0.18, 0.02, s * 0.06, 0); asa.quadraticCurveTo(s * 0.13, -0.1, s * 0.04, -0.1); asa.lineTo(0, 0); } const ag = new THREE.ShapeGeometry(asa, 5);
      for (let k = 0; k < 6; k++) { const b = new THREE.Mesh(ag, new THREE.MeshBasicMaterial({ color: [c, 0xffd060, 0xff8ab0][k % 3], side: THREE.DoubleSide, toneMapped: false })); p.add(b); p.userData.borb.push({ b, a: k }); } },
    quadros(p) { ['guardiaoBranco', 'kravenox', 'cap_csemnome_chefe', 'sombraFonte'].forEach((t, i) => { const x = [-5.2, -2.7, 2.7, 5.2][i], u = Icones.retrato(t); poe(p, 'moldura', x, 2.35, 0, 0); if (!u) return; const tx = new THREE.TextureLoader().load(u); tx.encoding = THREE.sRGBEncoding; const q = new THREE.Mesh(new THREE.PlaneGeometry(1.48, 1.98), new THREE.MeshLambertMaterial({ map: tx, emissive: 0x6a6a6a, emissiveMap: tx })); q.position.set(x, 2.35, 0.01); p.add(q); }); },   /* na parede, dos dois lados da porta: antes ficavam soltos no meio do salão */
    esfera(p, c) { poe(p, 'esfera', 0, 0, 0, c); const g2 = new THREE.Group(); g2.position.y = 1.7; p.add(g2); poe(g2, 'aneis', 0, 0, 0, c); p.userData.gira = g2; },
    mapaceu(p) { const c = document.createElement('canvas'); c.width = 512; c.height = 320; const x = c.getContext('2d'), gr = x.createRadialGradient(256, 160, 20, 256, 160, 300); gr.addColorStop(0, '#24367a'); gr.addColorStop(1, '#080c24'); x.fillStyle = gr; x.fillRect(0, 0, 512, 320); const rd = Pintura3D.sorteio(77);
      x.strokeStyle = 'rgba(226,186,96,.55)'; x.lineWidth = 1.5; for (const r of [60, 104, 148]) { x.beginPath(); x.arc(256, 160, r, 0, 7); x.stroke(); } for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; x.beginPath(); x.moveTo(256 + Math.cos(a) * 60, 160 + Math.sin(a) * 60); x.lineTo(256 + Math.cos(a) * 148, 160 + Math.sin(a) * 148); x.stroke(); }
      for (let k = 0; k < 230; k++) { const s = rd() < 0.12 ? 2.4 : 1.2; x.fillStyle = `rgba(255,250,${200 + rd() * 55 | 0},${0.35 + rd() * 0.65})`; x.beginPath(); x.arc(rd() * 512, rd() * 320, s * 0.8, 0, 7); x.fill(); }
      for (const [ox, oy, pts] of [[60, 60, [[0, 0], [34, 18], [58, 4], [92, 30], [70, 62], [34, 18]]], [370, 50, [[0, 30], [26, 0], [60, 14], [88, 0], [60, 14], [54, 56], [84, 82]]], [70, 220, [[0, 40], [40, 20], [70, 50], [104, 24]]], [380, 210, [[0, 0], [30, 30], [10, 66], [48, 80], [84, 50], [30, 30]]]]) { x.strokeStyle = 'rgba(150,200,255,.75)'; x.beginPath(); pts.forEach(([a, b], i) => i ? x.lineTo(ox + a, oy + b) : x.moveTo(ox + a, oy + b)); x.stroke(); for (const [a, b] of pts) { x.fillStyle = '#fff6d0'; x.beginPath(); x.arc(ox + a, oy + b, 3.4, 0, 7); x.fill(); } }
      x.fillStyle = '#ffd98a'; x.beginPath(); x.arc(256, 160, 24, 0, 7); x.fill(); for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; x.beginPath(); x.moveTo(256 + Math.cos(a - 0.16) * 28, 160 + Math.sin(a - 0.16) * 28); x.lineTo(256 + Math.cos(a) * 46, 160 + Math.sin(a) * 46); x.lineTo(256 + Math.cos(a + 0.16) * 28, 160 + Math.sin(a + 0.16) * 28); x.fill(); }
      const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; const m = new THREE.Mesh(new THREE.PlaneGeometry(3.7, 2.3), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); m.position.set(0, 2.25, 0.02); p.add(m); poe(p, 'moldura', 0, 2.25, 0, 0, 3.7, 2.3); },
    cupula(p) { poe(p, 'planetas', 0, 0, 0); const n = 160, pos = new Float32Array(n * 3); for (let k = 0; k < n; k++) { const a = Math.random() * Math.PI * 2, r = Math.random() * 6.8; pos.set([Math.cos(a) * r, 4.7 + Math.random() * 1.2, Math.sin(a) * r], k * 3); } const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); const pts = new THREE.Points(geo, new THREE.PointsMaterial({ map: pontoTex(), transparent: true, alphaTest: 0.02, depthWrite: false, color: 0xfff0a0, size: 0.2, toneMapped: false })); p.add(pts); p.userData.gira = pts; },
  };
  for (const t of ['dossel', 'tapete', 'tapetelongo', 'armario', 'penteadeira', 'estante', 'mesaleitura', 'armadura', 'cabeca', 'espadas', 'estandartes', 'banquete', 'barris', 'prateleira', 'bigorna', 'bancada', 'tear', 'arvore', 'flores', 'banco', 'trono', 'colunas', 'telescopio']) CONSTR[t] = (p, c) => { poe(p, t, 0, 0, 0, c); };
  const FOTO1 = { colunas: (p, c) => poe(p, 'colunas', 0, 0, 0, c, 1), quadros: p => poe(p, 'retratoFoto', 0, 0, 0), cupula: p => { poe(p, 'cristalG', 0, 0, 0, 0xffe08a); } };   /* a foto do Livro mostra um só, de perto */
  let _globo = null;
  function globoMat() {   /* mapa do Reino em volta do globo: mar azul, terras e gelo nas pontas */
    if (_globo) return _globo; const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d'), rd = Pintura3D.sorteio(31); x.fillStyle = '#2c6a9c'; x.fillRect(0, 0, 256, 128); x.strokeStyle = 'rgba(255,255,255,.14)'; for (let k = 0; k < 8; k++) { x.beginPath(); x.moveTo(k * 32, 0); x.lineTo(k * 32, 128); x.moveTo(0, k * 16); x.lineTo(256, k * 16); x.stroke(); }
    for (const [cx, cy, r, cor] of [[60, 56, 26, '#6f9a4c'], [92, 74, 18, '#c8a860'], [160, 50, 30, '#7da254'], [196, 78, 20, '#5e8a48'], [22, 88, 14, '#a08a58'], [230, 40, 13, '#8aa860'], [128, 98, 12, '#7a9a50']]) for (let k = 0; k < 14; k++) { x.fillStyle = cor; x.beginPath(); x.arc(cx + (rd() - 0.5) * r * 1.8, cy + (rd() - 0.5) * r * 1.2, r * (0.25 + rd() * 0.35), 0, 7); x.fill(); }
    x.fillStyle = '#eef6fa'; x.fillRect(0, 0, 256, 9); x.fillRect(0, 119, 256, 9); const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; return (_globo = new THREE.MeshPhongMaterial({ map: t, shininess: 60, specular: 0x445566, emissive: 0x20282c }));
  }

  // ---------------- portas entre os cômodos
  // a sala da casa ganha uma porta no lado oeste quando o 1º cômodo existe
  let portaCasa = null;
  function montarPortaCasa() {
    if (!portaCasa) { portaCasa = portaBonita(scene, CASA.x - H + 0.32, CASA.y || 0, CASA.z - 0.5, Math.PI / 2, ''); portaCasa.userData.fechada = portaoFechado(portaCasa, 0, -0.2, 0); }
    const u = portaCasa.userData, ha = tem(0); if (u.ha === ha) return; u.ha = ha; u.fechada.visible = !ha; u.soleira.visible = ha; if (u.placa) portaCasa.remove(u.placa); u.placa = placaNome(ha ? SALAS[0].nome : 'Obras: fale com o Tibério', 2.6, 0.5); u.placa.position.set(0, 4.92, 0.06); portaCasa.add(u.placa);
  }
  const tem = k => !!(SALAS[k] && S().salas[SALAS[k].id]);
  let armada = true, chegou = null;
  /* passa para o outro lado: a tela escurece um instante (como quem atravessa a porta), a madeira range e a câmera já nasce atrás do herói */
  let veu = null; function escurece() { if (!veu) { veu = document.createElement('div'); veu.style.cssText = 'position:fixed;inset:0;background:#0a0604;pointer-events:none;z-index:40;opacity:0'; document.body.appendChild(veu); } veu.style.transition = 'none'; veu.style.opacity = 1; void veu.offsetWidth; veu.style.transition = 'opacity .42s ease-out'; veu.style.opacity = 0; }
  function ir(x, z, face) { escurece(); P.x = x; P.z = z; P.y = 0; P.face = face; P.vy = 0; camS.x = x; camS.z = z; camS.yaw = face + Math.PI; camS.cur = undefined; if (typeof Som !== 'undefined' && Som.toca) { Som.toca('a_range', { vol: 0.55, bus: 'amb', treme: 0.1 }); Som.toca('madeira', { vol: 0.35, atraso: 0.12, bus: 'amb' }); } armada = false; chegou = { x, z }; }
  /* -1 sala, 0 a 7 cômodo, 100 o cômodo do Vigia; -2 lá fora, -3 na Torre ou numa masmorra (26/12: dava -1, e sair da Torre também dava o "Descansado") */
  function salaAqui() { if (!inTower(P.z)) return -2; if (Math.hypot(P.x - CASA.x, P.z - CASA.z) < 12) return -1; const k = ROOMS.findIndex(R => Math.hypot(P.x - R.f.x, P.z - R.f.z) < 12); return k >= 0 ? k : Math.hypot(P.x - CASA_SEG.x, P.z - CASA_SEG.z) < 13 ? 100 : -3; }

  // ---------------- governanta (varre a sala, anda de canto a canto)
  const gov = { g: new THREE.Group(), act: null, x: CASA.x + 2, z: CASA.z + 2, tx: CASA.x + 2, tz: CASA.z + 2, t: 0, face: 0, varre: 0 };
  scene.add(gov.g); gov.g.visible = false;
  const GOV_PTS = [[-4, -4], [3, -5], [5, 2], [-2, 4], [0, 0], [-5, 1], [4, -2]];
  // ---------------- Mestre de Obras do lado de fora da casa
  const obra = { g: new THREE.Group(), act: null, x: FARM.x - 11.5, z: FARM.z - 5 };
  obra.g.position.set(obra.x, groundY(obra.x, obra.z), obra.z); scene.add(obra.g);
  {
    /* 26/12: o canto de trabalho dele (cavalete, tábuas empilhadas, tijolos, caixa de ferramentas) e a placa entalhada; antes eram duas caixas e um papel */
    obra.g.add(Casas3D.peca('cantoObras', CasaDecor.obras, { luz: .18, fiel: 1.3 }));
    for (const v of [0, Math.PI]) { const pl = placaNome('Mestre de Obras', 1.62, 0.42); pl.position.set(1.55 + (v ? 0 : 0), 1.86, v ? -0.075 : 0.075); pl.rotation.y = v; obra.g.add(pl); }
    for (const [x, z, r] of [[-1.5, -1.75, .7], [-0.4, -1.9, .6], [1.55, 0, .25], [1.5, -2.1, .55]]) addOb(obra.x + x, obra.z + z, r);
    addOb(obra.x, obra.z, 0.8);
  }
  let pronto = false;
  function prepararSprites() {
    if (pronto || typeof SpriteKit === 'undefined' || !SpriteKit.ready) return; pronto = true;
    gov.act = SpriteKit.actor({ kind: 'dir', base: 's_senhora', nome: 'Governanta Clara' }); gov.g.add(gov.act.root);
    obra.act = SpriteKit.actor({ kind: 'dir', base: 's_aldeao', nome: 'Mestre de Obras Tibério' }); obra.g.add(obra.act.root);
    /* a vassoura é do mesmo material da Clara: some junto quando ela passa na frente da câmera (antes ficava sozinha no ar) */
    const vass = Casas3D.peca('vassoura', o => { const { LISO, PANO, cil6 } = Moveis3D.util, { torno } = Pintura3D; o.p(cil6, LISO(0x9a6a42), 0, .82, 0, .026, 1.3, .026); o.p(torno([[0, 0], [.21, 0], [.19, .1], [.12, .28], [.05, .38], [0, .4]], 12), PANO(0xd8b45c), 0, 0, 0, 1, 1, .62); for (const y of [.2, .3]) o.p(new THREE.TorusGeometry(y > .25 ? .1 : .155, .014, 5, 14), LISO(0x8a2a2a), 0, y, 0, 1, .62, 1, Math.PI / 2); }, { luz: .24, fiel: 1.3 }); vass.position.set(0.45, 0, 0.2); gov.g.add(vass); gov.vass = vass;
  }

  // ---------------- conversa: Mestre de Obras
  // 📦 entregas usam a mochila E o baú da casa (pedido do Rone): mostra quanto tem em cada um, separado,
  // e você escolhe de onde sai primeiro
  const naMochila = id => P.inv[id] || 0, noBau = id => (S().bau || {})[id] || 0, qtd = id => naMochila(id) + noBau(id);
  const podeMat = mat => Object.entries(mat).every(([id, n]) => qtd(id) >= n);
  const fmt = n => n.toLocaleString('pt-BR');
  // de onde vem o material (pedido do Rone: "não sei o que precisa para ativar a compra dos móveis")
  const fonte = id => { const I = ITEMS[id] || {}; const de = Object.entries(MOBDEF).filter(([t, D]) => (D.drops || []).some(([i]) => i === id) && !t.startsWith('alfa_') && !D.boss).sort((a, b) => a[1].lv - b[1].lv).slice(0, 2).map(([, D]) => `${D.name} (Nv ${D.lv})`);
    return de.length ? `cai de ${de.join(' ou ')}` : ['semente', 'colheita', 'racao', 'comida'].includes(I.kind) || /lã|leite|ovo|flor/i.test(I.name || '') ? 'vem do Sítio' : I.price ? 'compra nas lojas' : 'missões e baús'; };
  // 🧭 "ir buscar" o material que falta (pedido da Lady Ingrid: "marcar para seguir ou que bicho dropa pra gente ir lá matar"):
  // anda sozinho até onde o monstro que solta nasce (ou até o Sítio), e avisa quando juntar o que precisa
  function irBuscar(id, precisa) {
    const I = ITEMS[id] || {}, de = Object.entries(MOBDEF).filter(([t, D]) => (D.drops || []).some(([i]) => i === id) && !t.startsWith('alfa_') && !D.boss).sort((a, b) => a[1].lv - b[1].lv);
    let alvo = null;
    for (const [t, D] of de) { const sp = SPAWNS.find(o => o.type === t && (o.area || o.at)); if (sp) { alvo = { x: sp.at ? sp.at.x : (sp.area[0] + sp.area[1]) / 2, z: sp.at ? sp.at.z : (sp.area[2] + sp.area[3]) / 2, name: `${D.name} (Nv ${D.lv})` }; break; } }
    if (!alvo && /Sítio/.test(fonte(id))) alvo = { x: FARM.x, z: FARM.z, name: 'o Sítio' };
    if (!alvo) { log(`🧭 Não achei um lugar para buscar <b>${I.name || id}</b> (${fonte(id)}).`, 'bad'); return; }
    P.caca = null; P.qGo = { x: alvo.x, z: alvo.z, name: alvo.name }; if (typeof autoStart === 'function') autoStart(true);
    buscando = { id, n: precisa }; closeDialog();
    log(`🧭 Indo até <b>${alvo.name}</b> buscar <b>${I.ic || ''} ${I.name || id}</b>: faltam <b>${fmt(Math.max(0, precisa - qtd(id)))}</b>. Eu aviso quando você tiver tudo.`, 'gold');
  }
  let buscando = null;
  setInterval(() => { if (!buscando || typeof running === 'undefined' || !running) return; if (qtd(buscando.id) >= buscando.n) { const I = ITEMS[buscando.id] || {}; log(`✅ Você já tem <b>${fmt(buscando.n)} ${I.ic || ''} ${I.name || buscando.id}</b>! Volte ao Livro dos Móveis para fazer.`, 'gold'); if (typeof banner === 'function') banner(`✅ ${String(I.name || '').toUpperCase()} COMPLETO`); Audio8.sfx('level'); buscando = null; } }, 2000);
  const botoesBuscar = mat => Object.entries(mat).filter(([id, n]) => qtd(id) < n).map(([id, n]) => ({ label: `🧭 Ir buscar ${icoTxt(id)} ${it(id).name} (faltam ${fmt(n - qtd(id))} · ${fonte(id)})`, fn: () => { irBuscar(id, n); } }));
  const matTxt = mat => Object.entries(mat).map(([id, n]) => { const t = qtd(id), ok = t >= n; return `${ok ? '✅' : '❌'} <b>${it(id).ic} ${it(id).name}</b>: tem <b>${fmt(t)}</b> de ${fmt(n)}${ok ? '' : ` · <b style="color:#ff9a8a">faltam ${fmt(n - t)}</b>`} <small>(🎒 ${fmt(naMochila(id))} · 📦 ${fmt(noBau(id))} · ${fonte(id)})</small>`; }).join('<br>');
  const faltaTxt = (cr, mat) => { const f = []; if (P.zeny < cr) f.push(`${fmt(cr - P.zeny)} cr`); for (const [id, n] of Object.entries(mat)) if (qtd(id) < n) f.push(`${fmt(n - qtd(id))} ${it(id).name}`); return f.length ? 'falta: ' + f.join(', ') : 'já dá para fazer!'; };
  const pref = () => S().pref === 'bau' ? 'bau' : 'mochila';
  function tirarMat(mat) {
    const b = (S().bau = S().bau || {});
    for (const [id, n] of Object.entries(mat)) {
      let falta = n;
      const de = pref() === 'bau' ? [b, P.inv] : [P.inv, b];
      for (const o of de) { const t = Math.min(falta, o[id] || 0); o[id] = (o[id] || 0) - t; falta -= t; if (o === b && !b[id]) delete b[id]; }
    }
  }
  const optPref = volta => ({ label: `🔁 Tirar primeiro do: ${pref() === 'bau' ? '📦 Baú da casa' : '🎒 Mochila'} (tocar para trocar)`, fn: () => { S().pref = pref() === 'bau' ? 'mochila' : 'bau'; Audio8.sfx('click'); volta(); return true; } });
  function obras() {
    const k = SALAS.findIndex(s => !S().salas[s.id]);
    const feitos = SALAS.filter(s => S().salas[s.id]).length;
    if (k < 0) { dialog('🏗️ Mestre de Obras Tibério', `Sua casa já tem <b>todos os ${SALAS.length} cômodos</b>! É a maior do Reino. Agora é mobiliar tudo.<br><small>Conforto: <b>${conforto()} / ${CONF_MAX}</b></small>`, [{ label: 'Até mais' }]); return; }
    const s = SALAS[k], ok = P.zeny >= s.cr && podeMat(s.mat);
    dialog('🏗️ Mestre de Obras Tibério', `Quer uma casa maior? Eu construo, cômodo por cômodo, do lado oeste da sala. Cada um tem <b>5 móveis</b> próprios, e móvel é conforto: quem sai de uma casa confortável caça melhor.<br><br>Próximo cômodo (${feitos + 1} de ${SALAS.length}): <b>${s.ic} ${s.nome}</b><br>💰 ${s.cr.toLocaleString('pt-BR')} cr <small>(tem ${P.zeny.toLocaleString('pt-BR')})</small><br>${matTxt(s.mat)}`, [
      { label: ok ? `🏗️ Construir ${s.nome}` : `🔒 Falta material ou coroas`, fn: () => {
        if (!ok) { Audio8.sfx('miss'); obras(); return true; }
        P.zeny -= s.cr; tirarMat(s.mat); S().salas[s.id] = 1;
        montarSala(ROOMS[k]); if (k === 0) montarPortaCasa(); Audio8.sfx('anvil'); banner(`🏗️ ${s.nome.toUpperCase()}`);
        log(`🏗️ <b>${s.nome}</b> construído! A porta fica no ${k === 0 ? '<b>lado oeste da sala</b> da casa' : 'lado oeste do cômodo anterior'}. Fale com a <b>Governanta Clara</b> lá dentro para ver os móveis.`, 'gold'); try { save(); } catch (e) { } return; } },
      optPref(obras),
      { label: '📖 Livro dos Móveis', fn: () => { livro(); return true; } },
      { label: '📜 Ver todos os cômodos', fn: () => { dialog('🏗️ Os cômodos', SALAS.map((x, i) => `${S().salas[x.id] ? '✅' : i === k ? '➡️' : '▫️'} ${x.ic} <b>${x.nome}</b> — ${x.cr.toLocaleString('pt-BR')} cr`).join('<br>'), [{ label: '← Voltar', fn: () => { obras(); return true; } }]); return true; } },
      { label: 'Até mais' }]);
  }
  // ---------------- conversa: Governanta (móveis de cada cômodo)
  function governanta(sala) {
    const cf = conforto(), b = bonusDe(cf);
    const podem = [];
    for (const R of ROOMS) if (S().salas[R.id]) for (const m of MOVEIS[R.id]) if (!S().mob[m.id] && P.zeny >= m.cr && podeMat(m.mat)) podem.push(m.nome);
    const salas = ROOMS.filter(R => S().salas[R.id]);
    const fala = !salas.length ? 'A casa ainda é só esta sala. O <b>Mestre de Obras Tibério</b>, lá fora, constrói cômodos novos. Cada cômodo tem móveis lindos!' : podem.length ? `Já dá para fazer: <b>${podem.slice(0, 4).join(', ')}</b>${podem.length > 4 ? ` e mais ${podem.length - 4}` : ''}!` : 'Ainda falta material para os próximos móveis. Caçando bastante a gente chega lá!';
    dialog('🧹 Governanta Clara', `Bem-vindo de volta! Eu cuido de tudo por aqui. ${fala}<br><br>🏠 <b>Conforto: ${cf} / ${CONF_MAX}</b><br><small>Ao sair de casa você fica <b>1 hora Descansado</b>: +${pct(b.xp)} de XP, +${pct(b.drop)} de drop e +${pct(b.cr)} de coroas. Mais móveis, mais conforto.</small>`, [
      ...salas.map(R => ({ label: `${R.ic} Móveis: ${R.nome} (${MOVEIS[R.id].filter(m => S().mob[m.id]).length}/5)`, fn: () => { moveis(R); return true; } })),
      { label: '📖 Livro dos Móveis', fn: () => { livro(); return true; } },
      ...(typeof Casa !== 'undefined' && Casa.menuMudar ? [{ label: '🪑 Mudar os móveis da sala de lugar', fn: () => { Casa.menuMudar(() => governanta()); return true; } }] : []),
      { label: 'Obrigado, Clara' }]);
  }
  function moveis(R) {
    dialog(`${R.ic} ${R.nome}`, `Cada móvel dá conforto (e fica lindo!). <small>Coroas: <b>${P.zeny.toLocaleString('pt-BR')} cr</b></small>`, [
      ...MOVEIS[R.id].map(m => { const feito = S().mob[m.id], ok = !feito && P.zeny >= m.cr && podeMat(m.mat);
        return { label: m.nome, html: cartao(m.id, m.nome, CONSTR[m.tipo] ? p => (FOTO1[m.tipo] || CONSTR[m.tipo])(p, m.cor) : null, feito ? 'tem' : comoEsta(m.cr, m.mat), feito ? `Fica ${naSala(R)}.` : custoTxt(m.cr, m.mat), m.conf), fn: () => {
          if (feito) { moveis(R); return true; }
          dialog(`${m.ic} ${m.nome}`, `+${m.conf} de conforto<br>${P.zeny >= m.cr ? '✅' : '❌'} <b>💰 Coroas</b>: tem <b>${fmt(P.zeny)}</b> de ${fmt(m.cr)}<br>${matTxt(m.mat)}<br><small>A mochila e o baú da casa contam juntos.</small>`, [
            { label: ok ? '🔨 Fazer' : '🔒 Falta material ou coroas', fn: () => { if (!ok) { Audio8.sfx('miss'); moveis(R); return true; }
              P.zeny -= m.cr; tirarMat(m.mat); S().mob[m.id] = 1; montarSala(R); mobiliar(R); Audio8.sfx('anvil');
              log(`🏠 <b>${m.nome}</b> está ${naSala(R)}! Conforto agora: <b>${conforto()}</b>.`, 'gold'); try { save(); } catch (e) { } completos(); moveis(R); return true; } },
            ...botoesBuscar(m.mat),
            optPref(() => moveis(R)),
            { label: '← Voltar', fn: () => { moveis(R); return true; } }]);
          return true; } }; }),
      { label: '← Voltar', fn: () => { governanta(); return true; } }]);
  }

  // ---------------- 📖 livro da casa (ideia do Rone): cada cômodo completo (5 móveis) dá +1 ponto de atributo e
  // uma placa dourada no cômodo; a sala da casa completa (os 8 móveis da bancada) também vale
  function completos() {
    const c = S(); c.ok = c.ok || {};
    const marcar = (k, nome) => { if (c.ok[k]) return; c.ok[k] = 1; P.statPts = (P.statPts || 0) + 1; P.ptsExtra = (P.ptsExtra || 0) + 1; banner('📖 CÔMODO COMPLETO'); Audio8.sfx('level');
      log(`📖 <b>${nome}</b> completo! Você ganhou <b>+1 ponto de atributo</b> (📊 Atributos) e uma placa dourada no cômodo.`, 'gold'); try { save(); } catch (e) { } };
    if (Object.keys(c.mov || {}).length >= 8) marcar('sala', 'Sala da casa');
    for (const R of ROOMS) if (MOVEIS[R.id].every(m => c.mob[m.id])) { marcar(R.id, R.nome); if (R.g && !R.placa) placa(R); }
  }
  function placa(R) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d'), gr = x.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, '#ffe7a0'); gr.addColorStop(1, '#b0781a'); x.fillStyle = gr; x.fillRect(0, 0, 256, 128);
    x.strokeStyle = '#5a3a10'; x.lineWidth = 6; x.strokeRect(5, 5, 246, 118); x.fillStyle = '#3a2208'; x.font = 'bold 20px Georgia'; x.textAlign = 'center'; x.fillText('★ CÔMODO COMPLETO ★', 128, 48); x.font = 'bold 24px Georgia'; x.fillText(R.nome, 128, 90);
    const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; const m = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.9), new THREE.MeshPhongMaterial({ map: t, shininess: 90, emissive: 0x2a1800 })); if (R.id === 'biblio') { m.scale.setScalar(0.62); m.position.set(-1.62, 3.1, -H + 0.3); } else m.position.set(-3.2, 2.4, -H + 0.3); R.g.add(m); R.placa = m;
  }
  // ---------------- 📖 Livro dos Móveis (pedido do Rone: "a gente tem mania de colecionador")
  // cada linha é um cômodo; linha completa = ★, +1 ponto de atributo e placa dourada
  // 📸 fotos de verdade dos móveis no Livro (pedido do Rone: "a gente tem mania de colecionador"; no livro só
  // apareciam emojis apagados). Cada móvel 3D é montado sozinho numa cena pequena, fotografado de 3/4 e guardado.
  const FOTO = {};
  let fotoRT = null;
  function fotoMovel(chave, montar) {
    if (FOTO[chave]) return FOTO[chave];
    const N = 128; if (!fotoRT) { fotoRT = new THREE.WebGLRenderTarget(N, N); fotoRT.texture.encoding = THREE.sRGBEncoding; }
    const cena = new THREE.Scene(); cena.add(new THREE.HemisphereLight(0xffffff, 0x8a7a6a, 0.9)); const sol = new THREE.DirectionalLight(0xfff0dd, 0.9); sol.position.set(3, 5, 6); cena.add(sol); const apoio = new THREE.DirectionalLight(0xd8e0ff, 0.45); apoio.position.set(-5, 2, 3); cena.add(apoio);
    const p = new THREE.Group(); cena.add(p);
    const orig = addOb; addOb = () => ({}); try { montar(p); } catch (e) { } finally { addOb = orig; }
    // madeira escura saía preta na foto: clareia as cores escuras (só na foto; o móvel na casa não muda)
    const clones = []; p.traverse(o => { if (o.isPoints || o.isSprite) { o.visible = false; return; }
      if (o.material && o.material.color && !o.material.isMeshBasicMaterial && o.material !== Pintura3D.LITM) { const m = o.material.clone(), hsl = {}; m.color.getHSL(hsl); if (hsl.l < 0.4) m.color.setHSL(hsl.h, hsl.s, 0.4 + hsl.l * 0.4); o.material = m; clones.push(m); } });
    const bx = new THREE.Box3().setFromObject(p); if (bx.isEmpty()) return (FOTO[chave] = '');
    const ctr = bx.getCenter(new THREE.Vector3()), tam = bx.getSize(new THREE.Vector3()), r = Math.max(tam.x, tam.y, tam.z) * 0.7 + 0.1;
    const cam = new THREE.PerspectiveCamera(30, 1, 0.05, 100), d = r / Math.sin(Math.PI / 12);
    const chao = tam.y < 0.25;                                                  // tapete: foto de cima
    cam.position.set(ctr.x + d * (chao ? 0.15 : 0.55), ctr.y + d * (chao ? 0.95 : 0.28), ctr.z + d * (chao ? 0.3 : 0.8)); cam.lookAt(ctr);
    const antes = renderer.getRenderTarget(), cor = renderer.getClearColor(new THREE.Color()), alfa = renderer.getClearAlpha();
    renderer.setRenderTarget(fotoRT); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(cena, cam);
    const px = new Uint8Array(N * N * 4); renderer.readRenderTargetPixels(fotoRT, 0, 0, N, N, px);
    renderer.setRenderTarget(antes); renderer.setClearColor(cor, alfa);
    const c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'), im = x.createImageData(N, N);
    for (let y = 0; y < N; y++) im.data.set(px.subarray((N - 1 - y) * N * 4, (N - y) * N * 4), y * N * 4);   // a imagem vem de cabeça para baixo
    x.putImageData(im, 0, 0);
    p.traverse(o => { if (o.geometry && o.material !== Pintura3D.LITM) o.geometry.dispose(); });   /* as formas do ateliê são divididas com a casa */ clones.forEach(m => m.dispose());
    return (FOTO[chave] = c.toDataURL());
  }
  /* linha de um móvel nas listas (Reformas e Governanta): a foto dele, o nome, o que custa e em que pé está */
  function cartao(chave, nome, montar, estado, sub, conf) { const u = montar ? fotoMovel(chave, montar) : ''; return `<span class="mv-op ${estado}">${u ? `<img class="ico-in" src="${u}" alt="">` : '<img class="ico-in" alt="">'}<span><b>${nome}</b>${conf ? `<em>+${conf} de conforto</em>` : ''}<small>${sub}</small></span><i>${estado === 'tem' ? 'já está na casa' : estado === 'pode' ? 'dá para fazer' : estado === 'coroas' ? 'faltam coroas' : 'falta material'}</i></span>`; }
  const comoEsta = (cr, mat) => !podeMat(mat) ? 'falta' : P.zeny >= cr ? 'pode' : 'coroas';
  const custoTxt = (cr, mat) => `<u class="${P.zeny >= cr ? '' : 'nao'}">${fmt(cr)} coroas</u>` + Object.entries(mat).map(([id, n]) => ` <u class="${qtd(id) >= n ? '' : 'nao'}">${typeof icoTxt === 'function' ? icoTxt(id) : ''} ${fmt(Math.min(qtd(id), n))}/${fmt(n)} ${it(id).name}</u>`).join('');
  // lista de todos os móveis do livro: sala da casa + os 8 cômodos
  function itensLivro() {
    const c = S(), sala = typeof Casa !== 'undefined' && Casa.MOVEIS ? Casa.MOVEIS : {}, B = (typeof Casa !== 'undefined' && Casa.BUILD) || {};
    const linhas = [{ id: 'sala', ic: '🏠', nome: 'Sala da casa', trancada: false, its: Object.entries(sala).map(([k, [nome, ic, cr, mat]]) => ({ chave: 'sala_' + k, nome, ic, cr, mat, conf: 6, tem: !!(c.mov || {})[k], montar: B[k] ? p => ((Casa.FOTO || {})[k] || B[k])(p) : null, onde: 'na Sala da casa (Reformas, na bancada)', fazer: () => typeof Casa !== 'undefined' && Casa.fazer && Casa.fazer(k) })) }];
    for (const R of ROOMS) linhas.push({ id: R.id, ic: R.ic, nome: R.nome, trancada: !c.salas[R.id], its: MOVEIS[R.id].map(m => ({ chave: m.id, nome: m.nome, ic: m.ic, cr: m.cr, mat: m.mat, conf: m.conf, tem: !!c.mob[m.id], montar: CONSTR[m.tipo] ? p => (FOTO1[m.tipo] || CONSTR[m.tipo])(p, m.cor) : null, onde: `${naSala(R)} (com a Governanta Clara)`, fazer: () => { if (S().mob[m.id] || !c.salas[R.id] || P.zeny < m.cr || !podeMat(m.mat)) return false; P.zeny -= m.cr; tirarMat(m.mat); S().mob[m.id] = 1; montarSala(R); mobiliar(R); Audio8.sfx('anvil'); log(`🏠 <b>${m.nome}</b> está no lugar dele, ${naSala(R)}! Conforto agora: <b>${conforto()}</b>.`, 'gold'); try { save(); } catch (e) { } completos(); return true; } })) });
    return linhas;
  }
  function livro() {
    if (typeof Livro !== 'undefined' && Livro) return Livro.abre({ aba: 'moveis' });   /* 31/12: virou a aba Móveis do Livro do Colecionador; a janela de baixo fica para o caso de ele não carregar */
    const c = S(), ok = c.ok || {}, linhas = itensLivro();
    let total = 0, max = 0;
    const cel = (it, li, ii) => `<span class="lm-c ${it.tem ? 'tem' : ''}" title="${it.nome}" onclick="Comodos.verMovel(${li},${ii})"><span class="lm-f" data-k="${it.chave}">${FOTO[it.chave] ? `<img src="${FOTO[it.chave]}">` : `<b>${it.ic}</b>`}</span><small>${it.nome}</small>${it.tem ? '<i>✔</i>' : '<i class="lm-x">🔒</i>'}</span>`;
    const html = linhas.map((L0, li) => { const n = L0.its.filter(x => x.tem).length, feita = !!ok[L0.id]; total += n; max += L0.its.length;
      return `<div class="lm-l ${feita ? 'feita' : ''}"><div class="lm-t">${feita ? '★' : L0.trancada ? '🔒' : '☆'} ${L0.ic} <b>${L0.nome}</b> <small>${L0.trancada ? 'cômodo ainda não construído' : `${n}/${L0.its.length}${feita ? ' · +1 ponto ganho' : ''}`}</small></div><div class="lm-g">${L0.its.map((it, ii) => cel(it, li, ii)).join('')}</div></div>`; }).join('');
    const pts = Object.keys(ok).length;
    dialog('📖 Livro dos Móveis', `<div class="lm-top">Móveis: <b>${total} / ${max}</b> · Linhas completas: <b>${pts} / ${ROOMS.length + 1}</b> · Pontos de atributo ganhos: <b>+${pts}</b></div><div class="lm">${html}</div><small>Toque num móvel para ver o que ele pede. Cômodo completo: <b>+1 ponto de atributo</b> e placa dourada.</small>`, [{ label: 'Fechar' }]);
    // tira as fotos aos poucos (algumas por quadro) para o livro abrir na hora
    const fila = linhas.flatMap(L0 => L0.its).filter(it => !FOTO[it.chave] && it.montar);
    const passo = () => { const dlg = $('dialog'); if (!fila.length || !dlg || dlg.classList.contains('hidden')) return;
      for (let k = 0; k < 4 && fila.length; k++) { const it = fila.shift(), url = fotoMovel(it.chave, it.montar); const el = dlg.querySelector(`.lm-f[data-k="${it.chave}"]`); if (el && url) el.innerHTML = `<img src="${url}">`; }
      requestAnimationFrame(passo); };
    requestAnimationFrame(passo);
  }
  function verMovel(li, ii) {
    const L0 = itensLivro()[li], it = L0 && L0.its[ii]; if (!it) return;
    Audio8.sfx('click');
    const url = it.montar ? fotoMovel(it.chave, it.montar) : '';
    dialog(`${it.ic} ${it.nome}`, `<div class="lm-ver">${url ? `<img src="${url}">` : `<b>${it.ic}</b>`}<div>${it.tem ? '✅ <b>Você já tem este móvel.</b>' : L0.trancada ? `🔒 Primeiro construa o cômodo <b>${L0.nome}</b> com o Mestre de Obras Tibério.` : `Faça ${it.onde}.`}<br>🏠 +${it.conf} de conforto<br>${P.zeny >= it.cr ? '✅' : '❌'} 💰 <b>${fmt(it.cr)} cr</b> <small>(tem ${fmt(P.zeny)})</small></div></div>${it.tem ? '' : matTxt(it.mat)}`, [...(!it.tem ? botoesBuscar(it.mat) : []), ...(!it.tem && !L0.trancada ? [{ label: P.zeny >= it.cr && podeMat(it.mat) ? '🔨 Fazer agora (vai direto para o lugar dele)' : '🔒 Ainda falta material ou coroas', fn: () => { if (it.fazer && it.fazer()) { banner(`🏠 ${it.nome.toUpperCase()}`); verMovel(li, ii); } else { Audio8.sfx('miss'); verMovel(li, ii); } return true; } }] : []), { label: '← Voltar ao livro', fn: () => { livro(); return true; } }, { label: 'Fechar' }]);
  }
  // botão no ☰ Mais
  function botaoLivro() { const m = $('menu'); if (!m || $('btn-moveis')) return; const b = document.createElement('button'); b.id = 'btn-moveis'; b.title = 'Livro dos Móveis'; b.textContent = '📖'; b.style.display = 'none'; b.onclick = () => { Audio8.sfx('click'); livro(); }; m.appendChild(b); }
  setInterval(botaoLivro, 2000);
  /* quais corredores estão abertos (a parede e a câmera usam: casaFora, em game3d.js) */
  let abertas = '';
  function abrePortas(aqui) {
    if (aqui < -1) return; if (aqui === -1) montarPortaCasa(); const R = ROOMS[aqui], ch = aqui + '|' + SALAS.map((q, k) => +tem(k)).join('') + (R && R.portaFechada ? 1 : 0); if (ch === abertas) return; abertas = ch;
    CASA.portas = tem(0) ? [[1, -0.5]] : []; for (const r of ROOMS) r.f.portas = [[3, 0], ...(SALAS[r.k + 1] && tem(r.k + 1) ? [[1, 0]] : []), ...(r.f.extra || [])];
    if (R && R.portaO) { const ha = tem(aqui + 1); R.portaFechada.visible = !ha; R.portaO.userData.soleira.visible = ha; }
  }
  // ---------------- laço
  let dentroAntes = false;
  let iniciou = false;
  function update(dt) {
    if (!iniciou && running) { iniciou = true; init(); }
    prepararSprites();
    const aqui = salaAqui();
    if (ROOMS[aqui] && aqui !== update.ultima) { montarSala(ROOMS[aqui]); mobiliar(ROOMS[aqui]); if (S().ok && S().ok[ROOMS[aqui].id] && !ROOMS[aqui].placa) placa(ROOMS[aqui]); } update.ultima = aqui;
    for (const R of ROOMS) if (R.g) R.g.visible = aqui === R.k;
    if (portaCasa) portaCasa.visible = aqui === -1;
    // bônus: saiu de casa → 1 hora Descansado
    const dentro = aqui >= -1;
    if (dentroAntes && !dentro && conforto() > 0) { P.larAte = Date.now() + LAR_MIN * 60000; const b = bonusDe(conforto()); if (typeof addBuff === 'function') addBuff('lar', LAR_MIN * 60, {}, '🏠'); log(`🏠 <b>Descansado</b> por 1 hora (conforto ${conforto()}): +${pct(b.xp)} XP, +${pct(b.drop)} drop, +${pct(b.cr)} coroas.`, 'gold'); }
    dentroAntes = dentro;
    // governanta
    gov.g.visible = aqui === -1;
    if (gov.g.visible && gov.act) {
      // só vai para ponto livre (não entra em móvel nem no baú: ficava presa "dentro de uma caixa")
      gov.t -= dt; if (gov.t <= 0) { const ok = GOV_PTS.filter(q => !blocked(CASA.x + q[0], CASA.z + q[1], 0.7)); const q = ok.length ? ok[Math.floor(Math.random() * ok.length)] : [0, 2]; gov.tx = CASA.x + q[0]; gov.tz = CASA.z + q[1]; gov.t = rand(5, 9); gov.varre = 0; }
      if (blocked(gov.x, gov.z, 0.5)) { const f = typeof pontoLivre === 'function' && pontoLivre(gov.x, gov.z); if (f) { gov.x = f.x; gov.z = f.z; } }
      const dx = gov.tx - gov.x, dz = gov.tz - gov.z, d = Math.hypot(dx, dz), anda = d > 0.2;
      if (anda) { const nx = gov.x + dx / d * Math.min(d, 1.1 * dt), nz = gov.z + dz / d * Math.min(d, 1.1 * dt); if (blocked(nx, nz, 0.4)) gov.t = 0; else { gov.x = nx; gov.z = nz; } gov.face = Math.atan2(dx, dz); } else gov.varre += dt;
      gov.g.position.set(gov.x, CASA.y, gov.z);
      gov.act.update(dt, { face: !anda && Math.hypot(P.x - gov.x, P.z - gov.z) < 3 ? Math.atan2(P.x - gov.x, P.z - gov.z) : gov.face, moving: anda });
      if (gov.vass) { gov.vass.rotation.z = !anda ? Math.sin(gov.varre * 7) * 0.5 : 0.2; if (!anda && Math.random() < dt * 4 && typeof VFX !== 'undefined') VFX.particle(new THREE.Vector3(gov.x + 0.5, CASA.y + 0.15, gov.z + 0.2), 0xc8b89a, { map: VFX.T.smoke, size: 0.5, speed: 0.6, g: -0.3, life: 0.8, op: 0.4 }); }
    }
    if (obra.act) obra.act.update(dt, { face: Math.hypot(P.x - obra.x, P.z - obra.z) < 7 ? Math.atan2(P.x - obra.x, P.z - obra.z) : 0, moving: false });
    // animação dos móveis do cômodo onde você está
    if (typeof Biblioteca !== 'undefined') Biblioteca.update(dt, aqui); if (ROOMS[aqui] && ROOMS[aqui].relogio) ROOMS[aqui].relogio.userData.bate();
    if (ROOMS[aqui]) for (const p of Object.values(ROOMS[aqui].objs)) { const u = p.userData; if (u.grim) u.grim.userData.pulsa(time); if (u.gira) u.gira.rotation.y += dt * 0.6; if (u.flutua) u.flutua.position.y = 1.85 + Math.sin(time * 2) * 0.1; if (u.fogo) u.fogo.material.color.setHSL(0.07, 1, 0.5 + Math.sin(time * 12) * 0.08); if (u.bolha) u.bolha.scale.setScalar(1 + Math.sin(time * 6) * 0.04); if (u.agua) u.agua.material.emissive.setHSL(0.55, 0.6, 0.1 + Math.sin(time * 2) * 0.04); if (u.borb) for (const o of u.borb) { const a = time * 1.5 + o.a * 1.1; o.b.position.set(Math.cos(a) * 0.6, 1.2 + Math.sin(a * 1.7) * 0.6, Math.sin(a) * 0.6); o.b.rotation.y = a; o.b.scale.x = 0.5 + Math.abs(Math.sin(time * 18 + o.a)); } }
    if (aqui >= -1) for (const m of soleiras) m.material.opacity = 0.34 + Math.sin(time * 2.4) * 0.14;
    // portas
    abrePortas(aqui);
    if (P.dead) return;
    if (aqui < -1) { armada = true; return; }
    /* atravessa quem entra no corredor (até a porta do fundo) */
    const lado = (f, k, c) => { const ao = k === 0 ? f.z - P.z : k === 1 ? f.x - P.x : k === 2 ? P.z - f.z : P.x - f.x, de = (k % 2 ? P.z - f.z : P.x - f.x) - c; return ao > 8.5 && Math.abs(de) < 1.2; };
    if (!armada) { if (!chegou || Math.hypot(P.x - chegou.x, P.z - chegou.z) > 0.6) armada = true; return; }
    if (aqui === -1) { if (tem(0) && lado(CASA, 1, -0.5)) { montarSala(ROOMS[0]); const f = ROOMS[0].f; ir(f.x + H - 1.2, f.z, -Math.PI / 2); } return; }
    { const q = Biblioteca.passa(aqui); if (q) { ir(...q); return; } }
    const R = ROOMS[aqui]; if (!R) return;
    if (lado(R.f, 3, 0)) { if (aqui === 0) ir(CASA.x - H + 1.2, CASA.z - 0.5, Math.PI / 2); else { const f = ROOMS[aqui - 1].f; montarSala(ROOMS[aqui - 1]); ir(f.x - H + 1.2, f.z, Math.PI / 2); } }
    else if (ROOMS[aqui + 1] && tem(aqui + 1) && lado(R.f, 1, 0)) { montarSala(ROOMS[aqui + 1]); const f = ROOMS[aqui + 1].f; ir(f.x + H - 1.2, f.z, -Math.PI / 2); }
  }
  function nearest() {
    const bq = typeof Biblioteca !== 'undefined' && Biblioteca.nearest(); if (bq) return bq;
    if (!inTower(P.z)) { if (Math.hypot(P.x - obra.x, P.z - obra.z) < 3) return { label: '🏗️ Falar com o Mestre de Obras', fn: () => obras() }; return null; }
    if (salaAqui() === -1 && gov.g.visible && Math.hypot(P.x - gov.x, P.z - gov.z) < 2.6) return { label: '🧹 Falar com a Governanta', fn: () => governanta() };
    return null;
  }
  function init() { abrePortas(-1);   /* cada cômodo é montado quando você entra nele */ completos(); if (P.larAte > Date.now() && typeof addBuff === 'function') addBuff('lar', Math.round((P.larAte - Date.now()) / 1000), {}, '🏠'); }
  const portas = () => { abertas = ''; abrePortas(salaAqui()); };
  return { cartao, custoTxt, comoEsta, portas, faltaTxt, fonte, update, nearest, bonus, conforto, init, completos, livro, itensLivro, fotoMovel, foto: k => FOTO[k] || '', verMovel, qtd, podeMat, tirarMat, matTxt, optPref, SALAS, MOVEIS };
})();
