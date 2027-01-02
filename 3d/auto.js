// =====================================================================
//  🤖 Caça automática (pedido do Rone: quem trabalha não tem tempo de ficar caçando).
//  Você vai até o mapa, abre 🤖, escolhe os bichos, as habilidades e quando tomar poção,
//  e o personagem caça sozinho em volta do ponto onde você começou.
//  Para quando: você mexe o personagem, morre, acaba a poção com a vida baixa, ou toca em Parar.
//  Reaproveita o "clicou no monstro: vai até ele e ataca até cair" (P.caca) do game3d.js.
// =====================================================================
'use strict';
const AutoCaca = (() => {
  const RAIO = 30;                                                        // caça até 30 m do ponto onde começou
  let on = false, centro = null, potT = 0, skT = 0, mortes0 = 0, t0 = 0, win = null;
  const cfg = () => { const c = (P.autoCfg = P.autoCfg || { bichos: [], skills: [], hp: 50, sp: 30, parar: 20 }); if (!c.raio) c.raio = RAIO;
    /* 26/12: guarda as DESLIGADAS. Antes guardava as ligadas e começava vazio: quem não marcasse nada caçava só no ataque normal, e habilidade nova nunca entrava */
    if (!c.fora) c.fora = c.skills && c.skills.length ? ativas().map(q => q.s.id).filter(id => !c.skills.includes(id)) : []; return c; };
  // 👑 pedido do grupo (Ludivicky, 10/12: "vai colocar o Boss no atk automático?"): chefe, mini, MVP e chefe do mundo
  const ehChefe = m => !!(m.d.boss || m.d.mini || m.d.field || m.d.world);
  const meuProtetor = m => m.d.facLado && typeof Faccoes !== 'undefined' && Faccoes.lado() === m.d.facLado;   // ⚔️ o protetor do seu lado na Arena das Facções não apanha
  const curas = () => ativas().filter(({ s }) => s.type === 'heal');   // 💚 pedido do Rone: curar sozinho quando estiver morrendo
  const ativas = () => SKILLS.map((s, i) => ({ s, i })).filter(({ s }) => s.type !== 'passiva' && (P.skillLv[s.id] || 0) > 0 && (typeof tierOk !== 'function' || tierOk(s)));
  /* 26/12: a vez de cada habilidade no automático: reforço e ajudante primeiro, depois do golpe mais forte para o mais fraco.
     Antes ia na ordem da lista: as fortes (as últimas) quase nunca saíam, e quem tinha recarga rápida PERDIA dano, porque as
     fracas voltavam antes e tomavam a vez (medido: até 18% a menos com uma carta de Mestre). */
  const peso = ({ s }) => { if (!s.mult) return 1e6; const q = scaleSkill(s, P.skillLv[s.id] || 1); return q.mult * (s.hits || 1); };
  const naoDeu = {};
  const naOrdem = () => ativas().map(a => [peso(a), a]).sort((a, b) => b[0] - a[0]).map(q => q[1]);
  // a melhor poção que você pode usar agora (a maior liberada para o seu nível)
  function pocao(tipo) {
    const l = tipo === 'hp' ? ['red_x', 'red_g', 'red_m', 'red'] : ['blue_x', 'blue_g', 'blue_m', 'blue'];
    return l.find(id => ITEMS[id] && P.inv[id] > 0 && !(ITEMS[id].lvMin && P.lv < ITEMS[id].lvMin));
  }
  const pertoTipos = () => {                                             // chefes do mundo também entram (antes o "O Primeiro Silêncio", o Kravenox da Torre, nunca aparecia)
    const c = {};
    for (const m of mobs) if (!m.dead && !m.isPeer && !m.d.guarda && !meuProtetor(m) && Math.hypot(m.x - P.x, m.z - P.z) < Math.max(45, (P.autoCfg && P.autoCfg.raio) || 0)) { c[m.type] = c[m.type] || { n: 0, d: m.d }; c[m.type].n++; }
    return c;
  };

  // ---------------- a janela (26/12: refeita em tela cheia, o Rone: "dá uma revisada no auto também")
  let aba = 'cacar';
  const G0 = () => window.GAME_BASE || '', ui = n => `<img src="${G0()}arte/ui/${n}.webp" alt="">`, num = n => Math.round(n).toLocaleString('pt-BR');
  const ALCANCE = [[20, 'Aqui perto'], [40, 'Em volta'], [90, 'Longe'], [200, 'Mapa todo']];
  /* já vem escolhido: os mesmos da última caçada, se estiverem por perto; senão, os que têm a ver com o seu nível */
  const serve = t => { const d = (MOBDEF[t].lv || 1) - P.lv; return d <= 10 && d >= -20; };   /* nem forte demais, nem fraco demais para dar XP */
  /* 01/01: num evento (brincadeira do castelo, Guerra de Guildas) o alvo é o do evento, sem ter que escolher bicho: entre uma onda e outra não há nenhum na tela para marcar */
  const evento = () => (typeof ArenaFac !== 'undefined' && ArenaFac && ArenaFac.brinca()) || (typeof Kvx !== 'undefined' && Kvx.brinca()) || (typeof Verme !== 'undefined' && Verme.brinca()) || (typeof Devorador !== 'undefined' && Devorador.brinca()) || (typeof Chefes !== 'undefined' && Chefes.brinca && Chefes.brinca()) || (typeof TerrasMvp !== 'undefined' && TerrasMvp.brinca()) || (typeof Eventos !== 'undefined' && Eventos.brinca()) || (typeof Castelo !== 'undefined' && Castelo.brinca && Castelo.brinca()) || (typeof Guerra !== 'undefined' && Guerra.brinca && Guerra.brinca()) || (inTower(P.z) && (MASMORRAS[zoneOf(P.x, P.z)] || {}).C && MASMORRAS[zoneOf(P.x, P.z)].brinca ? MASMORRAS[zoneOf(P.x, P.z)].brinca() : null) || null;
  const naCidade = () => typeof naCidadeXZ === 'function' ? naCidadeXZ(P.x, P.z) : !!(ZONES[zoneOf(P.x, P.z)] || {}).town;
  function escolhe() { const C = cfg(), T = pertoTipos(); C.bichos = C.bichos.filter(t => T[t]); if (C.bichos.length) return; const M = typeof Manual !== 'undefined' ? Manual.marcados.map(m => m.t).filter(t => T[t]) : [], u = M.length ? M : (C.ult || []).filter(t => T[t]); C.bichos = u.length ? u : Object.keys(T).filter(t => !ehChefe(T[t]) && !T[t].d.alfa && serve(t)); }
  function abrir() {
    if (!win) {
      win = document.createElement('div'); win.id = 'autowin'; win.className = 'win hidden at'; document.body.appendChild(win);
      win.addEventListener('click', e => {
        if (e.target === win) { win.classList.add('hidden'); return; }
        const t = e.target.closest('[data-a]'); if (!t) return; Audio8.sfx('click'); const C = cfg(), a = t.dataset.a, v = t.dataset.v;
        if (a === 'x') { win.classList.add('hidden'); return; }
        if (a === 'aba') aba = v;
        if (a === 'bicho') { const k = C.bichos.indexOf(v); if (k >= 0) C.bichos.splice(k, 1); else C.bichos.push(v); }
        if (a === 'skill') { const k = C.fora.indexOf(v); if (k >= 0) C.fora.splice(k, 1); else C.fora.push(v); }
        if (a === 'hp' || a === 'sp' || a === 'parar' || a === 'cura') C[a] = Math.max(0, Math.min(90, (C[a] ?? 50) + (+v)));
        if (a === 'raio') C.raio = +v;
        if (a === 'chefes') C.chefes = !C.chefes;
        if (a === 'alfas') C.alfas = C.alfas === false;
        if (a === 'todos') { const T = pertoTipos(), L = Object.keys(T).filter(k => !ehChefe(T[k]) && !T[k].d.alfa); C.bichos = L.every(k => C.bichos.includes(k)) ? [] : L; }
        if (a === 'vai') { win.classList.add('hidden'); const s = sugere()[+v]; if (s) s.ir(); return; }
        if (a === 'ir') { comecar(); if (on) win.classList.add('hidden'); else render(); return; }
        if (a === 'parar_ja') { parar('🤖 Caça automática parada.'); }
        if (typeof Offline !== 'undefined' && Offline.acaoAuto(a, v) && win.classList.contains('hidden')) return;
        render();
      });
    }
    if (dialogOpen) closeDialog(); if (typeof fecharJanelas === 'function') fecharJanelas('autowin'); if (!on) escolhe();
    render(); win.classList.remove('hidden');
  }
  /* onde caçar no seu nível, para quem abre longe dos bichos */
  function sugere() {
    if (P.lv >= 200) return [{ n: 'Capítulos do Livro', s: 'do nível 200 ao 300, no Limiar', i: ui('ic_livro'), ir: () => { if (typeof Capitulos !== 'undefined' && Capitulos.painel) Capitulos.painel(0); } }, { n: 'Catacumbas do Ossário', s: 'nível 110 a 140, no Limiar', i: ui('ic_caveira'), ir: () => Central.ir() }];
    if (P.lv >= 108) return [{ n: 'Catacumbas do Ossário', s: 'nível 110 a 140, no Limiar', i: ui('ic_caveira'), ir: () => Central.ir() }, { n: 'Torre do Cisma', s: 'andares altos, até o nível 151', i: ui('dg_torre'), ir: () => { P.qGo = { x: Tower.door.x, z: Tower.door.z, name: 'a Torre do Cisma' }; if (typeof autoStart === 'function') autoStart(); } }];
    if (typeof Mascotes === 'undefined' || !Mascotes.ondeVive) return [];
    return Object.entries(MOBDEF).filter(([t, D]) => !ehChefe({ d: D }) && !D.alfa && !D.objeto && D.lv && Math.abs(D.lv - P.lv) <= 9 && !/^(jb_|alfa_|fd_|cata|cap_)/.test(t)).map(([t, D]) => ({ t, D, o: Mascotes.ondeVive(t) })).filter(q => q.o.x != null).sort((a, b) => Math.abs(a.D.lv - P.lv) - Math.abs(b.D.lv - P.lv)).slice(0, 4)
      .map(q => ({ n: q.D.name, s: `Nv ${q.D.lv} · ${q.o.txt}`, i: `<img src="${Icones.retrato(q.t) || G0() + 'arte/ui/ic_lobo.webp'}" alt="">`, ir: () => Mascotes.irPara(q.o.x, q.o.z, q.D.name) }));
  }
  function render() {
    const C = cfg(), perto = pertoTipos(); if (!on) C.bichos = C.bichos.filter(t => perto[t]);   // só os bichos daqui (nada de bicho de outro mapa)
    const tipos = [...new Set([...Object.keys(perto), ...C.bichos.filter(t => MOBDEF[t])])].filter(t => !ehChefe({ d: MOBDEF[t] }) && !MOBDEF[t].alfa).sort((a, b) => MOBDEF[a].lv - MOBDEF[b].lv), sk = naOrdem(), hpP = pocao('hp'), spP = pocao('sp');
    const btn = (a, v, txt, on2) => `<button data-a="${a}" data-v="${v}" class="${on2 ? 'on' : ''}">${txt}</button>`, y = [...win.querySelectorAll('[data-rola]')].map(q => q.scrollTop);
    const bicho = t => { const D = MOBDEF[t], d = D.lv - P.lv; return `<button class="at-c${C.bichos.includes(t) ? ' on' : ''}" data-a="bicho" data-v="${t}"><img src="${(typeof Icones !== 'undefined' && Icones.retrato(t)) || G0() + 'arte/ui/ic_lobo.webp'}" alt=""><em class="${d > 10 ? 'duro' : d < -15 ? 'facil' : ''}">Nv ${D.lv}</em><b>${D.name}</b>${perto[t] ? `<small>${perto[t].n} por perto</small>` : ''}</button>`; };
    const cuida = (a, ic, t, p, extra) => `<li>${ic}<span>${t}${extra ? `<small>${extra}</small>` : ''}</span><button data-a="${a}" data-v="-${p}">−</button><b>${C[a] ?? 50}%</b><button data-a="${a}" data-v="${p}">+</button></li>`;
    const poc = (id, ic) => id ? Icones.html(id) : ui(ic), S = sugere(), seg = on ? (Date.now() - t0) / 1000 : 0, km = P.kills - mortes0;
    const ev = evento(), cidade = naCidade() && !(ev && ev.cidade), fraco = !on && !tipos.some(serve), onde = cidade || fraco ? `<div class="at-nada"${cidade ? ' data-rola' : ''}><p>${cidade ? 'Na cidade não dá para caçar.' : tipos.length ? 'Os bichos daqui são de outro nível.' : 'Nenhum bicho por perto.'} <b>Onde caçar no nível ${P.lv}:</b></p>${S.map((q, i) => `<button data-a="vai" data-v="${i}">${q.i}<span><b>${q.n}</b><small>${q.s}</small></span><i>Ir</i></button>`).join('')}</div>` : '';
    const lista = ev ? `<div class="at-bx" data-rola><button class="at-c on"><img src="${G0()}arte/${ev.img.includes('/') ? ev.img : 'ui/' + ev.img}.webp" alt=""><b>${ev.nome}</b><small>luta no evento</small></button></div>` : tipos.length && !cidade ? `<div class="at-bx" data-rola${onde ? ' style="flex: 0 1 auto"' : ''}>${tipos.map(bicho).join('')}<button class="at-c chefe${C.chefes ? ' on' : ''}" data-a="chefes">${ui('ic_coroa')}<b>Chefes também</b><small>${C.chefes ? 'ligado' : 'desligado'}</small></button><button class="at-c chefe${C.alfas !== false ? ' on' : ''}" data-a="alfas">${ui('ic_lobo')}<b>Alfas também</b><small>${C.alfas !== false ? 'ligado' : 'desligado'}</small></button></div>${onde}` : onde;
    win.innerHTML = `<div class="at-b"><header><h2>Caça automática</h2><nav>${btn('aba', 'cacar', 'Caçar agora', aba === 'cacar')}${typeof Offline !== 'undefined' ? btn('aba', 'off', 'Com o jogo fechado', aba === 'off') : ''}</nav><button class="at-x" data-a="x" aria-label="Fechar">✕</button></header>
      ${aba === 'off' && typeof Offline !== 'undefined' ? `<div class="at-off" data-rola>${Offline.htmlAuto(btn)}</div>` : `<div class="at-m"><section><h3>O que caçar${tipos.length && !cidade && !ev ? btn('todos', '', tipos.every(t => C.bichos.includes(t)) ? 'Nenhum' : 'Todos', false) : ''}</h3>${lista}
        <h3>Até onde <small>de onde você começar</small></h3><div class="at-sg">${ALCANCE.map(([r, n], i) => btn('raio', r, `${n}<small>${r} m</small>`, C.raio === r || (C.raio > (i ? ALCANCE[i - 1][0] : 0) && C.raio < r))).join('')}</div></section>
        <aside data-rola><h3>Habilidades <small>reforços primeiro, depois a mais forte</small></h3><div class="at-sk">${sk.length ? sk.map(({ s }) => `<button class="${C.fora.includes(s.id) ? '' : 'on'}" data-a="skill" data-v="${s.id}" title="${s.name}">${skIco(s)}<small>${s.name}</small></button>`).join('') : '<small>Nenhuma aprendida ainda.</small>'}</div>
        <h3>Cuidados</h3><ul>${cuida('hp', poc(hpP, 'st_hp'), 'Poção de vida abaixo de', 10, hpP ? `usa ${ITEMS[hpP].name} (${num(P.inv[hpP])})` : '<u>você está sem poção de vida</u>')}${cuida('sp', poc(spP, 'st_sp'), 'Poção de SP abaixo de', 10, spP ? `usa ${ITEMS[spP].name} (${num(P.inv[spP])})` : '<u>você está sem poção de SP</u>')}${curas().length ? cuida('cura', ui('ic_faisca'), 'Curar com habilidade abaixo de', 10, '') : ''}${cuida('parar', ui('ic_proibido'), 'Sem poção, parar abaixo de', 5, '')}</ul></aside></div>`}
      <footer${aba === 'off' ? ' style="display:none"' : ''}>${on ? `<span class="at-vivo">Caçando há <b>${Math.floor(seg / 60)} min</b> · <b>${num(km)}</b> abatidos${seg > 60 ? ` · <b>${num(km / seg * 3600)}</b> por hora` : ''}</span><button class="at-vai parar" data-a="parar_ja">Parar de caçar</button>` : `<span>Mexa o personagem para parar quando quiser. Ele se defende de quem atacar.</span><button class="at-vai" data-a="ir"${ev || (C.bichos.length || C.chefes) && !cidade ? '' : ' disabled'}>${ev ? 'Lutar no automático' : 'Começar a caçar aqui'}</button>`}</footer></div>`;
    win.querySelectorAll('[data-rola]').forEach((q, i) => { if (y[i]) q.scrollTop = y[i]; });
  }
  setInterval(() => { if (on && win && !win.classList.contains('hidden') && aba === 'cacar') render(); }, 5000);

  // ---------------- caçando
  function comecar() {
    const C = cfg();
    if (P.dead) return;
    const ev = evento(); { const perto = pertoTipos(); C.bichos = C.bichos.filter(t => perto[t]); } if (ev && typeof Devorador !== 'undefined' && Devorador.brinca()) Devorador.chama(); else if (ev && typeof Chefes !== 'undefined' && Chefes.brinca()) Chefes.chama(); else if (ev && typeof TerrasMvp !== 'undefined' && TerrasMvp.brinca()) TerrasMvp.chama();
    if (!C.bichos.length && !C.chefes && !ev) { log('🤖 Escolha pelo menos um bicho (ou ligue Atacar chefes) para caçar.', 'bad'); Audio8.sfx('miss'); abrir(); return; }
    if (!(ev && ev.cidade) && (typeof naCidadeXZ === 'function' ? naCidadeXZ(P.x, P.z) : (ZONES[zoneOf(P.x, P.z)] || {}).town)) {   /* na Praia só a vila conta como cidade (antes a praia inteira: 'na cidade não tem o que caçar') */ log('🤖 Na cidade não tem o que caçar: vá até um mapa de caça.', 'bad'); Audio8.sfx('miss'); return; }
    if (typeof autoStop === 'function' && typeof AUTO !== 'undefined' && AUTO.on) autoStop('');
    tarefa = null; on = true; centro = { x: P.x, z: P.z }; mortes0 = P.kills || 0; t0 = Date.now(); P.caca = null;
    log(`🤖 <b>Caça automática</b> ligada: ${ev ? ev.nome : [...C.bichos.map(t => MOBDEF[t].name), ...(C.chefes ? ['chefes que aparecerem'] : [])].join(', ')}. Mexa o personagem para parar.`, 'gold'); marcar();
  }
  /* 26/12: o Manual do Caçador manda: vai até onde o bicho mora e, chegando, a caça automática começa nele. Mexer o personagem cancela */
  /* 01/01 (o Rone: "do nada vira auto arranque e sai matando tudo", "travada tentando achar bichinho", "ela vem pra cá e do nada some"):
     - missao: a caça pedida, a caminho do bicho. Era esquecida ligada: escolher outro destino não a cancelava, e ela disparava ao passar perto do bicho antigo.
     - tarefa: a caça que um pedido ligou ({ t, falta }). Para quando o pedido completa e, sem bicho por perto, vai até os outros vivos do mapa. A ligada à mão não tem tarefa. */
  let missao = null, tarefa = null, outT = 0, voltaT = 0, tarT = 0, avisou = false, ux = null, uz = 0;
  const perto = (t, r) => mobs.some(m => m.type === t && !m.dead && Math.hypot(m.x - P.x, m.z - P.z) < r);
  function cacar(t, onde, extra) {   /* onde: o bicho vivo mais perto, quando já se sabe (ir_atras.js). extra: a caça de antes de ir a um alfa, { bichos, tarefa } (alfas.js) */
    if (P.dead || !MOBDEF[t]) return; if (on) parar(''); P.caca = P.falarCom = P.falarPovo = null; missao = { t, at: Date.now(), parado: 0, extra };
    if (!inTower(P.z) && perto(t, 45) && !naCidade()) return chegou();   /* 31/12: dentro da cidade, com o bicho logo ali fora, a caça não ligava e o toque não fazia nada: agora anda até ele */ const o = onde || Mascotes.ondeVive(t); if (o.x == null) { missao = null; return; } const M = missao; M.x = o.x; M.z = o.z; Mascotes.irPara(o.x, o.z, MOBDEF[t].name); M.go = P.qGo;
  }
  /* 31/12: já no lugar (um andar da Torre): caça estes tipos em volta do centro f */
  function aqui(tipos, f, t) { missao = null; if (on) parar(''); if (typeof AUTO !== 'undefined' && AUTO.on) autoStop(''); P.qGo = null; cfg().bichos = tipos.slice(); comecar(); if (on && f) { centro = { x: f.x, z: f.z }; } if (on && t) marcaTarefa(t); }
  function chegou() { const t = missao.t, C = cfg(), ex = missao.extra; missao = null; if (typeof AUTO !== 'undefined' && AUTO.on) autoStop(''); P.qGo = null; P.caca = null; C.bichos = ex ? ex.bichos.slice() : [t]; comecar(); if (!on) return; if (!ex) marcaTarefa(t); else { C.bichos = ex.bichos.slice(); if (ex.tarefa) marcaTarefa(ex.tarefa); } const b = outros(60); if (b) { centro = { x: b.x, z: b.z }; P.caca = b; } }   /* o centro é o bicho: ligava com ele a 45 m e procurava só a 30 m do herói, que ficava parado */
  const marcaTarefa = t => { tarefa = { t, falta: typeof IrAtras !== 'undefined' && IrAtras.pede ? IrAtras.pede(t) : null }; avisou = false; outT = voltaT = 0; tarT = time; ux = null; };
  /* o bicho da lista mais perto ANDANDO, no mapa em que se está (fora de cidade, sem contar os que não deu para alcançar) */
  function outros(r) {
    const C = cfg(), aqui = mapaDe(P.x, P.z), L = mobs.filter(m => !m.dead && !m.isPeer && C.bichos.includes(m.type) && mapaDe(m.x, m.z) === aqui && Math.hypot(m.x - P.x, m.z - P.z) < r && !(typeof naCidadeXZ === 'function' && naCidadeXZ(m.x, m.z)) && !(m.inalcancavel && time - m.inalcancavel < 30) && !(m.semDano && time - m.semDano < 30) && (m.d.alfa || !perigo(m)));
    if (!L.length) return null; if (typeof Caminho !== 'undefined') { const p = Caminho.maisPerto(P.x, P.z, L, r * 2.5 + 30); return p ? p.o : null; }
    return L.sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z))[0];
  }
  function vigiaMissao() {
    if (!missao || on) return; if (P.dead || mexeu()) { missao = null; return; }
    const andando = typeof AUTO !== 'undefined' && AUTO.on;
    /* 02/01: apanhando pelo caminho, bebe a poção antes de a vida chegar aos 30% em que a caminhada para */
    if (andando && time - potT > .8 && P.hp < stats.maxHp() * Math.max(40, cfg().hp || 0) / 100) { const id = pocao('hp'); if (id) { usePotion(id); potT = time; } }
    if (P.caca && P.caca.type === missao.t) { if (!naCidade()) chegou(); return; }
    /* outro destino, outro bicho ou uma conversa: a pessoa mudou de ideia. Parou no meio do caminho (botão de parar, vida baixa, caminho fechado): também */
    if ((P.qGo && P.qGo !== missao.go) || (andando && !P.qGo) || P.caca || P.falarCom || P.falarPovo || (typeof Jogadores !== 'undefined' && Jogadores.seguindo) || (!andando && Date.now() - missao.at > 1500 && missao.x != null && Math.hypot(P.x - missao.x, P.z - missao.z) > 20)) { missao = null; return; }
    if (dialogOpen || naCidade()) return; if (perto(missao.t, andando ? 16 : 45)) return chegou();
    if (!andando && !P.qGo && (missao.parado = missao.parado || Date.now()) && Date.now() - missao.parado > 25000) missao = null;   /* chegou e não nasceu nenhum em 25 s: deixa a pessoa decidir */
  }
  function parar(msg) {
    if (!on) return; on = false; P.caca = null; centro = null; tarefa = null; if (P.qGo && P.qGo.name === 'o ponto de caça' && typeof AUTO !== 'undefined' && AUTO.on) autoStop(''); marcar();
    // parou: zera a escolha dos bichos e esquece o ponto de caça (pedido do Rone: a Ludi foi para a Floresta e o
    // personagem saiu andando atrás dos bichos do deserto, da caçada anterior, e travou no caminho)
    { const C = cfg(); if (C.bichos.length) C.ult = C.bichos.slice(); C.bichos = []; } if (P.qGo && P.qGo.name === 'o ponto de caça') P.qGo = null;
    if (msg) log(`${msg} <small>(${(P.kills || 0) - mortes0} abatidos)</small>`, 'sys');
    if (win && !win.classList.contains('hidden')) render();
  }
  function marcar() { for (const id of ['btn-auto', 't-auto']) { const b = $(id); if (b) b.classList.toggle('on', on); } }
  const mexeu = () => (typeof joy !== 'undefined' && (joy.x || joy.y)) || keys.w || keys.a || keys.s || keys.d || keys.arrowup || keys.arrowdown || (typeof Controle !== 'undefined' && (Controle.x || Controle.y));
  const segue = () => { const id = typeof Jogadores !== 'undefined' && Jogadores.seguindo; if (!id || typeof Net === 'undefined' || !Net.peers) return null; return Net.peers().find(r => r.peer === id) || null; };
  /* ⭐ 01/01: o alfa mora num lugar só e fica vivo até cair. Quem dá conta dele ataca; quem ainda não dá nem chega perto dos bichos colados nele */
  const perigo = m => typeof Alfas !== 'undefined' && Alfas.perigo(m.x, m.z), alfaMeu = m => !!m.d.alfa && cfg().alfas !== false && typeof Alfas !== 'undefined' && Alfas.aguenta(m.d.base);
  function alvo(lider) {
    const C = cfg();
    // quem está me atacando vem primeiro (mesmo que não seja da lista)
    let best = null, bd = 1e9; const cam = typeof Caminho !== 'undefined', lista = [];   /* cam: a distância que vale é a de ANDAR (rio, muro e vazio no meio contam) */
    for (const m of mobs) {
      if (m.apagado) continue;   /* Desafio dos Bonecos: só vale o boneco aceso */
      if (typeof naCidadeXZ === 'function' && naCidadeXZ(m.x, m.z) && !m.invasor) continue;
      if (!cam && m.state !== 'chase' && m.z > -300 && P.z > -300 && typeof riverX === 'function' && !inTower(m.z) && Math.sign(m.x - riverX(m.z)) !== Math.sign(P.x - riverX(P.z))) continue;   // do outro lado do rio: não escolhe (ia até a margem e ficava parado)   // dentro da cidade não dá para bater: ficava parado do lado da Raiz na Vila de Solmira
      if (!cam && m.state !== 'chase' && typeof CAPITAL !== 'undefined' && !inTower(m.z) && !inTower(P.z)) { const den = (x, z) => x > CAPITAL.x0 && x < CAPITAL.x1 && z > CAPITAL.z0 && z < CAPITAL.z1; if (den(m.x, m.z) !== den(P.x, P.z)) continue; }   // do outro lado do muro de Solmira: não escolhe (ficava empurrando o muro)
      if ((m.desvT && time - m.desvT < 6) || (m.semDano && time - m.semDano < 30)) continue;   /* desviando ou sem tomar dano: outro bicho */
      const chefe = C.chefes && ehChefe(m);
      if (chefe && (m.invul || meuProtetor(m))) continue;                    // Verme debaixo da terra ou protetor do seu lado: espera
      if (m.dead || m.isPeer || (m.d.world && !chefe && !m.evento && !C.bichos.includes(m.type)) || (m.inalcancavel && time - m.inalcancavel < 30 && !(m.state === 'chase' && Math.hypot(m.x - P.x, m.z - P.z) < CLS().range + .4))) continue;   // não deu para chegar: tenta outro por 30 s
      const dP = Math.hypot(m.x - P.x, m.z - P.z), dC = Math.hypot(m.x - centro.x, m.z - centro.z);
      const ameaca = m.state === 'chase' && dP < 6, quero = lider ? dP < 12 && dC < 12 && (chefe || !ehChefe(m)) : m.evento && (!m.chama || m.chama(dP)) || (C.bichos.includes(m.type) || chefe) && dC < C.raio || alfaMeu(m) && dC < C.raio + 14;   /* seguindo: qualquer bicho perto de você e de quem você segue. O Devorador e o chefe de campo aparecem no meio do mapa de todo mundo: o automático só vai nele se a pessoa começou a luta (ou ligou o automático perto dele) */
      if (!ameaca && (!quero || !m.d.alfa && !m.evento && perigo(m))) continue;
      const sc = dP - (ameaca ? 100 : 0) - (chefe ? 50 : m.d.alfa ? 40 : 0); if (sc < bd) { bd = sc; best = m; } if (cam && !ameaca && !chefe) lista.push(m);
    }
    if (!cam || !best || bd < 0 || best.inv && !best.evento /* invasão: o alvo fica atrás do escudo, mas dá para bater daqui */ || linhaLivre(P.x, P.z, best.x, best.z)) return best;
    const p = Caminho.maisPerto(P.x, P.z, lista, (lider ? 12 : C.raio) * 1.6 + 25); if (p) return p.o; best.inalcancavel = time; return null;
  }
  /* 02/01 (o Rone: "ela não tá caçando sozinha, ela tá parando"): completou o bicho da vez. Falta outro bicho na mesma missão? Vai até ele e continua. Não falta mais nada? Continua caçando ali
     mesmo, avisa que a missão está pronta e oferece ir entregar. Antes desligava a caça e o herói ficava parado no meio dos bichos */
  function completou() {
    const t = tarefa.t, f = tarefa.falta, S = typeof IrAtras !== 'undefined' && IrAtras.seguinte ? IrAtras.seguinte(f) : {}; Audio8.sfx('level');
    if (S.t && S.t !== t) { log(`✅ <b>${MOBDEF[t].name}</b>: completo. Agora <b>${MOBDEF[S.t].name}</b>.`, 'gold'); parar(''); S.ir(); return true; }
    tarefa.falta = null; if (S.pronto && S.pronto.length) pronta(S.pronto[0]); else log(`✅ <b>${MOBDEF[t].name}</b>: completo. A caça continua até você mexer o personagem.`, 'gold'); return false;
  }
  let avP = null;
  function pronta(g) {
    const q = g[0] === 'q' && typeof Quests !== 'undefined' && Quests.byId ? Quests.byId[g.slice(2)] : null, nome = q ? q.title : g === 'e' ? 'A provação do Vigia Morvan' : 'O desafio', quem = q ? (q.board ? 'o Quadro de Caça' : q.to || q.giver) : g === 'e' ? 'o Vigia Morvan' : '';
    const vai = () => { if (on) parar(''); if (q) { Quests.segue(q.id); const n = !q.board && NPCS.find(o => o.name === (q.to || q.giver)); if (n) P.falarCom = n; /* chegou, a conversa já abre */ } else if (g === 'e') Degraus.ateMorvan(); else Desafios.abrirFoco(); };
    log(`✅ <b>${nome}</b>: tudo pronto! ${quem ? `Entregue a <b>${quem}</b> quando quiser.` : 'O prêmio já pode ser recebido.'} A caça continua.`, 'gold'); if (avP) { clearTimeout(avP.t); avP.el.remove(); }
    const el = document.createElement('div'); el.className = 'seg-pedido'; el.innerHTML = `<img src="${G0()}arte/ui/btn_missoes2.webp" alt=""><span><b>${nome}</b>: tudo pronto! ${quem ? `Quer ir entregar a <b>${quem}</b>?` : 'Quer ver o prêmio?'}</span><button data-n>Continuar caçando</button><button data-s>${quem ? 'Ir entregar' : 'Ver'}</button>`; document.body.appendChild(el);
    const fim = () => { clearTimeout(avP.t); el.remove(); avP = null; }; avP = { el, t: setTimeout(fim, 25000) };
    el.addEventListener('pointerdown', e => { if (e.target.closest('[data-n]')) { e.preventDefault(); Audio8.sfx('click'); fim(); } else if (e.target.closest('[data-s]')) { e.preventDefault(); Audio8.sfx('click'); fim(); vai(); } });
  }
  function tick() {
    if (missao && running) vigiaMissao();
    if (!on || !running) return;
    if (P.dead) { parar('🤖 Você caiu. Caça automática parada.'); return; }
    if (mexeu()) { parar('🤖 Você assumiu o controle.'); return; }
    if (dialogOpen) return;
    if (tarefa) {
      if (ux !== null && Math.hypot(P.x - ux, P.z - uz) > 40 && !inTower(P.z) && !segue()) { parar('🤖 Você mudou de lugar: caça automática parada.'); return; } ux = P.x; uz = P.z;   /* teleporte: ficava ligada, parada na outra cidade */
      if (tarefa.falta && time - tarT > 1) { tarT = time; if (!tarefa.falta()) { if (completou()) return; } }
    }
    const C = cfg(), hp = P.hp / stats.maxHp() * 100, sp = P.sp / stats.maxSp() * 100;
    // poções (no máximo uma a cada 0,8 s)
    if (time - potT > 0.8) {
      if (hp < C.hp) { const id = pocao('hp'); if (id) { usePotion(id); potT = time; } else if (hp < C.parar) { parar('🤖 Acabaram as poções de vida e a vida está baixa: caça parada.'); return; } }
      else if (sp < C.sp) { const id = pocao('sp'); if (id) { usePotion(id); potT = time; } }
    }
    // cura de habilidade quando a vida cai (mesmo sem alvo e mesmo sem estar marcada na lista)
    if ((C.cura ?? 50) > 0 && hp < (C.cura ?? 50) && time - (tick.curaT || 0) > 0.6) {
      for (const { s, i } of curas()) { if ((P.cds[s.id] || 0) > 0) continue; const sc = typeof scaleSkill === 'function' ? scaleSkill(s, P.skillLv[s.id]) : s; if (P.sp < (sc.sp || 0)) continue; tick.curaT = time; useSkill(i); break; }
    }
    // alvo
    // 🚶 seguindo alguém (pedido do Rone: com o AUTO ligado e seguindo o Ludi, a caça mandava voltar ao "ponto de caça" e o
    // seguir mandava ir até ele, trocando a cada 0,3 s: a Lady ficava virando de lado e não saía do lugar).
    // Agora quem manda no caminho é o seguir: o ponto de caça anda junto com quem você segue e a caça só ataca bicho por perto.
    const lider = segue();
    if (lider) { centro = { x: lider.x, z: lider.z }; const dl = Math.hypot(lider.x - P.x, lider.z - P.z);
      if (dl > 14) { if (P.caca && !(P.caca.state === 'chase' && Math.hypot(P.caca.x - P.x, P.caca.z - P.z) < 4)) P.caca = null; return; } }
    /* vigia: se o alvo não perde vida em 8 s com você do lado dele, larga e marca por 30 s (qualquer motivo: desvio, imune, preso) */
    if (P.caca && !P.caca.dead) { const m = P.caca; if (m !== tick.vg || m.hp < tick.vgHp || m.invul || Math.hypot(m.x - P.x, m.z - P.z) >= 6) {   /* 01/01: conta só depois de chegar perto (quem luta corpo a corpo e vinha de longe desistia do bicho na hora em que chegava, e ficava 30 s parado) */ tick.vg = m; tick.vgHp = m.hp; tick.vgT = time; } else if (time - tick.vgT > 8) { m.semDano = time; P.caca = null; tick.vg = null; } }
    if (P.caca && !P.caca.dead) { const m = P.caca; if (m !== tick.pm || m.hp < tick.pHp || m.invul || Math.hypot(P.x - tick.px, P.z - tick.pz) > 1.2) { tick.pm = m; tick.pHp = m.hp; tick.px = P.x; tick.pz = P.z; tick.pT = time; } else if (time - tick.pT > 5 && Math.hypot(m.x - P.x, m.z - P.z) >= 5) { m.inalcancavel = time; P.caca = null; tick.pm = null; } }
    if (!P.caca || P.caca.dead || !mobs.includes(P.caca)) P.caca = alvo(lider);
    if (P.caca && P.caca.d.alfa && !P.caca.avisei && !(tarefa && tarefa.t === P.caca.type)) { P.caca.avisei = 1; log(`⭐ <b>${P.caca.d.name}</b> mora aqui perto: a caça automática foi até lá primeiro.`, 'gold'); }
    if (P.caca) { avisou = false; if (tarefa && P.qGo && P.qGo.name === 'o ponto de caça') { P.qGo = null; if (AUTO.on) autoStop(''); } }
    else if (tarefa && /^alfa_/.test(tarefa.t) && typeof Alfas !== 'undefined' && Alfas.depois(tarefa.t)) return;   /* o alfa caiu: o próximo da ronda, a caça de antes ou parar */
    else if (tarefa && !lider && !inTower(P.z)) {   /* acabaram os de perto: vai até os outros vivos do mapa; sem nenhum, volta andando e espera */
      if (time - outT < 1.2) return; outT = time; const m = outros(130); if (m) { centro = { x: m.x, z: m.z }; P.caca = m; if (P.qGo && P.qGo.name === 'o ponto de caça') P.qGo = null; if (AUTO.on) autoStop(''); return; }
      if (AUTO.on) return; if (time - voltaT > 10) { voltaT = time; const l = outros(450); if (l) { centro = { x: l.x, z: l.z }; P.qGo = { x: l.x, z: l.z, name: 'o ponto de caça' }; autoStart(true); return; } }   /* longe demais para mirar: vai andando até lá e a caça continua */
      if (!avisou) { avisou = true; log(`⏳ Nenhum <b>${MOBDEF[tarefa.t].name}</b> vivo por aqui agora. A caça continua sozinha quando eles voltarem.`, 'sys'); }
      if (Math.hypot(P.x - centro.x, P.z - centro.z) > 8 && time === voltaT) { P.qGo = { x: centro.x, z: centro.z, name: 'o ponto de caça' }; autoStart(true); } return;
    }
    if (!P.caca && lider) return;                                         // sem bicho perto: o seguir continua levando
    if (!P.caca) { const d = Math.hypot(P.x - centro.x, P.z - centro.z); if (d > 4) P.qGo = { x: centro.x, z: centro.z, name: 'o ponto de caça' }; return; }
    // habilidades marcadas: buff quando não está ativo, cura quando a vida cai, ataque quando o alvo está perto
    if (time - skT > 0.35) {
      skT = time; const m = P.caca, dist = Math.hypot(m.x - P.x, m.z - P.z);
      for (const { s, i } of naOrdem()) {
        if (C.fora.includes(s.id) || (P.cds[s.id] || 0) > 0) continue;
        const sc = typeof scaleSkill === 'function' ? scaleSkill(s, P.skillLv[s.id]) : s; if (P.sp < (sc.sp || 0)) continue;
        if (s.type === 'buff' && P.buffs[s.id]) continue;
        if (s.type === 'heal' && hp > 60) continue;
        if (s.type === 'res' && !(typeof Res !== 'undefined' && Res.alguem && Res.alguem())) continue;   /* 26/12: sem amigo caído por perto, passa adiante (antes travava aqui e nenhuma outra habilidade saía) */
        if (time < (naoDeu[s.id] || 0)) continue;
        const alc = s.type === 'strike' ? CLS().range + 0.8 : s.type === 'nova' ? (s.r || 4) : Math.max(CLS().range, 10);
        if (!['buff', 'heal', 'res'].includes(s.type) && dist > alc) continue;
        const antes = P.cds[s.id] || 0; useSkill(i); if ((P.cds[s.id] || 0) > antes) break; naoDeu[s.id] = time + 3;   /* não saiu (sem alvo, sem vida para o pacto...): tenta a próxima e volta nesta daqui a 3 s */
      }
    }
  }
  setInterval(tick, 100);
  const css = document.createElement('style'); css.textContent = `
    #autowin.at { position: fixed; inset: 0; z-index: 95; transform: none; width: auto; max-width: none; max-height: none; height: auto; margin: 0; border: 0; border-radius: 0; box-shadow: none; backdrop-filter: none; -webkit-backdrop-filter: none; overflow: hidden; display: flex; align-items: center; justify-content: center; background: rgba(6,3,12,.7); padding: max(7px, env(safe-area-inset-top)) max(9px, env(safe-area-inset-right)) max(7px, env(safe-area-inset-bottom)) max(9px, env(safe-area-inset-left)); font: 600 13.5px/1.3 'Nunito', sans-serif; color: #f4ead2; } #autowin.at.hidden { display: none; } #autowin.at * { box-sizing: border-box; } #autowin.at button { font-family: inherit; color: inherit; cursor: pointer; margin: 0; -webkit-tap-highlight-color: transparent; }
    .at-b { width: min(1120px, 100%); height: min(700px, 100%); display: flex; flex-direction: column; border: 2px solid #b98a3a; border-radius: 16px; overflow: hidden; background: radial-gradient(120% 90% at 18% 0%, #22302a, #0f1412 70%); box-shadow: 0 24px 70px rgba(0,0,0,.7); } .at-b header { flex: none; display: flex; align-items: center; gap: 12px; padding: 8px 10px 8px 18px; background: linear-gradient(180deg, #24452f, #14261b); border-bottom: 1.5px solid #b98a3a; } .at-b h2 { margin: 0; font: 800 21px Cinzel, Georgia, serif; color: #ffe0a0; text-shadow: 0 2px 6px #000; } .at-b nav { flex: 1; display: flex; gap: 7px; justify-content: flex-end; } .at-b nav button { padding: 6px 15px; border-radius: 15px; border: 1px solid rgba(217,170,72,.45); background: rgba(0,0,0,.28); font-weight: 800; font-size: 12.5px; } .at-b nav .on { background: linear-gradient(180deg, rgba(242,200,106,.4), rgba(242,200,106,.14)); border-color: #f2c86a; color: #ffe6ac; } .at-b .at-x { width: 34px; height: 34px; border-radius: 50%; border: 1px solid #b98a3a; background: rgba(0,0,0,.35); color: #ffd77a; font-size: 15px; font-weight: 800; padding: 0; }
    .at-m { flex: 1; min-height: 0; display: grid; grid-template-columns: minmax(0, 1fr) 400px; } .at-m section { min-height: 0; display: flex; flex-direction: column; padding: 10px 14px 12px; gap: 7px; } .at-m aside { min-height: 0; overflow-y: auto; -webkit-overflow-scrolling: touch; padding: 10px 14px 12px; background: rgba(0,0,0,.28); border-left: 1px solid rgba(217,170,72,.3); display: flex; flex-direction: column; gap: 8px; } .at-m h3 { flex: none; display: flex; align-items: center; gap: 9px; margin: 0; font: 700 15px Cinzel, Georgia, serif; color: #ffd98a; } .at-m h3 small { font: 600 11.5px 'Nunito', sans-serif; color: #a9bdb0; } .at-m h3 button { margin-left: auto !important; padding: 3px 14px; border-radius: 11px; border: 1px solid rgba(217,170,72,.5); background: rgba(0,0,0,.3); font: 800 12px 'Nunito', sans-serif; }
    #autowin.at .at-m h3 button { font-family: 'Nunito', sans-serif; }
    .at-bx { flex: 1; min-height: 0; overflow-y: auto; -webkit-overflow-scrolling: touch; display: grid; grid-template-columns: repeat(auto-fill, minmax(112px, 1fr)); gap: 9px; align-content: start; padding: 2px; } .at-c { position: relative; display: flex; flex-direction: column; align-items: center; gap: 1px; padding: 0 5px 7px; border-radius: 13px; border: 1.5px solid rgba(255,255,255,.12); background: rgba(0,0,0,.34); overflow: hidden; opacity: .72; } .at-c img { width: calc(100% + 10px); height: 82px; object-fit: cover; object-position: 50% 22%; filter: grayscale(.75) brightness(.75); margin: 0 -5px 4px; } .at-c b { font-size: 12.5px; line-height: 1.12; text-align: center; } .at-c small { font-size: 11px; color: #a9bdb0; } .at-c em { position: absolute; right: 5px; top: 5px; padding: 0 8px; border-radius: 9px; font-style: normal; font-size: 11px; font-weight: 800; background: rgba(10,16,12,.82); color: #ffe9b0; } .at-c em.duro { background: #8e2118; color: #fff; } .at-c em.facil { background: #37464f; color: #cfe0ea; } .at-c.on { opacity: 1; border-color: #7dff9a; background: rgba(50,130,74,.3); box-shadow: 0 0 12px rgba(110,255,150,.28); } .at-c.on img { filter: none; } .at-c.on::after { content: '✔'; position: absolute; left: 6px; top: 5px; width: 20px; height: 20px; border-radius: 50%; background: #3d9a5a; color: #fff; font-size: 12px; font-weight: 800; line-height: 20px; text-align: center; } .at-c.chefe img { object-fit: contain; padding: 12px; }
    .at-sg { flex: none; display: flex; gap: 6px; } .at-sg button { flex: 1; padding: 6px 4px; border-radius: 11px; border: 1.5px solid rgba(255,255,255,.12); background: rgba(0,0,0,.32); font-weight: 800; font-size: 12.5px; line-height: 1.12; } .at-sg small { display: block; font-size: 10.5px; color: #a9bdb0; } .at-sg .on { border-color: #7dff9a; background: rgba(50,130,74,.34); }
    .at-nada { flex: 1; min-height: 0; overflow-y: auto; display: flex; flex-direction: column; gap: 7px; } .at-nada p { margin: 0; color: #cfe0d4; } .at-nada button { display: flex; align-items: center; gap: 11px; padding: 5px 12px 5px 6px; border-radius: 12px; border: 1px solid rgba(217,170,72,.42); background: rgba(0,0,0,.34); text-align: left; } .at-nada img { width: 46px; height: 46px; object-fit: cover; object-position: 50% 22%; border-radius: 9px; } .at-nada span { flex: 1; } .at-nada b { display: block; font-size: 14px; } .at-nada small { color: #ffd98a; font-size: 12px; } .at-nada i { font-style: normal; font-weight: 800; padding: 5px 17px; border-radius: 13px; background: linear-gradient(180deg, #f6cf74, #c98a2c); color: #2b1604; } .at-nada p b { display: inline; color: #ffe0a0; }
    .at-sk { display: grid; grid-template-columns: repeat(auto-fill, minmax(62px, 1fr)); gap: 7px; } .at-sk button { display: flex; flex-direction: column; align-items: center; gap: 3px; padding: 5px 2px 4px; border-radius: 11px; border: 1.5px solid rgba(255,255,255,.1); background: rgba(0,0,0,.3); opacity: .5; } .at-sk button > img, .at-sk button > span { width: 40px !important; height: 40px !important; filter: grayscale(1); border-radius: 9px; } .at-sk small { font-size: 9.5px; line-height: 1.05; text-align: center; overflow: hidden; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; line-clamp: 2; } .at-sk .on { opacity: 1; border-color: rgba(125,255,154,.65); background: rgba(50,130,74,.22); } .at-sk .on > img, .at-sk .on > span { filter: none; }
    .at-m ul { list-style: none; margin: 0; padding: 2px 10px; border-radius: 12px; background: rgba(0,0,0,.3); } .at-m li { display: flex; align-items: center; gap: 8px; padding: 6px 0; border-top: 1px solid rgba(255,255,255,.07); } .at-m li:first-child { border: 0; } .at-m li img { width: 30px; height: 30px; object-fit: contain; border-radius: 6px; } .at-m li span { flex: 1; line-height: 1.15; } .at-m li small { display: block; font-size: 11px; color: #a9bdb0; } .at-m li u { text-decoration: none; color: #ff9d8c; } .at-m li b { width: 42px; text-align: center; font-size: 15px; color: #ffe0a0; } .at-m li button { width: 32px; height: 32px; border-radius: 50%; border: 1px solid rgba(217,170,72,.55); background: rgba(0,0,0,.35); font-size: 18px; font-weight: 800; line-height: 1; padding: 0; }
    .at-b footer { flex: none; display: flex; align-items: center; gap: 14px; padding: 8px 14px 10px; background: rgba(0,0,0,.32); border-top: 1px solid rgba(217,170,72,.3); } .at-b footer span { flex: 1; font-size: 12.5px; color: #b9cabf; } .at-vivo b { color: #9af0b0; } .at-b .at-vai { min-height: 42px; padding: 6px 30px; border-radius: 13px; border: 1.5px solid #ffe6a8; background: linear-gradient(180deg, #f6cf74, #c98a2c); color: #2b1604; font: 800 16px 'Nunito', sans-serif; box-shadow: 0 4px 12px rgba(0,0,0,.4); } .at-b .at-vai.parar { border-color: #ffb4a6; background: linear-gradient(180deg, #c2473c, #7a201a); color: #fff; } .at-b .at-vai[disabled] { filter: grayscale(.9) brightness(.65); }
    .at-off { flex: 1; min-height: 0; overflow-y: auto; padding: 12px 18px; display: flex; flex-direction: column; gap: 9px; } .at-off h4 { margin: 0; font: 700 17px Cinzel, Georgia, serif; color: #ffd98a; } .at-off h4 small { font: 600 12.5px 'Nunito', sans-serif; color: #cfc6ff; } .at-off .au-off { display: flex; flex-direction: column; gap: 10px; padding: 0; border: 0; background: none; font-size: 14px; } .at-off .lj-faixa { margin: 0; padding-top: 0; height: 150px; border-radius: 14px; } .at-off .au-l { display: flex; flex-wrap: wrap; gap: 8px; } .at-off button { padding: 9px 18px; border-radius: 12px; border: 1.5px solid #a99bff; background: linear-gradient(180deg, #5b4cb8, #352a78); color: #fff; font-weight: 800; font-size: 14px; }
    @media (max-height: 520px) { .at-b header { padding: 4px 7px 4px 14px; } .at-b h2 { font-size: 17px; } .at-b nav button { padding: 4px 12px; font-size: 11.5px; } .at-b .at-x { width: 30px; height: 30px; } .at-m { grid-template-columns: minmax(0, 1fr) 352px; } .at-m section, .at-m aside { padding: 7px 10px 8px; gap: 5px; } .at-m h3 { font-size: 13.5px; } .at-m h3 small { font-size: 10.5px; } .at-bx { grid-template-columns: repeat(auto-fill, minmax(92px, 1fr)); gap: 6px; } .at-c img { height: 56px; } .at-c b { font-size: 11px; } .at-c small { font-size: 10px; } .at-c.chefe img { padding: 8px; } .at-sg button { padding: 4px 2px; font-size: 11.5px; } .at-sg small { font-size: 9.5px; } .at-sk { grid-template-columns: repeat(auto-fill, minmax(41px, 1fr)); gap: 5px; } .at-sk button > img, .at-sk button > span { width: 32px !important; height: 32px !important; } .at-sk small { display: none; } .at-sk button { padding: 4px; } .at-m li { padding: 3px 0; font-size: 12px; } .at-m li img { width: 24px; height: 24px; } .at-m li button { width: 28px; height: 28px; } .at-m li small { font-size: 10px; } .at-m li b { font-size: 13.5px; width: 38px; } .at-b footer { padding: 5px 11px 6px; } .at-b footer span { font-size: 11.5px; } .at-b .at-vai { min-height: 34px; font-size: 14px; padding: 4px 24px; } .at-off { padding: 8px 14px; } .at-off .lj-faixa { height: 100px; } .at-nada img { width: 36px; height: 36px; } }`;
  document.head.appendChild(css);
  // botão 🤖 na barra de cima
  function botao() { const m = $('menu'); if (!m || $('btn-auto')) return; const b = document.createElement('button'); b.id = 'btn-auto'; b.title = 'Caça automática'; b.textContent = '🤖'; b.onclick = () => { Audio8.sfx('click'); abrir(); }; m.insertBefore(b, $('btn-grupo') || $('btn-help')); }
  // botão redondo "AUTO" ao lado do ataque (celular); no PC fica no ☰ Mais
  function botaoToque() {
    const tb = $('touch'); if (!tb || $('t-auto')) return;                // fica ao lado do joystick (no canto direito encavalava no quadro de missões)
    const b = document.createElement('button'); b.id = 't-auto'; b.innerHTML = '<span>AUTO</span>'; b.title = 'Caça automática';
    const ir = e => { e.preventDefault(); Audio8.sfx('click'); if (on) parar('🤖 Caça automática parada.'); else abrir(); };
    b.addEventListener('pointerdown', ir); tb.appendChild(b); marcar();
  }
  setInterval(() => { botao(); botaoToque(); }, 2000); botao(); botaoToque();
  /* o grupo te puxou para outro andar (jogadores.js): o ponto de caça passa a ser aqui */
  const recentra = () => { if (on) { centro = { x: P.x, z: P.z }; P.caca = null; } };
  /* volta ao jogo depois de uma pausa (volta.js): a mesma caça, com o mesmo pedido */
  function retoma(tipos, t) { missao = null; cfg().bichos = tipos.slice(); comecar(); if (on && t && MOBDEF[t]) marcaTarefa(t); }
  return { retoma, get tarefa() { return tarefa && tarefa.t; }, get esperando() { return missao && missao.t; }, cacar, aqui, abrir, comecar, parar, recentra, _tick: tick, sessao: () => ({ kills: (P.kills || 0) - mortes0, seg: on ? (Date.now() - t0) / 1000 : 0, bichos: [...cfg().bichos] }), get on() { return on; } };
})();
