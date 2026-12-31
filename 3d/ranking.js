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
    const rs = (await Promise.all(ORDEM.map(c => Nuvem.api('GET', '/conta/ranking/' + c).catch(() => null))));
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
      { cat: 'arena', ic: '⚔️', quem: 'Mestre Brakus', nome: 'Arena de Duelos', onde: 'portal na Central das Masmorras (Limiar) ou o Mestre Brakus, na praça de Solmira', nivel: '15+', sem: 'sem limite', txt: 'PvP livre num coliseu, sem penalidade (morrer não tira XP nem itens). Cada vitória conta no placar da temporada (um mês).', pos: () => npcPos('arena') },
      { cat: 'forte', ic: '🏰', quem: 'Comandante Varek', nome: 'Guerra de Guildas', onde: 'Comandante Varek, ao sul da praça de Solmira', nivel: 'membro de guilda', sem: 'domingo, 18h às 19h', txt: 'A Fortaleza das Bandeiras: a guilda que causar mais dano no Coração da Fortaleza domina a semana inteira (+10% de XP e de drop para os membros).', pos: () => npcPos('guerra') },
      { cat: 'abismo', ic: '🕳️', quem: 'a boca da Cratera', nome: 'Abismo do Cisma', onde: 'na Cratera do Cisma, perto de Solmira', nivel: '58+', sem: 'sem limite', txt: '30 andares descendo, bem mais perigosos que a Torre. No Fundo, o Verme Colossal acorda de 15 em 15 dias.', pos: () => typeof LAIR !== 'undefined' ? { x: LAIR.x, z: LAIR.z + 8 } : null },
    ];
  };
  // 🏰 tela grande das masmorras (pedido do Rone 04/12: "página grande, explicações, botões de entrar, a quantidade disponível")
  const EXTRA = {
    templo: { npc: 'templo', cor: '#5fd8e8', grupo: 'Sozinho ou em grupo', dura: 'Sem relógio: quanto mais rápido e com menos quedas, melhor o baú', premios: [], premioTxt: 'Baú de ouro, prata ou bronze (pelo tempo e pelas quedas), com equipamentos e materiais.' },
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
      if (e.target === w || e.target.closest('[data-fechar]')) { Audio8.sfx('click'); return fecharM(); }
      if (a) { Audio8.sfx('click'); return acaoM(a.dataset.ac); }
      if (it) { Audio8.sfx('click'); selM = it.dataset.m; const d = w.querySelector('.ms-rol'); if (d) d.scrollTop = 0; desenharM(); }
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
    /* 31/12: na moldura escura com dourado (padrao.js), igual à mochila e às Tarefas */
    const ic = Padrao.ic, arte = m => ART[m.cat] ? ic(ART[m.cat][0]) : m.ic;
    const lista = L.map(m => { const v = vagas(m);
      return `<button class="pd-l ms-l${m.cat === selM ? ' sel' : ''}${v && !v.r ? ' esgot' : ''}" data-m="${m.cat}"><span class="pd-q ms-q">${arte(m)}</span><span class="ms-ln"><b>${m.nome}</b><small>Nível ${m.nivel}</small></span>
        <span class="ms-v">${v ? `<b>${v.r}/${v.lim}</b><small>na semana</small>` : `<small>${esc2(m.sem)}</small>`}</span></button>`; }).join('');
    const m = L.find(o => o.cat === selM), X = EXTRA[m.cat] || {}, v = vagas(m);
    const prem = (X.premios || []).filter(id => ITEMS[id]).map(id => `<span class="pd-t">${icoTxt(id)}${ITEMS[id].name}</span>`).join('');
    const rec = m.cat === 'forte' || m.cat === 'cata' || /^f(sinos|cinzas|trono)$/.test(m.cat) ? '' : `<button class="pd-b s" data-ac="rank">${ic('ic_trofeu')}${m.cat === 'arena' ? 'Placar da temporada' : 'Ranking'}</button>`;
    const fic = (i, t, h) => `<div>${ic(i)}<span><small>${t}</small><b>${h}</b></span></div>`;
    Padrao.janela(w, { icone: 'btn_masmorras', titulo: 'Masmorras', classe: 'ms-m0', topo: typeof Eventos !== 'undefined' ? `<span class="pd-t ms-ev">${ic('ic_faisca')}${Eventos.resumo()}</span>` : '', corpo: [['ms-lista pd-r', lista],
      ['ms-det', `<div class="ms-rol pd-r"><div class="ms-capa"${ART[m.cat] ? ` style="--bn:url(${window.GAME_BASE || ''}arte/ui/${ART[m.cat][1]}.webp)"` : ''}><span class="pd-q ms-big">${arte(m)}</span><div><h3>${m.nome}</h3><small>Nível ${m.nivel}</small></div></div>
          ${v ? `<div class="ms-pips">${Array.from({ length: v.lim }, (_, i) => `<i class="${i < v.r ? 'on' : ''}"></i>`).join('')}<span>${v.r ? `Restam <b>${v.r} de ${v.lim}</b> entradas esta semana` : '<b>Sem entradas</b>: abre de novo na segunda-feira'}</span></div>` : ''}
          <p class="ms-txt">${m.txt}</p>
          <div class="ms-fichas">${fic('btn_grupo', 'Quem vai', X.grupo || 'Todos')}${fic('ic_relogio', 'Como é', X.dura || 'Sem tempo marcado')}${fic('ic_mapa', 'Onde fica', m.onde)}${fic('ic_bilhete', 'Limite', m.sem || 'sem limite')}</div>
          <div class="ms-prem">${Padrao.faixa('ic_presente', 'O que ganha')}<p>${X.premioTxt || ''}</p>${prem ? `<div class="ms-ps">${prem}</div>` : ''}</div></div>
        <div class="ms-bts">${X.npc ? `<button class="pd-b" data-ac="entrar"${v && !v.r ? ' disabled' : ''}>${ic('st_atk')}Entrar agora</button>` : ''}<button class="pd-b${X.npc ? ' s' : ''}" data-ac="ir">${ic('ic_pegada')}${m.ir ? 'Ir à Central' : 'Ir até lá'}</button>${rec}${X.npc ? '<small>Ao entrar, você escolhe o nível (de 1 a 5) e se vai sozinho ou com o grupo.</small>' : ''}</div>`]] });
  }
  const css = document.createElement('style'); css.textContent = `
    .ms-m0 { display: grid; grid-template-columns: minmax(0, 390px) minmax(0, 1fr); } .ms-ev { padding: 3px 12px 3px 5px; overflow: hidden; text-overflow: ellipsis; }
    .ms-lista { display: flex; flex-direction: column; gap: 7px; padding: 12px; border-right: 1px solid rgba(217,170,72,.3); } .ms-l { flex: none; } .ms-l.esgot { opacity: .55; } .ms-q { width: 50px; height: 50px; } .ms-ln { flex: 1; min-width: 0; } .ms-ln b { display: block; font: 800 14.5px/1.2 Cinzel, Georgia, serif; color: #ffe0a0; } .ms-v { flex: none; max-width: 40%; text-align: right; line-height: 1.15; } .ms-v b { display: block; font: 800 18px/1 Cinzel, Georgia, serif; color: #ffe6ac; } .ms-v small { font-size: 11px; }
    .ms-det { min-width: 0; min-height: 0; display: flex; flex-direction: column; } .ms-rol { flex: 1; display: flex; flex-direction: column; gap: 11px; padding: 12px 14px; } .ms-rol > * { flex: none; }
    .ms-capa { position: relative; display: flex; align-items: center; gap: 16px; min-height: 132px; padding: 14px 18px; border-radius: 14px; border: 1.5px solid #b98a3a; background: linear-gradient(90deg, rgba(19,13,26,.86) 0%, rgba(19,13,26,.45) 55%, rgba(19,13,26,.08) 100%), var(--bn, none) center / cover no-repeat; box-shadow: inset 0 0 26px rgba(0,0,0,.5); } .ms-big { width: 88px; height: 88px; border-radius: 14px; } .ms-capa h3 { margin: 0; font: 800 26px/1.1 Cinzel, Georgia, serif; color: #ffe6a8; text-shadow: 0 2px 8px #000; } .ms-capa small { font-size: 14px; font-weight: 800; color: #ffd98a; text-shadow: 0 1px 4px #000; }
    .ms-pips { display: flex; align-items: center; gap: 7px; flex-wrap: wrap; } .ms-pips i { width: 19px; height: 19px; border-radius: 50%; border: 2px solid rgba(255,220,160,.3); background: rgba(0,0,0,.4); } .ms-pips i.on { border-color: #fff1c4; background: radial-gradient(circle at 38% 32%, #fff0bd, #d0922f 70%); box-shadow: 0 0 8px rgba(255,200,90,.6); } .ms-pips span { margin-left: 5px; font-size: 14px; } .ms-pips b { color: #ffe0a0; }
    .ms-txt { font-size: 14.5px; line-height: 1.42; } .ms-fichas { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; } .ms-fichas div { display: flex; align-items: center; gap: 10px; padding: 8px 11px 8px 8px; border-radius: 12px; background: rgba(0,0,0,.3); border: 1px solid rgba(255,255,255,.08); } .ms-fichas .pd-i { width: 34px; height: 34px; border-radius: 8px; } .ms-fichas span { min-width: 0; } .ms-fichas small, .ms-fichas span > b { display: block; line-height: 1.25; } .ms-fichas b { font-size: 13.5px; }
    .ms-prem { display: flex; flex-direction: column; gap: 7px; } .ms-prem p { padding: 0 4px; line-height: 1.4; } .ms-ps { display: flex; flex-wrap: wrap; gap: 6px; }
    .ms-bts { flex: none; display: flex; flex-wrap: wrap; align-items: center; gap: 9px; padding: 9px 14px 11px; border-top: 1px solid rgba(217,170,72,.3); background: rgba(0,0,0,.24); } .ms-bts .pd-b .pd-i { width: 23px; height: 23px; } .ms-bts .pd-b.s { min-height: 40px; border-radius: 12px; font-size: 13.5px; } .ms-bts small { flex: 1; min-width: 150px; }
    @media (max-height: 520px) { .ms-m0 { grid-template-columns: minmax(0, 36%) minmax(0, 1fr); } .ms-lista { padding: 7px; gap: 5px; } .ms-q { width: 36px; height: 36px; border-radius: 9px; } .ms-ln b { font-size: 12px; } .ms-ln small { font-size: 10.5px; } .ms-v b { font-size: 15px; } .ms-v small { font-size: 9.5px; } .ms-rol { padding: 7px 9px; gap: 7px; } .ms-capa { min-height: 74px; padding: 7px 12px; gap: 11px; border-radius: 11px; } .ms-big { width: 56px; height: 56px; border-radius: 11px; } .ms-capa h3 { font-size: 18px; } .ms-capa small { font-size: 12px; } .ms-pips i { width: 14px; height: 14px; } .ms-pips span { font-size: 12px; } .ms-txt { font-size: 12.3px; line-height: 1.34; } .ms-fichas { gap: 5px; } .ms-fichas div { padding: 5px 7px 5px 5px; gap: 7px; border-radius: 10px; } .ms-fichas .pd-i { width: 25px; height: 25px; } .ms-fichas small { font-size: 10px; } .ms-fichas b { font-size: 11.5px; } .ms-bts { padding: 6px 9px 7px; gap: 6px; } .ms-bts .pd-b.s { min-height: 34px; font-size: 12px; border-radius: 10px; } .ms-bts small { font-size: 10.5px; line-height: 1.2; } }`;
  document.head.appendChild(css);
  function masmorras() {
    if (typeof dialogOpen !== 'undefined' && dialogOpen) closeDialog();
    const w = janelaM(); if (typeof fecharJanelas === 'function') fecharJanelas('masmwin'); w.classList.remove('hidden'); desenharM();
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
