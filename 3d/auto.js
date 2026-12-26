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
  const cfg = () => { const c = (P.autoCfg = P.autoCfg || { bichos: [], skills: [], hp: 50, sp: 30, parar: 20 }); if (!c.raio) c.raio = RAIO; return c; };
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
    for (const m of mobs) if (!m.dead && !m.isPeer && !meuProtetor(m) && Math.hypot(m.x - P.x, m.z - P.z) < Math.max(45, (P.autoCfg && P.autoCfg.raio) || 0)) { c[m.type] = c[m.type] || { n: 0, d: m.d }; c[m.type].n++; }
    return c;
  };

  // ---------------- janela de configuração
  function abrir() {
    if (!win) {
      win = document.createElement('div'); win.id = 'autowin'; win.className = 'win hidden'; $('hud').appendChild(win);
      win.addEventListener('click', e => {
        const t = e.target.closest('[data-a]'); if (!t) return; Audio8.sfx('click'); const C = cfg(), a = t.dataset.a, v = t.dataset.v;
        if (a === 'x') { win.classList.add('hidden'); return; }
        if (a === 'bicho') { const k = C.bichos.indexOf(v); if (k >= 0) C.bichos.splice(k, 1); else C.bichos.push(v); }
        if (a === 'skill') { const k = C.skills.indexOf(v); if (k >= 0) C.skills.splice(k, 1); else C.skills.push(v); }
        if (a === 'hp' || a === 'sp' || a === 'parar' || a === 'cura') C[a] = Math.max(0, Math.min(90, (C[a] ?? 50) + (+v)));
        if (a === 'raio') C.raio = Math.max(10, Math.min(200, C.raio + (+v)));
        if (a === 'chefes') C.chefes = !C.chefes;
        if (a === 'todos') C.bichos = Object.keys(pertoTipos());
        if (a === 'ir') { win.classList.add('hidden'); comecar(); return; }
        if (a === 'parar_ja') { parar('🤖 Caça automática parada.'); }
        if (typeof Offline !== 'undefined' && Offline.acaoAuto(a, v) && win.classList.contains('hidden')) return;
        render();
      });
    }
    if (dialogOpen) closeDialog();
    render(); win.classList.remove('hidden');
  }
  function render() {
    const C = cfg(), perto = pertoTipos(); if (!on) C.bichos = C.bichos.filter(t => perto[t]);   // só os bichos daqui (nada de bicho de outro mapa)
    const tipos = [...new Set([...Object.keys(perto), ...C.bichos.filter(t => MOBDEF[t])])].sort((a, b) => MOBDEF[a].lv - MOBDEF[b].lv);
    const sk = ativas(), hpP = pocao('hp'), spP = pocao('sp');
    const btn = (a, v, txt, on2) => `<button data-a="${a}" data-v="${v}" class="${on2 ? 'on' : ''}">${txt}</button>`;
    const rolou = win.scrollTop, lb = win.querySelector('.au-bichos'), rolouB = lb ? lb.scrollTop : 0;
    win.innerHTML = `<div class="wt">🤖 Caça automática<span class="x" data-a="x">×</span></div><div class="au-b">
      ${on ? `<div class="au-st">▶️ Caçando… <b>${P.kills - mortes0}</b> abatidos em ${Math.floor((Date.now() - t0) / 60000)} min ${btn('parar_ja', '', '⏹ Parar', false)}</div>` : ''}
      <h4>1. Até onde ele vai</h4>
      <div class="au-p">📏 Caçar até ${btn('raio', -10, '−', false)} <b>${C.raio} m</b> ${btn('raio', 10, '+', false)} de onde você começar <small>(perto: fica no lugar · longe: anda pelo mapa)</small></div>
      <h4>2. Quais bichos <small>(os que estão por perto)</small> ${tipos.length ? btn('todos', '', 'todos', false) : ''}</h4>
      <div class="au-l au-bichos">${tipos.length ? tipos.map(t => btn('bicho', t, `${MOBDEF[t].name} <small>Nv ${MOBDEF[t].lv}${perto[t] ? ' · ' + perto[t].n : ''}</small>`, C.bichos.includes(t))).join('') : '<small>Nenhum bicho por perto. Vá até o mapa de caça e abra de novo.</small>'}</div>
      <div class="au-p">${btn('chefes', '', `${typeof uiIc === 'function' ? uiIc('ic_coroa', 'bs-ic') : '👑'} Atacar chefes ${C.chefes ? 'ligado' : 'desligado'}`, C.chefes)} <small>chefes, MVP, guardiões e chefes do mundo que aparecerem até ${C.raio} m${C.chefes ? '. Ele vai neles primeiro: leve poção.' : ''}</small></div>
      <h4>3. Habilidades que ele usa <small>(as marcadas, sempre que puder)</small></h4>
      <div class="au-l">${sk.length ? sk.map(({ s }) => btn('skill', s.id, `${s.icon} ${s.name}`, C.skills.includes(s.id))).join('') : '<small>Nenhuma habilidade aprendida ainda.</small>'}</div>
      <h4>4. Poções</h4>
      <div class="au-p">❤️ Tomar poção de vida abaixo de ${btn('hp', -10, '−', false)} <b>${C.hp}%</b> ${btn('hp', 10, '+', false)} <small>${hpP ? `usa ${ITEMS[hpP].ic} ${ITEMS[hpP].name} (${P.inv[hpP]})` : '⚠️ sem poção de vida!'}</small></div>
      <div class="au-p">💧 Tomar poção de SP abaixo de ${btn('sp', -10, '−', false)} <b>${C.sp}%</b> ${btn('sp', 10, '+', false)} <small>${spP ? `usa ${ITEMS[spP].ic} ${ITEMS[spP].name} (${P.inv[spP]})` : 'sem poção de SP'}</small></div>
      <div class="au-p">💚 Usar <b>habilidade de cura</b> abaixo de ${btn('cura', -10, '−', false)} <b>${C.cura ?? 50}%</b> ${btn('cura', 10, '+', false)} <small>${curas().length ? curas().map(({ s }) => s.icon + ' ' + s.name).join(', ') : 'você ainda não tem habilidade de cura'}${(C.cura ?? 50) === 0 ? ' · desligado' : ''}</small></div>
      <div class="au-p">🛑 Parar se a vida ficar abaixo de ${btn('parar', -5, '−', false)} <b>${C.parar}%</b> ${btn('parar', 5, '+', false)} <small>sem poção de vida</small></div>
      <p class="au-dica"><small>Ele caça até ${C.raio} m de onde você começar e se defende de quem atacar. Mexa o personagem para parar. A cura de habilidade (se marcada) é usada quando a vida cai.</small></p>
      ${on ? '' : btn('ir', '', '▶️ Começar a caçar aqui', false)}
      ${typeof Offline !== 'undefined' ? Offline.htmlAuto(btn) : ''}</div>`;
    win.scrollTop = rolou; { const l2 = win.querySelector('.au-bichos'); if (l2) l2.scrollTop = rolouB; }
  }

  // ---------------- caçando
  function comecar() {
    const C = cfg();
    if (P.dead) return;
    { const perto = pertoTipos(); C.bichos = C.bichos.filter(t => perto[t]); }
    if (!C.bichos.length && !C.chefes) { log('🤖 Escolha pelo menos um bicho (ou ligue Atacar chefes) para caçar.', 'bad'); Audio8.sfx('miss'); abrir(); return; }
    if (typeof naCidadeXZ === 'function' ? naCidadeXZ(P.x, P.z) : (ZONES[zoneOf(P.x, P.z)] || {}).town) {   /* na Praia só a vila conta como cidade (antes a praia inteira: 'na cidade não tem o que caçar') */ log('🤖 Na cidade não tem o que caçar: vá até um mapa de caça.', 'bad'); Audio8.sfx('miss'); return; }
    if (typeof autoStop === 'function' && typeof AUTO !== 'undefined' && AUTO.on) autoStop('');
    on = true; centro = { x: P.x, z: P.z }; mortes0 = P.kills || 0; t0 = Date.now(); P.caca = null;
    log(`🤖 <b>Caça automática</b> ligada: ${[...C.bichos.map(t => MOBDEF[t].name), ...(C.chefes ? ['chefes que aparecerem'] : [])].join(', ')}. Mexa o personagem para parar.`, 'gold'); marcar();
  }
  function parar(msg) {
    if (!on) return; on = false; P.caca = null; centro = null; marcar();
    // parou: zera a escolha dos bichos e esquece o ponto de caça (pedido do Rone: a Ludi foi para a Floresta e o
    // personagem saiu andando atrás dos bichos do deserto, da caçada anterior, e travou no caminho)
    cfg().bichos = []; if (P.qGo && P.qGo.name === 'o ponto de caça') P.qGo = null;
    if (msg) log(`${msg} <small>(${(P.kills || 0) - mortes0} abatidos)</small>`, 'sys');
    if (win && !win.classList.contains('hidden')) render();
  }
  function marcar() { for (const id of ['btn-auto', 't-auto']) { const b = $(id); if (b) b.classList.toggle('on', on); } }
  const mexeu = () => (typeof joy !== 'undefined' && (joy.x || joy.y)) || keys.w || keys.a || keys.s || keys.d || keys.arrowup || keys.arrowdown || (typeof Controle !== 'undefined' && (Controle.x || Controle.y));
  const segue = () => { const id = typeof Jogadores !== 'undefined' && Jogadores.seguindo; if (!id || typeof Net === 'undefined' || !Net.peers) return null; return Net.peers().find(r => r.peer === id) || null; };
  function alvo(lider) {
    const C = cfg();
    // quem está me atacando vem primeiro (mesmo que não seja da lista)
    let best = null, bd = 1e9; const cam = typeof Caminho !== 'undefined', lista = [];   /* cam: a distância que vale é a de ANDAR (rio, muro e vazio no meio contam) */
    for (const m of mobs) {
      if (typeof naCidadeXZ === 'function' && naCidadeXZ(m.x, m.z) && !m.invasor) continue;
      if (!cam && m.state !== 'chase' && m.z > -300 && P.z > -300 && typeof riverX === 'function' && !inTower(m.z) && Math.sign(m.x - riverX(m.z)) !== Math.sign(P.x - riverX(P.z))) continue;   // do outro lado do rio: não escolhe (ia até a margem e ficava parado)   // dentro da cidade não dá para bater: ficava parado do lado da Raiz na Vila de Solmira
      if (!cam && m.state !== 'chase' && typeof CAPITAL !== 'undefined' && !inTower(m.z) && !inTower(P.z)) { const den = (x, z) => x > CAPITAL.x0 && x < CAPITAL.x1 && z > CAPITAL.z0 && z < CAPITAL.z1; if (den(m.x, m.z) !== den(P.x, P.z)) continue; }   // do outro lado do muro de Solmira: não escolhe (ficava empurrando o muro)
      if ((m.desvT && time - m.desvT < 6) || (m.semDano && time - m.semDano < 30)) continue;   /* desviando ou sem tomar dano: outro bicho */
      const chefe = C.chefes && ehChefe(m);
      if (chefe && (m.invul || meuProtetor(m))) continue;                    // Verme debaixo da terra ou protetor do seu lado: espera
      if (m.dead || m.isPeer || (m.d.world && !chefe && !C.bichos.includes(m.type)) || (m.inalcancavel && time - m.inalcancavel < 30 && !(m.state === 'chase' && Math.hypot(m.x - P.x, m.z - P.z) < 4))) continue;   // não deu para chegar: tenta outro por 30 s
      const dP = Math.hypot(m.x - P.x, m.z - P.z), dC = Math.hypot(m.x - centro.x, m.z - centro.z);
      const ameaca = m.state === 'chase' && dP < 6, quero = lider ? dP < 12 && dC < 12 && (chefe || !ehChefe(m)) : (C.bichos.includes(m.type) || chefe) && dC < C.raio;   /* seguindo: qualquer bicho perto de você e de quem você segue */
      if (!ameaca && !quero) continue;
      const sc = dP - (ameaca ? 100 : 0) - (chefe ? 50 : 0); if (sc < bd) { bd = sc; best = m; } if (cam && !ameaca && !chefe) lista.push(m);
    }
    if (!cam || !best || bd < 0 || linhaLivre(P.x, P.z, best.x, best.z)) return best;
    const p = Caminho.maisPerto(P.x, P.z, lista, (lider ? 12 : C.raio) * 1.6 + 25); if (p) return p.o; best.inalcancavel = time; return null;
  }
  function tick() {
    if (!on || !running) return;
    if (P.dead) { parar('🤖 Você caiu. Caça automática parada.'); return; }
    if (mexeu()) { parar('🤖 Você assumiu o controle.'); return; }
    if (dialogOpen) return;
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
    if (P.caca && !P.caca.dead) { const m = P.caca; if (m !== tick.vg || m.hp < tick.vgHp || m.invul) { tick.vg = m; tick.vgHp = m.hp; tick.vgT = time; } else if (Math.hypot(m.x - P.x, m.z - P.z) < 6 && time - tick.vgT > 8) { m.semDano = time; P.caca = null; tick.vg = null; } }
    if (!P.caca || P.caca.dead || !mobs.includes(P.caca)) P.caca = alvo(lider);
    if (!P.caca && lider) return;                                         // sem bicho perto: o seguir continua levando
    if (!P.caca) { const d = Math.hypot(P.x - centro.x, P.z - centro.z); if (d > 4) P.qGo = { x: centro.x, z: centro.z, name: 'o ponto de caça' }; return; }
    // habilidades marcadas: buff quando não está ativo, cura quando a vida cai, ataque quando o alvo está perto
    if (time - skT > 0.35) {
      skT = time; const m = P.caca, dist = Math.hypot(m.x - P.x, m.z - P.z);
      for (const { s, i } of naOrdem()) {
        if (!C.skills.includes(s.id) || (P.cds[s.id] || 0) > 0) continue;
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
  return { abrir, comecar, parar, _tick: tick, sessao: () => ({ kills: (P.kills || 0) - mortes0, seg: on ? (Date.now() - t0) / 1000 : 0, bichos: [...cfg().bichos] }), get on() { return on; } };
})();
