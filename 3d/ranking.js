// =====================================================================
//  🏆 Ranking (ideia do Rone): o menor tempo e o maior dano de cada corrida,
//  em cada masmorra, no Templo, na Torre (do 1º andar ao topo) e no Abismo
//  (do 1º andar ao Fundo). O servidor guarda o melhor de cada personagem.
// =====================================================================
'use strict';
const Ranking = (() => {
  const NOMES = { minas: '⛏️ Mina da Forja', cripta: '🃏 Cripta das Cartas', templo: '🏛️ Templo do Eco Selado', torre: '🗼 Torre do Cisma (1º andar ao topo)', abismo: '🕳️ Abismo do Cisma (1º andar ao Fundo)' };
  let corrida = null;                                                    // { cat, t0, dano }
  const fmt = s => { s = Math.round(s); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), ss = s % 60; return h ? `${h}h ${String(m).padStart(2, '0')}min` : `${m}:${String(ss).padStart(2, '0')}`; };
  const num = n => Math.round(n).toLocaleString('pt-BR');

  const DG = ['minas', 'cripta', 'templo'];
  const selo = (cat, o) => DG.includes(cat) && o.nivel ? ` <span class="rk-nv n${o.nivel}">N${o.nivel}</span>` : '';
  function comecar(cat, nivel) { corrida = { cat, t0: Date.now(), dano: 0, nivel: nivel || 1 }; }
  function dano(v) { if (corrida && v > 0) corrida.dano += v; }
  function cancelar(cat) { if (corrida && (!cat || corrida.cat === cat)) corrida = null; }
  const atual = () => corrida;
  async function terminar(cat) {
    if (!corrida || corrida.cat !== cat) return;
    if (typeof Tarefas !== 'undefined') Tarefas.evento('masmorra');
    const tempo = (Date.now() - corrida.t0) / 1000, d = corrida.dano, nv = corrida.nivel || 1; corrida = null;
    log(`🏆 <b>${NOMES[cat]}</b>${DG.includes(cat) ? ` (nível ${nv})` : ''} concluída em <b>${fmt(tempo)}</b>, com <b>${num(d)}</b> de dano.`, 'gold');
    if (typeof Nuvem === 'undefined' || !Nuvem.logado) return;
    try {
      const r = await Nuvem.api('POST', '/conta/ranking/' + cat, { nome: P.name, vaga: typeof Contas !== 'undefined' ? Contas.slot : 0, tempo, dano: d, nivel: nv });
      const pt = (r.tempo || []).findIndex(o => o.nome === P.name), pd = (r.dano || []).findIndex(o => o.nome === P.name);
      if (pt >= 0 || pd >= 0) log(`🏆 Você está no ranking: ${pt >= 0 ? `<b>${pt + 1}º em tempo</b>` : ''}${pt >= 0 && pd >= 0 ? ' e ' : ''}${pd >= 0 ? `<b>${pd + 1}º em dano</b>` : ''}!`, 'gold');
    } catch (e) { }
  }
  async function mostrar(cat, voltar) {
    let r = null;
    try { r = await Nuvem.api('GET', '/conta/ranking/' + cat); } catch (e) { }
    if (typeof Bots !== 'undefined') r = Bots.ranking(cat, r);                 // bots do período de testes
    const lista = (l, f) => l && l.length ? l.map((o, i) => `${['🥇', '🥈', '🥉'][i] || `<b>${i + 1}º</b>`} ${o.nome}${selo(cat, o)} — <b>${f(o)}</b>`).join('<br>') : '<small>Ninguém ainda. Seja o primeiro!</small>';
    const txt = r ? `<div class="rk"><div><b>⏱️ Mais rápidos</b><br>${lista(r.tempo, o => fmt(o.tempo))}</div><div><b>💥 Mais dano</b><br>${lista(r.dano, o => num(o.dano))}</div></div>` : 'Não deu para buscar o ranking agora (sem internet?).';
    dialog(`🏆 Ranking: ${NOMES[cat]}`, txt, [...(voltar ? [{ label: '← Voltar', fn: () => { voltar(); return true; } }] : []), { label: 'Fechar' }]);
  }
  // placas de ranking (na porta da Torre e na boca da Cratera): toque/F perto para ver
  const PLACAS = [];
  function placa(x, z, cat, nome) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 160; const g = c.getContext('2d');
    g.fillStyle = '#3a2a18'; g.fillRect(0, 0, 256, 160); g.strokeStyle = '#d8a840'; g.lineWidth = 8; g.strokeRect(4, 4, 248, 152);
    g.fillStyle = '#ffd860'; g.font = 'bold 44px serif'; g.textAlign = 'center'; g.fillText('🏆', 128, 62); g.font = 'bold 26px Georgia'; g.fillText('RANKING', 128, 104); g.font = '18px Georgia'; g.fillStyle = '#f0e2c0'; g.fillText(nome, 128, 136);
    const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding;
    const y = groundY(x, z), gr = new THREE.Group(); gr.position.set(x, y, z); scene.add(gr);
    const s = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.0), new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide, toneMapped: false })); s.position.y = 1.7; gr.add(s);
    const poste = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.4, 0.14), new THREE.MeshLambertMaterial({ color: 0x5a3a24 })); poste.position.y = 0.7; gr.add(poste);
    gr.onBeforeRender = () => { }; s.onBeforeRender = () => { s.rotation.y = Math.atan2(camera.position.x - x, camera.position.z - z); };   // sempre de frente para a câmera
    addOb(x, z, 0.4); PLACAS.push({ x, z, cat, nome });
  }
  function nearest() { if (!running || inTower(P.z)) return null; for (const p of PLACAS) if (Math.hypot(P.x - p.x, P.z - p.z) < 2.4) return { label: `🏆 Ranking: ${p.nome}`, fn: () => mostrar(p.cat) }; return null; }
  // ---------------- ícones lá em cima: 🏆 Recordes (todos os rankings) e 🏰 Masmorras (todas as masmorras)
  const ORDEM = ['templo', 'cripta', 'minas', 'torre', 'abismo'];
  // 🏆 Recordes: já mostra os 5 primeiros de cada lugar (tempo e dano); tocar num lugar mostra os 10
  async function recordes() {
    const med = i => ['🥇', '🥈', '🥉'][i] || `<b>${i + 1}º</b>`;
    const top = (l, f, cat) => l && l.length ? l.slice(0, 5).map((o, i) => `${med(i)} ${o.nome}${selo(cat, o)} <b>${f(o)}</b>`).join('<br>') : '<small>ninguém ainda</small>';
    dialog('🏆 Recordes', '<small>Buscando os recordes…</small>', [{ label: 'Fechar' }]);
    const nv = typeof Niveis !== 'undefined' ? Nuvem.api('GET', '/conta/niveis').catch(() => null) : null, soDono = typeof Niveis !== 'undefined' ? Niveis.dono() : false;   /* 📈 24/12: maiores níveis em primeiro lugar */
    const rs = (await Promise.all(ORDEM.map(c => Nuvem.api('GET', '/conta/ranking/' + c).catch(() => null)))).map((r, k) => typeof Bots !== 'undefined' ? Bots.ranking(ORDEM[k], r) : r);
    const nvs = await nv, ehDono = await soDono; if (!dialogOpen) return;                                             // fechou enquanto buscava
    const blNv = nvs && nvs.lista && nvs.lista.length ? `<div class="rk-bloco"><b class="rk-t">📈 Maiores níveis</b><div class="rk"><div>${nvs.lista.slice(0, 5).map((o, i) => `${med(i)} ${String(o.nome).replace(/[<>&]/g, '')} <b>Nv ${o.lv}</b>${o.renasceu || o.fase ? ` <small>${[Niveis.renas(o), Niveis.forma(o).split(': ')[1]].filter(Boolean).join(' · ')}</small>` : ''}`).join('<br>')}</div></div></div>` : '';
    const blocos = ORDEM.map((c, k) => { const r = rs[k]; return `<div class="rk-bloco"><b class="rk-t">${NOMES[c]}</b>${r ? `<div class="rk"><div><small>⏱️ Mais rápidos</small><br>${top(r.tempo, o => fmt(o.tempo), c)}</div><div><small>💥 Mais dano</small><br>${top(r.dano, o => num(o.dano), c)}</div></div>` : '<small>sem conexão</small>'}</div>`; }).join('');
    dialog('🏆 Recordes', `<small>Os 5 primeiros de cada lugar. Nas masmorras, o selo <b>N1 a N5</b> é o nível de dificuldade: quem fez num nível mais alto fica na frente. Toque num lugar para ver os 10.</small>${blNv}${blocos}`, [
      ...(nvs && nvs.lista ? [{ label: '📈 Maiores níveis (os 100 primeiros)', fn: () => { Niveis.abrir('niveis'); } }] : []), ...(ehDono ? [{ label: '📇 Jogadores (só você vê)', fn: () => { Niveis.abrir('jogadores'); } }] : []), ...ORDEM.map(c => ({ label: NOMES[c], fn: () => { mostrar(c, recordes); return true; } })), { label: '⚔️ Arena (vitórias da temporada)', fn: () => { if (typeof Arena !== 'undefined') Arena.ranking(recordes); return true; } }, { label: 'Fechar' }]);
  }
  const npcPos = id => { const n = NPCS.find(o => o.id === id); return n ? { x: n.x, z: n.z + 2.5 } : null; };
  const MASM = () => {
    const sem = (m, lim) => m && m.restam ? `restam <b>${m.restam()} de ${lim}</b> esta semana` : '';
    return [
      { cat: 'templo', ic: '🏛️', quem: 'Estudiosa Ilka', nome: 'Templo do Eco Selado', onde: 'portal na Central das Masmorras (Limiar) ou a Estudiosa Ilka, na praça de Solmira', nivel: '20+ · 5 níveis', sem: sem(MASMORRAS.eco, 3), txt: 'Armadilhas e enigmas em 6 salas e o Guardião do Eco. Baú de ouro, prata ou bronze pelo tempo e pelas quedas. Sozinho ou em grupo.', pos: () => npcPos('templo') },
      { cat: 'cripta', ic: '🃏', quem: 'Cartomante Zaíra', nome: 'Cripta das Cartas', onde: 'portal na Central das Masmorras (Limiar) ou a Cartomante Zaíra, na praça de Solmira', nivel: '20+ · 5 níveis', sem: sem(MASMORRAS.cripta, 2), txt: '3 ondas e o Guardião das Cartas em 8 minutos. 🧩 Fragmentos Arcanos e, raramente, uma Carta Arcana. Sozinho ou em grupo.', pos: () => npcPos('cartas') },
      { cat: 'minas', ic: '⛏️', quem: 'Ferreiro Doran', nome: 'Mina da Forja', onde: 'Ferreiro Doran, perto da praça de Solmira', nivel: '20+ · 5 níveis', sem: sem(MASMORRAS.minas, 5), txt: '3 ondas e o Capataz em 8 minutos. 🔶 Minério, 🔷 Têmpera e 🔰 Selo da Forja para o refino. Sozinho ou em grupo.', pos: () => npcPos('smith') },
      { cat: 'torre', ic: '🗼', quem: 'a porta da Torre', nome: 'Torre do Cisma', onde: 'na Cidadela do Cisma (extremo leste)', nivel: '18 a 150', sem: 'sem limite', txt: '90 andares subindo, com guardiões a cada 5 e ponto de retorno a cada 10. No topo, o Primeiro Silêncio desce aos sábados, às 20h. 🔺 Fragmentos do Cisma para o Despertar.', pos: () => typeof Tower !== 'undefined' && Tower.door ? { x: Tower.door.x, z: Tower.door.z + 5 } : null },
      { cat: 'arena', ic: '⚔️', quem: 'Mestre Brakus', nome: 'Arena de Solmira', onde: 'portal na Central das Masmorras (Limiar) ou o Mestre Brakus, na praça de Solmira', nivel: '15+', sem: 'sem limite', txt: 'PvP livre num coliseu, sem penalidade (morrer não tira XP nem itens). Cada vitória conta no placar da temporada (um mês).', pos: () => npcPos('arena') },
      { cat: 'forte', ic: '🏰', quem: 'Comandante Varek', nome: 'Guerra de Guildas', onde: 'Comandante Varek, ao sul da praça de Solmira', nivel: 'membro de guilda', sem: 'domingo, 18h às 19h', txt: 'A Fortaleza das Bandeiras: a guilda que causar mais dano no Coração da Fortaleza domina a semana inteira (+10% de XP e de drop para os membros).', pos: () => npcPos('guerra') },
      { cat: 'abismo', ic: '🕳️', quem: 'a boca da Cratera', nome: 'Abismo do Cisma', onde: 'na Cratera do Cisma, perto de Solmira', nivel: '58+', sem: 'sem limite', txt: '30 andares descendo, bem mais perigosos que a Torre. No Fundo, o Verme Colossal acorda de 15 em 15 dias. 🌑 Núcleos do Abismo.', pos: () => typeof LAIR !== 'undefined' ? { x: LAIR.x, z: LAIR.z + 8 } : null },
    ];
  };
  // 🏰 tela grande das masmorras (pedido do Rone 04/12: "página grande, explicações, botões de entrar, a quantidade disponível")
  const EXTRA = {
    templo: { npc: 'templo', cor: '#5fd8e8', grupo: 'Sozinho ou em grupo', dura: 'Sem relógio: quanto mais rápido e com menos quedas, melhor o baú', premios: [], premioTxt: '🥇 Baú de ouro, 🥈 prata ou 🥉 bronze (pelo tempo e pelas quedas), com equipamentos e materiais.' },
    cripta: { npc: 'cartas', cor: '#c890ff', grupo: 'Sozinho ou em grupo', dura: '8 minutos (3 ondas e o chefe)', premios: ['frag_carta'], premioTxt: 'Fragmentos Arcanos para montar cartas e, raramente, uma Carta Arcana.' },
    minas: { npc: 'smith', cor: '#ffb050', grupo: 'Sozinho ou em grupo', dura: '8 minutos (3 ondas e o Capataz)', premios: ['minerio', 'tempera', 'selo_forja'], premioTxt: 'Materiais do refino: Minério, Têmpera e Selo da Forja.' },
    torre: { cor: '#ff6a6a', grupo: 'Sozinho ou com quem estiver junto', dura: '90 andares, guardiões a cada 5', premios: ['frag_cisma'], premioTxt: 'Fragmentos do Cisma (para o Despertar) e XP. No topo, o Primeiro Silêncio aos sábados.' },
    arena: { npc: 'arena', cor: '#ffa040', grupo: 'Contra outros jogadores', dura: 'Temporada de um mês', premios: [], premioTxt: 'Vitórias no placar da temporada. Morrer lá não tira XP nem itens.' },
    forte: { npc: 'guerra', cor: '#f2c86a', grupo: 'Só membros de guilda', dura: 'Domingo, das 18h às 19h', premios: [], premioTxt: 'A guilda vencedora ganha +10% de XP e de drop a semana inteira.' },
    abismo: { cor: '#9a7aff', grupo: 'Sozinho ou com quem estiver junto', dura: '30 andares descendo', premios: ['nucleo_abismo'], premioTxt: 'Núcleos do Abismo e XP. No Fundo, o Verme Colossal de 15 em 15 dias.' },
    fsinos: { npc: 'preg_fsinos', cor: '#b89aff', grupo: 'Sozinho ou em grupo (2 a 6)', dura: '15 minutos: 3 ondas e o Guardião do Sétimo Sino', premios: ['frag_fenda', 'anel_setimo_sino', 'badalo_silencio', 'grevas_sentinela_vazio'], premioTxt: 'Baú do chefe só seu: Fragmentos do Vazio, Fragmento Dourado e, às vezes, uma peça do Conjunto do Vazio (anel, colar e botas). 30 fragmentos trocam por uma peça.' },
    fcinzas: { npc: 'preg_fcinzas', cor: '#ff9a5a', grupo: 'Sozinho ou em grupo (2 a 6)', dura: '15 minutos: 3 ondas e o Gigante do Vazio', premios: ['frag_fenda', 'elmo_gigante_cinzas', 'couraca_brasas', 'manoplas_cinzas_vivas'], premioTxt: 'Baú do chefe só seu: mais Fragmentos do Vazio e, às vezes, o elmo, a couraça ou as manoplas do Conjunto do Vazio. 45 fragmentos trocam por uma peça.' },
    ftrono: { npc: 'preg_ftrono', cor: '#a070ff', grupo: 'Sozinho ou em grupo (2 a 6)', dura: '15 minutos: 3 ondas, o tenente e o Rei do Vazio', premios: ['frag_fenda', 'lamina_rei_vazio'], premioTxt: 'Baú do chefe só seu: o maior saque de fragmentos e a chance da Lâmina do Rei do Vazio (e de qualquer peça do conjunto). 60 fragmentos trocam pela lâmina.' },
    cata: { cor: '#6ad08a', grupo: 'Sozinho ou em grupo (o andar é dividido)', dura: '10 andares, cada um com o seu Guardião', premios: [], premioTxt: 'O fim do jogo: equipamentos das Catacumbas e a troca semanal do Mórbio. Dificuldade extrema (Nv 110 a 140).' },
  };
  // arte pintada (folha do Gemini de 05/12): ícone e faixa de cada masmorra
  const ART = { templo: ['dg_templo', 'bn_templo'], cripta: ['dg_cartas', 'bn_cripta'], minas: ['dg_mina', 'bn_mina'], torre: ['dg_torre', 'bn_torre'], arena: ['dg_arena', 'bn_arena'], forte: ['dg_guerra', 'bn_forte'], abismo: ['dg_cratera', 'bn_abismo'], cata: ['dg_catacumbas', 'bn_cata'], fsinos: ['dg_cratera', 'bn_abismo'], fcinzas: ['dg_cratera', 'bn_abismo'], ftrono: ['dg_cratera', 'bn_abismo'] };   /* 🌀 Fendas: arte provisória (o pedido da pintura está em arte/PEDIDOS_GEMINI.md) */
  const icM = (m, cls) => ART[m.cat] ? uiIc(ART[m.cat][0], cls) : m.ic;
  let selM = 'templo';
  const MASM2 = () => [...MASM(), { cat: 'cata', ic: '⚰️', quem: 'a entrada das Catacumbas', nome: 'Catacumbas do Ossário', onde: 'Limiar do Ossário (a passagem é com o Mórbio, perto do Guia de Viagem)', nivel: '110+', sem: 'sem limite', txt: '10 andares de labirinto, cada um com o seu tema, o seu Guardião e, no último, o Rei. Depois dele, a Porta Final.', pos: () => null, ir: () => { fecharM(); if (typeof Central !== 'undefined' && Central && Central.ir) Central.ir(); else if (typeof Catacumba !== 'undefined') Catacumba.irLimiar(); } },
    ...(typeof Fendas !== 'undefined' && Fendas ? Fendas.FENDAS.filter(F => MASMORRAS[F.zona]).map(F => { const D = MASMORRAS[F.zona], Lm = D.nivelMin();
      return { cat: F.zona, ic: F.icone, quem: 'o portal da fenda', nome: F.nome, onde: 'portal na Central das Masmorras (Limiar do Ossário)', nivel: Lm < F.lv ? `${Lm}+ (feita para o ${F.lv})` : `${F.lv}+`, sem: `restam <b>${D.restam()} de ${D.limite}</b> esta semana`,
        txt: `${F.livro} ${F.dicaChefe}`, pos: () => null, ir: () => { fecharM(); if (typeof Central !== 'undefined' && Central && Central.ir) Central.ir(); else if (typeof Catacumba !== 'undefined') Catacumba.irLimiar(); } }; }) : [])];
  const vagas = m => { const M = { templo: MASMORRAS.eco, cripta: MASMORRAS.cripta || (typeof Cartas !== 'undefined' && Cartas.Cripta), minas: MASMORRAS.minas, fsinos: MASMORRAS.fsinos, fcinzas: MASMORRAS.fcinzas, ftrono: MASMORRAS.ftrono }[m.cat]; if (!M || !M.restam) return null; const lim = M.limite || { templo: 3, cripta: 2, minas: 5 }[m.cat]; return { r: Math.min(lim, M.restam()), lim }; };
  const esc2 = t => String(t).replace(/<\/?b>/g, '');
  function janelaM() {
    let w = document.getElementById('masmwin'); if (w) return w;
    w = document.createElement('div'); w.id = 'masmwin'; w.className = 'hidden'; document.body.appendChild(w);
    w.addEventListener('click', e => {
      const it = e.target.closest('[data-m]'), a = e.target.closest('[data-ac]');
      if (e.target.closest('[data-fechar]')) { Audio8.sfx('click'); return fecharM(); }
      if (a) { Audio8.sfx('click'); return acaoM(a.dataset.ac); }
      if (it) { Audio8.sfx('click'); selM = it.dataset.m; desenharM(); }
    });
    if (typeof JANELAS !== 'undefined' && !JANELAS.includes('masmwin')) JANELAS.push('masmwin');
    return w;
  }
  let relM = null;
  function fecharM() { const w = document.getElementById('masmwin'); if (w) w.classList.add('hidden'); clearInterval(relM); relM = null; }
  function acaoM(ac) {
    const m = MASM2().find(o => o.cat === selM), X = EXTRA[selM] || {}; if (!m) return;
    if (ac === 'entrar') { const n = NPCS.find(o => o.id === X.npc); if (!n) return; fecharM(); if (typeof talkBase === 'function') talkBase(n); else talk(n); }
    else if (ac === 'ir') { if (m.ir) return m.ir(); const p = m.pos(); if (!p) return; fecharM(); P.qGo = { x: p.x, z: p.z, name: m.quem, qt: m.nome, qc: '#ffd860' }; $('quest').dataset.h = ''; log(`🧭 A seta leva até a <b>${m.nome}</b> (${m.onde}).`, 'sys'); if (typeof autoStart === 'function' && !inTower(P.z)) { if (AUTO.on) autoStop(''); autoStart(); } }
    else if (ac === 'rank') { fecharM(); if (m.cat === 'arena') { if (typeof Arena !== 'undefined') Arena.ranking(masmorras); } else mostrar(m.cat, masmorras); }
  }
  function desenharM() {
    const w = janelaM(); if (w.classList.contains('hidden')) return;
    const L = MASM2(); if (!L.find(o => o.cat === selM)) selM = L[0].cat;
    const lista = L.map(m => { const v = vagas(m), X = EXTRA[m.cat] || {};
      return `<div class="ms-l${m.cat === selM ? ' sel' : ''}${v && !v.r ? ' esgot' : ''}" data-m="${m.cat}" style="--c:${X.cor || '#f2c86a'}"><span class="ms-ic">${icM(m, 'ms-ici')}</span>
        <span class="ms-ln"><b>${m.nome}</b><small>Nível ${m.nivel}</small></span>
        <span class="ms-v">${v ? `<b>${v.r}/${v.lim}</b><small>esta semana</small>` : `<small>${esc2(m.sem)}</small>`}</span></div>`; }).join('');
    const m = L.find(o => o.cat === selM), X = EXTRA[m.cat] || {}, v = vagas(m);
    const pips = v ? `<div class="ms-pips">${Array.from({ length: v.lim }, (_, i) => `<i class="${i < v.r ? 'on' : ''}"></i>`).join('')}<span>${v.r ? `restam <b>${v.r} de ${v.lim}</b> entradas esta semana` : '<b>sem entradas</b>: abre de novo na segunda-feira'}</span></div>` : '';
    const prem = (X.premios || []).filter(id => ITEMS[id]).map(id => `<span class="tf-pr">${icoTxt(id)} <small>${ITEMS[id].name}</small></span>`).join('');
    const rec = m.cat === 'forte' || m.cat === 'cata' || /^f(sinos|cinzas|trono)$/.test(m.cat) ? '' : `<button class="ms-b" data-ac="rank">${uiIc('ic_trofeu', 'ms-bi')} ${m.cat === 'arena' ? 'Placar da temporada' : 'Ranking'}</button>`;
    const html = `<div class="mv-topo"><b>${uiIc('ic_caveira', 'ms-tic')} Masmorras</b><small>Todas as masmorras do Reino. Escolha uma para ver como funciona, quantas entradas restam e entrar.${typeof Eventos !== 'undefined' ? ` · ⚡ Eventos: ${Eventos.resumo()}` : ''}</small><button class="x" data-fechar>✕</button></div>
      <div class="ms-corpo"><section class="ms-lista">${lista}</section>
        <section class="ms-det" style="--c:${X.cor || '#f2c86a'}">
          <div class="ms-capa"${ART[m.cat] ? ` style="--bn:url(${(window.GAME_BASE || '')}arte/ui/${ART[m.cat][1]}.webp)"` : ''}><span class="ms-big">${icM(m, 'ms-bigi')}</span><div><b class="ms-nm">${m.nome}</b><small>Nível ${m.nivel}</small></div></div>
          ${pips}
          <p class="ms-txt">${m.txt}</p>
          <div class="ms-fichas">
            <div><small>${uiIc('ic_guilda', 'ms-fi')} Quem vai</small><b>${X.grupo || '—'}</b></div>
            <div><small>${uiIc('ic_lanterna', 'ms-fi')} Como é</small><b>${X.dura || '—'}</b></div>
            <div><small>${uiIc('ic_mapa', 'ms-fi')} Onde fica</small><b>${m.onde}</b></div>
            <div><small>${uiIc('ic_lua', 'ms-fi')} Limite</small><b>${m.sem || 'sem limite'}</b></div>
          </div>
          <div class="ms-prem"><small>${uiIc('ic_presente', 'ms-fi')} O que ganha</small><p>${X.premioTxt || ''}</p>${prem ? `<div class="tf-prs">${prem}</div>` : ''}</div>
          <div class="ms-bts">${X.npc ? `<button class="ms-b ms-entrar" data-ac="entrar"${v && !v.r ? ' disabled' : ''}>${uiIc('st_atk', 'ms-bi')} Entrar agora</button>` : ''}<button class="ms-b" data-ac="ir">${uiIc('ic_pegada', 'ms-bi')} ${m.ir ? 'Ir à Central' : 'Ir até lá'}</button>${rec}</div>
          ${X.npc ? '<small class="ms-dica">"Entrar agora" abre a conversa de quem leva até lá: ali você escolhe o nível (de 1 a 5) e se vai sozinho ou com o grupo.</small>' : ''}
        </section></div>`;
    if (w.dataset.h === html) return; const ls = w.querySelector('.ms-lista'), sc = ls ? ls.scrollTop : 0;
    w.innerHTML = html; w.dataset.h = html; const l2 = w.querySelector('.ms-lista'); if (l2) l2.scrollTop = sc;
  }
  function masmorras() {
    if (typeof dialogOpen !== 'undefined' && dialogOpen) closeDialog();
    const w = janelaM(); if (typeof fecharJanelas === 'function') fecharJanelas('masmwin'); w.classList.remove('hidden'); delete w.dataset.h; desenharM();
    clearInterval(relM); relM = setInterval(() => { if (w.classList.contains('hidden')) { clearInterval(relM); relM = null; } else desenharM(); }, 1000);
  }
  function detalhe(m) { selM = m.cat; masmorras(); }
  function botoes() {
    const menu = $('menu'), antes = $('btn-help'); if (!menu || $('btn-recordes')) return;
    const b1 = document.createElement('button'); b1.id = 'btn-masmorras'; b1.title = 'Masmorras'; b1.textContent = '🏰'; b1.onclick = () => { Audio8.sfx('click'); masmorras(); }; menu.insertBefore(b1, antes);
    const b2 = document.createElement('button'); b2.id = 'btn-recordes'; b2.title = 'Recordes'; b2.textContent = '🏆'; b2.onclick = () => { Audio8.sfx('click'); recordes(); }; menu.insertBefore(b2, antes);
  }
  function init() {
    botoes();
    if (typeof Tower !== 'undefined' && Tower.door) placa(Tower.door.x + 5, Tower.door.z + 5, 'torre', 'Torre do Cisma');
    if (typeof LAIR !== 'undefined') placa(LAIR.x + 6, LAIR.z + 9, 'abismo', 'Abismo do Cisma');
  }
  return { comecar, dano, cancelar, terminar, mostrar, atual, nearest, init, NOMES, fmt, recordes, masmorras };
})();
