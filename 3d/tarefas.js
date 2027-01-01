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
    if (agora > antes) { log(`📅 <b>Tarefa completa!</b> Toque em ${Padrao.ic('btn_tarefas')} <b>Tarefas</b>, lá em cima, para pegar o prêmio.`, 'gold'); Audio8.sfx('level'); }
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
  // 📅 a janela (31/12: na moldura escura com dourado da mochila, com os ícones pintados no lugar dos emojis; ver padrao.js)
  const ic = Padrao.ic, num = Padrao.num;
  const TIPO = {
    mata: { img: 'ic_caveira', onde: () => `Qualquer mapa de caça conta. Use a ${ic('btn_auto')} caça automática para ir mais rápido.` },
    chefe: { img: 'btn_mvp', onde: () => 'Mini-chefes dos mapas, alfas, MVP e os guardiões das Catacumbas.', bt: ['btn_mvp', 'Ver chefes vivos', () => { fechar(); if (typeof MVP !== 'undefined') MVP.abrir('mini'); }] },
    masmorra: { img: 'ic_lanterna', onde: () => 'Mina, Cripta, Templo, Torre ou Abismo: chegue até o fim. As entradas ficam na Central das Masmorras, no Limiar.', bt: ['ic_galaxia', 'Ir à Central', () => { fechar(); if (typeof Central !== 'undefined' && Central.ir) Central.ir(); }] },
    dano: { img: 'ic_espadas', onde: () => 'Todo dano conta: monstros, chefes e masmorras. Chefes de vida grande enchem a barra rápido.' }
  };
  const falta = ms => { ms = Math.max(0, ms); const h = Math.floor(ms / 36e5), m = Math.floor(ms % 36e5 / 6e4); return h >= 24 ? `${Math.floor(h / 24)}d ${h % 24}h` : h ? `${h}h ${m}min` : `${m} min`; };
  const meiaNoite = () => { const d = new Date(); d.setHours(24, 0, 0, 0); return d - Date.now(); };
  const fimSemana = () => ((semana() + 1) * 7 - 3) * 864e5 - Date.now();
  const premioHtml = itens => Object.entries(itens).map(([k, q]) => k === 'xp' ? `<span class="pd-t tf-xp"><b>XP</b>${num(q)}</span>` : k === 'cr' ? `<span class="pd-t">${ic('ic_moedas')}${num(q)} cr</span>` : `<span class="pd-t">${ITEMS[k] ? icoTxt(k) : ''}<b>${q}×</b>${ITEMS[k] ? ITEMS[k].name : k}</span>`).join('');
  const acoes = {};
  function cartao(id, { img, titulo, sub, p, n, ok, pegou, premio, onde, bt, trava }) {
    if (bt) acoes['bt:' + id] = bt[2];
    return `<div class="pd-c tf-c${pegou ? ' feito' : ok ? ' pronta' : ''}${trava ? ' trava' : ''}"><div class="tf-a">${ic(img)}</div>
      <div class="tf-m"><b class="tf-t">${titulo}</b>${sub ? `<small>${sub}</small>` : ''}${n ? Padrao.barra(p, n) : ''}<div class="tf-p">${premioHtml(premio)}</div>${onde && !pegou ? `<small class="tf-o"><span>${onde()}</span></small>` : ''}</div>
      <div class="tf-d">${pegou ? `<span class="tf-ok">${ic('ic_selo')}Pego</span>` : ok ? `<button class="pd-b tf-g" data-pegar="${id}">Pegar</button>` : trava ? `<span class="tf-pc">${trava}</span>` : `<span class="tf-pc">${Math.floor(p / n * 100)}%</span>`}${bt && !pegou && !ok ? `<button class="pd-b s" data-bt="bt:${id}">${ic(bt[0])}${bt[1]}</button>` : ''}</div></div>`;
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
      if (e.target === w || e.target.closest('[data-fechar]')) { Audio8.sfx('click'); return fechar(); }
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
    const T = estado(), todas = T.dia.every(t => t.pegou), feitas = T.dia.filter(t => t.p >= t.n).length, pegos = T.dia.filter(t => t.pegou).length;
    const dia = T.dia.map((t, j) => { const D = DIA[t.i], Ti = TIPO[D.k] || {};
      return cartao('d' + j, { img: Ti.img || 'ic_mapa', titulo: D.txt(t.n), p: t.p, n: t.n, ok: t.p >= t.n, pegou: t.pegou, premio: premioDia(), onde: Ti.onde, bt: Ti.bt }); }).join('');
    const bonus = cartao('b', { img: 'ic_presente', titulo: 'Bônus do dia', sub: todas ? 'As 3 tarefas de hoje foram feitas!' : 'Pegue o prêmio das 3 tarefas de hoje para liberar.', ok: todas, pegou: T.bonus, premio: premioBonus(), trava: todas ? '' : `${pegos} de 3` });
    const S = SEMANA[T.sem.i], TS = TIPO[S.k] || {};
    const sem = cartao('s', { img: 'ic_trofeu', titulo: S.txt(T.sem.n), p: T.sem.p, n: T.sem.n, ok: T.sem.p >= T.sem.n, pegou: T.sem.pegou, premio: premioSem(), onde: TS.onde, bt: TS.bt });
    const pr = prontas();
    /* o anel do dia: três arcos, um por tarefa, que enchem com o que já foi feito */
    const anel = `<svg viewBox="0 0 120 120">${T.dia.map((t, i) => { const L = 2 * Math.PI * 50, a = L / 3 - 9, k = Math.min(1, t.p / t.n), r = `transform="rotate(${-90 + i * 120 + 5.2} 60 60)"`; return `<circle cx="60" cy="60" r="50" ${r} stroke="rgba(255,220,160,.16)" stroke-dasharray="${a} ${L}"/>${k > .01 ? `<circle cx="60" cy="60" r="50" ${r} stroke="${k >= 1 ? '#6fd382' : '#f2c25a'}" stroke-dasharray="${(a * k).toFixed(1)} ${L}"/>` : ''}`; }).join('')}</svg>`;
    Padrao.janela(w, { icone: 'btn_tarefas', titulo: 'Tarefas', classe: 'tf-m0', topo: pr ? `<span class="tf-av">${ic('ic_presente')}${pr} prêmio${pr > 1 ? 's' : ''} para pegar</span>` : '', corpo: [
      ['tf-l pd-r', `<div class="tf-an">${anel}<div><b>${feitas}/3</b><small>hoje</small></div></div>
        <p class="tf-ex">Três por dia, iguais para todo mundo, e uma por semana. As três do dia liberam o <b>bônus</b>.</p>
        <div class="tf-h">${ic('ic_lua')}<span><small>Novas do dia em</small><b>${falta(meiaNoite())}</b></span></div>
        <div class="tf-h">${ic('ic_relogio')}<span><small>A da semana muda em</small><b>${falta(fimSemana())}</b></span></div>
        <button class="tf-tr" data-trajes>${ic('inv_roupas')}<span><b>Trajes de classe</b><small>missões de visual</small></span></button>`],
      ['tf-r pd-r', `${Padrao.faixa('ic_faisca', 'Tarefas de hoje', `${feitas} de 3 feitas`)}${dia}${bonus}${Padrao.faixa('ic_trofeu', 'Tarefa da semana', T.sem.pegou ? 'feita' : T.sem.p >= T.sem.n ? 'pronta' : '')}${sem}`]] });
  }
  function painel() {
    const w = janela(); if (typeof fecharJanelas === 'function') fecharJanelas('tarefaswin'); w.classList.remove('hidden'); desenhar(); w.querySelector('.tf-r').scrollTop = 0;
    clearInterval(relogio); relogio = setInterval(() => { if (w.classList.contains('hidden')) { clearInterval(relogio); relogio = null; } else desenhar(); }, 1000);
  }
  const css = document.createElement('style'); css.textContent = `
    .tf-m0 { display: grid; grid-template-columns: 268px minmax(0, 1fr); }
    .tf-l { display: flex; flex-direction: column; gap: 10px; padding: 16px 14px; border-right: 1px solid rgba(217,170,72,.3); background: radial-gradient(80% 40% at 50% 20%, rgba(150,96,190,.26), transparent 75%); } .tf-l > * { flex: none; }
    .tf-an { position: relative; width: 158px; height: 158px; margin: 2px auto 0; } .tf-an svg { width: 100%; height: 100%; display: block; } .tf-an circle { fill: none; stroke-width: 9; stroke-linecap: round; } .tf-an > div { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; } .tf-an b { font: 800 40px/1 Cinzel, Georgia, serif; color: #ffe0a0; text-shadow: 0 2px 6px #000; } .tf-an small { font-size: 13px; font-weight: 700; }
    .tf-ex { text-align: center; font-size: 12.5px; line-height: 1.38; color: #cbbfd8; } .tf-ex b { color: #ffe0a0; }
    .tf-h, .tf-tr { display: flex; align-items: center; gap: 10px; padding: 7px 11px 7px 8px; border-radius: 12px; background: rgba(0,0,0,.3); border: 1px solid rgba(255,255,255,.08); text-align: left; } .tf-h .pd-i, .tf-tr .pd-i { width: 34px; height: 34px; border-radius: 8px; } .tf-h span, .tf-tr span { min-width: 0; } .tf-h small, .tf-h b, .tf-tr small, .tf-tr b { display: block; line-height: 1.2; } .tf-h b { font-size: 16px; color: #ffe6ac; }
    .tf-tr { width: 100%; margin-top: auto !important; border: 1.5px solid #b98a3a; background: linear-gradient(180deg, rgba(122,84,150,.5), rgba(58,36,78,.6)); } .tf-tr b { font-size: 14px; color: #ffe0a0; }
    .tf-r { display: flex; flex-direction: column; gap: 9px; padding: 0 14px 14px; } .tf-r > * { flex: none; } .tf-r .pd-f { margin: 0 -2px; } .tf-r .pd-f:first-child { margin-top: 12px; top: 0; }
    .tf-c { display: flex; align-items: center; gap: 13px; padding: 10px 13px 10px 10px; } .tf-a { flex: none; width: 66px; height: 66px; padding: 3px; border-radius: 13px; border: 1.5px solid rgba(217,170,72,.55); background: radial-gradient(circle at 50% 38%, rgba(255,255,255,.09), rgba(0,0,0,.45)); } .tf-a .pd-i { width: 100%; height: 100%; border-radius: 9px; display: block; }
    .tf-m { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 5px; } .tf-t { font-size: 15.5px; line-height: 1.15; color: #fff; } .tf-p { display: flex; flex-wrap: wrap; gap: 5px; } .tf-p b { color: #ffe0a0; } .tf-p .tf-xp { padding-left: 9px; } .tf-p .tf-xp b { color: #9ad8ff; } .tf-o { display: flex; align-items: center; gap: 5px; } .tf-o .pd-i { width: 17px; height: 17px; } .tf-o span .pd-i { margin: 0 1px; }
    .tf-d { flex: none; min-width: 108px; display: flex; flex-direction: column; align-items: center; gap: 7px; } .tf-pc { font: 800 21px/1 Cinzel, Georgia, serif; color: #ffe0a0; white-space: nowrap; } .tf-ok { display: inline-flex; align-items: center; gap: 6px; font-weight: 800; font-size: 14px; color: #8fe39a; } .tf-ok .pd-i { width: 25px; height: 25px; }
    .tf-c.pronta { border-color: #ffd97a; background: linear-gradient(90deg, rgba(150,98,30,.62), rgba(60,34,30,.6)); box-shadow: 0 0 14px rgba(255,200,90,.32); } .tf-c.feito { background: rgba(0,0,0,.26); border-color: rgba(111,211,130,.26); } .tf-c.feito .tf-a, .tf-c.feito .tf-m { opacity: .62; } .tf-c.trava .tf-a { filter: grayscale(.7) brightness(.75); } .tf-c.trava .tf-pc { font-size: 17px; color: #cbbfd8; } .tf-g { min-width: 104px; animation: tfPega 1.5s ease-in-out infinite; } @keyframes tfPega { 50% { box-shadow: 0 0 18px rgba(255,214,120,.8); } }
    .tf-av { display: inline-flex; align-items: center; gap: 6px; padding: 3px 13px 3px 5px; border-radius: 15px; font-weight: 800; color: #2b1604; background: linear-gradient(180deg, #f6cf74, #c98a2c); white-space: nowrap; } .tf-av .pd-i { width: 24px; height: 24px; }
    @media (max-height: 520px) { .tf-m0 { grid-template-columns: 190px minmax(0, 1fr); } .tf-l { padding: 8px 9px; gap: 6px; } .tf-an { width: 92px; height: 92px; margin: 0 auto; } .tf-an b { font-size: 23px; } .tf-an small { font-size: 10.5px; } .tf-ex { font-size: 11px; line-height: 1.28; } .tf-h, .tf-tr { padding: 4px 8px 4px 5px; gap: 7px; border-radius: 10px; } .tf-h .pd-i, .tf-tr .pd-i { width: 27px; height: 27px; } .tf-h b { font-size: 13.5px; } .tf-tr b { font-size: 12.5px; } .tf-h small, .tf-tr small { font-size: 10.5px; }
      .tf-r { padding: 0 9px 9px; gap: 6px; } .tf-r .pd-f:first-child { margin-top: 7px; } .tf-c { padding: 6px 9px 6px 7px; gap: 9px; border-radius: 11px; } .tf-a { width: 48px; height: 48px; padding: 2px; border-radius: 10px; } .tf-t { font-size: 13.5px; } .tf-m { gap: 4px; } .tf-p { gap: 4px; } .tf-d { min-width: 88px; gap: 5px; } .tf-pc { font-size: 17px; } .tf-c.trava .tf-pc { font-size: 14px; } .tf-ok { font-size: 12.5px; } .tf-ok .pd-i { width: 20px; height: 20px; } .tf-g { min-width: 84px; } }
    @media (max-width: 640px) { .tf-m0 { grid-template-columns: minmax(0, 1fr); grid-template-rows: auto minmax(0, 1fr); } .tf-l { display: grid; grid-template-columns: 84px minmax(0, 1fr) minmax(0, 1fr); gap: 7px; padding: 10px; border-right: 0; border-bottom: 1px solid rgba(217,170,72,.3); overflow: visible; } .tf-ex { display: none; } .tf-an { width: 84px; height: 84px; margin: 0; grid-row: 1 / 3; } .tf-an b { font-size: 22px; } .tf-an small { font-size: 10.5px; } .tf-h { padding: 4px 7px 4px 5px; gap: 6px; } .tf-h .pd-i, .tf-tr .pd-i { width: 25px; height: 25px; } .tf-h small { font-size: 10.5px; } .tf-h b { font-size: 13px; } .tf-tr { grid-column: 2 / 4; margin: 0 !important; padding: 4px 8px; }
      .tf-r { padding: 0 10px 12px; } .tf-r .pd-f:first-child { margin-top: 10px; } .tf-c { flex-wrap: wrap; align-items: flex-start; gap: 9px; padding: 9px; } .tf-a { width: 50px; height: 50px; } .tf-m { flex: 1 1 calc(100% - 70px); } .tf-d { flex: 1 1 100%; flex-direction: row; justify-content: space-between; min-width: 0; } .tf-d .pd-b { min-height: 40px; } .tf-g { flex: 1; } }`;
  document.head.appendChild(css);

  function init() {
    if ($('btn-tarefas')) return;
    const b = document.createElement('button'); b.id = 'btn-tarefas'; b.title = 'Tarefas do dia'; b.textContent = '📅'; b.onclick = () => { Audio8.sfx('click'); painel(); };
    $('menu').insertBefore(b, $('btn-masmorras') || $('btn-help'));
    estado(); marcar(); setInterval(() => { if (running) { estado(); marcar(); } }, 30000);
  }
  /* as tarefas de hoje e da semana de um tipo que ainda faltam: a janela dos chefes mostra (chefes_uso.js) */
  const abertas = k => { const T = estado(); return [...T.dia.map(t => ({ D: DIA[t.i], t, q: 'Tarefa do dia' })), { D: SEMANA[T.sem.i], t: T.sem, q: 'Tarefa da semana' }].filter(o => o.D.k === k && o.t.p < o.t.n).map(o => ({ txt: o.D.txt(o.t.n), quem: o.q, tem: o.t.p, n: o.t.n })); };
  return { evento, painel, init, prontas, abertas };
})();
