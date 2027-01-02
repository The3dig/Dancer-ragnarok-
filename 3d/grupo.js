// =====================================================================
//  Grupo (party), no jeito do Ragnarok: chame quem está on-line para
//  caçar junto. Até 8 no grupo (6 nas masmorras, onde bots completam: bots.js).
//  A janela, com cada um vestido como está, é o grupo_tela.js.
//  - Quando alguém do grupo mata um monstro e você está perto (até 45 m),
//    você também ganha XP e o monstro conta nas suas missões, desafios
//    e aventuras dos amigos. Cada item que cai é sorteado entre quem está perto.
//  - Os companheiros aparecem no quadro de Missões (vida e distância) e
//    em verde no minimapa.
//  O convite vai pela presença (igual à troca): sem mudar o servidor.
// =====================================================================
'use strict';
const Grupo = (() => {
  const MAX = 8, PERTO = 45;
  // ---------------- masmorra em grupo com aceite (pedido do Rone): quem chama vira o líder; cada um do grupo
  // responde; todos aceitaram → o líder entra e o grupo entra junto; alguém recusou ou não respondeu → ninguém entra
  let pedido = null, resposta = null, pedidosVistos = new Set(), aguardando = null, pedT = 0, recebido = null;
  /* as perguntas do grupo: a mesma madeira e ouro da janela (grupo_tela.js), com quem pergunta desenhado como está vestido. perg = duas respostas, a primeira em ouro */
  const ui = (n, c = '') => `<img class="${c}" src="${window.GAME_BASE || ''}arte/ui/${n}.webp" alt="">`;
  function janelinha(titulo, h, opts, { ic = 'btn_grupo', r = null, z = null, perg = false } = {}) {
    const f = r && typeof Vestido !== 'undefined' ? Vestido.foto(Vestido.de(r.s || {}), () => { const e = document.querySelector('#dialog .gd-f'); if (e && e.dataset.p === r.peer) e.innerHTML = Vestido.foto(Vestido.de(r.s || {})); }) : '';
    dialog(`${ui(ic)}<span>${titulo}</span>`, `${z ? `<div class="gd-z" style="background-image:url(${window.GAME_BASE || ''}arte/ui/${GrupoTela.fundo(z)}.webp)"></div>` : ''}${f ? `<div class="gd-q"><div class="gd-f" data-p="${esc(r.peer)}">${f}</div><div>${h}</div></div>` : h}`, opts); $('dialog').classList.add('madeira'); if (perg) $('dialog').classList.add('perg');
  }
  /* onde o companheiro está, em poucas palavras */
  /* o nome do lugar de qualquer um, você também (janela do grupo; o Rone, 31/12: "ali fala onde ele está isso acontece pra todos pq é muito bom isso") */
  function mapa(x, z) { if (inTower(z)) { const f = floorAt(x, z); if (f && typeof f.i === 'number' && !f.casa && !f.mina && typeof Tower !== 'undefined') return Tower.nomeAndar(f.i).replace(/^(\d+º andar)$/, '$1 da Torre').replace(/^t/, 'T'); } return ((ZONES[zoneOf(x, z)] || {}).name || 'Em outro lugar').replace(/^(Capítulo \S+) · .*/, '$1'); }
  function lugar(r) { if (r.s && r.s.st === 'd') return 'caído'; if (inTower(r.z)) { const f = floorAt(r.x, r.z); if (f && typeof f.i === 'number' && !f.casa && !f.mina && typeof Tower !== 'undefined') return juntos(r.x, r.z, P.x, P.z) ? 'no mesmo andar' : Tower.nomeAndar(f.i); } if (juntos(r.x, r.z, P.x, P.z)) return perto(r) ? 'perto' : `a ${Math.round(Math.hypot(r.x - P.x, r.z - P.z))} m`; return (ZONES[zoneOf(r.x, r.z)] || {}).name || 'em outro lugar'; }
  function pedirMasmorra(o) {
    const M = membros(); if (!M.length) { o.comecar(); return; }
    pedido = { id: Math.random().toString(36).slice(2, 8), z: o.z, nome: o.nome, dif: o.dif || 1, comecar: o.comecar, ate: Date.now() + 30000, quem: M.map(r => ({ peer: r.peer, n: r.n })) };
    Audio8.sfx('click'); log(`👥 Pedido enviado ao grupo: <b>${esc(o.nome)}</b> nível ${pedido.dif}. Esperando todos aceitarem (30 s)...`, 'sys'); pedT = 0; telaPedido();
  }
  const respDe = r => { const g = r && r.s && r.s.gr; return g && pedido && g.id === pedido.id ? g.ok : null; };
  function telaPedido() {
    if (!pedido) return;
    const vivos = Net.peers(), linhas = pedido.quem.map(q => { const r = vivos.find(v => v.peer === q.peer); const ok = respDe(r); return `<div class="gd-l${ok === true ? ' sim' : ok === false || !r ? ' nao' : ''}"><span class="gd-f">${r && typeof Vestido !== 'undefined' ? Vestido.foto(Vestido.de(r.s)) : ''}</span><b>${esc(q.n)}</b><em>${ok === true ? 'aceitou' : ok === false ? 'recusou' : r ? 'esperando' : 'saiu do jogo'}</em></div>`; }).join('');
    const h = `${linhas}<small class="gd-t">Entram quando todos aceitarem · ${Math.max(0, Math.ceil((pedido.ate - Date.now()) / 1000))} s</small>`;
    if (pedT && dialogOpen && $('dialog').dataset.ped === h) return;
    janelinha(`${esc(pedido.nome)} · nível ${pedido.dif}`, h, [{ label: 'Cancelar o pedido', fn: () => { log('👥 Você cancelou o pedido.', 'sys'); pedido = null; } }], { z: pedido.z });
    $('dialog').dataset.ped = h; pedT = 1;
  }
  function checarPedido() {
    if (pedido) {
      const vivos = Net.peers(), rs = pedido.quem.map(q => { const r = vivos.find(v => v.peer === q.peer); return r ? respDe(r) : false; });
      const recusou = pedido.quem.filter((q, i) => rs[i] === false);
      if (recusou.length) { const nomes = recusou.map(q => q.n).join(', '); closeDialog(); log(`👥 <b>${esc(nomes)}</b> não ${recusou.length > 1 ? 'aceitaram' : 'aceitou'}. Ninguém entra.`, 'bad'); Audio8.sfx('miss'); pedido = null; pedT = 0; }
      else if (rs.every(x => x === true)) { const c = pedido.comecar; pedido = null; pedT = 0; closeDialog(); log('👥 Todos aceitaram! Entrando...', 'gold'); c(); }
      else if (Date.now() > pedido.ate) { closeDialog(); log('👥 Nem todos responderam a tempo. Ninguém entra.', 'bad'); Audio8.sfx('miss'); pedido = null; pedT = 0; }
      else if (dialogOpen && $('dialog').dataset.ped) telaPedido();
    }
    // pedidos que chegaram para mim
    for (const r of Net.peers()) {
      const g = r.s && r.s.gd; if (!g || !gp() || g.gp !== gp() || pedidosVistos.has(g.id)) continue; pedidosVistos.add(g.id);
      Audio8.sfx('buff'); recebido = { g, r, ate: Date.now() + 30000 }; perguntar();
    }
    // se outra janela tapou a pergunta e ainda não respondi, ela volta quando a outra fechar
    if (recebido && (Date.now() > recebido.ate || !Net.peers().some(x => x.s && x.s.gd && x.s.gd.id === recebido.g.id))) recebido = null;
    if (recebido && !dialogOpen) perguntar();
    // aceitei: entro assim que a corrida do líder aparecer
    if (aguardando) {
      const D = typeof MASMORRAS !== 'undefined' && MASMORRAS[aguardando.z];
      if (Date.now() > aguardando.ate) aguardando = null;
      else if (D && D.corridaDoGrupo && D.corridaDoGrupo() && D.entrar) { const a = aguardando; aguardando = null; if (dialogOpen) closeDialog(); D.entrar('grupo', a.dif, true); }
    }
  }
  function perguntar() {
    if (!recebido) return; const { g, r } = recebido;
    {
      const responder = ok => { recebido = null; resposta = { id: g.id, ok, ate: Date.now() + 40000 }; if (ok) { aguardando = { z: g.z, dif: g.dif, ate: Date.now() + 45000 }; log(`👥 Você aceitou. Quando todos aceitarem, você entra junto com <b>${esc(r.n)}</b>.`, 'gold'); } else log('👥 Você recusou o pedido.', 'sys'); };
      janelinha(esc(g.nome), `<b>${esc(r.n)}</b> quer entrar com o grupo, no nível <b>${g.dif}</b>.<br><small>Entram quando todos aceitarem. Você vai junto, sem precisar fazer mais nada.</small>`, [
        { label: 'Aceitar', fn: () => responder(true) }, { label: 'Recusar', fn: () => responder(false) }], { r, z: g.z, perg: true });
    }
  }
  let convite = null, vistos = new Set(), nomesAntes = null, chkT = 0, envios = [], apoios = [], apoioVisto = new Set();
  const gp = () => P.grupo || null;
  const online = () => typeof Net !== 'undefined' && Net.connected && Net.me;
  function membros() { if (!gp() || !online()) return []; return Net.peers().filter(r => r.n && r.s.gp === gp()); }
  function doGrupo(peer) { return !!gp() && online() && Net.peers().some(r => r.peer === peer && r.s.gp === gp()); }
  const esc = t => String(t || '').replace(/[<>&"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c])).slice(0, 40);
  const perto = r => Math.hypot(r.x - P.x, r.z - P.z) < PERTO;
  // vai na presença: o meu grupo e o convite que estou mandando
  // 🎯 monstros que só existem no MEU jogo (invasão, caçada do castelo, eventos…): a morte vai para o grupo pela presença,
  // e quem está no mesmo mapa ganha a parte do XP (ou a carona) e conta na missão, igual aos monstros compartilhados
  let mortes = []; const mVistas = new Set();
  function avisarMorte(m) { if (!gp() || !online()) return; mortes.push({ t: m.type, lv: m.d.lv, xp: m.d.xp, nm: m.d.name, x: +m.x.toFixed(1), z: +m.z.toFixed(1), k: Math.random().toString(36).slice(2, 8), at: Date.now() }); mortes = mortes.slice(-6); }
  function receberMortes() {
    if (P.dead) return;
    for (const r of Net.peers()) {
      if (!gp() || r.s.gp !== gp()) continue;
      for (const e of (r.s.gm || [])) {
        if (!e || mVistas.has(e.k) || Date.now() - e.at > 9000 || !MOBDEF[e.t]) continue; mVistas.add(e.k);
        if (!juntos(e.x, e.z, P.x, P.z)) continue;
        const w = peso(P.lv, r.s.lv), fake = { type: e.t, x: e.x, z: e.z, d: { ...MOBDEF[e.t], lv: e.lv, xp: e.xp, name: e.nm } };
        let xp;
        if (w > 0) { const n = 1 + pertoDe(fake, r.s.lv).length; xp = Math.round(e.xp * (n > 1 ? (1 + 0.1 * (n - 1)) / n : 1) * w * (1 + gBon('xp'))); log(`👥 ${esc(r.n)} derrotou <b>${esc(e.nm)}</b>: +${xp} XP <small>(grupo)</small>`, 'xp'); }
        else if (P.lv < (r.s.lv || 1)) { const gap = Math.max(11, r.s.lv - P.lv), pct = Math.min(0.03, 0.004 + (gap - 10) * 0.0005); xp = Math.max(1, Math.round(Math.min(e.xp * 0.6, xpNeed(P.lv) * pct) * (1 + gBon('xp')))); log(`🍼 +${xp} XP de carona (${esc(r.n)} derrotou ${esc(e.nm)})`, 'xp'); }
        else continue;
        P.kills = (P.kills || 0) + 1;
        try { if (typeof Quests !== 'undefined') Quests.onKill(fake); if (typeof Vida !== 'undefined') Vida.onKill(fake); const q = QUESTS[P.quest]; if (q && q.mob === e.t && P.qcount < q.n) P.qcount++; } catch (er) { }
        gainXp(xp);
      }
    }
    if (mVistas.size > 400) mVistas.clear();
  }
  setInterval(() => { try { if (typeof running !== 'undefined' && running && online()) receberMortes(); } catch (e) { } }, 700);
  function pres() { const t = Date.now(); envios = envios.filter(e => t - e.at < 20000); mortes = mortes.filter(e => t - e.at < 9000); return { gl: P.grupo && P.grupoLider ? P.grupoLider : null, gm: mortes.length ? mortes : null, gd: pedido && t < pedido.ate ? { id: pedido.id, z: pedido.z, nome: pedido.nome, dif: pedido.dif, gp: gp() } : null, gb: anuncio ? { f: anuncio.f, id: anuncio.id, gp: anuncio.gp } : null, gq: meuPedido && t < meuPedido.ate ? { to: meuPedido.to, gp: meuPedido.gp, id: meuPedido.id } : null, gy: (respostas = respostas.filter(e => t - e.at < 12000)).length ? respostas.map(({ at, ...e }) => e) : null, gr: resposta && t < resposta.ate ? { id: resposta.id, ok: resposta.ok } : null, gp: gp(), gc: convite && t < convite.ate ? { to: convite.to, gp: convite.gp, id: convite.id } : null, gi: envios.length ? envios.slice(-40).map(({ to, id, n, k, de }) => ({ to, id, n, k, de })) : null, ga: (apoios = apoios.filter(a => t - a.at < 6000)).length ? apoios.map(({ at, ...a }) => a) : null }; }
  // ---------------- divisão dos itens da caçada (como o "dividir itens" do Ragnarok)
  // quem mata sorteia cada item entre quem é do grupo e está perto do monstro (inclusive ele mesmo)
  // anti-leech (como o Ragnarok): só divide com quem tem nível parecido.
  // até 10 níveis de diferença: parte inteira; de 10 a 20: vai caindo; mais de 20: nada da caçada do outro
  // pedido do Rone (o Imperio e o Balhulk começaram agora): até 10 níveis de diferença divide normal; mais que isso,
  // quem está abaixo pega CARONA (leech): ganha um pouco de XP sem tirar nada de quem matou (ver killMob, o.leech)
  const peso = (a, b) => { const g = Math.abs((a || 1) - (b || 1)); return g <= 10 ? 1 : 0; };
  // "junto" = no MESMO MAPA (pedido do Rone: estávamos os três no deserto e eles não ganhavam nada); na Torre, no mesmo andar
  function juntos(ax, az, bx, bz) {
    if (inTower(az) !== inTower(bz)) return false;
    if (inTower(az)) { const fa = floorAt(ax, az), fb = floorAt(bx, bz); return !!fa && !!fb && fa.i === fb.i; }
    return zoneOf(ax, az) === zoneOf(bx, bz) || Math.hypot(ax - bx, az - bz) < PERTO;
  }
  const pertoDe = (m, ref) => membros().filter(r => r.s.st !== 'd' && juntos(r.x, r.z, m.x, m.z) && peso(ref, r.s.lv) > 0);
  // quem mata sorteia cada item entre quem é do grupo, está perto e tem nível parecido (inclusive ele mesmo)
  // ---------------- suporte: cura e proteção valem para o grupo perto (até 15 m)
  // (Lyra, Thornox, Erya, Mãe e as outras curas/proteções; o Modo Fúria e buffs com lado ruim ficam só para quem usou)
  /* 26/12: os reforços de ataque se multiplicam uns pelos outros. No amigo vale uma parte, e serve para o ataque que ele usa (físico ou magia):
     30% do reforço quando quem dá é de suporte (Lyra, na Luz, e Mãe, na Escuridão), 15% dos outros. Defesa, cura e regeneração passam inteiras */
  function noAmigo(mods, cls) { const sup = cls === 'lyra' || cls === 'mae', k = sup ? .3 : .15, teto = sup ? .6 : .3, m = { ...mods }, f = Math.max(m.atk || 1, m.matk || 1); if (f > 1) m.atk = m.matk = 1 + Math.min(teto, (f - 1) * k); if (m.aspd > 1) m.aspd = 1 + Math.min(teto / 2, (m.aspd - 1) * k); if (m.crit > 0) m.crit *= .5; return m; }
  function apoio(s) {
    if (!gp() || !online() || !membros().length) return;
    const ok = s.type === 'heal' || (s.type === 'buff' && !s.fury && !Object.values(s.mods || {}).some(v => v < 0) && !(s.mods && s.mods.poison));
    if (!ok) return;
    apoios.push({ k: Math.random().toString(36).slice(2, 8), id: s.id, nome: s.name, ic: s.icon, t: s.type, pct: (s.pct || s.heal || 0) * stats.cura(), dur: s.dur || 0, mods: s.mods || null, at: Date.now() });
    if (!P.apoioAviso) { P.apoioAviso = 1; log(`👥 <b>${s.name}</b> também vale para quem é do seu grupo e está perto (até 15 m).`, 'sys'); }
  }
  function sortear(m) {
    if (!gp() || !online()) return null;
    const lista = [null, ...pertoDe(m, P.lv)];
    return lista.length > 1 ? lista[Math.floor(Math.random() * lista.length)] : null;
  }
  // 🎁 drops repartidos (pedido do Rone): em cada bicho que cai, o grupo perto é embaralhado e cada item vai para um,
  // na vez de cada um (2 itens e 2 pessoas = 1 para cada; 2 itens e 3 pessoas = um fica sem). null = fica comigo.
  function repartidor(m) {
    if (!gp() || !online()) return null;
    const l = [null, ...pertoDe(m, P.lv)]; if (l.length < 2) return null;
    for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; }
    let k = 0; return () => l[k++ % l.length];
  }
  // XP dividido igual (com +10% por companheiro): 2 no grupo = 55% para cada; 4 = 32,5%; 8 = 21%
  const nBots = m => typeof Bots !== 'undefined' ? Bots.perto(m) : 0;   /* 🤖 os da masmorra dividem o XP como gente (bots.js) */
  function quantosPerto(m, ref = P.lv) { const nb = nBots(m); if (!gp() || !online()) return 1 + nb; return 1 + pertoDe(m, ref).length + nb; }
  function parteXp(m, ref = P.lv) { const n = quantosPerto(m, ref); return n > 1 ? (1 + 0.1 * (n - 1)) / n : 1; }
  // do lado de quem NÃO matou: a parte dele, já com o desconto de diferença de nível (0 = leech: não ganha)
  function parteDoMatador(m, peer) {
    const k = Net.peers().find(r => r.peer === peer); if (!k) return { parte: 0 };
    const w = peso(P.lv, k.s.lv); if (w <= 0) return { parte: 0, lvK: k.s.lv, leech: P.lv < (k.s.lv || 1) };
    const n = 1 + pertoDe(m, k.s.lv).length + nBots(m);                           // eu + os do grupo perto (o matador entra aqui)
    return { parte: (n > 1 ? (1 + 0.1 * (n - 1)) / n : 1) * w, n, w };
  }
  function enviar(r, id, n, de) {
    envios.push({ to: r.peer, id, n, de, k: Math.random().toString(36).slice(2, 9), at: Date.now() });
    const I = ITEMS[id]; if (I) log(`👥 ${I.ic} <b>${I.name}</b> foi para <b>${r.n}</b> (sorteio do grupo).`, 'sys');
  }

  // 👑 líder do grupo (pedido do Rone): quem cria é o líder; ele pode passar a liderança para outro.
  // Cada um publica quem acha que é o líder (gl = { n: nome, at }); a declaração mais nova vale para todos.
  function lider() {
    if (!P.grupo) return null; let L = P.grupoLider || null;
    for (const r of membros()) { const g = r.s && r.s.gl; if (g && g.n && (!L || (g.at || 0) > (L.at || 0))) L = g; }
    if (L && (!P.grupoLider || L.at > (P.grupoLider.at || 0))) P.grupoLider = { n: L.n, at: L.at };
    return P.grupoLider ? P.grupoLider.n : null;
  }
  const souLider = () => !!P.grupo && lider() === P.name;
  /* 31/12 (foto do Rone: "Líder Ludivicki", "1 de 6" e só ele na janela): o líder saiu do jogo e o grupo ficava sem ninguém para abrir, chamar ou passar. Depois de
     um minuto sem ele, a liderança vai para quem ficou: o de nível mais alto (todos fazem a mesma conta, então só um se declara). Se o líder voltar, volta como membro */
  let semLider = 0;
  function herdar() {
    const l = P.grupo ? lider() : null; if (!P.grupo || l === P.name || membros().some(r => r.n === l)) { semLider = 0; return; } if (!semLider) semLider = Date.now(); if (Date.now() - semLider < (membros().length ? 60e3 : 25e3)) return; semLider = 0;   /* um minuto de folga: ligação ou queda rápida não tira a liderança */
    const novo = [{ n: P.name, lv: P.lv }, ...membros().map(r => ({ n: r.n, lv: r.s.lv || 1 }))].sort((a, b) => b.lv - a.lv || (a.n < b.n ? -1 : 1))[0]; if (novo.n !== P.name) return;
    P.grupoLider = { n: P.name, at: Date.now() }; Audio8.sfx('buff'); log(l ? `👑 <b>${esc(l)}</b> saiu do jogo: agora o líder do grupo é você.` : '👑 Agora o líder do grupo é você.', 'gold'); if (typeof save === 'function') save();
  }

  // ---------------- grupos abertos (31/12, o Rone: "cria um botão pra tipo a pessoa ver se tem outros grupos solicitando pra outras masmorras")
  // O líder abre o grupo dizendo para que é; todo mundo on-line vê na janela do grupo (grupo_tela.js) e pede para entrar; o líder aceita ou recusa.
  // Vai tudo pela presença, que o servidor já manda para todos, em qualquer mapa: gb = o anúncio do líder, gq = o pedido de quem quer entrar, gy = a resposta.
  // Só gente. Fecha sozinho: encheu (6), o líder fechou, saiu do jogo ou do grupo, passou a liderança, entrou na masmorra anunciada ou deu 40 minutos.
  // Para que é o grupo: o catálogo está no grupo_fins.js.
  const VAGAS = 6;
  let anuncio = null, meuPedido = null, filaE = [], perguntando = null, respostas = []; const vistosE = new Set(), avisados = new Set();
  const quantos = gpId => Net.peers().filter(r => r.n && r.s.gp === gpId).length + (gp() === gpId ? 1 : 0);
  function abrirGrupo(fim) {
    const F = GrupoFins.de(fim); if (!online() || !F) return false; if (!P.grupo) { P.grupo = 'g' + Math.random().toString(36).slice(2, 9); P.grupoLider = { n: P.name, at: Date.now() }; }
    if (!souLider()) { log('👥 Só o líder pode abrir o grupo.', 'bad'); return false; } if (quantos(P.grupo) >= VAGAS) { log('👥 O grupo já está completo.', 'bad'); return false; }
    anuncio = { f: fim, id: Math.random().toString(36).slice(2, 8), gp: P.grupo, at: Date.now() }; Audio8.sfx('buff'); log(`📢 Seu grupo está aberto para <b>${esc(F.nome)}</b>. Quem está on-line já vê e pode pedir para entrar.`, 'gold'); return true;
  }
  function fecharGrupo(msg = 'Seu grupo não aparece mais na lista de grupos abertos.') { if (!anuncio) return; anuncio = null; if (msg) log(`📢 ${msg}`, 'sys'); }
  function abertos() {
    if (!online()) return []; const L = []; for (const r of Net.peers()) { const a = r.s && r.s.gb; if (!r.n || !a || a.gp !== r.s.gp || a.gp === gp()) continue; const F = GrupoFins.de(a.f), v = VAGAS - quantos(a.gp); if (F && v > 0) L.push({ r, id: a.id, gp: a.gp, fim: F, vagas: v, nao: GrupoFins.serve(F, r.s.look && r.s.look.cls) }); }
    return L.sort((a, b) => !!a.nao - !!b.nao || Math.abs((a.r.s.lv || 1) - P.lv) - Math.abs((b.r.s.lv || 1) - P.lv));
  }
  const pediu = () => meuPedido && Date.now() < meuPedido.ate ? meuPedido : null;
  function pedirEntrada(g) {
    if (pediu()) { log('👥 Você já pediu para entrar num grupo. Espere a resposta.', 'sys'); return; }
    const vai = () => { meuPedido = { to: g.r.peer, gp: g.gp, id: Math.random().toString(36).slice(2, 9), n: g.r.n, ate: Date.now() + 60000 }; Audio8.sfx('click'); log(`📨 Pedido enviado para <b>${esc(g.r.n)}</b>. Espere a resposta.`, 'sys'); if (GrupoTela.aberta) GrupoTela.desenha(); };
    if (membros().length) janelinha('Trocar de grupo?', `Se <b>${esc(g.r.n)}</b> aceitar, você sai do grupo em que está agora.`, [{ label: 'Pedir para entrar', fn: vai }, { label: 'Ficar no meu grupo' }], { r: g.r, perg: true }); else vai();
  }
  const responde = (r, id, ok) => { respostas.push({ to: r.peer, id, ok, gp: P.grupo, at: Date.now() }); };
  function cuidarAbertos() {
    const t = Date.now();
    if (anuncio) { const [ct, zn] = anuncio.f.split(':'), m = ct === 'dg' && typeof MASMORRAS !== 'undefined' && MASMORRAS[zn]; if (!P.grupo || P.grupo !== anuncio.gp || !souLider()) fecharGrupo(); else if (quantos(P.grupo) >= VAGAS) fecharGrupo('O grupo encheu e saiu da lista.'); else if (m && m.correndo) fecharGrupo(''); else if (t - anuncio.at > 40 * 60e3) fecharGrupo('O seu grupo ficou 40 minutos aberto e saiu da lista. Dá para abrir de novo.'); }
    for (const r of Net.peers()) {
      const s = r.s || {}, q = s.gq, y = s.gy;
      if (q && q.to === Net.me && !vistosE.has(q.id)) { vistosE.add(q.id); if (!anuncio || q.gp !== anuncio.gp) responde(r, q.id, false); else { filaE.push({ peer: r.peer, id: q.id, ate: t + 55000 }); Audio8.sfx('buff'); } }
      for (const z of Array.isArray(y) ? y : []) if (meuPedido && z.to === Net.me && z.id === meuPedido.id) {
        meuPedido = null; if (z.ok && z.gp) { P.grupo = z.gp; P.grupoLider = { n: r.n, at: 1 }; anuncio = null; nomesAntes = null; Audio8.sfx('buff'); log(`👥 <b>${esc(r.n)}</b> aceitou: você entrou no grupo!`, 'gold'); if (typeof save === 'function') save(); } else log(`👥 <b>${esc(r.n)}</b> não aceitou o pedido desta vez.`, 'sys');
      }
      const a = s.gb; if (a && a.id && r.n && !avisados.has(a.id)) { avisados.add(a.id); const F = GrupoFins.de(a.f); if (F && a.gp !== gp() && !GrupoFins.serve(F, s.look && s.look.cls)) log(`📢 <b>${esc(r.n)}</b> (Nv ${s.lv || '?'}) procura grupo para <b>${esc(F.nome)}</b>. Abra o 👥 Grupo e toque em <b>Grupos abertos</b>.`, 'gold'); }
    }
    if (meuPedido && t > meuPedido.ate) { log(`👥 <b>${esc(meuPedido.n)}</b> não respondeu a tempo.`, 'sys'); meuPedido = null; }
    if (vistosE.size > 200) vistosE.clear(); if (avisados.size > 200) avisados.clear();
    /* um pedido por vez; se outra pergunta estiver na tela, espera */
    filaE = filaE.filter(e => t < e.ate && Net.peers().some(r => r.peer === e.peer)); if (perguntando && !filaE.some(e => e.id === perguntando)) { if (dialogOpen && $('dialog').dataset.ped === 'e' + perguntando) closeDialog(); perguntando = null; }
    if (filaE.length && !(dialogOpen && !(perguntando && $('dialog').dataset.ped === 'e' + perguntando)) && !(perguntando === filaE[0].id && dialogOpen)) {
      const e = filaE[0], r = Net.peers().find(x => x.peer === e.peer), s = r.s || {}, c = CLASSES[s.look && s.look.cls]; perguntando = e.id;
      const fim = ok => { filaE = filaE.filter(x => x !== e); perguntando = null; const cheio = quantos(P.grupo) >= VAGAS; responde(r, e.id, ok && !cheio); if (ok && cheio) log('👥 O grupo já está completo.', 'bad'); };
      janelinha('Quer entrar no grupo', `<b>${esc(r.n)}</b> (Nv ${s.lv || '?'}${c ? ` · ${esc(c.name[s.look.gender] || c.name.f)}` : ''}) quer entrar${anuncio ? ` para <b>${esc((GrupoFins.de(anuncio.f) || {}).nome)}</b>` : ''}.`, [{ label: 'Aceitar', fn: () => fim(true) }, { label: 'Recusar', fn: () => fim(false) }], { r, perg: true }); $('dialog').dataset.ped = 'e' + e.id;
    }
  }
  function passarLider(r) { P.grupoLider = { n: r.n, at: Date.now() }; Audio8.sfx('buff'); log(`👑 Você passou a liderança do grupo para <b>${esc(r.n)}</b>.`, 'gold'); }
  function convidar(r) {
    if (!P.grupo) { P.grupo = 'g' + Math.random().toString(36).slice(2, 9); P.grupoLider = { n: P.name, at: Date.now() }; }
    if (membros().length + 1 >= MAX) { log(`👥 O grupo já tem ${MAX} pessoas.`, 'bad'); return; }
    convite = { to: r.peer, gp: P.grupo, id: Math.random().toString(36).slice(2, 8), ate: Date.now() + 60000 };
    log(`📨 Convite para o grupo enviado para <b>${r.n}</b>. Espere ele aceitar.`, 'sys'); Audio8.sfx('click');
  }
  function sair() {
    if (!P.grupo) return; P.grupo = null; P.grupoLider = null; convite = null; fecharGrupo(''); nomesAntes = null;
    log('👥 Você saiu do grupo.', 'sys'); if (typeof save === 'function') save();
  }
  // ---------------- a janela (grupo_tela.js) e a ida para a masmorra
  const semRede = () => janelinha('Grupo', 'O grupo funciona com os amigos on-line no mesmo mundo (precisa de internet).');
  function painel() { if (!online()) return semRede(); if (GrupoTela.aberta) GrupoTela.fecha(); else GrupoTela.abre(); }
  /* 31/12: as masmorras de grupo chamam aqui. Abre a janela para completar com gente ou bots; o "Entrar" dela pede o aceite de todos (pedirMasmorra) ou, só com bots, já entra */
  function montar(o) { if (!online()) return semRede(); GrupoTela.abre(o); }
  /* g = gente de verdade no grupo, n = com os bots (até 6) */
  function forca() { const g = Math.min(6, membros().length + 1); return { g, n: Math.min(6, g + (typeof Bots !== 'undefined' ? Bots.ids().length : 0)) }; }
  // convites recebidos e quem entrou/saiu do grupo
  function update(dt) {
    if ((chkT -= dt) > 0 || !online()) return; chkT = 0.5;
    checarPedido(); herdar(); cuidarAbertos(); if (GrupoTela.aberta) GrupoTela.desenha();
    // cura e proteção que um companheiro de grupo jogou perto de mim
    for (const r of Net.peers()) {
      if (r.s.gp !== gp() || !gp() || Math.hypot(r.x - P.x, r.z - P.z) > 15 || P.dead) continue;
      for (const a of (r.s.ga || [])) {
        if (!a || apoioVisto.has(a.k)) continue; apoioVisto.add(a.k); if (apoioVisto.size > 200) apoioVisto = new Set([...apoioVisto].slice(-100));
        if (a.t === 'heal' && a.pct > 0) { const v = Math.round(stats.maxHp() * Math.min(0.8, a.pct)); P.hp = Math.min(stats.maxHp(), P.hp + v); floater(P.x, P.y + 2.4, P.z, '+' + v, 'heal'); burst(new THREE.Vector3(P.x, P.y + 1, P.z), 0x8affb0, 16, 2, 0.6); }
        if (a.t === 'buff' && a.mods && typeof addBuff === 'function') { addBuff(a.id + '_g', Math.min(60, a.dur || 20), noAmigo(a.mods, r.s.look && r.s.look.cls), a.ic); if (a.pct) P.hp = Math.min(stats.maxHp(), P.hp + stats.maxHp() * Math.min(0.3, a.pct)); }
        log(`👥 ${esc(r.n)} usou <b>${esc(a.ic)} ${esc(a.nome)}</b> em você.`, 'sys');
      }
    }
    // itens que o grupo mandou para mim (cada um uma vez só, mesmo se o jogo recarregar)
    P.grRec = P.grRec || [];
    for (const r of Net.peers()) for (const g of (r.s.gi || [])) {
      if (!g || g.to !== Net.me || P.grRec.includes(g.k) || !ITEMS[g.id]) continue;
      P.grRec.push(g.k); if (P.grRec.length > 80) P.grRec.shift();
      const n = Math.max(1, Math.min(999, g.n | 0));   /* (era até 5: os triângulos das Catacumbas vêm às dezenas) */ P.inv[g.id] = (P.inv[g.id] || 0) + n; const I = ITEMS[g.id];
      log(`👥 Você ganhou <b>${I.ic} ${I.name}</b>${n > 1 ? ' ×' + n : ''} no sorteio do grupo (${esc(r.n)} derrotou ${esc(g.de || 'um monstro')}).`, 'item'); Audio8.sfx('coin');
      if (g.id === 'red' || g.id === 'blue') buildHotbar();
    }
    for (const r of Net.peers()) {
      const c = r.s.gc; if (!c || c.to !== Net.me || vistos.has(c.id)) continue; vistos.add(c.id);
      if (P.grupo === c.gp) continue;
      Audio8.sfx('buff'); log(`👥 <b>${r.n}</b> te chamou para o grupo!`, 'gold');
      janelinha('Convite para o grupo', `<b>${esc(r.n)}</b> (Nv ${r.s.lv || '?'}) te chamou para o grupo.<br><small>No mesmo mapa vocês dividem o XP e os itens, e o monstro conta nas missões dos dois.</small>`, [
        { label: 'Entrar no grupo', fn: () => { P.grupo = c.gp; P.grupoLider = { n: r.n, at: 1 }; nomesAntes = null; log(`👥 Você entrou no grupo de <b>${r.n}</b>!`, 'gold'); if (typeof save === 'function') save(); } },
        { label: 'Recusar' }], { r, perg: true });
    }
    if (convite && Date.now() > convite.ate) convite = null;
    const nomes = membros().map(r => r.n).sort().join('|');
    if (nomesAntes !== null && nomes !== nomesAntes) {
      const a = new Set(nomesAntes ? nomesAntes.split('|') : []), b = new Set(nomes ? nomes.split('|') : []);
      for (const n of b) if (!a.has(n)) { log(`👥 <b>${n}</b> entrou no grupo.`, 'gold'); if (convite) convite = null; }
      for (const n of a) if (!b.has(n)) log(`👥 <b>${n}</b> saiu do grupo (ou ficou off-line).`, 'sys');
    }
    nomesAntes = nomes;
    const bv = $('t-voz'); if (bv) bv.style.display = nomes ? '' : 'none';
  }
  // os companheiros no quadro de Missões, durante o jogo: o retrato de cada um como está vestido, a vida e onde está (tocar abre a janela do grupo)
  function html() {
    const L = membros().map(r => ({ n: r.n, v: typeof Vestido !== 'undefined' ? Vestido.de(r.s) : null, hp: r.s.st === 'd' ? 0 : Math.max(0, Math.min(100, r.s.hp ?? 100)), onde: lugar(r).replace(/^a (\d+) m$/, (_, m) => `a ${Math.round(m / 5) * 5} m`), lid: r.n === lider() }));
    if (typeof Bots !== 'undefined' && Bots.dentro) for (const r of Bots._vis.values()) if (!r.dono) { const b = Bots.info(r.i); L.push({ n: b.nome, v: { cls: b.cls, fase: b.fase, gorro: b.gorro }, hp: b.hp, onde: b.hp > 0 ? 'bot do grupo' : 'caído, já levanta' }); }
    if (!L.length) return '';
    return `<div class="qi grh" data-grupo="1">${L.map(g => `<div class="${g.hp <= 0 ? 'caiu' : ''}"><i>${g.v ? Vestido.foto(g.v) : ''}</i><span><b>${g.lid ? ui('ic_coroa') : ''}${esc(g.n)}</b><u><em style="width:${g.hp}%;background:${g.hp > 60 ? '#5ae07a' : g.hp > 30 ? '#ffd060' : '#ff5a5a'}"></em></u><small>${esc(g.onde)}</small></span></div>`).join('')}</div>`;
  }
  // ---------------- rádio do grupo: segure 🎤, fale e solte (até 10 s); chega só para o grupo
  let mic = null, rec = null, pedacos = [], recIni = 0, recTimer = null, vozN = 0;
  const VOZES = new Map();
  const mimeOk = () => typeof MediaRecorder === 'undefined' ? null : ['audio/webm;codecs=opus', 'audio/mp4', 'audio/webm', 'audio/ogg;codecs=opus'].find(t => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t)) || '';
  async function gravar() {
    if (rec || !online() || !membros().length) { if (!membros().length) log('🎤 O rádio fala com o seu grupo: chame alguém no 👥 primeiro.', 'sys'); return; }
    if (mimeOk() === null || !navigator.mediaDevices) { log('🎤 Este navegador não grava áudio.', 'bad'); return; }
    if (window.top !== window) { log('🎤 Aqui dentro desta página o microfone não funciona. Abra o jogo direto no navegador (Safari ou Chrome) para usar o rádio.', 'bad'); return; }
    try { mic = mic && mic.active ? mic : await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); }
    catch (e1) {
      // alguns celulares recusam o pedido com ajustes de áudio: tenta o pedido simples
      try { if (e1 && e1.name === 'NotAllowedError') throw e1; mic = await navigator.mediaDevices.getUserMedia({ audio: true }); }
      catch (e) {
        const ios = /iPhone|iPad|iPod/.test(navigator.userAgent), app = window.navigator.standalone || matchMedia('(display-mode: standalone)').matches;
        const msg = e && e.name === 'NotFoundError' ? 'Não achei nenhum microfone neste aparelho.'
          : e && e.name === 'NotReadableError' ? 'O microfone está sendo usado por outro app (ligação, gravador...). Feche o outro app e tente de novo.'
          : ios ? (app ? 'O iPhone bloqueou o microfone para o jogo. Vá em <b>Ajustes → Safari → Microfone</b> e escolha <b>Perguntar</b> ou <b>Permitir</b>, feche o jogo e abra de novo.' : 'O Safari bloqueou o microfone para o jogo. Toque em <b>aA</b> na barra de endereço → <b>Ajustes do Site</b> → <b>Microfone</b> → <b>Permitir</b>, e tente de novo.')
          : 'O navegador bloqueou o microfone para o jogo. Toque no cadeado ao lado do endereço do site → <b>Permissões</b> → <b>Microfone</b> → <b>Permitir</b>, e tente de novo.';
        log('🎤 ' + msg, 'bad'); return;
      }
    }
    const t = mimeOk(); pedacos = [];
    try { rec = new MediaRecorder(mic, { ...(t ? { mimeType: t } : {}), audioBitsPerSecond: 24000 }); } catch (e) { rec = new MediaRecorder(mic); }
    rec.ondataavailable = e => { if (e.data && e.data.size) pedacos.push(e.data); };
    rec.onstop = mandar;
    rec.start(); recIni = Date.now(); $('t-voz') && $('t-voz').classList.add('rec');
    let av = $('vozaviso'); if (!av) { av = document.createElement('div'); av.id = 'vozaviso'; $('hud').appendChild(av); } av.style.display = ''; av.textContent = '🎙️ Gravando... solte para mandar ao grupo';
    recTimer = setTimeout(parar, 10000);
  }
  function parar() { clearTimeout(recTimer); if (rec && rec.state === 'recording') rec.stop(); $('t-voz') && $('t-voz').classList.remove('rec'); const av = $('vozaviso'); if (av) av.style.display = 'none'; }
  function mandar() {
    const r = rec; rec = null; const seg = (Date.now() - recIni) / 1000;
    if (seg < 0.5 || !pedacos.length) return;
    const blob = new Blob(pedacos, { type: r && r.mimeType || pedacos[0].type || 'audio/webm' }), fr = new FileReader();
    fr.onload = () => {
      const a = String(fr.result).split(',')[1] || ''; if (a.length > 150000) { log('🎤 Recado muito longo. Fale um pouco menos.', 'bad'); return; }
      Net.send({ t: 'voz', para: membros().map(x => x.peer), n: P.name, a, mime: blob.type, seg: Math.round(seg) });
      guardar(blob, P.name, Math.round(seg), true);
    };
    fr.readAsDataURL(blob);
  }
  function guardar(blob, nome, seg, eu) {
    const id = 'v' + (++vozN), url = URL.createObjectURL(blob); VOZES.set(id, url); if (VOZES.size > 20) { const [k, u] = VOZES.entries().next().value; URL.revokeObjectURL(u); VOZES.delete(k); }
    chatMsg(`👥 <b>[Grupo] ${esc(nome)}</b>: <a class="vozlink" data-v="${id}">🎤 recado de voz (${seg || 1} s) ▶</a>`, 'grupo', eu);
    return url;
  }
  function tocar(id) { const u = VOZES.get(id); if (!u) return; const au = new window.Audio(u); au.play().catch(() => log('🎤 Toque no ▶ do recado no chat para ouvir.', 'sys')); }
  function recebeu(m) {
    if (!m || !m.a || !doGrupo(m.de)) return; if (m.mime === 'rtc1') { if (typeof VozGrupo !== 'undefined') VozGrupo.sinal(m); return; }   /* 02/01: o aperto de mão da voz ao vivo (voz_grupo.js) */
    try {
      const bin = atob(m.a), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
      const url = guardar(new Blob([u8], { type: m.mime || 'audio/webm' }), m.n || '?', m.seg);
      const au = new window.Audio(url); au.play().catch(() => log('🎤 Chegou recado de voz: toque no ▶ no chat para ouvir.', 'sys'));
    } catch (e) { }
  }
  function init() {
    if (typeof Net !== 'undefined' && Net.on) Net.on('voz', recebeu);
    // 🎤 rádio do grupo DESLIGADO (decisão do Rone: a turma usa o Discord; o código fica guardado se quiser voltar)
    if (false && !$('t-voz') && $('tbtns')) {
      const b = document.createElement('button'); b.id = 't-voz'; b.title = 'Rádio do grupo: segure e fale'; b.textContent = '🎤'; b.style.display = 'none'; $('tbtns').appendChild(b);
      b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); gravar(); });
      for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(ev, e => { e.preventDefault(); parar(); });
    }
    if ($('chat-hist')) $('chat-hist').addEventListener('click', e => { const a = e.target.closest('.vozlink'); if (a) tocar(a.dataset.v); });

    if (!$('btn-grupo')) { const b = document.createElement('button'); b.id = 'btn-grupo'; b.title = 'Grupo'; b.textContent = '👥'; b.onclick = painel; $('menu').insertBefore(b, $('btn-help')); }
  }
  return { lider, souLider, passarLider, montar, forca, janelinha, lugar, mapa, VAGAS, abrirGrupo, fecharGrupo, abertos, pedirEntrada, pediu, get anuncio() { return anuncio; }, avisarMorte, juntos, repartidor, pedirMasmorra, init, update, pres, painel, html, membros, doGrupo, convidar, sair, sortear, enviar, parteXp, quantosPerto, parteDoMatador, peso, apoio, PERTO };
})();
