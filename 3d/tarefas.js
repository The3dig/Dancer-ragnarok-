// =====================================================================
//  📅 Tarefas do dia e da semana (ideia do Rone: motivo para entrar todo dia,
//  mesmo com pouco tempo). 3 tarefas por dia e 1 por semana, sorteadas pela
//  data (todo mundo tem as mesmas). Completou: toque no 📅 e pegue o prêmio.
// =====================================================================
'use strict';
const Tarefas = (() => {
  const lv = () => Math.max(1, P.lv || 1);
  // tipos: mata (qualquer monstro), chefe (chefe/alfa/mini), masmorra (Mina, Cripta, Templo, Torre ou Abismo concluídos), dano
  const DIA = [
    { k: 'mata', n: () => 40, txt: n => `Derrote ${n} monstros` },
    { k: 'chefe', n: () => 3, txt: n => `Derrote ${n} chefes, alfas ou guardiões` },
    { k: 'masmorra', n: () => 1, txt: () => 'Conclua 1 masmorra (Mina, Cripta, Templo, Torre ou Abismo)' },
    { k: 'dano', n: () => Math.round(lv() * 1500 / 1000) * 1000, txt: n => `Cause ${n.toLocaleString('pt-BR')} de dano` },
    { k: 'mata', n: () => 70, txt: n => `Derrote ${n} monstros` },
  ];
  const SEMANA = [
    { k: 'mata', n: () => 400, txt: n => `Derrote ${n} monstros nesta semana` },
    { k: 'masmorra', n: () => 5, txt: n => `Conclua ${n} masmorras nesta semana` },
    { k: 'dano', n: () => Math.round(lv() * 20000 / 10000) * 10000, txt: n => `Cause ${n.toLocaleString('pt-BR')} de dano nesta semana` },
    { k: 'chefe', n: () => 20, txt: n => `Derrote ${n} chefes, alfas ou guardiões nesta semana` },
  ];
  const hoje = () => new Date().toLocaleDateString('pt-BR');
  const semana = () => Math.floor((Date.now() / 864e5 + 3) / 7);
  const hash = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; return h; };
  function estado() {
    const T = P.tarefas = P.tarefas || {};
    if (T.d !== hoje()) {                                                 // dia novo: 3 tarefas sorteadas pela data
      const h = hash(hoje()), idx = [0, 1, 2, 3, 4].sort((a, b) => hash(h + ':' + a) - hash(h + ':' + b)).slice(0, 3);
      T.d = hoje(); T.dia = idx.map(i => ({ i, n: DIA[i].n(), p: 0, pegou: false })); T.bonus = false;
    }
    if (T.w !== semana()) { const i = hash('s' + semana()) % SEMANA.length; T.w = semana(); T.sem = { i, n: SEMANA[i].n(), p: 0, pegou: false }; }
    return T;
  }
  function evento(k, v = 1) {
    if (typeof Faccoes !== 'undefined' && P && running) Faccoes.evento(k, v);   /* ⚖️ pontos para o lado do herói */
    if (!P || !running) return;
    const T = estado(), antes = prontas();
    for (const t of T.dia) if (DIA[t.i].k === k && t.p < t.n) t.p = Math.min(t.n, t.p + v);
    if (SEMANA[T.sem.i].k === k && T.sem.p < T.sem.n) T.sem.p = Math.min(T.sem.n, T.sem.p + v);
    const agora = prontas();
    if (agora > antes) { log(`📅 <b>Tarefa completa!</b> Toque no 📅 lá em cima para pegar o prêmio.`, 'gold'); Audio8.sfx('level'); }
    marcar();
  }
  const prontas = () => { const T = P.tarefas; if (!T || !T.dia) return 0; return T.dia.filter(t => t.p >= t.n && !t.pegou).length + (T.sem && T.sem.p >= T.sem.n && !T.sem.pegou ? 1 : 0) + (T.dia.every(t => t.pegou) && !T.bonus ? 1 : 0); };
  function marcar() { const b = $('btn-tarefas'); if (b) b.classList.toggle('alert', prontas() > 0); }
  function dar(itens) {
    const partes = [];
    for (const [k, q] of Object.entries(itens)) {
      if (k === 'cr') { P.zeny += q; partes.push(`${q.toLocaleString('pt-BR')} cr`); }
      else if (k === 'xp') { gainXp(q); partes.push(`${q.toLocaleString('pt-BR')} XP`); }
      else { P.inv[k] = (P.inv[k] || 0) + q; partes.push(`${q} ${ITEMS[k] ? icoTxt(k) + ' ' + ITEMS[k].name : k}`); }
    }
    Audio8.sfx('coin'); log(`🎁 Prêmio da tarefa: ${partes.join(', ')}.`, 'gold'); if (typeof buildHotbar === 'function') buildHotbar(); try { save(); } catch (e) { }
  }
  const xpBase = () => Math.round((typeof xpNeed === 'function' ? xpNeed(lv()) : 1000) * 0.04);
  const premioDia = () => ({ xp: xpBase(), cr: 300 * lv(), red: 5, blue: 3 });
  const premioBonus = () => ({ xp: xpBase() * 2, frag_cisma: 2, frag_carta: 4, ...(lv() >= 100 ? { brasa_ancestral: 1 } : {}), cr: 600 * lv() });
  const premioSem = () => ({ xp: xpBase() * 6, frag_cisma: 6, nucleo_abismo: 2, frag_carta: 12, selo_forja: 1, ...(lv() >= 100 ? { brasa_ancestral: 4 } : {}), cr: 3000 * lv() });
  // 📅 tela grande (pedido do Rone 04/12: "pode ser grande, tamanho da página, com mais informações")
  const TIPO = {
    mata: { img: 'ic_caveira', onde: 'Qualquer mapa de caça conta. Use a 🤖 caça automática para ir mais rápido.' },
    chefe: { img: 'btn_mvp', onde: 'Mini-chefes dos mapas, alfas, MVP e os guardiões das Catacumbas. Veja quem está vivo no painel 👑.', bt: ['👑 Ver chefes vivos', () => { fechar(); if (typeof MVP !== 'undefined') MVP.abrir('mini'); }] },
    masmorra: { img: 'ic_lanterna', onde: 'Mina, Cripta, Templo, Torre ou Abismo: chegue até o fim. As entradas ficam na Central das Masmorras, no Limiar.', bt: ['🌀 Ir à Central', () => { fechar(); if (typeof Central !== 'undefined' && Central.ir) Central.ir(); }] },
    dano: { img: 'btn_pvp', onde: 'Todo dano conta: monstros, chefes e masmorras. Chefes de vida grande enchem a barra rápido.' }
  };
  const ui = n => `<img class="tf-ic" src="${(window.GAME_BASE || '')}arte/ui/${n}.webp" alt="">`;
  const num = n => Number(n).toLocaleString('pt-BR');
  const falta = ms => { ms = Math.max(0, ms); const h = Math.floor(ms / 36e5), m = Math.floor(ms % 36e5 / 6e4); return h >= 24 ? `${Math.floor(h / 24)}d ${h % 24}h` : h ? `${h}h ${m}min` : `${m} min`; };
  const meiaNoite = () => { const d = new Date(); d.setHours(24, 0, 0, 0); return d - Date.now(); };
  const fimSemana = () => ((semana() + 1) * 7 - 3) * 864e5 - Date.now();
  function premioHtml(itens) {
    return Object.entries(itens).map(([k, q]) => k === 'xp' ? `<span class="tf-pr"><b>XP</b> ${num(q)}</span>` : k === 'cr' ? `<span class="tf-pr">🪙 ${num(q)} cr</span>`
      : `<span class="tf-pr" title="${ITEMS[k] ? ITEMS[k].name : k}">${ITEMS[k] ? icoTxt(k) : '•'} ${q}× <small>${ITEMS[k] ? ITEMS[k].name : k}</small></span>`).join('');
  }
  const acoes = {};
  function cartao(id, { img, titulo, sub, p, n, ok, pegou, premio, onde, bt, trava }) {
    const pc = n ? Math.min(100, p / n * 100) : (ok ? 100 : 0);
    if (bt) acoes['bt:' + id] = bt[1];
    return `<div class="tf-card${pegou ? ' feito' : ok ? ' pronta' : ''}${trava ? ' trava' : ''}">
      <div class="tf-esq">${ui(img)}</div>
      <div class="tf-meio"><b class="tf-t">${titulo}</b>${sub ? `<small class="tf-sub">${sub}</small>` : ''}
        ${n ? `<div class="tf-bar"><i style="width:${pc}%"></i><span>${num(Math.min(p, n))} / ${num(n)}</span></div>` : ''}
        <div class="tf-prs"><small>Prêmio:</small> ${premioHtml(premio)}</div>
        ${onde ? `<small class="tf-onde">📍 ${onde}</small>` : ''}</div>
      <div class="tf-dir">${pegou ? '<span class="tf-ok">✅ Pego</span>' : ok ? `<button class="tf-pegar" data-pegar="${id}">🎁 Pegar</button>` : trava ? '<span class="tf-lk">🔒</span>' : `<span class="tf-pc">${Math.floor(pc)}%</span>`}
        ${bt && !pegou && !ok ? `<button class="tf-bt" data-bt="bt:${id}">${bt[0]}</button>` : ''}</div></div>`;
  }
  function pegar(id) {
    const T = estado();
    if (id.startsWith('d')) { const t = T.dia[+id.slice(1)]; if (t && t.p >= t.n && !t.pegou) { t.pegou = true; dar(premioDia()); } }
    else if (id === 'b') { if (T.dia.every(t => t.pegou) && !T.bonus) { T.bonus = true; dar(premioBonus()); } }
    else if (id === 's') { if (T.sem.p >= T.sem.n && !T.sem.pegou) { T.sem.pegou = true; dar(premioSem()); } }
    marcar(); desenhar();
  }
  function janela() {
    let w = document.getElementById('tarefaswin'); if (w) return w;
    w = document.createElement('div'); w.id = 'tarefaswin'; w.className = 'hidden'; document.body.appendChild(w);
    w.addEventListener('click', e => {
      const pg = e.target.closest('[data-pegar]'), bt = e.target.closest('[data-bt]');
      if (e.target.closest('[data-fechar]')) { Audio8.sfx('click'); return fechar(); }
      if (pg) return pegar(pg.dataset.pegar);
      if (bt && acoes[bt.dataset.bt]) { Audio8.sfx('click'); return acoes[bt.dataset.bt](); }
      if (e.target.closest('[data-trajes]')) { Audio8.sfx('click'); fechar(); if (typeof Trajes !== 'undefined') Trajes.painel(); }
    });
    if (typeof JANELAS !== 'undefined' && !JANELAS.includes('tarefaswin')) JANELAS.push('tarefaswin');
    return w;
  }
  let relogio = null;
  function fechar() { const w = document.getElementById('tarefaswin'); if (w) w.classList.add('hidden'); clearInterval(relogio); relogio = null; }
  function desenhar() {
    const w = janela(); if (w.classList.contains('hidden')) return;
    const T = estado(), todas = T.dia.every(t => t.pegou), feitas = T.dia.filter(t => t.p >= t.n).length;
    const dia = T.dia.map((t, j) => { const D = DIA[t.i], Ti = TIPO[D.k] || {};
      return cartao('d' + j, { img: Ti.img || 'ic_mapa', titulo: D.txt(t.n), p: t.p, n: t.n, ok: t.p >= t.n, pegou: t.pegou, premio: premioDia(), onde: Ti.onde, bt: Ti.bt }); }).join('');
    const bonus = cartao('b', { img: 'ic_presente', titulo: 'Bônus do dia', sub: todas ? 'As 3 tarefas de hoje foram feitas!' : `Pegue o prêmio das 3 tarefas de hoje para liberar (${T.dia.filter(t => t.pegou).length}/3).`, ok: todas, pegou: T.bonus, premio: premioBonus(), trava: !todas });
    const S = SEMANA[T.sem.i], TS = TIPO[S.k] || {};
    const sem = cartao('s', { img: 'ic_trofeu', titulo: S.txt(T.sem.n), p: T.sem.p, n: T.sem.n, ok: T.sem.p >= T.sem.n, pegou: T.sem.pegou, premio: premioSem(), onde: TS.onde, bt: TS.bt });
    const pr = prontas();
    const html = `<div class="mv-topo"><b>${ui('ic_sino')} Tarefas</b><small>3 tarefas por dia (todo mundo tem as mesmas) e 1 por semana. Fazendo as 3 do dia, ganha o <b>bônus</b>.</small><button class="x" data-fechar>✕</button></div>
      <div class="tf-corpo">
        <aside class="tf-lado">
          <div class="tf-box"><small>Hoje</small><b class="tf-grande">${feitas}/3</b><small>feitas</small></div>
          <div class="tf-box"><small>Novas tarefas do dia em</small><b>${falta(meiaNoite())}</b><small>(meia-noite)</small></div>
          <div class="tf-box"><small>Tarefa da semana muda em</small><b>${falta(fimSemana())}</b><small>(segunda-feira)</small></div>
          ${pr ? `<div class="tf-box tf-alerta">🎁 <b>${pr}</b> prêmio${pr > 1 ? 's' : ''} para pegar</div>` : ''}
          <button class="tf-trajes" data-trajes>👘 Trajes de classe<small>missões de visual</small></button>
        </aside>
        <section class="tf-lista"><h4>☀️ Tarefas de hoje</h4>${dia}${bonus}<h4>🗓️ Tarefa da semana</h4>${sem}</section>
      </div>`;
    if (w.dataset.h === html) return; const ls = w.querySelector('.tf-lista'), sc = ls ? ls.scrollTop : 0;
    w.innerHTML = html; w.dataset.h = html; const l2 = w.querySelector('.tf-lista'); if (l2) l2.scrollTop = sc;
  }
  function painel() {
    const w = janela(); if (typeof fecharJanelas === 'function') fecharJanelas('tarefaswin'); w.classList.remove('hidden'); delete w.dataset.h; desenhar();
    clearInterval(relogio); relogio = setInterval(() => { if (w.classList.contains('hidden')) { clearInterval(relogio); relogio = null; } else desenhar(); }, 1000);
  }
  function init() {
    if ($('btn-tarefas')) return;
    const b = document.createElement('button'); b.id = 'btn-tarefas'; b.title = 'Tarefas do dia'; b.textContent = '📅'; b.onclick = () => { Audio8.sfx('click'); painel(); };
    $('menu').insertBefore(b, $('btn-masmorras') || $('btn-help'));
    estado(); marcar(); setInterval(() => { if (running) { estado(); marcar(); } }, 30000);
  }
  return { evento, painel, init, prontas };
})();
