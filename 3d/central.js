// =====================================================================
//  🌀 CENTRAL DAS MASMORRAS no Limiar do Ossário (pedido do Rone, 04/12):
//  "joga o Templo do Eco Selado, a Arena e a DG de cartas lá pra terra onde está a entrada da
//  catacumba; lá vamos fazer várias DG, vai ser tipo uma central". Solmira fica só com os NPCs.
//  Cada masmorra ganha um portal grande de pedra velha no mesmo molde (padrão), com a cor e o
//  enfeite dela em cima. Pisar no portal abre a conversa da masmorra.
//  Criado para o jogo, não está no livro.
// =====================================================================
const Central = (() => {
  const C = typeof Catacumba !== 'undefined' ? Catacumba : null;
  if (!C || !C.EXTRAS) return null;
  const nome = () => (P && P.name) || '';
  // posições na ilha (relativas ao centro do Limiar). A entrada das Catacumbas fica ao norte (z = -80),
  // o portal de volta ao sul (z = +144). As masmorras ficam dos dois lados do caminho, viradas para ele.
  const DG = [
    { id: 'templo', nome: 'Templo do Eco Selado', sub: 'enigmas e armadilhas · Nv 30+', lv: 'Nv 30+', lugar: 'Enigmas, armadilhas e chefe', x: -46, z: 34, cor: 0x5fd8e8, css: '#5fd8e8', abrir: () => falar('templo') },
    { id: 'cripta', nome: 'Cripta das Cartas', sub: 'fragmentos e Cartas Arcanas · Nv 20+', lv: 'Nv 20+', lugar: 'Fragmentos e Cartas Arcanas', x: -46, z: -26, cor: 0xb070ff, css: '#c890ff', abrir: () => falar('cripta') },
    { id: 'arena', nome: 'Arena de Duelos', sub: 'duelos com ranking · não é a das Facções', lv: 'Todos os níveis', lugar: 'Duelos com ranking', x: 46, z: 34, cor: 0xffa040, css: '#ffb050', abrir: () => falar('arena') },
    /* ⛏️ a masmorra do ferreiro Doran também abre daqui (Rone 07/12) */
    { id: 'mina', nome: 'Mina da Forja', sub: 'minério, têmpera e Selo da Forja', lv: '5 por semana', lugar: 'Materiais do refino', x: 46, z: 94, cor: 0xff9a40, css: '#ffb060', abrir: () => falar('mina') },
    /* 🌀 Fendas do Vazio (fendas.js, Rone 11/12): as três masmorras do fim do jogo, nas vagas que estavam livres */
    { id: 'fsinos', nome: 'Campanário do Vazio', sub: 'Guardião do Sétimo Sino · Nv 140+', lv: 'Nv 140+', lugar: 'Fenda do Vazio · Conjunto do Vazio', x: -46, z: 94, cor: 0x9a7aff, css: '#b89aff', abrir: () => falar('fsinos') },
    { id: 'fcinzas', nome: 'Cidade das Cinzas', sub: 'Gigante do Vazio · Nv 200+', lv: 'Nv 200+', lugar: 'Fenda do Vazio · Conjunto do Vazio', x: -46, z: -86, cor: 0xff7a3a, css: '#ff9a5a', abrir: () => falar('fcinzas') },
    { id: 'ftrono', nome: 'Trono do Rei do Vazio', sub: 'O Rei do Vazio · Nv 300', lv: 'Nv 300', lugar: 'Fenda do Vazio · Lâmina do Rei', x: 46, z: -86, cor: 0x7a3aff, css: '#a070ff', abrir: () => falar('ftrono') },
    /* 🎮 Fliperama (jogos.js): só brincadeira e homenagem, sem prêmio (o Rone, 25/12); o Cofre dos Blocos e a Trilha dos Ventos saíram */
    ...(typeof Jogos !== 'undefined' && Jogos ? Jogos.DG.map(d => ({ ...d, abrir: () => falar(d.id) })) : []),
    /* 📖 Capítulos do Livro (capitulos.js, Rone 22/12): 5 mapas de caça do Nv 200 ao 300 */
    ...(typeof Capitulos !== 'undefined' && Capitulos ? Capitulos.DG.map(d => ({ ...d, abrir: () => falar(d.id) })) : []),
    /* 🔴 Abismo Carmesim (carmesim.js, Rone 27/12): a fortaleza dos 200 guardas em volta do cristal */
    ...(typeof Carmesim !== 'undefined' && Carmesim ? Carmesim.DG.map(d => ({ ...d, abrir: () => falar(d.id) })) : []),
  ].filter(d => !d.id.startsWith('f') || (typeof Fendas !== 'undefined' && Fendas && MASMORRAS[d.id]));
  for (const d of DG) d.ry = d.x < 0 ? Math.PI / 2 : -Math.PI / 2;   /* frente (+z local) virada para o caminho do meio */
  const W = 3.4;   /* meia largura do vão do portal */
  /* escadinha (Rone 06/12: "queria tipo uma escadaria pequena", sem o herói entrar na pedra): medidas no espaço do portal */
  const ESC_N = 6, ESC_H = 0.24, ESC_D = 0.75, PAT = { w: W + 3.4, z0: -2.4, z1: 3.4 };
  /* altura dos degraus num ponto do mundo local do Limiar (0 fora da escada) */
  function alturaDegrau(lx, lz) {
    let best = 0;
    for (const d of DG) { const dx = (lx - d.x) / K, dz = (lz - d.z) / K; if (dx * dx + dz * dz > 200) continue;
      const c = Math.cos(-d.ry), s = Math.sin(-d.ry), px = dx * c + dz * s, pz = -dx * s + dz * c;
      const fora = Math.max(Math.abs(px) - PAT.w, PAT.z0 - pz, pz - PAT.z1, 0), k = fora <= 0 ? 0 : Math.ceil(fora / ESC_D - 1e-6);
      if (k < ESC_N) best = Math.max(best, (ESC_N - k) * ESC_H * K); }
    return best;
  }
  const K = 1.5;   /* pedido do Rone 05/12: portais das masmorras maiores (tudo abaixo está na medida antiga e o grupo é escalado) */

  /* 24/12 (o Rone: "dá um jeito no Limiar, desde os bonecos de entrada até os portais e as placas"): cada masmorra tem a fachada dela
     (limiar_pecas.js), com o véu dos portais entre mapas mostrando o lugar lá dentro. São poucos desenhos por portal (eram uns 25). */
  const U = 1.36, ESC = U * K, PERTO = [];
  const dadosPlaca = d => [null, d.nome, ...(d.placa || [d.lv, d.lugar]), d.cor, 'dg_' + d.id, 'dg_' + d.id, d.titulo || 'MASMORRA'];
  function portal(d, pai) {
    const g = new THREE.Group(); g.position.set(d.x, ESC_N * ESC_H * K, d.z); g.rotation.y = d.ry; g.scale.setScalar(ESC); pai.add(g); d.g = g; d.arm = true; const L3 = Limiar3D, topo = L3.TOPO[d.id] || 14;
    const m = new THREE.Mesh(L3.fachada(d.id), Pintura3D.LITM); m.castShadow = !TOUCH; m.receiveShadow = true; g.add(m); Pintura3D.CENARIO.push(m); m.updateWorldMatrix(true, false);
    d.veu = Portais.veu(d.cor, 'dg_' + d.id); g.add(d.veu); const fs = []; for (const [x, y, z, k] of L3.FOGO[d.id] || []) if (k) for (const s of x < 0 ? [1] : [-1, 1]) fs.push([x * s, y, z, k]); g.add(Portais.ares(d.cor, true, fs, topo));
    d.enf = L3.enfeite(d.id); if (d.enf) g.add(d.enf.g);
    /* a placa: na frente, à esquerda da escada (dá para ler dos dois lados), e outra bem alta para quem está longe */
    const tx = Portais.placaTex(dadosPlaca(d)), pm = new THREE.MeshBasicMaterial({ map: tx, transparent: true, alphaTest: .06, toneMapped: false, fog: false }), P0 = L3.PLACA; for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(P0.w, P0.w * .3086), pm); p.position.set(P0.x, P0.y, P0.z + s * .09); if (s < 0) p.rotation.y = Math.PI; g.add(p); }
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, transparent: true, depthWrite: false, fog: false, toneMapped: false })); sp.scale.set(7.4, 2.284, 1); sp.position.y = topo + 3.6; sp.renderOrder = 6; if (!d.segredo) { g.add(sp); d.alto = sp; }
    const l = new LuzP(d.cor, 1.25, 34); l.position.set(0, 3.4, 2.6); g.add(l); const l2 = new LuzP(0xffdcb0, .95, 40); l2.position.set(-3.5, 5.5, 6.5); g.add(l2);
    if (typeof Valdora !== 'undefined') Valdora.PORTAIS.push({ x: pai.position.x + d.x, z: pai.position.z + d.z, r: 14, d: [null, d.nome, d.lv, d.lugar, d.cor] });
  }
  // ---------------- pregoeiros: uma pessoa em cada porta, como na entrada de uma tenda de circo (Rone 06/12). Refeitos em 24/12, cada um com
  // corpo, roupa e gesto próprios (gente3d.js; o Rone: "são zuados"). Criado para o jogo, não está no livro.
  const semanaTxt = 'A contagem volta a zero toda segunda-feira.';
  const PREG = {
    templo: { nome: 'Pregoeiro Tácio', fala: eu => `🎩 <b>Respeitável público!</b> Chegue mais, ${eu}, chegue mais! Atrás desta porta, o <b>Templo do Eco Selado</b>: seis salas de <b>enigmas, alavancas e armadilhas</b>, e um Guardião esperando no fim. Aqui não basta braço forte: é <b>cabeça, olho e reflexo</b>!<br><br>Nível recomendado: <b>30 ou mais</b>. Você ainda pode entrar <b>${Templo.restam()} de 3 vezes</b> esta semana. ${semanaTxt}`,
      ops: eu => [{ label: `🏛️ Entrar sozinho · restam ${Templo.restam()} de 3`, fn: () => { Templo.entrar(); } },
        { label: Templo.corridaDoGrupo() ? `👥 Entrar com o seu grupo (${Templo.corridaDoGrupo().nome} já começou)` : '👥 Montar o grupo e entrar, com gente ou bots (2 a 6: guardião mais forte, baú maior)', fn: () => { Templo.entrar('grupo'); } },
        { label: '🏆 Ranking do Templo', fn: () => { Ranking.mostrar('templo', () => falar('templo'), () => veste('templo')); return true; } }] },
    cripta: { nome: 'Pregoeira Belmira', fala: eu => `🎩 <b>Senhoras e senhores!</b> Venha ver, ${eu}, venha ver! Esta é a <b>Cripta das Cartas</b>: ondas de monstros que guardam os <b>🧩 Fragmentos Arcanos</b> e as raras <b>Cartas Arcanas</b>. São <b>5 níveis de dificuldade</b>, do Nv 20 ao 150: quanto mais difícil, maior o saque!<br><br>Você ainda pode entrar <b>${Cartas.Cripta.restam()} de ${Cartas.Cripta.limite} vezes</b> esta semana. ${semanaTxt}<br><small>Os fragmentos viram cartas com a Cartomante Zaíra, em Solmira.</small>`,
      ops: eu => [{ label: `🃏 Entrar sozinho · restam ${Cartas.Cripta.restam()} de ${Cartas.Cripta.limite}`, fn: () => { Cartas.Cripta.entrar(); } },
        { label: Cartas.Cripta.corridaDoGrupo() ? `👥 Entrar com o seu grupo (${Cartas.Cripta.corridaDoGrupo().nome} já começou)` : '👥 Montar o grupo e entrar, com gente ou bots (2 a 6: mais difícil, saque maior)', fn: () => { Cartas.Cripta.entrar('grupo'); } },
        { label: '🏆 Ranking da Cripta', fn: () => { Ranking.mostrar('cripta', () => falar('cripta'), () => veste('cripta')); return true; } }] },
    arena: { nome: 'Pregoeiro Gaspar', fala: eu => `🎩 <b>Atenção, atenção!</b> O maior espetáculo do Limiar, ${eu}! Na <b>Arena de Duelos</b> você enfrenta outros jogadores de verdade, um contra um. <small>(A Arena das Facções é outra: siga a ponte ao sul.)</small> Aqui <b>ninguém perde nada</b> além do orgulho: caiu, volta na porta com a vida cheia. Cada vitória sobe no <b>placar da temporada</b>, que vira no dia 1º de cada mês.<br><br>Entradas: <b>sem limite</b>, quantas vezes quiser!`,
      ops: eu => [{ label: '⚔️ Entrar na Arena de Duelos', fn: () => { Arena.entrar(); } },
        { label: '🏆 Placar da temporada', fn: () => { Arena.ranking(() => falar('arena'), () => veste('arena')); return true; } }] },
    mina: { nome: 'Pregoeiro Bertoldo', fala: eu => `🎩 <b>Venha, venha, ${eu}!</b> A <b>Mina da Forja</b> do Ferreiro Doran: ondas de monstros nas galerias e o <b>Capataz da Mina</b> no fundo. Lá caem o <b>Minério Rúnico</b>, a <b>Pedra de Têmpera</b> e o raro <b>Selo da Forja</b>, tudo para o refino. São <b>5 entradas por semana</b>.`,
      ops: eu => [{ label: `⛏️ Entrar sozinho · restam ${Minas.restam()} de ${Minas.limite}`, fn: () => { Minas.entrar(); } },
        { label: Minas.corridaDoGrupo() ? `👥 Entrar com o seu grupo (${Minas.corridaDoGrupo().nome} já começou)` : '👥 Montar o grupo e entrar, com gente ou bots (2 a 6: mais difícil, saque maior)', fn: () => { Minas.entrar('grupo'); } },
        { label: '🏆 Ranking da Mina', fn: () => { Ranking.mostrar('minas', () => falar('mina'), () => veste('mina')); return true; } }] },
  };
  /* 🌀 pregoeiros das Fendas do Vazio */
  if (typeof Fendas !== 'undefined' && Fendas) for (const F of Fendas.FENDAS) { const D = MASMORRAS[F.zona]; if (!D) continue; const nomes = { fsinos: 'Sineira Odália', fcinzas: 'Cinzeiro Brás', ftrono: 'Arauto Severino' };
    PREG[F.zona] = { nome: nomes[F.zona], fala: eu => {
      const Lmin = D.nivelMin(), c = D.corridaDoGrupo();
      return `🎩 <b>Cuidado, ${eu}!</b> Esta é uma <b>Fenda do Vazio</b>: o <b>${F.nome}</b>. <i>${F.livro}</i><br><br>` +
        `Três ondas${F.fases.some(f => f.t) ? ', um tenente' : ''} e o chefe em <b>15 minutos</b>. O chefe guarda um <b>baú só seu</b> com <b>🌀 Fragmentos do Vazio</b> e, às vezes, uma peça do <b>Conjunto do Vazio</b>. Com ${F.troca.custo} fragmentos eu troco por uma peça.<br><br>` +
        `Nível: <b>${Lmin} ou mais</b>${Lmin < F.lv ? ` <small>(feita para o ${F.lv}: por enquanto o nível máximo do jogo é ${Lmin})</small>` : ''}. Você ainda pode entrar <b>${D.restam()} de ${D.limite} vezes</b> esta semana. ${semanaTxt}` +
        (c ? `<br><br>👥 <b>${String(c.nome || '').replace(/[<>&]/g, '')}</b> já está lá dentro: quem entrar agora enfrenta os mesmos monstros.` : '') +
        `<br><small>Se cair ou sair no meio, volte pelo portal: a corrida continua sem gastar outra entrada.</small>`; },
      ops: eu => [{ label: `${F.icone} Entrar sozinho · restam ${D.restam()} de ${D.limite}`, fn: () => { D.entrar(); } },
        { label: D.corridaDoGrupo() ? `👥 Entrar com quem já está lá dentro (${String(D.corridaDoGrupo().nome || '').replace(/[<>&]/g, '')})` : '👥 Montar o grupo e entrar, com gente ou bots (2 a 6: monstros mais fortes, mais XP)', fn: () => { D.entrar('grupo'); } },
        { label: `🌀 Trocar fragmentos (você tem ${(P.inv && P.inv.frag_fenda) || 0})`, fn: () => { Fendas.trocar(F.zona, () => falar(F.zona)); veste(F.zona); return true; } },
        { label: '❓ Como vencer o chefe', fn: () => { dialog(`${F.icone} ${F.nome}`, F.dicaChefe, [{ label: 'Voltar', fn: () => { falar(F.zona); return true; } }]); veste(F.zona); return true; } }] }; }
  function falar(id) { const p = PREG[id], eu = (P && P.name) || 'viajante'; if (typeof Audio8 !== 'undefined') Audio8.sfx('pick'); const [o1, ...os] = p.ops(eu); dialog(`💬 ${p.nome}`, p.fala(eu).replace(/^(🎩|📖|🔴)\s*/u, ''), [{ ...o1, html: `<img class="ico-in ico-em" src="${BASE()}arte/ui/selo_dg_${id}.webp" alt="">${o1.label.replace(/^[^\p{L}]+/u, '')}` }, ...os, ...grupos(id), { label: 'Até mais' }]); veste(id); }
  /* 31/12 (o Rone: "no menu dos npc do limiar devem estar iguais"): a janela de cada porta com a cena dela no alto e o selo redondo. Só aparência: vale para a
     conversa do pregoeiro e para o que se abre a partir dela (ranking, troca de fragmentos, dica do chefe, poço das Catacumbas). As cenas saem de scripts/icones/menu/faixas.py e faixas2.py */
  const BASE = () => window.GAME_BASE || '', CENA = { jfliper: 'fliper' };
  function veste(id) {
    const d = document.getElementById('dialog'), t = d && !d.classList.contains('hidden') && d.querySelector('.wt'), D = id === 'cata' ? { nome: 'Catacumbas do Ossário', lv: 'Nv 110 a 140', css: '#6aff9a' } : DG.find(q => q.id === id); if (!t || !D || t.querySelector('.pt-n')) return;
    const x = t.querySelector('.x'), nome = [...t.childNodes].filter(q => q !== x).map(q => q.textContent).join('').replace(/\s+/g, ' ').trim(); [...t.childNodes].forEach(q => { if (q !== x) q.remove(); });
    const h = document.createElement('div'); h.className = 'pt-n'; h.innerHTML = `<img src="${BASE()}arte/ui/selo_dg_${id}.webp" alt=""><span><b></b><small></small></span>`; h.querySelector('b').textContent = nome; h.querySelector('small').textContent = nome.includes(D.nome) ? D.lv : `${D.nome} · ${D.lv}`; t.prepend(h);
    t.style.backgroundImage = `linear-gradient(90deg, rgba(14,8,20,.90) 0%, rgba(14,8,20,.62) 42%, rgba(14,8,20,0) 84%), url("${BASE()}arte/ui/bn_${CENA[id] || id}.webp")`; d.style.setProperty('--pt', D.css || '#ffd77a'); d.classList.add('porta');
  }
  /* 31/12: já tem gente de verdade juntando grupo para esta masmorra? Mostra a lista (grupo_fins.js) */
  function grupos(id) { const f = 'dg:' + ({ templo: 'eco', mina: 'minas' }[id] || id), n = typeof Grupo !== 'undefined' && Grupo.abertos ? Grupo.abertos().filter(g => g.fim.f === f && !g.nao).length : 0; return n ? [{ label: n > 1 ? `👥 Ver ${n} grupos abertos para cá` : '👥 Ver 1 grupo aberto para cá', fn: () => { GrupoTela.abre(null, 'abertos'); } }] : []; }
  const pregs = [];
  function pregoeiros(pai) {
    if (typeof NPCS === 'undefined') return;
    for (const d of DG) { const p = PREG[d.id]; if (!p) continue;
      /* ao lado direito do portal, um pouco à frente, virado para o caminho */
      const lx = Limiar3D.TABLADO.x * ESC, lz = Limiar3D.TABLADO.z * ESC, c = Math.cos(d.ry), sn = Math.sin(d.ry), x = d.x + lx * c + lz * sn, z = d.z - lx * sn + lz * c;
      const q = Gente3D.cria(d.id), g = q.g; g.scale.setScalar(1.28); g.position.set(x, Limiar3D.TABLADO.alto, z); g.rotation.y = d.ry; pai.add(g);
      const n = { id: 'preg_' + d.id, name: p.nome, x: pai.position.x + x, z: pai.position.z + z, g, q, falar: () => falar(d.id) };
      if (typeof bangSprite === 'function') { const b = bangSprite(); b.position.y = q.alt + 1.02; g.add(b); n.bang = b; } else n.bang = new THREE.Object3D();
      const cv = document.createElement('canvas'); cv.width = 512; cv.height = 96; const x2 = cv.getContext('2d'); x2.textAlign = 'center'; x2.lineWidth = 7; x2.strokeStyle = '#000';
      x2.font = 'bold 40px Nunito, sans-serif'; x2.strokeText(p.nome, 256, 44); x2.fillStyle = '#ffe2a0'; x2.fillText(p.nome, 256, 44);
      x2.font = 'bold 28px Nunito, sans-serif'; x2.strokeText(d.nome, 256, 84); x2.fillStyle = d.css; x2.fillText(d.nome, 256, 84);
      const pl = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, depthWrite: false, toneMapped: false })); pl.scale.set(3.0, 0.5625, 1); pl.position.y = q.alt + .50; g.add(pl); n.pl = pl;
      n.bangY = q.alt + 1.02; n.lx = x; n.lz = z; NPCS.push(n); pregs.push(n); }
  }
  /* ⚖️ painel grande do placar das facções (Rone 06/12): na vaga livre do lado da Cripta, virado para o caminho */
  const PF = { x: 46, z: -26, w: 22, h: 10.4, y: 2.2 };
  let pfTex = null, pfCanvas = null, pfT = 0, bal = null, balK = 0;
  function painelFaccao(pai) {
    if (typeof Faccoes === 'undefined') return;
    pfCanvas = document.createElement('canvas'); pfCanvas.width = 2048; pfCanvas.height = 968;
    pfTex = new THREE.CanvasTexture(pfCanvas); pfTex.encoding = THREE.sRGBEncoding; pfTex.anisotropy = 8;
    const g = new THREE.Group(); g.position.set(PF.x, 0, PF.z); g.rotation.y = -Math.PI / 2; pai.add(g);
    const qd = Limiar3D.pecaM(o => Limiar3D.quadro(o)); qd.castShadow = !TOUCH; g.add(qd); Pintura3D.CENARIO.push(qd); bal = Limiar3D.balanca(); bal.g.position.set(0, 16.7, 0); bal.pende(0); g.add(bal.g);
    const f = new THREE.Mesh(new THREE.PlaneGeometry(PF.w, PF.h), new THREE.MeshBasicMaterial({ map: pfTex, toneMapped: false })); f.position.set(0, PF.y + PF.h / 2, 0.06); g.add(f);
    const fg = Cata3D.fogos(4); fg.poe([[-12.9, 1.1, 2.6, 1.5, 2.2, 0x9a4cff, 0], [12.9, 1.1, 2.6, 1.5, 2.2, 0xffb040, 0], [-12.9, 1.9, 2.6, 4.5, 4.5, 0x4a1ca0, 3], [12.9, 1.9, 2.6, 4.5, 4.5, 0x8a5010, 3]]); g.add(fg.m);
    const lz = new LuzP(0xffe8c0, 1.2, 30, 1.6); lz.position.set(0, PF.y + PF.h * .8, 8); g.add(lz);
    const redesenha = () => { Faccoes.desenhar(pfCanvas); pfTex.needsUpdate = true; };
    Faccoes.ouvir(redesenha); redesenha(); Faccoes.buscar(true);
  }
  if (typeof Jogos !== 'undefined' && Jogos) Object.assign(PREG, Jogos.PREG);
  if (typeof Capitulos !== 'undefined' && Capitulos) Object.assign(PREG, Capitulos.PREG);
  if (typeof Carmesim !== 'undefined' && Carmesim) Object.assign(PREG, Carmesim.PREG);
  /* 24/12: o Marco no meio da praça mostra todas as masmorras; escolheu, o herói vai andando sozinho até a porta */
  function marco(pai) {
    if (typeof NPCS === 'undefined') return; const q = LimiarIlha.PRACA, g = new THREE.Group(), n = { id: 'marco', name: 'Marco do Limiar', raio: 5.2, x: pai.position.x + q.x, z: pai.position.z + q.z - 5.5, g, bangY: 10.6, falar: () => { if (typeof GuardiaoLimiar !== 'undefined' && GuardiaoLimiar) { GuardiaoLimiar.chega('marco', true); return; }   /* 25/12: tocar no Marco chama o Guardião de novo */
      const vai = (x, z, nome) => () => { P.qGo = { x: pai.position.x + x, z: pai.position.z + z, name: nome, clique: true }; if (typeof autoStart === 'function') autoStart(true); };
      dialog('🧭 Marco do Limiar', 'A pedra acende sob a sua mão. Do meio desta praça sai uma <b>linha de luz</b> para cada porta, na cor dela. Escolha uma, e os seus pés acham o caminho.', [...DG.map(d => ({ html: `<img src="${window.GAME_BASE || ''}arte/ui/selo_dg_${d.id}.webp" alt="" style="width:34px;height:34px;vertical-align:middle;margin:-4px 9px -4px -2px">${d.nome} · <small>${d.lv}</small>`, fn: vai(d.x + Math.sin(d.ry) * 21, d.z + Math.cos(d.ry) * 21, d.nome) })), { label: `Catacumbas do Ossário · Nv 110+`, fn: vai(0, -64, 'o Poço do Ossário') }, ...(typeof ArenaFac !== 'undefined' && ArenaFac ? [{ label: 'Arena das Facções · pela ponte ao sul', fn: () => { const [x, z] = ArenaFac.doQuadro(ArenaFac.AC.x + ArenaFac.R - 8, 0); vai(x, z, 'a Arena das Facções')(); } }] : []), { label: 'Fechar' }]); } };
    g.position.set(q.x, 0, q.z - 5.5); pai.add(g); n.bang = new THREE.Object3D(); g.add(n.bang); NPCS.push(n);
  }
  function montar(pai) { for (const d of DG) portal(d, pai); pregoeiros(pai); painelFaccao(pai); marco(pai); if (C.LIM) C.LIM.ext = (x, z) => alturaDegrau(x - pai.position.x, z - pai.position.z); }
  function update(dt, lx, lz) {
    const t = performance.now() / 1000;
    if (typeof Valdora !== 'undefined' && Valdora.avisoPortal) Valdora.avisoPortal();
    if (typeof Valdora !== 'undefined' && Valdora.fumosUpdate) Valdora.fumosUpdate(dt);
    if (pfTex && (pfT -= dt) <= 0) { pfT = 30; Faccoes.buscar(); Faccoes.desenhar(pfCanvas); pfTex.needsUpdate = true; }   /* placar e relógio */
    if (bal && Math.hypot(lx - PF.x, lz - PF.z) < 130) { const pt = Faccoes.placar && Faccoes.placar.pontos, k = pt && pt.luz + pt.escuridao ? (pt.escuridao - pt.luz) / (pt.luz + pt.escuridao) : 0; balK += (k * .30 - balK) * Math.min(1, dt); bal.pende(balK + Math.sin(t * .9) * .025); }   /* a balança pende para quem tem mais pontos */
    /* a pessoa olha para quem chega; de longe mexe menos vezes por segundo e, bem longe, nem aparece */
    for (const n of pregs) { const dx = lx - n.lx, dz = lz - n.lz, dd = Math.hypot(dx, dz); n.g.visible = dd < 105; if (!n.g.visible) continue; n.ac = (n.ac || 0) + dt; if (dd > 40 && n.ac < .07) continue; const a = n.g.rotation.y, c = Math.cos(a), s = Math.sin(a); n.q.update(Math.min(.1, n.ac), dx * c - dz * s, dx * s + dz * c, Math.hypot(camera.position.x - n.x, camera.position.z - n.z) + .1); n.ac = 0; n.pl.visible = dd < 45; }
    for (const d of DG) {
      if (!d.g) continue; const dist = Math.hypot(lx - d.x, lz - d.z); if (dist < 170 && d.enf) d.enf.anima(t); if (d.alto) d.alto.visible = dist > 34 && !document.body.classList.contains('gl-on');   /* com o Guardião em cena, a placa do alto não passa na frente dele */
      if (dist < 120 && !d.veu.material.uniforms.tJ.value) d.veu.material.uniforms.tJ.value = Portais.janela('dg_' + d.id);   /* a foto de dentro só é baixada quando alguém chega perto */
      /* distância até o vão do portal, nas coordenadas do portal */
      const dx = (lx - d.x) / K, dz = (lz - d.z) / K, c = Math.cos(-d.ry), s = Math.sin(-d.ry), px = dx * c + dz * s, pz = -dx * s + dz * c;
      const dentro = Math.abs(px) < W - 0.4 && pz > -1.2 && pz < 1.6;
      if (!dentro && Math.hypot(px, pz) > 4.5) d.arm = true;
      else if (dentro && d.arm && !P.dead && !dialogOpen) { d.arm = false; Audio8.sfx('warp'); if (P.qGo && P.qGo.name === d.nome) { P.qGo = null; if (typeof autoStop === 'function') autoStop(''); } const p = PREG[d.id]; if (!(p && typeof Quests !== 'undefined' && Quests.talk({ name: p.nome }, () => d.abrir()))) d.abrir(); }   /* 27/12: quem chega pelo portal também vê a missão de quem cuida dele */
    }
  }
  /* pilares, braseiros e a parte de trás do portal são sólidos; o vão fica livre */
  function bloq(lx, lz, r0) {
    for (const n of pregs) if (Math.hypot(lx - n.lx, lz - n.lz) < 1.5 + r0) return true;   /* o tablado do pregoeiro é sólido */
    if (pfTex && Math.abs(lx - PF.x) < 2.6 + r0 && Math.abs(lz - PF.z) < PF.w / 2 + 2.8 + r0) return true;   /* painel das facções */
    for (const d of DG) {
      const dx = (lx - d.x) / K, dz = (lz - d.z) / K, r = r0 / K; if (dx * dx + dz * dz > 260) continue;
      const c = Math.cos(-d.ry), s = Math.sin(-d.ry), px = dx * c + dz * s, pz = -dx * s + dz * c;
      const ax = Math.abs(px); if (Math.abs(pz) < 1.2 + r && ax > 3.2 - r && ax < 7.1 + r) return true;            /* a fachada; a passagem fica livre */
      if (pz < -1.2 - r && pz > -3 && ax < 7.1) return true;                                                          /* atrás do portal */
      for (const [ox, oz, or] of Limiar3D.OBS[d.id] || []) if (Math.hypot(ax - ox * U, pz - oz * U) < or * U + r) return true;   /* estátuas, braseiros, carrinho */
      const P0 = Limiar3D.PLACA; for (const e of [-1, 1]) if (Math.hypot(px - (P0.x + e * (P0.w / 2 + .22)) * U, pz - P0.z * U) < 0.5 + r) return true;   /* os postes da placa: por baixo dela dá para passar */
    }
    return false;
  }
  C.EXTRAS.push({ montar, update, bloq });
  // a seta da ilha passa a apontar para a central quando se chega pelo Guia de Viagem
  function ir() {
    if (!noLimiar()) P.voltaLim = { x: P.x, z: P.z };
    C.irLimiar('central'); P.qGo = null;
    log('🌀 <b>Central das Masmorras</b>: aqui no Limiar ficam as entradas do <b>Templo do Eco Selado</b>, da <b>Cripta das Cartas</b> e da <b>Arena</b>, além da grande entrada das <b>Catacumbas</b> ao norte. Pise no portal da masmorra para entrar.', 'gold');
  }
  /* 27/12: anda sozinho até dentro do vão do portal: chegando, a janela daquela masmorra abre (Ninho e Capítulos usam) */
  function porta(id) { const d = DG.find(q => q.id === id); if (!d || P.dead) return null; if (typeof dialogOpen !== 'undefined' && dialogOpen) closeDialog(); if (!noLimiar()) ir(); P.qGo = { x: C.LIM.x + d.x - Math.sin(d.ry || 0), z: C.LIM.z + d.z - Math.cos(d.ry || 0), name: d.nome, clique: true }; if (typeof autoStart === 'function') autoStart(true); return d; }
  /* opção "ir à central" nas falas da Ilka, da Zaíra e do Brakus (só quando a pessoa está fora do Limiar) */
  const noLimiar = () => Math.hypot(P.x - C.LIM.x, P.z - C.LIM.z) < C.LIM.r + 10;
  const opcao = () => noLimiar() ? [] : [{ label: '🌀 Ir à Central das Masmorras (Limiar)', fn: () => { closeDialog(); ir(); } }];
  /* as portas para o mapa do Limiar (mapa grande): onde fica cada uma e o ponto onde o herói para na frente dela */
  function portas() {
    const L = C.LIM, R = DG.filter(d => !d.segredo).map(d => ({ id: d.id, nome: d.nome, lv: d.lv, css: d.css, ic: 'ui/selo_dg_' + d.id, x: L.x + d.x, z: L.z + d.z, px: L.x + d.x + Math.sin(d.ry) * 21, pz: L.z + d.z + Math.cos(d.ry) * 21 })); R.unshift({ id: 'cata', nome: 'Catacumbas do Ossário', lv: 'Nv 110+', css: '#6aff9a', ic: 'ui/selo_dg_cata', x: L.x, z: L.z - 88, px: L.x, pz: L.z - 64 });
    if (typeof ArenaFac !== 'undefined' && ArenaFac) { const [x, z] = ArenaFac.doQuadro(ArenaFac.AC.x + ArenaFac.R - 8, 0), [ax, az] = ArenaFac.doQuadro(ArenaFac.AC.x, 0); R.push({ id: 'facc', nome: 'Arena das Facções', lv: 'pela ponte ao sul', css: '#ffd870', ic: 'ui/selo_dg_facc', x: L.x + ax, z: L.z + az, px: L.x + x, pz: L.z + z }); } return R;
  }
  /* 25/12: quem entrou pelo portal daqui sai na frente dele (Arena, Templo, Cripta e Mina devolviam todo mundo em Solmira). Quem desceu pelo Doran,
     em Solmira, continua saindo em Solmira. O objeto `saida` de cada masmorra é um só: aqui muda só o lugar */
  const SAI = {}, CHAVE = { arena: 'arena', templo: 'eco', cripta: 'cripta', mina: 'minas' }; let eraLim = null;
  setInterval(() => {
    if (typeof running === 'undefined' || !running || typeof MASMORRAS === 'undefined') return; const lim = noLimiar(); if (lim === eraLim || !lim && MASMORRAS[zoneOf(P.x, P.z)]) return; eraLim = lim;
    for (const d of DG) { const M = MASMORRAS[CHAVE[d.id]]; if (!M || !M.saida) continue; if (!SAI[d.id]) SAI[d.id] = { x: M.saida.x, z: M.saida.z }; Object.assign(M.saida, lim ? { x: C.LIM.x + d.x + Math.sin(d.ry) * 19, z: C.LIM.z + d.z + Math.cos(d.ry) * 19 } : SAI[d.id]); }
  }, 400);
  return { DG, portas, porta, ir, opcao, noLimiar, falar, veste };
})();
