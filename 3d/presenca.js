// =====================================================================
//  Presença do mês (recompensa de login diário, como o calendário do Ragnarok)
//  - Cada dia em que você entra, recebe o prêmio do PRÓXIMO dia do calendário
//    (não precisa entrar todos os dias seguidos: dia perdido só não conta).
//  - Vale só até o fim do mês: no dia 1 começa um calendário novo, do zero.
//  - Os prêmios vão ficando melhores; nos dias 7, 14, 21 e 28 tem presente especial.
// =====================================================================
'use strict';
const Presenca = (() => {
  // [ícone, texto, função que entrega]
  const it = (id, n) => () => { P.inv[id] = (P.inv[id] || 0) + n; if (id === 'red' || id === 'blue') buildHotbar(); };
  const cr = n => () => { P.zeny += n; };
  const isca = n => () => { const ts = Object.keys(ITEMS).filter(k => k.startsWith('isca_') && MOBDEF[k.slice(5)] && !MOBDEF[k.slice(5)].boss); for (let i = 0; i < n; i++) { const k = ts[Math.floor(Math.random() * ts.length)]; P.inv[k] = (P.inv[k] || 0) + 1; log(`🪤 Veio a <b>${ITEMS[k].name}</b>.`, 'item'); } };
  const junto = (...fs) => () => fs.forEach(f => f());
  const PREMIOS = [
    ['🧪', '10 Poções Vermelhas', it('red', 10)], ['💰', '2.000 cr', cr(2000)], ['💧', '5 Poções Azuis', it('blue', 5)], ['🪰', '3 Asas de Mosca', it('asa_mosca', 3)],
    ['💰', '5.000 cr', cr(5000)], ['🦋', '2 Asas de Borboleta', it('asa_borboleta', 2)], ['🎁', 'Isca surpresa + Fragmento Dourado', junto(isca(1), it('fragmento_dourado', 1))],
    ['🧪', '20 Poções Vermelhas', it('red', 20)], ['💰', '8.000 cr', cr(8000)], ['💧', '10 Poções Azuis', it('blue', 10)], ['✴️', '1 Essência', it('essencia', 1)],
    ['💰', '10.000 cr', cr(10000)], ['🦋', '3 Asas de Borboleta', it('asa_borboleta', 3)], ['🎁', '2 Iscas surpresa + 2 Fragmentos', junto(isca(2), it('fragmento_dourado', 2))],
    ['🧪', '30 Poções Vermelhas', it('red', 30)], ['💰', '15.000 cr', cr(15000)], ['💧', '15 Poções Azuis', it('blue', 15)], ['✴️', '2 Essências', it('essencia', 2)],
    ['💰', '20.000 cr', cr(20000)], ['🦋', '5 Asas de Borboleta', it('asa_borboleta', 5)], ['🎁', '3 Iscas surpresa + 3 Fragmentos', junto(isca(3), it('fragmento_dourado', 3))],
    ['🧪', '40 Poções Vermelhas', it('red', 40)], ['💰', '25.000 cr', cr(25000)], ['💧', '20 Poções Azuis', it('blue', 20)], ['✴️', '3 Essências', it('essencia', 3)],
    ['💰', '30.000 cr', cr(30000)], ['🪰', '10 Asas de Mosca', it('asa_mosca', 10)], ['🏆', '50.000 cr + 4 Iscas surpresa + 5 Fragmentos', junto(cr(50000), isca(4), it('fragmento_dourado', 5))],
    ['🧪', '50 Poções Vermelhas', it('red', 50)], ['💧', '30 Poções Azuis', it('blue', 30)], ['💎', '60.000 cr + 5 Essências', junto(cr(60000), it('essencia', 5))],
  ];
  const MESES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
  const hoje = () => { const d = new Date(); return { mes: `${d.getFullYear()}-${d.getMonth() + 1}`, dia: `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`, nDias: new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate(), nomeMes: MESES[d.getMonth()], d };  };
  function S() {
    const h = hoje(); let s = P.presenca;
    if (!s || s.mes !== h.mes) s = P.presenca = { mes: h.mes, n: 0, ultimo: '' };      // mês novo: calendário novo
    return s;
  }
  const podeHoje = () => { const s = S(), h = hoje(); return s.ultimo !== h.dia && s.n < h.nDias; };
  function receber() {
    if (!podeHoje()) return;
    const s = S(), h = hoje(), [ic, txt, dar] = PREMIOS[s.n];
    dar(); s.n++; s.ultimo = h.dia;
    banner(`📅 PRESENÇA: DIA ${s.n}`); Audio8.sfx('level');
    log(`📅 Presença de ${h.nomeMes}, <b>dia ${s.n}</b>: você recebeu ${ic} <b>${txt}</b>!`, 'gold');
    if (typeof save === 'function') save();
    abrir(true);
  }
  /* tela nova (Rone 08/12: "uma tela que poderia ser grande e bonita está feia, com ícones horríveis"): só ícones pintados */
  const IMG = { '🧪': 'icones/red', '💧': 'icones/blue', '💰': 'ui/ic_moedas', '🪰': 'icones/asa_mosca', '🦋': 'icones/asa_borboleta', '🎁': 'ui/ic_presente', '✴️': 'icones/essencia', '🏆': 'ui/ic_trofeu', '💎': 'ui/ic_coroa' };
  const FEST_IMG = ['ui/ic_broto', 'icones/concha_rara', 'ui/ic_alambique', 'arena/estandarte_sol', 'ui/ic_lanterna', 'ui/ic_chama', 'ui/ic_presente'];
  const img = (k, px, extra = '') => `<img src="${window.GAME_BASE || ''}arte/${k}.webp" alt="" style="${px ? `width:${px}px;height:${px}px;` : ''}object-fit:contain;${extra}">`;
  function estilo() {
    if (document.getElementById('pres-css')) return; const st = document.createElement('style'); st.id = 'pres-css';
    st.textContent = `#pres{position:fixed;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;background:rgba(6,4,12,.72);font-family:Nunito,sans-serif;color:#f3e6c8}
#pres .pj{width:min(940px,96vw);max-height:94vh;overflow:auto;border-radius:16px;border:2px solid #b98a3a;background:linear-gradient(180deg,#2a1d14,#17100c);box-shadow:0 0 0 4px rgba(0,0,0,.4),0 18px 50px rgba(0,0,0,.7),inset 0 0 40px rgba(255,190,90,.08);padding:14px 16px 16px;box-sizing:border-box}
#pres h2{margin:0;font:700 22px Cinzel,Georgia,serif;color:#ffd77a;text-shadow:0 2px 0 #000;display:flex;align-items:center;gap:10px}
#pres .pt{display:flex;align-items:center;justify-content:space-between;gap:10px;border-bottom:1px solid rgba(217,170,72,.35);padding-bottom:8px;margin-bottom:10px}
#pres .px{background:rgba(0,0,0,.3);border:1px solid #b98a3a;border-radius:50%;width:34px;height:34px;color:#ffd77a;font:700 16px Nunito,sans-serif;cursor:pointer;padding:0;flex:none}
#pres .pc{display:grid;grid-template-columns:1.25fr 1fr;gap:14px}
@media (max-width:640px){#pres .pc{grid-template-columns:1fr}}
#pres .hoje{display:flex;align-items:center;gap:14px;padding:10px 12px;border-radius:12px;background:radial-gradient(circle at 15% 50%,rgba(255,200,90,.28),rgba(255,200,90,.04) 60%);border:1px solid rgba(255,207,64,.55);margin-bottom:10px}
#pres .hoje b{color:#ffd77a}#pres .hoje .tx{font-size:15px;line-height:1.35}
#pres .grade{display:grid;grid-template-columns:repeat(7,1fr);gap:5px}
#pres .d{position:relative;aspect-ratio:1/1.08;border-radius:9px;display:flex;flex-direction:column;align-items:center;justify-content:center;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1);font:800 11px Nunito,sans-serif;color:#d8c8a8}
#pres .d img{width:62%;height:62%;object-fit:contain;filter:drop-shadow(0 2px 2px rgba(0,0,0,.6))}
#pres .d.esp{border-color:#c890ff;background:rgba(160,110,255,.12)}
#pres .d.ok img{opacity:.35}#pres .d.ok:after{content:'';position:absolute;inset:18% 22% 30%;background:url(${window.GAME_BASE || ''}arte/ui/ic_selo.webp) center/contain no-repeat}
#pres .d.ag{border:2px solid #ffcf40;background:rgba(255,207,64,.25);box-shadow:0 0 12px rgba(255,207,64,.55);animation:presP 1.4s ease-in-out infinite}
@keyframes presP{50%{box-shadow:0 0 22px rgba(255,207,64,.9)}}
#pres .sem{border-radius:12px;background:rgba(0,0,0,.25);border:1px solid rgba(217,170,72,.3);padding:10px}
#pres .sem h3{margin:0 0 6px;font:700 15px Cinzel,Georgia,serif;color:#ffd77a}
#pres .f{display:flex;align-items:center;gap:9px;padding:5px 7px;border-radius:8px;font-size:13px}
#pres .f img{width:30px;height:30px;object-fit:contain;flex:none}
#pres .f.hj{background:rgba(255,207,64,.18);border:1px solid rgba(255,207,64,.5)}
#pres .f .dia{width:62px;flex:none;font-weight:800;color:#e8c070}
#pres .bt{display:flex;gap:10px;margin-top:8px}
#pres .bt button{font:800 15px Nunito,sans-serif;border-radius:10px;padding:9px 20px;cursor:pointer;border:1px solid #b98a3a;color:#2a1a08;background:linear-gradient(#ffe08a,#d9a23a)}
#pres .bt button.sec{background:rgba(255,255,255,.08);color:#f3e6c8}
#pres small{color:#b8a888}`;
    document.head.appendChild(st);
  }
  function fechar() { const e = document.getElementById('pres'); if (e) e.remove(); dialogOpen = false; }
  function abrir(depois) {
    estilo(); fechar();
    const s = S(), h = hoje(), pode = podeHoje(), prox = PREMIOS[s.n];
    const grade = PREMIOS.slice(0, h.nDias).map(([ic, txt], i) => {
      const c = i < s.n ? 'ok' : i === s.n && pode ? 'ag' : ''; const esp = (i + 1) % 7 === 0 ? ' esp' : '';
      return `<div class="d ${c}${esp}" title="Dia ${i + 1}: ${txt}">${img(IMG[ic] || 'ui/ic_presente', 0)}<span>${i + 1}</span></div>`; }).join('');
    const msg = pode ? `Hoje é o <b>dia ${s.n + 1}</b> do seu calendário:<br><b>${prox[1]}</b>` : s.n >= h.nDias ? `Você completou o calendário de ${h.nomeMes}!` : `Você já pegou o prêmio de hoje.<br>Amanhã: <b>dia ${s.n + 1}</b> · ${prox[1]}`;
    const icHoje = pode ? IMG[prox[0]] : s.n >= h.nDias ? 'ui/ic_trofeu' : 'ui/ic_selo';
    let sem = '';
    if (typeof Festas !== 'undefined' && Festas.lista) {
      const d = new Date().getDay(), DIAS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'], [pg, N] = Festas.prog(), f = Festas.festa();
      sem = `<div class="sem"><h3>Festas da semana</h3><small>Cada dia uma vila faz festa: ache ${f.fem ? 'as' : 'os'} ${f.o} ${f.fem ? 'escondidas' : 'escondidos'}. Hoje: <b style="color:#ffd77a">${pg}/${N}</b></small>
        ${Festas.lista.map((x, i) => `<div class="f${i === d ? ' hj' : ''}">${img(FEST_IMG[i], 30)}<span class="dia">${DIAS[i]}</span><span>${x.nome}</span></div>`).join('')}${typeof Agenda !== 'undefined' ? '<div class="bt"><button class="sec" data-agenda>Ver a agenda de eventos</button></div>' : ''}</div>`;
    }
    const el = document.createElement('div'); el.id = 'pres';
    el.innerHTML = `<div class="pj"><div class="pt"><h2>${img('ui/ic_presente', 40)}Presença de ${h.nomeMes}</h2><button class="px" data-f>✕</button></div>
      <div class="pc"><div><div class="hoje">${img(icHoje, 84, 'filter:drop-shadow(0 4px 6px rgba(0,0,0,.6))')}<div class="tx">${msg}<div class="bt">${pode ? `<button data-r>Receber o dia ${s.n + 1}</button><button class="sec" data-f>Depois</button>` : `<button data-f>Fechar</button>`}</div></div></div>
      <div class="grade">${grade}</div></div>${sem}</div>
      <small style="display:block;margin-top:10px;text-align:center">Cada dia que você entra vale um prêmio (dia perdido não conta). Nos dias 7, 14, 21 e 28 tem presente especial.</small></div>`;
    document.body.appendChild(el); dialogOpen = true;
    el.addEventListener('click', e => { if (e.target === el || e.target.closest('[data-f]')) fechar(); else if (e.target.closest('[data-agenda]')) { fechar(); Agenda.abrir('semana'); } else if (e.target.closest('[data-r]')) { fechar(); receber(); } });
  }
  let mostrou = false, t = 0;
  function update(dt) {
    if (!running || mostrou) return; if (!t) t = Date.now(); if (Date.now() - t < 4000) return;                // depois de entrar no mundo, abre sozinho uma vez se tiver prêmio
    const av = document.getElementById('avisos'); if (dialogOpen || (av && !av.classList.contains('hidden') && av.style.display !== 'none')) return;   // espera o aviso de novidades fechar
    if (typeof BoasVindas !== 'undefined' && BoasVindas.chegando()) return;   /* 🎁 quem acabou de chegar abre primeiro o presente de boas-vindas */
    mostrou = true; if (podeHoje()) abrir();
  }
  return { abrir, update, podeHoje, FEST_IMG };
})();
