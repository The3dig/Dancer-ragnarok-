// =====================================================================
//  Guildas: criar, convidar, organizar (líder 👑, oficiais ⭐, membros),
//  aviso da guilda, chat só da guilda e a sigla em cima do nome.
//  VANTAGENS: a guilda tem nível (1 a 10). 10% do XP de monstro dos membros
//  vai para ela (sem tirar nada de ninguém) e cada nível dá bônus a todos.
//  Aura de grupo: cada membro perto dá +10% de XP (até +30%).
//  Chamado: viajar até um membro online (500 cr).
//  Ficam guardadas no servidor (servidor/ → Contas). Quem é da mesma
//  guilda nunca se ataca; na Torre do Cisma o PvP é livre para os outros.
// =====================================================================
'use strict';
const Guilda = (() => {
  const EMBLEMAS = Brasoes.lista, br = (e, w) => Brasoes.svg(e, w), CASTELO = `<img src="${window.GAME_BASE || ''}arte/npc/castelo.webp" alt="">`;   /* 23/12: escudos desenhados (brasoes.js); o servidor guarda o emoji */
  const CARGO = { lider: 'Líder', oficial: 'Oficial', membro: 'Membro' }, CICONE = { lider: 'ic_coroa', oficial: 'ic_selo' };
  let st = { guilda: null, cargo: null, convites: [] }, pollT = 0, msg = '', avisados = new Set(), pendente = 0, chamadoT = 0;
  // XP para chegar a cada nível (o nível 1 vem ao fundar)
  const XPN = [0, 50e3, 150e3, 400e3, 900e3, 2e6, 4e6, 7e6, 12e6, 20e6];
  const nivelDe = xp => XPN.filter(v => xp >= v).length;
  const nivel = () => st.guilda ? nivelDe((st.guilda.xp || 0) + pendente) : 0;
  const VANTAGENS = [
    [1, 'btn_grupo', 'Aura de grupo: cada membro perto (até 30 m) dá <b>+10% de XP</b>, até +30%'],
    [1, 'ic_pegada', 'Chamado: viajar até um membro online (500 cr)'],
    [1, 'ic_moedas', '<b>+1% de XP e +1% de coroas</b> por nível da guilda'],
    [2, 'ic_balanca', '<b>5% de desconto</b> nas lojas'],
    [3, 'st_hp', '<b>+5% de vida máxima</b>'],
    [5, 'st_atk', '<b>+5% de dano</b>'],
    [7, 'ic_presente', '<b>+10% de chance de item</b>'],
    [10, 'ic_coroa', 'Vida e dano: <b>+10%</b> (no lugar dos +5%)'],
  ];
  // membros da guilda perto (mesmo mapa)
  function perto() {
    if (!minha() || typeof Net === 'undefined' || !Net.peers) return 0;
    let n = 0;
    for (const r of Net.peers()) if (r.s && r.s.gid === minha() && r.s.st !== 'd' && inVal(r.z) === inVal(P.z) && inTower(r.z) === inTower(P.z) && Math.hypot(r.x - P.x, r.z - P.z) < 30) n++;
    return Math.min(3, n);
  }
  let bCache = null, bT = 0;
  function bonus() {
    const agora = Date.now(); if (bCache && agora - bT < 500) return bCache; bT = agora;
    const nv = nivel(), aura = perto();
    return (bCache = { nv, aura, xp: nv * 0.01 + aura * 0.1, cr: nv * 0.01, desc: nv >= 2 ? 0.05 : 0, hp: nv >= 10 ? 0.1 : nv >= 3 ? 0.05 : 0, dano: nv >= 10 ? 0.1 : nv >= 5 ? 0.05 : 0, drop: nv >= 7 ? 0.1 : 0 });
  }
  // 10% do XP de monstro vai para a guilda (mandado junto com a atualização)
  function contribuir(xp) { if (minha() && xp > 0) pendente += Math.round(xp * 0.1); }
  function hud() { const b = bonus(); return b.aura ? `<span title="Aura da guilda">🛡️ +${b.aura * 10}% XP</span>` : ''; }
  const esc = t => String(t || '').replace(/[<>&"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c]));
  const vaga = () => typeof Contas !== 'undefined' ? Contas.slot : 0;
  const q = () => `?vaga=${vaga()}&nome=${encodeURIComponent(P.name || '')}`;
  async function atualizar() {
    if (pendente > 0 && minha()) { const v = pendente; pendente = 0; try { await Nuvem.api('POST', '/conta/guilda/xp', { vaga: vaga(), nome: P.name, v }); } catch (e) { pendente += v; } }
    const nvAntes = nivel();
    try {
      st = await Nuvem.api('GET', '/conta/guilda' + q()); bCache = null;
      for (const c of st.convites || []) if (!avisados.has(c.id)) { avisados.add(c.id); log(`📨 <b>${esc(c.de)}</b> convidou você para a guilda <b>${br(c.emblema, 16)} [${esc(c.sigla)}] ${esc(c.nome)}</b>. Abra 🛡️ Guilda para responder.`, 'gold'); Audio8.sfx('buff'); }
    } catch (e) { }
    marcar(); if (aberta()) render();
    if (st.guilda && nvAntes && nivel() > nvAntes) { banner(`🛡️ GUILDA NÍVEL ${nivel()}!`); log(`🛡️ A guilda <b>${esc(st.guilda.nome)}</b> subiu para o <b>nível ${nivel()}</b>! Veja as vantagens novas em 🛡️ Guilda.`, 'gold'); Audio8.sfx('level'); }
  }
  async function acao(nome, corpo = {}) {
    try { await Nuvem.api('POST', '/conta/guilda/' + nome, { vaga: vaga(), nome: P.name, ...corpo }); msg = ''; Audio8.sfx('click'); await atualizar(); return true; }
    catch (e) { msg = '⚠️ ' + e.message; Audio8.sfx('miss'); render(); return false; }
  }
  // ---------------- o que vai na presença (os outros veem a sigla e sabem quem é aliado)
  function pres() { const g = st.guilda; return g ? { gid: g.id, gt: g.sigla } : {}; }
  const minha = () => st.guilda ? st.guilda.id : null;
  const aliado = s => !!(s && s.gid && minha() && s.gid === minha());
  // ---------------- botão e painel
  function init() {
    if (!$('btn-guild')) {
      const b = document.createElement('button'); b.id = 'btn-guild'; b.title = 'Guilda'; b.textContent = '🛡️';
      b.onclick = () => { Audio8.sfx('click'); abrir(!aberta()); };
      $('menu').insertBefore(b, $('btn-help'));
    }
    if (!$('guildwin')) { const w = document.createElement('div'); w.id = 'guildwin'; w.className = 'win hidden'; document.body.appendChild(w); w.addEventListener('click', clique); w.addEventListener('submit', e => { e.preventDefault(); enviarForm(e.target); }); }
    atualizar();
  }
  function marcar() { const b = $('btn-guild'); if (b) b.classList.toggle('alert', !!(st.convites && st.convites.length)); }
  const aberta = () => { const w = $('guildwin'); return !!w && !w.classList.contains('hidden'); };
  function abrir(on) { $('guildwin').classList.toggle('hidden', !on); if (on) { msg = ''; render(); Padrao.zera($('guildwin')); atualizar(); } }
  const online = () => new Set((typeof Net !== 'undefined' && Net.peers ? Net.peers() : []).map(r => String(r.n || '').toLowerCase()));
  /* 31/12: a janela na moldura escura com dourado (padrao.js). À esquerda o brasão, o nível e o que a guilda dá agora; à direita a aba aberta. Só a aparência mudou */
  const ABAS = [['castelo', 'npc/castelo', 'Castelo'], ['membros', 'btn_grupo', 'Membros'], ['vant', 'ic_presente', 'Vantagens'], ['mural', 'ic_alfinete', 'Mural'], ['gerir', 'ic_engrenagem', 'Gerenciar']];
  const vantagens = nv => VANTAGENS.map(([n, i, t]) => `<div class="gui-v${nv >= n ? ' on' : ''}">${Padrao.ic(i)}<div>${t}</div><small>${nv >= n ? 'ativa' : 'nível ' + n}</small></div>`).join('');
  const campo = (f, nome, max, dica, botao, valor = '') => `<form class="gui-in" data-f="${f}"><input type="text" name="${nome}" maxlength="${max}" placeholder="${dica}" value="${valor}" autocomplete="off"><button type="submit" class="pd-b">${botao}</button></form>`;
  function render() {
    const w = $('guildwin'); if (!w) return;
    const g = st.guilda, eu = st.cargo, on = online(), aviso = msg ? `<div class="gui-msg">${esc(msg)}</div>` : '';
    if (!g) {
      const C = st.convites || [];
      return Padrao.janela(w, { icone: 'btn_guild', titulo: 'Guilda', classe: 'gui-sem', corpo: [
        ['pd-r', `${aviso}${Padrao.faixa('btn_guild', 'Criar uma guilda', 'custa 10.000 cr')}
          <form class="gui-form" data-f="criar"><div class="gui-in"><input type="text" name="gnome" maxlength="20" placeholder="Nome da guilda" autocomplete="off"><input type="text" name="sigla" maxlength="4" placeholder="Sigla: KVX" class="gui-sg" autocomplete="off"></div>
          <div class="gui-emb">${EMBLEMAS.map((e, i) => `<label><input type="radio" name="emblema" value="${e}" ${i ? '' : 'checked'}><span>${br(e, 38)}</span></label>`).join('')}</div>
          <button type="submit" class="pd-b">Criar guilda</button></form>
          <p class="gui-dica">Na guilda, ninguém ataca ninguém. Na <b>Torre do Cisma</b> o PvP é livre para quem não é da sua guilda.</p>`],
        ['pd-r', `${C.length ? Padrao.faixa('ic_carta', 'Convites', C.length) + C.map(c => `<div class="gui-conv pd-c">${br(c.emblema, 34)}<div><b>${esc(c.nome)}</b><small>[${esc(c.sigla)}] · de ${esc(c.de)}</small></div><button data-a="aceitar" data-v="${c.id}" class="pd-b">Entrar</button><button data-a="recusar" data-v="${c.id}" class="pd-b s">Recusar</button></div>`).join('') : ''}${Padrao.faixa('ic_presente', 'O que uma guilda dá', 'por nível')}${vantagens(0)}`]] });
    }
    const lider = eu === 'lider', chefe = eu === 'lider' || eu === 'oficial', nv = nivel(), xp = (g.xp || 0) + pendente, a0 = XPN[nv - 1] || 0, a1 = XPN[nv], b = bonus(), eunome = String(P.name || '').toLowerCase(), nOn = g.membros.filter(mb => mb.nome === eunome || on.has(mb.nome)).length;
    const lado = `<div class="gui-esc">${br(g.emblema, 74)}</div><h3>${esc(g.nome)}</h3><div class="gui-sig">[${esc(g.sigla)}] · você é ${CARGO[eu] || eu}</div>
      <div class="gui-nv"><span>Nível <b>${nv}</b></span><span><i class="pd-o v"></i>${nOn} de ${g.membros.length} on-line</span></div>
      ${Padrao.barra(a1 ? xp - a0 : 1, a1 ? a1 - a0 : 1, a1 ? `${Math.floor(xp).toLocaleString('pt-BR')} / ${a1.toLocaleString('pt-BR')} XP` : 'nível máximo!')}
      <div class="gui-ag"><small>A guilda te dá agora</small><b>+${Math.round(b.xp * 100)}% XP</b>${b.aura ? `<span>${b.aura} membro(s) perto</span>` : ''}<b>+${Math.round(b.cr * 100)}% coroas</b>${b.desc ? '<b>5% de desconto</b>' : ''}${b.hp ? `<b>+${b.hp * 100}% vida</b>` : ''}${b.dano ? `<b>+${b.dano * 100}% dano</b>` : ''}${b.drop ? `<b>+${b.drop * 100}% item</b>` : ''}</div>`;
    let h = aviso;
    if (aba === 'castelo') {
      const ag = typeof Castelo !== 'undefined' ? Castelo.agora() : null;
      h += `<div class="gui-cast pd-c">${CASTELO}<div><b>Castelo da guilda</b><small>O saguão da guilda: só os membros entram e se veem lá dentro.</small></div><button data-a="castelo" class="pd-b">Entrar no castelo</button></div>`;
      if (typeof Castelo !== 'undefined') h += `${Padrao.faixa('ic_bilhete', 'Brincadeiras da guilda', 'às 21h')}<div class="gui-tx pd-c${ag && ag.ativo ? ' vivo' : ''}">${Castelo.info(false)}</div>`;
      h += `${Padrao.faixa('ic_trofeu', 'Guerra de Guildas')}<div class="gui-tx pd-c">Domingo, das 18h às 19h, na Fortaleza das Bandeiras (Comandante Varek, em Solmira). A guilda que mais danificar o Coração ganha +10% de XP e drop na semana.</div>`;
      if (typeof Agenda !== 'undefined') h += `<button data-a="agenda" class="pd-b s gui-agenda">${Padrao.ic('btn_agenda')}Agenda da guilda, dia por dia</button>`;
    }
    if (aba === 'membros') {
      const ord = [...g.membros].sort((x, y) => ({ lider: 0, oficial: 1, membro: 2 }[x.cargo] - { lider: 0, oficial: 1, membro: 2 }[y.cargo]) || (on.has(y.nome) - on.has(x.nome)));
      h += ord.map(mb => {
        const sou = mb.nome === eunome, ol = sou || on.has(mb.nome), v = esc(mb.nome), bt = (a, t, dica, x = '', c = 's') => `<button data-a="${a}" data-v="${v}" ${x} class="pd-b ${c}" title="${dica}">${t}</button>`;
        let bs = '';
        if (!sou && ol) bs += bt('ir', 'Ir até lá', 'Chamado: ir até (500 cr)');
        if (!sou && lider) bs += mb.cargo === 'membro' ? bt('cargo', 'Promover', 'Promover a oficial', 'data-c="oficial"') : bt('cargo', 'Rebaixar', 'Rebaixar', 'data-c="membro"');
        if (!sou && lider) bs += bt('cargo', 'Passar a liderança', 'Passar a liderança', 'data-c="lider"');
        if (!sou && (lider || (eu === 'oficial' && mb.cargo === 'membro'))) bs += bt('expulsar', 'Expulsar', 'Expulsar', '', 's gui-ruim');
        return `<div class="gui-mb${ol ? ' on' : ''}${sou ? ' eu' : ''}"><div class="gui-av">${esc(String(mb.exibe || mb.nome)).slice(0, 1).toUpperCase()}</div><div class="gui-mi"><b>${esc(mb.exibe || mb.nome)}</b><small>${CICONE[mb.cargo] ? Padrao.ic(CICONE[mb.cargo], 'pd-e') + ' ' : ''}${CARGO[mb.cargo]} · ${ol ? '<i class="pd-o v"></i>on-line' : 'fora'}</small></div><div class="gui-bs">${bs}</div></div>`;
      }).join('');
    }
    if (aba === 'vant') h += `<p class="gui-dica">10% do XP de monstro dos membros (e os pontos das brincadeiras) vão para a guilda, sem tirar nada de vocês.</p>${vantagens(nv)}`;
    if (aba === 'mural') h += `${Padrao.faixa('ic_alfinete', 'Aviso da guilda')}${chefe ? campo('aviso', 'texto', 200, 'Escreva um recado para todos', 'Salvar', esc(g.aviso)) : `<div class="gui-tx pd-c">${esc(g.aviso) || 'Sem aviso.'}</div>`}${Padrao.faixa('btn_chat', 'Mensagem só para a guilda')}${campo('chat', 'texto', 80, 'Só os membros veem', 'Enviar')}`;
    if (aba === 'gerir') {
      if (chefe) {
        const perto = (typeof Net !== 'undefined' && Net.peers ? Net.peers() : []).filter(r => r.n && !(r.s && r.s.gid));
        h += `${Padrao.faixa('ic_carta', 'Convidar')}${campo('convidar', 'alvo', 16, 'Nome do personagem', 'Convidar')}${perto.length ? `<div class="gui-perto"><small>Perto de você, sem guilda:</small>${perto.slice(0, 10).map(r => `<button data-a="convidar" data-v="${esc(r.n)}" class="pd-b s">Convidar ${esc(r.n)}</button>`).join('')}</div>` : ''}`;
      } else h += '<div class="gui-tx pd-c">Só o líder e os oficiais convidam e organizam a guilda.</div>';
      h += `${Padrao.faixa('ic_porta', 'Sair')}<div class="gui-fim"><button data-a="sair" class="pd-b s gui-ruim">Sair da guilda</button>${lider ? '<button data-a="desfazer" class="pd-b s gui-ruim">Desfazer a guilda</button>' : ''}</div>`;
    }
    Padrao.janela(w, { icone: 'btn_guild', titulo: 'Guilda', classe: 'gui-com', topo: `<div class="pd-as">${ABAS.map(([k, ic, nm]) => `<button data-a="aba" data-v="${k}" class="pd-a${aba === k ? ' on' : ''}">${Padrao.ic(ic)}${nm}</button>`).join('')}</div>`, corpo: [['gui-l pd-r', lado], ['gui-d pd-r', h]] });
  }
  let armado = '', aba = 'castelo';
  async function clique(e) {
    if (e.target.closest('[data-fechar]') || e.target.id === 'guildwin') { Audio8.sfx('click'); return abrir(false); }
    const b = e.target.closest('[data-a]'); if (!b) return;
    const a = b.dataset.a, v = b.dataset.v;
    if (a === 'aba') { aba = v; msg = ''; Audio8.sfx('click'); render(); return Padrao.zera($('guildwin')); }
    if (a === 'agenda') { abrir(false); Agenda.abrir('guilda'); return; }
    if (a === 'castelo') { abrir(false); if (typeof Castelo !== 'undefined') Castelo.entrar(); return; }
    if (a === 'aceitar' || a === 'recusar') return acao(a, { guilda: +v });
    if (a === 'convidar') { if (await acao('convidar', { alvo: v })) { log(`📨 Convite enviado para <b>${esc(v)}</b>.`, 'sys'); } return; }
    if (a === 'cargo') return acao('cargo', { alvo: v, cargo: b.dataset.c });
    if (a === 'ir') return chamado(v);
    if (['expulsar', 'sair', 'desfazer'].includes(a)) {                      // pede um 2º toque para confirmar
      const k = a + (v || ''); if (armado !== k) { armado = k; msg = a === 'expulsar' ? `Toque de novo em Expulsar para tirar ${v}.` : a === 'sair' ? 'Toque de novo para sair da guilda.' : 'Toque de novo para DESFAZER a guilda (todos saem).'; render(); setTimeout(() => { if (armado === k) { armado = ''; msg = ''; render(); } }, 4000); return; }
      armado = ''; await acao(a, { alvo: v }); if (a !== 'expulsar') log(a === 'sair' ? '🚪 Você saiu da guilda.' : '💥 A guilda foi desfeita.', 'sys');
    }
  }
  async function enviarForm(f) {
    const tipo = f.dataset.f, d = Object.fromEntries(new FormData(f).entries());
    if (tipo === 'criar') {
      if (P.zeny < 10000) { msg = '⚠️ Criar uma guilda custa 10.000 cr.'; Audio8.sfx('miss'); return render(); }
      if (await acao('criar', { gnome: d.gnome, sigla: d.sigla, emblema: d.emblema })) { P.zeny -= 10000; save(); log(`🛡️ Você fundou a guilda <b>${br(d.emblema, 16)} [${esc(String(d.sigla).toUpperCase())}] ${esc(d.gnome)}</b>!`, 'gold'); Audio8.sfx('level'); }
    }
    if (tipo === 'aviso') { if (await acao('aviso', { texto: d.texto })) log('📌 Aviso da guilda salvo.', 'sys'); }
    if (tipo === 'convidar') { if (await acao('convidar', { alvo: d.alvo })) log(`📨 Convite enviado para <b>${esc(d.alvo)}</b>.`, 'sys'); }
    if (tipo === 'chat') { const t = String(d.texto || '').trim().slice(0, 80); if (!t || !minha()) return; P.say = { t, at: Date.now(), g: minha() }; chatMsg(`🛡️ <b>[Guilda] ${esc(P.name)}</b>: ${esc(t)}`, 'guild', true); f.reset(); }
  }
  // Chamado da guilda: viaja até um membro online
  function chamado(nome) {
    const r = (Net.peers ? Net.peers() : []).find(o => String(o.n || '').toLowerCase() === nome && o.s && o.s.gid === minha());
    const nao = t => { msg = '⚠️ ' + t; Audio8.sfx('miss'); render(); };
    if (!r) return nao('Esse membro não está online agora.');
    if (inTower(r.z) || inTower(P.z)) return nao('O Chamado não funciona para dentro ou para fora da Torre (nem da casa).');
    if (P.dead || r.s.st === 'd') return nao('Não dá agora.');
    if (Date.now() < chamadoT) return nao(`Espere ${Math.ceil((chamadoT - Date.now()) / 1000)} s para usar o Chamado de novo.`);
    if (P.zeny < 500) return nao('O Chamado custa 500 cr.');
    let x = r.x + 1.5, z = r.z + 1.5; if (blocked(x, z)) { x = r.x; z = r.z; }
    P.zeny -= 500; chamadoT = Date.now() + 60000; P.x = x; P.z = z; P.y = groundY(x, z); P.vy = 0; camS.x = P.x; camS.z = P.z;
    Audio8.sfx('warp'); burst(new THREE.Vector3(P.x, P.y + 1, P.z), 0x8affb0, 30, 4, 0.9); log(`🧭 Chamado da guilda: você foi até <b>${esc(r.n)}</b>.`, 'gold');
    if (typeof autoStop === 'function') autoStop(''); abrir(false);
  }
  function update(dt) { if ((pollT -= dt) > 0) return; pollT = 30; atualizar(); }      // convites e mudanças: a cada 30 s
  async function convidarNome(n) { if (await acao('convidar', { alvo: n })) log(`📨 Convite da guilda enviado para <b>${esc(n)}</b>.`, 'sys'); else log('🛡️ ' + (msg || 'Não deu para convidar.'), 'bad'); }
  const podeConvidar = () => st.cargo === 'lider' || st.cargo === 'oficial';
  return { convidarNome, podeConvidar, info: () => st.guilda ? { emblema: st.guilda.emblema, sigla: st.guilda.sigla, nome: st.guilda.nome } : null, init, update, pres, aliado, minha, abrir, bonus, contribuir, hud, get sigla() { return st.guilda ? st.guilda.sigla : null; } };
})();
