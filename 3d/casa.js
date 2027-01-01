// =====================================================================
//  Sua Casa no Sítio: só sua. Entre pela porta da casa do Sítio.
//  Lá dentro fica o baú (o que está nele nunca cai quando você morre)
//  e a bancada de reformas, onde você compra móveis com o tempo.
// =====================================================================
'use strict';
// 🏠 teto (pedido do Rone: "coloca teto e arruma a casa"): forro de tábuas virado para baixo (visto de cima some) e o lustre
// de velas. Piso, paredes, vigas, janelas e móveis vêm de moveis3d.js. A câmera não passa do teto (game3d).
const ALT_CASA = 6.2;
function tetoCasa(g, H, cor) {
  const W = H * 2 + 1, forro = new THREE.Mesh(new THREE.PlaneGeometry(W, W), PM('madeira.jpg', [5, 5], new THREE.Color(cor || 0x9a6a44).multiplyScalar(1.15)));
  forro.rotation.x = Math.PI / 2; forro.position.y = ALT_CASA; g.add(forro);
  const lu = Moveis3D.peca('lustreFerro'); lu.position.y = ALT_CASA - 1.6; g.add(lu); lu.userData.forro = forro; return lu;
}
const Casa = (() => {
  const C = CASA, H = 7.6;                                 // meia-largura da sala
  const OUT_DOOR = { x: FARM.x - 13.6, z: FARM.z - 1 };
  let portaArmada = true;    // porta da casa do Sítio, por fora
  const IN_DOOR = { x: C.x, z: C.z + H - 1.2 };            // saída, por dentro
  const S = () => (P.casa = P.casa || { mov: {}, bau: {} });
  const it = id => ITEMS[id] || { name: id, ic: '❔' };

  // ---------------- móveis: [nome, ícone, preço, materiais, onde]
  const MOVEIS = {
    tapete: ['Tapete de Lã', '🟥', 200, { la: 4 }],
    cama: ['Cama de Madeira', '🛏️', 400, { raiz: 6, la: 2 }],
    mesa: ['Mesa e Bancos', '🪑', 300, { raiz: 8 }],
    estante: ['Estante de Livros', '📚', 600, { raiz: 6, po_eco: 4 }],
    lareira: ['Lareira de Pedra', '🔥', 900, { cristal: 4, lasca: 2 }],
    plantas: ['Vasos de Flor-da-Fonte', '🌸', 250, { flor: 3 }],
    trofeu: ['Troféu da Torre', '🏆', 2500, { essencia: 1, lasca: 4 }],
    estandarte: ['Estandarte do Soberano', '🚩', 1500, { fio: 6 }],
  };
  const g = new THREE.Group(); g.position.set(C.x, C.y, C.z); scene.add(g);
  const peca = (tipo, x, y, z, ry = 0, par = g) => { const m = Moveis3D.peca(tipo); m.position.set(x, y, z); m.rotation.y = ry; par.add(m); return m; };
  // cômodo inteiro numa peça só: piso de tábuas, lambri, enxaimel, vigas, janelas com cortina e a porta (moveis3d.js)
  const JAN = [[0, -5.75], [1, -4.2], [3, 2.65], [2, -4.4], [2, 4.4]];                         // [parede, posição]: longe dos lugares onde os móveis ficam
  /* 31/12: as partes que o tema da Loja do Reino troca (casas_raras.js) */
  const partes = { g, jan: [], opc: { portas: [[2, 0, 1.55], [1, -0.5, 1.62, 1]], jan: JAN, oculos: [[0, -1.3], [0, 2.5]] }, porta: o => o.em(0, 0, H - 0.25, Math.PI, 1, () => Casas3D.porta(o, Casas3D.FAM[0], { w: 2.1, h: 3, degrau: false })) };
  partes.base = Casas3D.peca('salaCasa', o => { Moveis3D.sala(o, H, partes.opc); partes.porta(o); }, { luz: .2, fiel: 1.25 }); g.add(partes.base);
  {
    const tx = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; return t; };
    const placa = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.38), new THREE.MeshBasicMaterial({ map: tx(256, 76, x => { x.fillStyle = '#4a2a14'; x.fillRect(0, 0, 256, 76); x.strokeStyle = '#d8a84a'; x.lineWidth = 5; x.strokeRect(4, 4, 248, 68); x.fillStyle = '#ffe2a0'; x.font = 'bold 40px Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('SAIR', 128, 40); }) }));
    placa.position.set(0, 3.42, H - 0.5); placa.rotation.y = Math.PI; g.add(placa);
    // paisagem do Sítio vista de dentro: céu, morros, árvores e o sol
    const paisagem = tx(256, 160, (x, w, h) => { const cg = x.createLinearGradient(0, 0, 0, h); cg.addColorStop(0, '#7ab8e8'); cg.addColorStop(0.6, '#cfe6f2'); cg.addColorStop(1, '#f2e8c8'); x.fillStyle = cg; x.fillRect(0, 0, w, h);
      x.fillStyle = '#fff6c0'; x.beginPath(); x.arc(200, 40, 16, 0, 7); x.fill();
      for (const [y0, cor, amp] of [[100, '#7aa86a', 14], [118, '#5a8a4a', 10], [138, '#4a7a3a', 6]]) { x.fillStyle = cor; x.beginPath(); x.moveTo(0, h); for (let i = 0; i <= w; i += 8) x.lineTo(i, y0 - Math.sin(i * 0.03 + y0) * amp); x.lineTo(w, h); x.fill(); }
      for (let i = 0; i < 9; i++) { const ax = 12 + i * 29, ay = 112 + (i % 3) * 6; x.fillStyle = '#3a5a2a'; x.beginPath(); x.arc(ax, ay, 9, 0, 7); x.fill(); x.fillStyle = '#5a3a20'; x.fillRect(ax - 1, ay + 6, 3, 8); }
      x.fillStyle = 'rgba(255,255,255,.8)'; for (const [cx, cy] of [[50, 30], [120, 22]]) { x.beginPath(); x.arc(cx, cy, 10, 0, 7); x.arc(cx + 12, cy + 3, 8, 0, 7); x.arc(cx - 11, cy + 4, 7, 0, 7); x.fill(); } });
    const pM = new THREE.MeshBasicMaterial({ map: paisagem, toneMapped: false });
    for (const [w, v] of JAN) { const j = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.8), pM), f = H - 0.26; j.position.set(w === 1 ? -f : w === 3 ? f : v, 2.3, w === 0 ? -f : w === 2 ? f : v); j.rotation.y = w * Math.PI / 2; g.add(j); partes.jan.push(j); }
    // capacho na entrada
    const cap = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.9).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ map: tx(64, 32, (x, w, h) => { x.fillStyle = '#8a6a3a'; x.fillRect(0, 0, w, h); x.strokeStyle = '#5a3a1a'; x.lineWidth = 3; x.strokeRect(3, 3, w - 6, h - 6); x.fillStyle = '#f2d890'; x.font = 'bold 14px Georgia'; x.textAlign = 'center'; x.fillText('LAR', 32, 22); }) }));
    cap.position.set(0, 0.04, H - 1.1); g.add(cap);
  }
  partes.lustre = tetoCasa(g, H, 0xb07a4a); partes.forro = partes.lustre.userData.forro;
  const luz = new LuzP(0xffd8a0, 1.6, 26); luz.position.set(0, 4.4, 0); g.add(luz); partes.luz = luz;
  // baú (sempre existe)
  const bau = new THREE.Group(); bau.position.set(-H + 1.6, 0, -H + 1.4); g.add(bau);
  peca('bau', 0, 0, 0, 0, bau); const tampa = peca('bauTampa', 0, 0.95, 0, 0, bau);
  const BAU = { x: C.x - H + 1.6, z: C.z - H + 1.4 };
  // bancada de reformas
  peca('bancada2', H - 1.4, 0, H - 2.4, -Math.PI / 2);
  const BANC = { x: C.x + H - 1.4, z: C.z + H - 2.4 };
  addOb(BAU.x, BAU.z, 1.0); addOb(BANC.x, BANC.z, 1.0);

  // ---------------- móveis que aparecem quando comprados
  const objs = {};
  const poe = (p, tipo, x, y, z, ...r) => { const m = Moveis3D.peca(tipo, ...r); m.position.set(x, y, z); p.add(m); return m; };
  const BUILD = {   /* as formas estão em moveis3d.js; aqui só o lugar, a colisão e o que se mexe */
    tapete: p => poe(p, 'tapete', 0, 0, 0, 0x8a2a2a, 6, 4),
    cama: p => { poe(p, 'cama', 0, 0, 0); addOb(C.x + H - 1.6, C.z - H + 2, 1.5); },
    mesa: p => { p.position.set(-2.5, 0, 1.5); poe(p, 'mesa', 0, 0, 0); addOb(C.x - 2.5, C.z + 1.5, 1.3); },
    estante: p => { poe(p, 'estante', 0, 0, 0, 0x6a4630); addOb(C.x + 1.5, C.z - H + 0.7, 1.4); },
    lareira: p => { poe(p, 'lareira', 0, 0, 0);
      const f = new THREE.Sprite(new THREE.SpriteMaterial({ map: fireTex(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); f.position.set(0, 0.95, 0.5); f.scale.set(1.1, 1.3, 1); p.add(f); p.userData.fire = f; const l = new LuzP(0xff8a40, 1.4, 12); l.position.set(0, 1, 1.4); p.add(l); p.userData.light = l; addOb(C.x - H + 0.9, C.z + 2.5, 1.6); },
    plantas: p => [[-H + 0.9, -H + 3.2], [H - 0.9, 1.2], [-2.3, H - 0.9]].forEach(([x, z], i) => { const v = poe(p, 'vaso', x, 0, z, i); v.scale.setScalar(1.15); }),
    trofeu: p => { poe(p, 'trofeu', 0, 0, 0); const e = poe(p, 'cristalG', 0, 2.05, 0, 0xa050ff); e.scale.setScalar(0.42); p.userData.spin = e; addOb(C.x + 3.2, C.z - H + 0.9, 0.7); },
    estandarte: p => { const m = poe(p, 'estandarteK', 0, 3.5, 0); m.scale.setScalar(1.15); },
  };
  let _fire = null;
  function fireTex() { if (_fire) return _fire; const c = document.createElement('canvas'); c.width = 64; c.height = 128; const x = c.getContext('2d'), r = x.createRadialGradient(32, 92, 2, 32, 80, 50); r.addColorStop(0, 'rgba(255,250,210,1)'); r.addColorStop(0.3, 'rgba(255,170,60,.95)'); r.addColorStop(0.7, 'rgba(255,60,20,.4)'); r.addColorStop(1, 'rgba(120,0,0,0)'); x.fillStyle = r; x.beginPath(); x.moveTo(32, 4); x.quadraticCurveTo(62, 70, 32, 124); x.quadraticCurveTo(2, 70, 32, 4); x.fill(); return (_fire = new THREE.CanvasTexture(c)); }
  // 🎁 os móveis de parede vão para um lugar SORTEADO quando você compra (pedido do Rone: arrumar é difícil, e assim
  // é surpresa onde vai estar). Para mudar, fale com a Governanta Clara: ela troca o móvel de lugar.
  const SLOT = { b0: { w: 'b', v: -3.2 }, b1: { w: 'b', v: 0.6 }, b2: { w: 'b', v: 4.4 }, l1: { w: 'l', v: 3.4 }, r0: { w: 'r', v: -4.2 }, r1: { w: 'r', v: -0.2 } };   // a parede oeste perto do meio fica livre: é a porta dos cômodos
  const FUNDO = { cama: 1.95, estante: 0.62, lareira: 0.85, trofeu: 0.9, estandarte: 0.4 };      // quanto o móvel sai da parede
  const LEGADO = { estante: 'b1', trofeu: 'b2', estandarte: 'b0', lareira: 'l1', cama: 'r0' };   // quem já tinha fica onde estava
  const posOf = () => (S().pos = S().pos || {});
  const livres = (menos) => Object.keys(SLOT).filter(sl => !Object.entries(posOf()).some(([k, v]) => v === sl && k !== menos && S().mov[k]));
  function sortear(k) { const l = livres(k); return l.length ? l[Math.floor(Math.random() * l.length)] : null; }
  const obsDe = {};
  function obPor(x, z, r) { const o = { x, z, r }; for (let i = Math.floor((x - r) / CELL); i <= Math.floor((x + r) / CELL); i++) for (let j = Math.floor((z - r) / CELL); j <= Math.floor((z + r) / CELL); j++) { const kk = i + ',' + j; if (!OB.has(kk)) OB.set(kk, []); OB.get(kk).push(o); } return o; }
  function obTirar(o) { for (const l of OB.values()) { const i = l.indexOf(o); if (i >= 0) l.splice(i, 1); } }
  function furnish() {
    for (const k of Object.keys(MOVEIS)) {
      if (!S().mov[k] || objs[k]) continue;
      const p = new THREE.Group(); g.add(p);
      if (!FUNDO[k]) { BUILD[k](p); objs[k] = p; continue; }                                  // tapete, mesa e vasos ficam onde estão
      const pos = posOf(); if (!pos[k] || !SLOT[pos[k]] || !livres(k).includes(pos[k])) pos[k] = (LEGADO[k] && livres(k).includes(LEGADO[k])) ? LEGADO[k] : sortear(k);
      const raios = [], orig = addOb; addOb = (x, z, r) => raios.push(r); try { BUILD[k](p); } finally { addOb = orig; }   // o desenho do móvel não marca o lugar antigo
      const sl = SLOT[pos[k]], d = FUNDO[k];
      if (sl.w === 'b') { p.position.set(sl.v, 0, -H + d); p.rotation.y = 0; } else if (sl.w === 'l') { p.position.set(-H + d, 0, sl.v); p.rotation.y = Math.PI / 2; } else { p.position.set(H - d, 0, sl.v); p.rotation.y = -Math.PI / 2; }
      const r = Math.max(0.5, ...raios), wx = C.x + p.position.x, wz = C.z + p.position.z, fx = Math.sin(p.rotation.y), fz = Math.cos(p.rotation.y);
      obsDe[k] = k === 'cama' ? [obPor(wx + fx * 0.8, wz + fz * 0.8, 1.1), obPor(wx - fx * 0.8, wz - fz * 0.8, 1.1)] : FUNDO[k] > 0.2 ? [obPor(wx, wz, Math.min(r, 1.4))] : [];
      objs[k] = p;
    }
  }
  // a Clara muda um móvel de lugar (vai para o próximo lugar livre)
  function mudar(k) {
    const l = livres(k).filter(sl => sl !== posOf()[k]); if (!l.length) { log('Não tem outro lugar livre para esse móvel.', 'bad'); return false; }
    const atual = Object.keys(SLOT).indexOf(posOf()[k]), ord = Object.keys(SLOT), prox = [...ord.slice(atual + 1), ...ord.slice(0, atual + 1)].find(sl => l.includes(sl));
    posOf()[k] = prox; if (objs[k]) { g.remove(objs[k]); delete objs[k]; } for (const o of obsDe[k] || []) obTirar(o); delete obsDe[k];
    furnish(); Audio8.sfx('pick'); save(); return true;
  }
  function menuMudar(voltar) {
    const tem = Object.keys(FUNDO).filter(k => S().mov[k]);
    if (!tem.length) return dialog('🧹 Governanta Clara', 'Ainda não tem móvel para mudar de lugar. Compre na <b>bancada de reformas</b> e eu coloco onde eu achar melhor! 😉', [{ label: 'Voltar', fn: () => { if (voltar) voltar(); return true; } }]);
    dialog('🧹 Mudar os móveis de lugar', 'Escolha o móvel: cada toque leva ele para <b>outro lugar livre</b> da sala.', [...tem.map(k => ({ label: `${MOVEIS[k][1]} ${MOVEIS[k][0]}`, fn: () => { mudar(k); menuMudar(voltar); return true; } })), { label: '← Voltar', fn: () => { if (voltar) voltar(); return true; } }]);
  }
  // porta da casa do Sítio (por fora): soleira acesa
  /* brilho macio na soleira (antes era um retângulo amarelo) e o caminho de pedras que chega nela */
  const soleT = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), q = x.createRadialGradient(32, 32, 2, 32, 32, 32); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = q; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  const sole = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.9).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: soleT, color: 0xffcf80, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); sole.position.set(OUT_DOOR.x + 0.5, groundY(OUT_DOOR.x, OUT_DOOR.z) + 0.05, OUT_DOOR.z); scene.add(sole);
  { const L = []; for (let i = 0; i < 12; i++) L.push([OUT_DOOR.x + 1.9 + i * 1.02, OUT_DOOR.z + Math.sin(i * 0.55) * 0.5]); scene.add(CasaDecor.trilha(L)); }

  // ---------------- baú (pedido do Rone: com as opções da mochila)
  // abas por tipo, ícones desenhados, detalhes do item, guardar/pegar 1, 10, escolher a quantidade ou tudo,
  // e guardar/pegar TUDO da aba de uma vez. Os dois lados (baú e mochila) usam a mesma aba.
  const ABAS = [['tudo', '📦', 'Tudo', () => true], ...Mochila.PARTES.map(([k, e, nm]) => [k, e, nm, (I, id) => Mochila.parte(id) === k])];   /* 27/12: as mesmas partes da mochila */
  let bsel = null, aba = 'tudo', qtd = 1, ultToque = { v: null, t: 0 };
  const filtro = () => ABAS.find(t => t[0] === aba)[3];
  const ordem = (a, b) => { const A = ITEMS[a], B = ITEMS[b], k = I => ({ equip: 0, carta: 1, mat: 3 })[I.kind] ?? 2; return k(A) - k(B) || (B.rar || 0) - (A.rar || 0) || A.name.localeCompare(B.name); };
  const ico = id => typeof Icones !== 'undefined' ? Icones.html(id) : `<span>${it(id).ic}</span>`;
  const preso = id => { const I = ITEMS[id]; return I && I.kind === 'montaria'; };    // só a montaria fica com você (pedido do Rone: as peças presas, como as dos amigos e do Ossário, agora vão para o SEU baú; continuam sem poder ser trocadas)
  function bauWin() {
    let w = $('bauwin');
    if (!w) {
      w = document.createElement('div'); w.id = 'bauwin'; w.className = 'win hidden'; $('hud').appendChild(w);
      w.addEventListener('click', e => {
        const t = e.target.closest('[data-a]'); if (!t) return; Audio8.sfx('click');
        const a = t.dataset.a, v = t.dataset.v, b = S().bau;
        if (a === 'x') { w.classList.add('hidden'); tampa.rotation.x = 0; tampa.position.set(0, 0.95, 0); return; }
        if (a === 'aba') { aba = v; bsel = null; }
        if (a === 'sel') { const ag = performance.now(), duplo = ultToque.v === v && ag - ultToque.t < 420; ultToque = duplo ? { v: null, t: 0 } : { v, t: ag };
          if (duplo) {   /* dois toques no mesmo item: só UMA unidade daquele item vai para o outro lado (para mandar tudo, há os botões de baixo) */
            const [side, id] = v.split(':'), from = side === 'b' ? b : P.inv, to = side === 'b' ? P.inv : b, n = Math.min(1, from[id] || 0);
            if (side === 'm' && preso(id)) { log(`🔒 <b>${it(id).name}</b> fica sempre com você.`, 'bad'); Audio8.sfx('miss'); return; }
            if (n > 0) { from[id] -= n; to[id] = (to[id] || 0) + n; Audio8.sfx('pick'); log(`📦 ${side === 'b' ? 'Pegou' : 'Guardou'} <b>${it(id).name}</b> ×${n.toLocaleString('pt-BR')}.`, 'sys'); }
            bsel = null; buildHotbar(); save(); renderBau(); return; }
          bsel = bsel === v ? null : v; qtd = 1; }
        if (a === 'q') { const [side, id] = (bsel || ':').split(':'), max = side === 'b' ? b[id] || 0 : P.inv[id] || 0; qtd = Math.max(1, Math.min(max, qtd + (+v))); renderBau(); return; }
        const mv = (from, to, id, n) => { n = Math.min(n, from[id] || 0); if (n <= 0) return 0; from[id] -= n; to[id] = (to[id] || 0) + n; return n; };
        if (bsel && ['one', 'ten', 'qtd', 'all'].includes(a)) { const [side, id] = bsel.split(':'), from = side === 'b' ? b : P.inv, to = side === 'b' ? P.inv : b;
          if (side === 'm' && preso(id)) { log(`🔒 <b>${it(id).name}</b> fica sempre com você.`, 'bad'); Audio8.sfx('miss'); return; }
          const n = a === 'one' ? 1 : a === 'ten' ? 10 : a === 'qtd' ? qtd : from[id]; if (mv(from, to, id, n)) Audio8.sfx('pick');
          if ((from[id] || 0) <= 0) bsel = null; else qtd = Math.min(qtd, from[id]); }
        if (a === 'guardaraba' || a === 'pegaraba') { const f = filtro(), from = a === 'guardaraba' ? P.inv : b, to = a === 'guardaraba' ? b : P.inv; let n = 0;
          for (const id of Object.keys(from)) if (from[id] > 0 && ITEMS[id] && f(ITEMS[id], id) && !(a === 'guardaraba' && preso(id))) n += mv(from, to, id, from[id]);
          if (n) { Audio8.sfx('pick'); log(`📦 ${a === 'guardaraba' ? 'Guardou' : 'Pegou'} <b>${n.toLocaleString('pt-BR')}</b> itens da aba ${ABAS.find(t => t[0] === aba)[2]}.`, 'sys'); } bsel = null; }
        if (a === 'loot') { let n = 0; for (const id of Object.keys(P.inv)) if (P.inv[id] > 0 && ITEMS[id] && LOOT_KINDS.includes(ITEMS[id].kind) && !preso(id)) n += mv(P.inv, b, id, P.inv[id]); if (n) log(`📦 Guardou <b>${n.toLocaleString('pt-BR')}</b> itens da pilhagem.`, 'sys'); bsel = null; }
        buildHotbar(); save(); renderBau();
      });
    }
    return w;
  }
  function detalhe(id) {
    const I = it(id);
    if (I.kind === 'equip') { const R = typeof Vida !== 'undefined' && Vida.RARITY ? Vida.RARITY[I.rar] : null; return `${R ? `<span style="color:${R.c}">${R.n}</span> · ` : ''}${(Vida.SLOTS && Vida.SLOTS[I.slot]) || I.slot || ''}`; }
    return { carta: 'Carta de monstro', mat: 'Material', semente: 'Semente', colheita: 'Colheita do Sítio', comida: 'Comida', racao: 'Ração', montaria: 'Montaria' }[I.kind] || (I.use ? 'Usável' : '');
  }
  function renderBau() {
    const b = S().bau, f = filtro();
    const cell = (side, id, n) => `<div class="icell${bsel === side + ':' + id ? ' sel' : ''}${ITEMS[id].kind === 'equip' ? ' eq r' + ITEMS[id].rar : ''}" data-a="sel" data-v="${side}:${id}" title="${it(id).name}"><span class="bau-i">${ico(id)}<b>${n > 999 ? Math.floor(n / 1000) + 'k' : n}</b></span><small>${Mochila.nome(id)}</small></div>`;
    const bi = Object.keys(b).filter(id => b[id] > 0 && ITEMS[id] && f(ITEMS[id], id)).sort(ordem), mi = Object.keys(P.inv).filter(id => P.inv[id] > 0 && ITEMS[id] && f(ITEMS[id], id)).sort(ordem);
    const todosB = Object.keys(b).filter(id => b[id] > 0 && ITEMS[id]), todosM = Object.keys(P.inv).filter(id => P.inv[id] > 0 && ITEMS[id]);
    const abas = `<div class="itabs">${ABAS.map(([k, ic, nm, ff]) => { const n = new Set([...todosB, ...todosM].filter(id => ff(ITEMS[id], id))).size; return `<div class="itab${aba === k ? ' on' : ''}" data-a="aba" data-v="${k}"><span>${typeof UI_TAB !== 'undefined' && UI_TAB[k] ? uiIc(UI_TAB[k]) : ic}</span><small>${nm}</small>${k !== 'tudo' && n ? `<b>${n}</b>` : ''}</div>`; }).join('')}</div>`;
    let det = '<small>Toque num item para ver as opções. <b>Dois toques</b> mandam 1 direto para o baú (ou de volta para a mochila).</small>';
    if (bsel) { const [side, id] = bsel.split(':'), n = side === 'b' ? b[id] || 0 : P.inv[id] || 0, verb = side === 'b' ? 'Pegar' : 'Guardar';
      det = `<div class="bau-det">${ico(id)}<div><b>${it(id).name}</b> <small>×${n.toLocaleString('pt-BR')} ${side === 'b' ? 'no baú' : 'na mochila'}</small><br><small>${detalhe(id)}</small></div></div>
        <div class="ibtn"><button data-a="one">${verb} 1</button>${n > 10 ? `<button data-a="ten">${verb} 10</button>` : ''}${n > 2 ? `<span class="bau-q"><button data-a="q" data-v="-10">−10</button><button data-a="q" data-v="-1">−</button><b>${qtd}</b><button data-a="q" data-v="1">+</button><button data-a="q" data-v="10">+10</button></span><button data-a="qtd">${verb} ${qtd}</button>` : ''}<button data-a="all">${verb} tudo</button></div>`; }
    const nomeAba = ABAS.find(t => t[0] === aba)[2], partes = (L, f) => aba !== 'tudo' ? L.map(f).join('') : Mochila.emPartes(L).map(([, nome, l]) => `<h5>${nome}<b>${l.length}</b></h5>${l.map(f).join('')}`).join('');
    bauWin().innerHTML = `<div class="wt"><b>Baú da Casa</b><button class="x" data-a="x" aria-label="Fechar">✕</button></div>${abas}
      <div class="bau-b"><div class="bau-c"><h4>No baú <i>${bi.length}</i></h4><div class="igrid">${partes(bi, id => cell('b', id, b[id])) || '<i class="empty">Nada aqui.</i>'}</div></div>
      <div class="bau-c"><h4>Na mochila <i>${mi.length}</i></h4><div class="igrid">${partes(mi, id => cell('m', id, P.inv[id])) || '<i class="empty">Nada aqui.</i>'}</div></div></div>
      <div class="idet">${det}</div>
      <div class="ibtn foot"><button data-a="guardaraba">Guardar tudo${aba === 'tudo' ? '' : ' de ' + nomeAba}</button><button data-a="pegaraba">Pegar tudo${aba === 'tudo' ? '' : ' de ' + nomeAba}</button><button data-a="loot">Guardar a pilhagem</button><small class="bau-n">O que está no baú não cai quando você morre. Só a montaria fica sempre com você.</small></div>`;
  }
  function bauMenu() { bsel = null; renderBau(); bauWin().classList.remove('hidden'); tampa.rotation.x = -1.1; tampa.position.set(0, 1.25, -0.35); Audio8.sfx('pick'); }
  // ---------------- reformas
  function reformas() {
    const opts = Object.entries(MOVEIS).map(([k, [nome, ic, preco, need]]) => {
      const foto = p => (FOTO[k] || BUILD[k])(p);   /* a foto do próprio móvel, igual à do Livro */
      if (S().mov[k]) return { label: nome, html: Comodos.cartao('sala_' + k, nome, foto, 'tem', FUNDO[k] ? 'A Clara muda de lugar, se você pedir.' : 'Fica no lugar dele, na sala.', 6), fn: () => { reformas(); return true; } };
      const CM = typeof Comodos !== 'undefined' && Comodos.qtd;                          // 📦 conta a mochila e o baú da casa
      const tem = id => CM ? Comodos.qtd(id) : (P.inv[id] || 0);
      const ok = P.zeny >= preco && Object.entries(need).every(([id, n]) => tem(id) >= n);
      return { label: nome, html: Comodos.cartao('sala_' + k, nome, foto, Comodos.comoEsta(preco, need), Comodos.custoTxt(preco, need), 6), fn: () => {
        if (!ok && CM && Comodos.matTxt) { dialog(`${ic} ${nome}`, `Para fazer precisa:<br>${P.zeny >= preco ? '✅' : '❌'} <b>💰 Coroas</b>: tem <b>${P.zeny.toLocaleString('pt-BR')}</b> de ${preco.toLocaleString('pt-BR')}<br>${Comodos.matTxt(need)}<br><small>A mochila e o baú da casa contam juntos.</small>`, [{ label: '← Voltar', fn: () => { reformas(); return true; } }]); return true; }
        if (!ok) { const falta = Object.entries(need).filter(([id, n]) => tem(id) < n).map(([id, n]) => `${n - tem(id)} ${it(id).name}`); log(falta.length ? `Falta: ${falta.join(', ')}.` : 'Coroas insuficientes!', 'bad'); Audio8.sfx('miss'); reformas(); return true; }
        P.zeny -= preco; if (CM) Comodos.tirarMat(need); else for (const [id, n] of Object.entries(need)) P.inv[id] -= n;
        S().mov[k] = 1; if (FUNDO[k]) posOf()[k] = sortear(k); furnish(); if (typeof Comodos !== 'undefined') Comodos.completos(); Audio8.sfx('anvil'); burst(new THREE.Vector3(P.x, P.y + 1, P.z), 0xffd060, 24, 3, 0.7);
        log(`🏠 <b>${nome}</b> chegou! ${FUNDO[k] ? 'A Governanta Clara escolheu onde colocar: vá ver! (ela muda de lugar se você pedir)' : 'Já está na sua casa.'}`, 'gold'); save(); reformas(); return true; } };
    });
    if (typeof Comodos !== 'undefined' && Comodos.optPref) { opts.push(Comodos.optPref(reformas)); opts.push({ label: '📖 Livro dos Móveis', fn: () => { Comodos.livro(); return true; } }); }
    opts.push({ label: 'Fechar' });
    const n = Object.keys(S().mov).length;
    dialog('🔨 Reformas da Casa', `Mobilie a casa aos poucos com coroas e o que você junta nas caçadas e no Sítio.<br><small>Móveis: ${n}/${Object.keys(MOVEIS).length} · Coroas: <b>${P.zeny} cr</b></small>`, opts);
  }
  // 📖 fazer um móvel da sala direto pelo Livro dos Móveis (vai para o lugar dele na casa na hora)
  function fazer(k) {
    const M0 = MOVEIS[k]; if (!M0 || S().mov[k]) return false; const [nome, , preco, need] = M0;
    const CM = typeof Comodos !== 'undefined' && Comodos.qtd, tem = id => CM ? Comodos.qtd(id) : (P.inv[id] || 0);
    if (P.zeny < preco || !Object.entries(need).every(([id, n]) => tem(id) >= n)) return false;
    P.zeny -= preco; if (CM) Comodos.tirarMat(need); else for (const [id, n] of Object.entries(need)) P.inv[id] -= n;
    S().mov[k] = 1; if (FUNDO[k]) posOf()[k] = sortear(k); furnish(); if (typeof Comodos !== 'undefined') Comodos.completos(); Audio8.sfx('anvil');
    log(`🏠 <b>${nome}</b> chegou e já está no lugar dele na sala da casa!`, 'gold'); try { save(); } catch (e) { } return true;
  }
  // ---------------- entrar / sair
  let leaveT = 0;
  function entrar() {
    furnish();
    P.x = IN_DOOR.x; P.z = IN_DOOR.z - 1.5; P.y = C.y; P.face = Math.PI; camS.yaw = 0; camS.x = P.x; camS.z = P.z; camS.y = P.y; camS.dist = Math.min(camS.dist, 10);
    Audio8.sfx('warp'); banner('🏠 Sua Casa'); leaveT = 1;
    if (!P.casaSeen) { P.casaSeen = 1; log('🏠 Esta é a sua casa. O <b>baú</b> (canto esquerdo) guarda itens que não caem quando você morre; a <b>bancada</b> (direita) vende móveis.', 'gold'); }
  }
  function sair() { portaArmada = false; P.x = OUT_DOOR.x + 2.6; P.z = OUT_DOOR.z; P.y = groundY(P.x, P.z); P.face = Math.PI / 2; camS.yaw = -Math.PI / 2; Audio8.sfx('warp'); leaveT = 1; }
  function update(dt) {
    g.visible = inTower(P.z) && zoneOf(P.x, P.z) === 'casa' && Math.hypot(P.x - C.x, P.z - C.z) < 14;   // nos cômodos novos a sala some            // fora da casa ela some (as luzes dela pesavam no mapa todo)
    if (typeof CasasRaras !== 'undefined') CasasRaras.update(dt, g.visible, !g.visible && inTower(P.z) && zoneOf(P.x, P.z) === 'casa');
    leaveT -= dt; sole.material.opacity = 0.35 + Math.sin(time * 3) * 0.15;
    if (objs.lareira) { const f = objs.lareira.userData.fire; f.scale.set(1.05 + Math.sin(time * 13) * 0.08, 1.25 + Math.sin(time * 9) * 0.15, 1); objs.lareira.userData.light.intensity = 1.2 + Math.sin(time * 11) * 0.25; }
    if (objs.trofeu) objs.trofeu.userData.spin.rotation.y += dt * 1.5;
    if (P.dead || leaveT > 0) return;
    const dPorta = Math.hypot(P.x - OUT_DOOR.x, P.z - OUT_DOOR.z);
    if (!inTower(P.z) && !portaArmada && dPorta > 3) portaArmada = true;            // só entra de novo depois de se afastar da porta
    if (!inTower(P.z) && portaArmada && dPorta < 1.6) { portaArmada = false; entrar(); }
    else if (zoneOf(P.x, P.z) === 'casa' && Math.hypot(P.x - IN_DOOR.x, P.z - IN_DOOR.z) < 1.3) sair();
  }
  function nearest() {
    if (zoneOf(P.x, P.z) !== 'casa') return null;
    if (Math.hypot(P.x - BAU.x, P.z - BAU.z) < 2.6) return { label: '📦 Abrir o baú', fn: () => bauMenu() };
    if (Math.hypot(P.x - BANC.x, P.z - BANC.z) < 2.6) return { label: '🔨 Reformas da casa', fn: () => reformas() };
    return null;
  }
  const FOTO = { plantas: p => poe(p, 'vaso', 0, 0, 0, 1) };   /* a foto do Livro mostra um vaso só (os três ficam longe um do outro) */
  return { partes, FOTO, bauMenu, update, nearest, entrar, sair, furnish, menuMudar, fazer, door: OUT_DOOR, MOVEIS, BUILD };
})();
