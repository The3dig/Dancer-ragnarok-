// =====================================================================
//  🛤️ A JORNADA DA VALTRION (31/12): a aba Montaria do Livro (livro.js).
//  O Rone: "Por que que tem vários espaços nas montarias?" (os nove itens do ninho pareciam lugares de outras montarias) e "caminho de
//  evolução dela, [...] só evoluindo que nem no dos personagens", "quando a pessoa clicar no caminho, vai mostrar o que ele precisa fazer".
//   - Dez paradas, uma por nível, com o retrato dela em cada um (Ninho.foto). Tocar numa parada mostra o que ela pede e o botão que leva até lá.
//   - Cada parada é o item que a aba já contava: 1 = a Valtrion, 2 a 10 = o que restou de cada irmã (Ninho.T). A conta da aba e o título não mudaram.
//   - Quantidades, provas e bônus moram no ninho.js: aqui só se mostra.
//   - A última parada é mistério até a pessoa chegar: sem retrato e sem dizer o que dá. Não escrever aqui o que é.
//   - Quem ainda não tem a ave vê o caminho inteiro em "?".
//  O nome da aba é criado para o jogo, não está no livro.
// =====================================================================
'use strict';
const JornadaAve = (() => {
  if (typeof Ninho === 'undefined' || !Ninho) return null;
  const T = Ninho.T, MAX = 10, NV = 200, QTD = 1000, num = n => Math.round(n || 0).toLocaleString('pt-BR'), tenta = (f, d) => { try { const v = f(); return v == null ? d : v; } catch (e) { return d; } };
  const ID = [null, 'valtrion', ...Array.from({ length: MAX - 1 }, (_, i) => T[i + 2].item)], passoDe = id => Math.max(1, ID.indexOf(id)), nivel = () => Ninho.nivel(), tem = () => nivel() > 0, cor = k => '#' + (Ninho.PAL[k].luz).toString(16).padStart(6, '0');
  const misterio = k => k === MAX && nivel() < MAX, daVez = () => ID[tem() ? Math.min(MAX, nivel() + 1) : 1], ui = n => `${window.GAME_BASE || ''}arte/ui/${n}.webp`;

  // ---------------- o que cada parada pede
  const entregue = id => ((P.ave && P.ave.d) || {})[id] || 0, tenho = id => Math.min(QTD, entregue(id) + (P.inv[id] || 0));
  function provaTem(S) { const a = P.ave || {}; return Math.min(S.prova[1], S.prova[0] === 'km' ? a.kmP || 0 : a.f || 0); }
  /* os dois lugares do mapa aberto: quem está num lugar fechado sai primeiro (os outros ficam no Limiar e o Ninho já leva) */
  const vai = id => id === 'pena_breu' || id === 'lembranca_ninho' ? IrAtras.livre('Este lugar', () => Ninho.caminho(id)) : Ninho.caminho(id);
  /* as linhas da parada k, no jeito do "ir atrás" (ir_atras.js). O item da irmã e a prova só contam no passo dela; os dois materiais dá para juntar antes */
  function linhas(k) {
    const S = T[k], n = nivel(), feito = k <= n, vez = k === n + 1 && P.lv >= NV, onde = S.lugar.replace(/^./, c => c.toUpperCase()), L = [], fora = (t, o) => `${t}${o ? `<small>${o}</small>` : ''}`;
    L.push({ txt: vez || feito ? ITEMS[S.item].name : fora(ITEMS[S.item].name, onde), tem: feito ? QTD : tenho(S.item), n: QTD, de: { item: S.item }, onde, bt: 'Ir', ir: vez ? () => vai(S.item) : null, trava: !vez });
    for (const id of S.mats) L.push({ txt: ITEMS[id].name, tem: feito ? QTD : tenho(id), n: QTD, de: { item: id } });
    const [q, meta, txt] = S.prova, km = q === 'km', de = MOBDEF[q] ? { kill: q } : km ? { item: 'valtrion' } : { item: S.item }, w = km ? 'Montado nela, em qualquer lugar' : MOBDEF[q] ? onde : q === 'fenda' ? 'Fendas do Vazio, no Limiar' : 'Abismo do Cisma';
    L.push({ txt: vez || feito ? `${txt}${km ? ` por ${meta} km` : ''}` : fora(`${txt}${km ? ` por ${meta} km` : ''}`, w), tem: feito ? meta : vez ? Math.floor(provaTem(S)) : 0, n: meta, de, onde: w, bt: km ? 'Montar' : 'Ir', ir: !vez ? null : km ? () => { if (!P.montado) Montaria.alternar(); } : () => vai(S.item), trava: !vez });
    return L;
  }
  const andou = k => { const L = linhas(k); return L.reduce((s, l) => s + Math.min(1, l.tem / l.n), 0) / L.length; };

  // ---------------- o caminho desenhado: vai para a direita, dá a volta e volta pela linha de baixo
  const PT = [[10, 27], [30, 21], [50, 28], [70, 21], [90, 27], [90, 75], [70, 80], [50, 73], [30, 80], [10, 74]];
  function risco(ate) {   /* ate: até que parada vai (3.4 = passou da 3 e fez 40% da 4) */
    const V = PT.map(([x, y]) => [x * 10, y * 4]), p = [`M${V[0]}`]; for (let i = 0; i < MAX - 1 && i < ate - 1; i++) { const a = V[i - 1] || V[i], b = V[i], c = V[i + 1], d = V[i + 2] || c, m = 12, f = Math.min(1, ate - 1 - i), b1 = [b[0] + (c[0] - a[0]) / 5, b[1] + (c[1] - a[1]) / 5], c1 = [c[0] - (d[0] - b[0]) / 5, c[1] - (d[1] - b[1]) / 5]; for (let j = 1; j <= m * f + .001; j++) { const t = j / m, u = 1 - t, z = q => (u * u * u * b[q] + 3 * u * u * t * b1[q] + 3 * u * t * t * c1[q] + t * t * t * c[q]).toFixed(1); p.push(`L${z(0)} ${z(1)}`); } } return p.join('');
  }
  const FT = {}, retrato = k => misterio(k) || !tem() ? '' : FT[k] || '';
  function parada(k, sel) {
    const n = nivel(), eu = tem(), est = !eu ? 'nao' : k <= n ? 'ja' : k === n + 1 ? 'vez' : 'nao', q = !eu || misterio(k);   /* embaixo vai o nível, e não o nome da irmã: nomes diferentes pareciam outras montarias */
    return `<button class="jv-n ${est}${q ? ' q' : ''}${k === sel ? ' sel' : ''}" data-a="sel" data-v="${ID[k]}" style="left:${PT[k - 1][0]}%;top:${PT[k - 1][1]}%${eu ? `;--c:${cor(k)}` : ''}" aria-label="Nível ${k}"><span data-jv="${k}">${q ? '?' : retrato(k) ? `<img src="${retrato(k)}" alt="">` : ''}</span>${est === 'ja' ? '<i>✓</i>' : ''}${est === 'vez' ? '<em>agora</em>' : ''}<b>${eu ? `Nível ${k}` : '???'}</b></button>`;
  }
  function pagina(id) {
    const k = passoDe(id), n = nivel(), eu = tem();
    return `<div class="jv">${eu ? '' : '<p class="lv-ex">É uma montaria só, e ela vai mudando em dez passos.</p>'}<div class="jv-tr"><svg viewBox="0 0 1000 400" preserveAspectRatio="none" aria-hidden="true"><path class="a" d="${risco(MAX)}"/><path class="b" d="${risco(MAX)}"/>${eu ? `<path class="c" d="${risco(n >= MAX ? MAX : n + andou(n + 1))}"/>` : ''}</svg>${ID.slice(1).map((_, i) => parada(i + 1, k)).join('')}</div><div class="jv-fz">${fazer(k)}</div></div>`;
  }
  /* o que fazer nesta parada */
  function fazer(k) {
    const n = nivel(), t = (h, s = '') => `<div class="lv-t"><h3>${h}</h3>${s ? `<small>${s}</small>` : ''}</div>`, p = x => `<p class="lv-ex">${x}</p>`, bt = (a, x, c = '') => `<button class="lv-b ${c}" data-a="${a}">${x}</button>`;
    if (!tem()) return t('Como começar') + p('Alguém do Reino guarda este segredo. Os <b>Desafios</b> dos amigos levam até ele.') + `<div class="jv-bt">${bt('jvamigos', 'Ver os Amigos do Reino', 'ouro')}</div>`;
    if (k === 1) return t('Nível 1', 'conquistado') + p(`A Valtrion é uma só. Cada parada do caminho é um nível dela, e a cada nível ela muda e fica mais forte.${n < MAX ? ` Toque no <b>nível ${n + 1}</b> para ver o que falta.` : ''}`);
    const S = T[k], L = linhas(k), ok = L.filter(l => l.tem >= l.n).length; if (k <= n) return t(`O que você fez para o nível ${k}`, 'conquistado') + IrAtras.linhas(L);
    if (k > n + 1 && misterio(k)) return t(`Nível ${k}`) + p('A última parada. Chegue ao nível 9 e o Balhulk conta o que ela pede.');
    const cedo = P.lv < NV, pronto = k === n + 1 && !cedo && Ninho.completo(S), nota = k > n + 1 ? `Antes vem o nível ${n + 1}. Os dois materiais você já pode ir juntando.` : cedo ? `O Balhulk só começa quando você chegar ao <b>nível ${NV}</b>. Os dois materiais você já pode ir juntando.` : '';
    return t(`O que fazer para o nível ${k}`, `${ok} de ${L.length} prontos`) + (nota ? p(nota) : '') + IrAtras.linhas(L) + p(pronto ? `Tudo pronto! O Balhulk cobra <b>${num(S.cr)} coroas</b> e ela cresce.` : `Com tudo pronto, o Balhulk cobra <b>${num(S.cr)} coroas</b> e ela cresce.`)
      + (k === n + 1 && !cedo ? `<div class="jv-bt">${pronto ? bt('jvdono', 'Ir até o Balhulk', 'ouro') : L.slice(0, -1).some((l, i) => entregue([S.item, ...S.mats][i]) < QTD && P.inv[[S.item, ...S.mats][i]] > 0) ? bt('jvdeixa', 'Deixar no ninho o que tenho') : ''}</div>` : '');
  }

  // ---------------- o lado esquerdo: ela, grande, no nível tocado
  const arte = id => { const k = passoDe(id); if (!tem() || misterio(k)) return '<span class="lv-ar jv-q">?</span>'; const f = FT[k] = FT[k] || Ninho.foto(k); return f ? `<span class="lv-ar jv-g${k > nivel() ? ' nao' : ''}" style="--c:${cor(k)}"><img src="${f}" alt=""></span>` : ''; };
  function ficha(id) {
    const k = passoDe(id), n = nivel(); if (!tem()) return `<h3>???</h3><small>Montaria</small><p>Só aparece para quem já tem a montaria.</p>`;
    const S = T[k], est = k <= n ? '<li class="ok">Conquistado</li>' : k === n + 1 ? '<li>É o próximo</li>' : '<li>Mais adiante</li>', vel = `Montado: <b>+${Math.round((Ninho.vel(k) - 1) * 100)}%</b> de velocidade.`;
    const da = k === 1 ? vel : misterio(k) ? 'Ninguém sabe. Nem o Balhulk.' : [Ninho.textoBonus(k), vel].filter(Boolean).join('. ');
    return `<h3 style="color:#ffe0a0">Valtrion, nível ${k}</h3><small>${k === 1 ? 'A última das dez' : k === MAX ? 'A última irmã é a sem nome' : `Lembra de ${S.irma}, ${S.era.replace(/^./, c => c.toLowerCase())}`}</small><ul>${est}</ul><p>${k <= n ? '' : 'O que ela ganha: '}${da}</p>${k > 1 ? `<p class="jv-h"><i>“${S.hist}”</i></p>` : ''}<div class="lv-ac"><button class="lv-b" data-a="ninho">Abrir o Ninho</button></div>`;
  }

  /* os retratos são tirados do próprio 3D, um por vez, para a aba abrir na hora */
  function fotos(win, vivo, saiu) {
    if (!tem()) return; let folga = 8; const F = ID.map((_, k) => k).filter(k => k && !FT[k] && !misterio(k)); (function passo() { if (!F.length || !vivo()) return; const k = F.shift(), f = Ninho.foto(k); if (f) { FT[k] = f; const e = win.querySelector(`[data-jv="${k}"]`); if (e) e.innerHTML = `<img src="${f}" alt="">`; if (saiu) saiu(k); } else if (folga-- > 0) F.push(k); setTimeout(passo, f ? 40 : 250); })();
  }
  /* tocou numa parada: troca só a marca e as tarefas, o caminho não pisca */
  function escolhe(win, id) { const k = passoDe(id); for (const e of win.querySelectorAll('.jv-n')) e.classList.toggle('sel', e.dataset.v === id); const z = win.querySelector('.jv-fz'); if (z) z.innerHTML = fazer(k); }
  function acao(a, fecha) {
    if (a === 'jvamigos') { fecha(); if (typeof Amigos !== 'undefined' && Amigos) Amigos.abre(); return true; } if (a === 'jvdeixa') { Ninho.entrega(); return false; }
    if (a === 'jvdono') { fecha(); const b = NPCS.find(q => q.dsf === 'balhulk'); if (b) IrAtras.livre('O Balhulk', () => IrAtras.anda(b.x, b.z, 'Balhulk')); return true; } return null;
  }

  const css = document.createElement('style'); css.textContent = `
    .jv-tr { position: relative; height: 236px; margin: 4px 0 2px; } .jv-tr svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; } .jv-tr path { fill: none; stroke-linecap: round; stroke-linejoin: round; vector-effect: non-scaling-stroke; } .jv-tr .a { stroke: rgba(96,56,18,.5); stroke-width: 15px; } .jv-tr .b { stroke: #d9b67c; stroke-width: 10px; } .jv-tr .c { stroke: #e0921e; stroke-width: 10px; }
    .jv-n { --d: 72px; } #livrowin .jv-n { position: absolute; width: 19%; margin: calc(var(--d) / -2) 0 0 -9.5%; padding: 0; border: 0; background: none; color: #43200a; display: flex; flex-direction: column; align-items: center; cursor: pointer; -webkit-tap-highlight-color: transparent; font-family: inherit; }
    .jv-n span { position: relative; width: var(--d); height: var(--d); border-radius: 50%; border: 3px solid #a98a58; background: radial-gradient(circle at 50% 40%, color-mix(in srgb, var(--c, #888) 34%, #3a2c34), #1a1218 82%); overflow: hidden; display: grid; place-items: center; box-shadow: 0 3px 7px rgba(60,30,8,.45); box-sizing: border-box; } .jv-n span img { width: 100%; height: 100%; object-fit: contain; transform: scale(1.12) translateY(-1%); }
    .jv-n.ja span { border-color: #e6a92c; } .jv-n.vez span { border-color: #2f9fe0; animation: jvp 1.8s ease-in-out infinite; } @keyframes jvp { 50% { box-shadow: 0 0 0 6px rgba(60,170,240,.35), 0 3px 7px rgba(60,30,8,.45); } } .jv-n.nao span img { filter: saturate(.7) brightness(.82); opacity: .85; } .jv-n.q span { font: 800 calc(var(--d) * .55)/1 Cinzel, Georgia, serif; color: #ffe2a0; background: radial-gradient(circle at 50% 35%, #55407a, #1d1330 80%); text-shadow: 0 2px 5px #000; } .jv-n.sel span { box-shadow: 0 0 0 3px #a4371a, 0 3px 9px rgba(60,30,8,.6); animation: none; }
    .jv-n i { position: absolute; left: 50%; top: calc(var(--d) - 17px); margin-left: calc(var(--d) / 2 - 21px); min-width: 22px; height: 22px; padding: 0 4px; box-sizing: border-box; border-radius: 11px; background: #8a7350; color: #fff4d8; border: 1.5px solid #f3e2b8; font: 800 12.5px/19px Nunito, sans-serif; font-style: normal; text-align: center; } .jv-n.ja i { background: #3f8f4c; } .jv-n em { position: absolute; top: -7px; font: 800 10.5px/1 Nunito, sans-serif; padding: 3px 8px; border-radius: 8px; background: #1f7fc0; color: #fff; } .jv-n b { margin-top: 3px; font-size: 13px; line-height: 1.05; white-space: nowrap; text-shadow: 0 0 4px #f3e2b8, 0 0 4px #f3e2b8, 0 0 4px #f3e2b8; } .jv-n.nao b { color: #7d5a30; }
    .jv .ia { margin-top: 0; } .jv .ia-l { color: #f8ecd2; border-color: rgba(120,74,24,.5); background: linear-gradient(180deg, #5a3a22, #3d2514); } .jv button.ia-l { border-color: #d9a648; background: linear-gradient(180deg, #6e4826, #472b15); } .jv button.ia-l:hover { background: linear-gradient(180deg, #81552e, #55351b); } .jv .ia-l.ok { opacity: 1; background: linear-gradient(180deg, #4c5a34, #333f22); border-color: #7fa35a; } .jv .ia-t small { color: #ffdf9c; font-weight: 600; } .jv .lv-ex { margin: 5px 0 6px; } .jv-bt { display: flex; gap: 8px; margin-top: 4px; } .jv-bt .lv-b { flex: none; }
    .lv-ar.jv-g img { filter: drop-shadow(0 0 18px color-mix(in srgb, var(--c) 55%, transparent)) drop-shadow(0 8px 10px rgba(0,0,0,.6)) !important; } .lv-ar.jv-g.nao img { filter: saturate(.8) brightness(.85) drop-shadow(0 0 16px color-mix(in srgb, var(--c) 60%, transparent)) !important; } .lv-ar.jv-q { display: grid; place-items: center; font: 800 96px/1 Cinzel, Georgia, serif; color: #ffe2a0; text-shadow: 0 0 26px rgba(170,130,255,.9), 0 4px 10px #000; }
    @media (min-height: 740px) and (min-width: 1100px) { .jv-tr { height: 330px; } .jv-n { --d: 104px; } .jv-n b { font-size: 15px; } .jv-n i { top: calc(var(--d) - 22px); min-width: 27px; height: 27px; border-radius: 14px; font-size: 15px; line-height: 24px; margin-left: calc(var(--d) / 2 - 27px); } .jv-n em { font-size: 12px; } .jv .ia-l { min-height: 52px; font-size: 15px; } }
    @media (max-height: 520px) { .jv-tr { height: 140px; margin: 5px 0 0; } .jv-n { --d: 46px; } .jv-n span { border-width: 2.5px; } .jv-n b { font-size: 10.5px; margin-top: 2px; } .jv-n i { top: calc(var(--d) - 13px); min-width: 17px; height: 17px; padding: 0 3px; font-size: 10px; line-height: 14px; margin-left: calc(var(--d) / 2 - 14px); } .jv-n em { font-size: 9px; padding: 2px 6px; top: -6px; } .jv-tr .a { stroke-width: 11px; } .jv-tr .b, .jv-tr .c { stroke-width: 7px; } .jv .ia-l { font-size: 12px; } .jv .ia-l > i { padding: 3px 10px; } .jv .lv-ex { margin: 3px 0 5px; } .lv-ar.jv-q { font-size: 64px; } }`;
  document.head.appendChild(css);
  return { ID, passoDe, daVez, tem, nivel, pagina, fazer, arte, ficha, fotos, escolhe, acao, linhas, misterio };
})();
