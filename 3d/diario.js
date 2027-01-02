// =====================================================================
//  📖 Diário de Missões (25/12). O Rone, num print do vídeo do Ludi: "a tela que abre ainda está sem graça". Era uma lista de botões com
//  bolinhas coloridas. Agora é um livro: abas em cima, as missões à esquerda (com o retrato de quem pede) e, à direita, a página da missão
//  com a cena do lugar, a história, o alvo desenhado, o que falta e os prêmios com o ícone deles.
//    Diario.abrir(api)   api vem do quests.js: { Q, byId, S, prog, need, ready, stepTxt, available, giverPos, colorOf, LIM, usadas, BOARDS, CITY_N, segue(q), busca(q), vistas }
//  As conversas dos NPCs e o quadro de caça continuam na janela de diálogo.
// =====================================================================
'use strict';
const Diario = (() => {
  const B = () => window.GAME_BASE || '', ui = n => `${B()}arte/ui/${n}.webp`, esc = t => String(t).replace(/[<>&"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c])), num = n => Math.round(n).toLocaleString('pt-BR');
  /* [nome, ícone pintado, cor] */
  const TIPO = { principal: ['História', 'ic_coroa', '#ffd35a'], capitulo: ['Capítulo do Livro', 'ic_livro', '#ffa05a'], pagina: ['Página do livro em branco', 'ic_bilhete', '#f0d8a0'], secundaria: ['Secundária', 'btn_missoes2', '#7ab8ff'], caca: ['Contrato de caça', 'ic_lobo', '#8de89a'], evolucao: ['Evolução de classe', 'btn_evo', '#c9a8ff'], oculta: ['Oculta', 'ic_olho_eco', '#cf9aff'] };
  /* a cena de cada lugar: as mesmas pinturas da janela de novidades (arte/novas) */
  const CENA = { solmira: 'solmira', campos: 'correr', sitio: 'sitio', casa: 'sitio', areias: 'kharum', kharum: 'kharum', lair: 'cratera', abismo: 'cratera', abfundo: 'cratera', cidadela: 'torre', torre: 'torre', topo: 'torre', acampamento: 'valdora', estrada: 'valdora', valdora: 'valdora', clareira: 'floresta', floresta: 'floresta', templo: 'floresta', praia: 'praia', vigilia: 'vale', vale: 'vale', ponte: 'vale', refugio: 'submersa', cidade: 'submersa', fundo: 'submersa', margem: 'memorias', rio: 'memorias', cata: 'catacumbas', limiar: 'limiar', forte: 'arena' };
  const ABAS = [['ativas', 'Em andamento', 'ic_mapa'], ['novas', 'Para pegar', 'ic_carta'], ['caca', 'Caça', 'ic_lobo'], ['feitas', 'Concluídas', 'ic_selo']];
  let el = null, A = null, aba = 'ativas', sel = null, novo = new Set();

  const zonaDe = q => { if (q.cap) return 'cap'; const g = A.giverPos(q); try { return g ? zoneOf(g.x, g.z) : 'solmira'; } catch (e) { return 'solmira'; } };
  const cena = q => `${B()}arte/novas/${q.cap ? 'capitulos' : CENA[zonaDe(q)] || 'solmira'}.webp`;
  const lugar = q => { if (q.board) return A.CITY_N[q.board]; if (q.cap) return 'Capítulos do Livro, no Limiar'; try { return ZONES[zonaDe(q)].name; } catch (e) { return ''; } };
  const rosto = q => q.board ? ui('btn_missoes2') : (typeof Retratos !== 'undefined' && Retratos.de(q.giver)) || ui('ic_orelha');
  const alvo = st => st.kill ? (typeof Icones !== 'undefined' && Icones.retrato(st.kill)) || ui('st_atk') : st.item ? null : ui('ic_alfinete');
  const longe = q => { const g = A.giverPos(q); if (!g || inTower(P.z) !== inTower(g.z)) return ''; const d = Math.hypot(g.x - P.x, g.z - P.z); return d > 900 ? 'em outra região' : `a ${num(d)} m`; };
  const parte = q => { if (!q.steps.length) return A.ready(q) ? 1 : 0; let v = 0; q.steps.forEach((st, i) => { v += Math.min(1, A.prog(q, i) / A.need(st)); }); return v / q.steps.length; };
  const itens = q => { const r = q.rw || {}, L = []; if (r.xp) L.push([`<img src="${ui('btn_evo')}" alt="">`, num(r.xp), 'XP']); if (r.zeny) L.push([`<img src="${ui('ic_moedas')}" alt="">`, num(r.zeny), 'coroas']); for (const [id, n] of Object.entries(r.items || {})) if (ITEMS[id]) L.push([typeof Icones !== 'undefined' ? Icones.html(id) : icoTxt(id), n > 1 ? '×' + n : '', ITEMS[id].name]); return L; };

  /* ⭐ 31/12: a provação do Vigia Morvan também mora no Diário (o Rone procurou aqui e ela não estava). Ela não é uma missão do quests.js:
     entra com o mesmo formato, e estas funções respondem por ela no lugar das de lá */
  function cola(api) {
    const c = typeof Evo !== 'undefined' && Evo.card ? Evo.card() : null, d = c && c.k !== 'go' && Evo.diario ? Evo.diario() : null; if (!c || (c.k !== 'go' && !d)) return api;
    const n = NPCS.find(o => o.id === 'watch'), vai = () => { api.larga(); if (c.k === 'hunt') { const l = q.steps.find(s => s.x.tem < s.x.n && s.x.a); if (l) return l.x.a.ir(); } IrAtras.livre('O Vigia Morvan', () => IrAtras.anda(n.x, n.z, 'Vigia Morvan')); };
    const L = (d ? d.L : []).map(l => ({ ...l, a: l.ir ? { ir: l.ir, onde: l.onde, bt: l.bt } : l.trava ? null : IrAtras.de(l.de) }));
    const q = { id: 'evolucao', x: 1, type: 'evolucao', giver: 'Vigia Morvan', title: d ? d.title : 'Uma nova evolução', txt: d ? d.txt : c.txt.replace(/^\S+ /, '').replace(/<[^>]+>/g, '').replace(/ ?Toque para ir até o Vigia Morvan\.?/, ' Fale com o Vigia Morvan, na Cidadela do Cisma.'), steps: L.map(l => ({ x: l, kill: l.de && l.de.kill, item: l.de && l.de.item })), rw: {}, at: !!d, ok: c.k === 'done' };
    return { ...api, extra: q, byId: { ...api.byId, evolucao: q }, S: () => { const s = api.S(); return { ...s, act: q.at ? { evolucao: { k: {} }, ...s.act } : s.act }; }, prog: (m, i) => m.x ? m.steps[i].x.tem : api.prog(m, i), need: st => st.x ? st.x.n : api.need(st), ready: m => m.x ? m.ok : api.ready(m), stepTxt: (st, i, m) => st.x ? st.x.txt : api.stepTxt(st, i, m), giverPos: m => m.x ? { x: n.x, z: n.z, name: n.name } : api.giverPos(m), segue: m => m.x ? vai() : api.segue(m), busca: m => m.x ? vai() : api.busca(m), passo: (m, i) => { if (!m.x) return api.passo(m, i); api.larga(); m.steps[i].x.a.ir(); }, onde: (m, i) => m.x ? (m.steps[i].x.a || {}).onde || '' : api.onde(m, i) };
  }
  /* o que aparece em cada aba */
  function lista(a) {
    const { Q, S, byId, available, ready } = A, at = Object.keys(S().act).map(id => byId[id]).filter(Boolean), ordem = { evolucao: -1, principal: 0, capitulo: 1, secundaria: 2, oculta: 3, caca: 4 };
    if (a === 'ativas') return at.sort((x, y) => (ready(y) - ready(x)) || ordem[x.type] - ordem[y.type]);
    if (a === 'novas') return (A.extra && !A.extra.at ? [A.extra] : []).concat(Q.filter(q => ['principal', 'capitulo', 'pagina', 'secundaria'].includes(q.type) && available(q) && A.giverPos(q)).sort((x, y) => (novo.has(y.id) - novo.has(x.id)) || ordem[x.type] - ordem[y.type] || (x.lv || 0) - (y.lv || 0)));
    if (a === 'caca') return Q.filter(q => q.type === 'caca' && available(q) && A.usadas(q.board) < A.LIM);
    return Object.keys(S().done).map(id => byId[id]).filter(Boolean).reverse();
  }
  /* as próximas, que ainda pedem nível: para saber o que vem */
  const proximas = () => A.Q.filter(q => q.lv && P.lv < q.lv && !A.S().act[q.id] && !A.S().done[q.id] && [].concat(q.req || []).every(r => A.S().done[r]) && q.type !== 'oculta' && q.type !== 'caca').sort((a, b) => a.lv - b.lv).slice(0, 3);

  function cartao(q) {
    const [nm, ic, cor] = TIPO[q.type], at = !!A.S().act[q.id], ok = at && A.ready(q), tr = q.lv && P.lv < q.lv && !at && aba !== 'feitas';
    return `<button class="dj-c${sel === q.id ? ' on' : ''}${tr ? ' tr' : ''}" data-q="${q.id}" style="--c:${cor}"><span class="dj-f${q.board ? ' qd' : ''}"><img src="${rosto(q)}" alt="" loading="lazy"></span><span class="dj-ct"><b>${esc(q.title)}</b><small><img src="${ui(ic)}" alt="">${tr ? `Nível ${q.lv}` : aba === 'caca' ? 'Contrato' : nm}${at && q.steps.length ? '' : ` · ${esc(lugar(q))}`}</small>${at ? `<i class="dj-b"><u style="width:${Math.round(parte(q) * 100)}%"></u></i>` : ''}</span>${ok ? '<em class="dj-ok">Pronta</em>' : novo.has(q.id) && aba === 'novas' ? '<em class="dj-nv">Nova</em>' : ''}</button>`;
  }
  function pagina(q) {
    if (!q) { const fim = aba === 'ativas'; return `<div class="dj-vazio"><img src="${ui(fim ? 'ic_mapa' : 'ic_selo')}" alt=""><h3>${fim ? 'Nenhuma missão em andamento' : aba === 'caca' ? 'Todos os contratos de hoje já foram pegos' : aba === 'feitas' ? 'Nenhuma missão concluída ainda' : 'Nenhuma missão nova agora'}</h3><p>${fim ? 'Veja a aba <b>Para pegar</b>: escolha uma e o seu herói vai sozinho até quem precisa de você.' : aba === 'caca' ? `Cada quadro dá ${A.LIM} contratos por dia. Os quadros abrem de novo amanhã.` : 'Suba de nível e fale com os moradores das cidades: cada um guarda uma história.'}</p></div>`; }
    const [nm, ic, cor] = TIPO[q.type], at = !!A.S().act[q.id], ok = at && A.ready(q), feita = aba === 'feitas', tr = q.lv && P.lv < q.lv && !at && !feita, quem = q.board ? 'Quadro de Caça' : at && ok ? q.to || q.giver : q.giver;
    const obj = q.steps.map((st, i) => { const p = at ? A.prog(q, i) : 0, n = A.need(st), f = feita || p >= n && at, im = alvo(st); const on = at && !f && !feita ? A.onde(q, i) : '', vai = at && !f && !feita && (st.reach || on || q.cap); return `<li class="${f ? 'ok' : ''}${vai ? ' vai' : ''}"${vai ? ` data-passo="${i}"` : ''}><span class="dj-al">${im ? `<img src="${im}" alt="" loading="lazy">` : Icones.html(st.item)}</span><span class="dj-ot">${st.x ? st.x.txt : st.kill ? `Derrote <b>${esc(MOBDEF[st.kill] ? MOBDEF[st.kill].name : st.kill)}</b>` : st.item ? `Traga <b>${esc(ITEMS[st.item] ? ITEMS[st.item].name : st.item)}</b>` : esc(A.stepTxt(st, i, q))}${n > 1 && at ? `<i class="dj-b"><u style="width:${Math.min(100, p / n * 100)}%"></u></i>` : ''}${on ? `<small>${on}</small>` : ''}</span>${feita || !at ? (n > 1 ? `<b>×${num(n)}</b>` : '') : `<b>${num(p)}/${num(n)}</b>`}${vai ? `<em>${st.x ? (st.x.a || {}).bt || 'Ir' : st.reach ? 'Ir' : 'Caçar'}</em>` : ''}</li>`; }).join('') || `<li class="${feita || ok ? 'ok' : ''}"><span class="dj-al"><img src="${rosto({ ...q, giver: q.to || q.giver })}" alt=""></span><span class="dj-ot">Fale com <b>${esc(Quests.nomeDo(q.to || q.giver))}</b></span></li>`;
    const pr = itens(q).map(([i, n, t]) => `<span title="${esc(t)}">${i}<b>${n}</b><small>${esc(t)}</small></span>`).join('');
    const bt = feita ? '' : tr ? `<button class="dj-vai" disabled>Abre no nível ${q.lv}</button>` : at ? `<button class="dj-vai" data-vai="1">${q.x ? (ok ? 'Voltar ao Vigia Morvan' : 'Ir atrás do que falta') : ok ? `Entregar a ${esc(quem)}` : 'Seguir esta missão'}</button>` : `<button class="dj-vai" data-vai="1">${q.cap ? 'Ir aos Capítulos' : `Ir até ${q.board ? 'o quadro' : esc(quem)}`}</button>`;
    return `<img class="dj-cena" src="${cena(q)}" alt=""><div class="dj-som"></div>
      <div class="dj-tx" style="--c:${cor}">${/* 01/01 (o Rone, na foto da Curandeira Iara): a figura ficava solta por cima e as linhas passavam por trás dela. Agora ela faz parte do texto: as linhas desviam e ela rola junto */ q.board ? '' : (r => r ? `<img class="dj-ret" src="${r}" alt="">` : '')(typeof Retratos !== 'undefined' && Retratos.de(quem))}<small class="dj-tp"><img src="${ui(ic)}" alt="">${nm}${q.lv ? ` · nível ${q.lv}` : ''}${feita && A.S().done[q.id] > 1 ? ` · ${A.S().done[q.id]} vezes` : ''}</small><h3>${esc(q.title)}</h3><p>${feita && q.lore ? q.lore : esc(q.txt)}</p><ul>${obj}</ul>${pr ? `<div class="dj-pr"><small>${feita ? 'Você recebeu' : 'Recompensa'}</small><div>${pr}</div></div>` : ''}</div>
      <footer><span class="dj-on"><img src="${ui('ic_alfinete')}" alt=""><span><b>${esc(quem)}</b><small>${esc(lugar(q))}${longe(q) ? ' · ' + longe(q) : ''}</small></span></span>${bt}</footer>`;
  }
  function historia() { const H = A.Q.filter(q => q.type === 'principal'), f = H.filter(q => A.S().done[q.id]).length; return [f, H.length]; }
  function desenha(rola) {
    const L = lista(aba); if (!L.some(q => q.id === sel) && !(aba === 'novas' && proximas().some(q => q.id === sel))) sel = L.length ? L[0].id : null; const [hf, hn] = historia(), px = aba === 'novas' ? proximas() : [];
    let corpo = '';
    if (aba === 'caca') { const C = [...new Set(L.map(q => q.board))]; corpo = `<p class="dj-dica">Cada cidade tem o seu quadro, com <b>${A.LIM} contratos por dia</b>.</p>` + C.map(c => `<div class="dj-cid"><b>${esc(A.CITY_N[c])}</b><small>${A.usadas(c)} de ${A.LIM} hoje</small></div>` + L.filter(q => q.board === c).map(cartao).join('')).join(''); }
    else corpo = (aba === 'novas' || aba === 'feitas' ? `<div class="dj-hist"><small>História principal</small><b>${hf} de ${hn}</b><i class="dj-b"><u style="width:${hf / hn * 100}%"></u></i></div>` : '') + L.slice(0, 80).map(cartao).join('') + (px.length ? '<div class="dj-cid"><b>Em breve</b><small>pedem mais nível</small></div>' + px.map(cartao).join('') : '');
    const li = el.querySelector('.dj-lista'), y = li.scrollTop; li.innerHTML = corpo || `<p class="dj-dica">${aba === 'ativas' ? 'Nada em andamento.' : 'Nada por aqui agora.'}</p>`; li.scrollTop = rola ? y : 0;
    el.querySelector('.dj-pag').innerHTML = pagina(sel ? A.byId[sel] : null); const pg = el.querySelector('.dj-tx'); if (pg) pg.scrollTop = 0;
    el.querySelectorAll('[data-aba]').forEach(b => { const n = lista(b.dataset.aba).length; b.classList.toggle('on', b.dataset.aba === aba); b.querySelector('b').textContent = n || ''; });
  }
  function fecha() { if (el) { el.remove(); el = null; removeEventListener('keydown', tecla, true); } }
  function tecla(e) { if (!el) return; if (e.key === 'Escape' || e.key.toLowerCase() === 'q') { e.preventDefault(); e.stopPropagation(); fecha(); } }
  function abrir(api, op = {}) {
    A = cola(api); novo = op.novo || new Set(); fecha(); el = document.createElement('div'); el.id = 'diario';
    aba = op.aba || (lista('ativas').length ? 'ativas' : lista('novas').length ? 'novas' : lista('caca').length ? 'caca' : 'feitas'); sel = op.sel || null;
    el.innerHTML = `<div class="dj-box"><header><img src="${ui('ic_livro')}" alt=""><h2>Diário de Missões</h2><nav>${ABAS.map(([k, n, i]) => `<button data-aba="${k}"><img src="${ui(i)}" alt=""><span>${n}</span><b></b></button>`).join('')}</nav><button class="dj-x" aria-label="Fechar">✕</button></header><div class="dj-meio"><div class="dj-lista"></div><div class="dj-pag"></div></div></div>`;
    document.body.appendChild(el); addEventListener('keydown', tecla, true); desenha();
    el.addEventListener('pointerdown', e => e.stopPropagation());
    el.addEventListener('click', e => { e.stopPropagation(); const t = e.target, ab = t.closest('[data-aba]'), c = t.closest('[data-q]');
      if (t === el || t.closest('.dj-x')) { Audio8.sfx('click'); return fecha(); }
      if (ab) { Audio8.sfx('click'); aba = ab.dataset.aba; sel = null; return desenha(); }
      if (c) { Audio8.sfx('click'); sel = c.dataset.q; return desenha(true); }
      const ps = t.closest('[data-passo]'); if (ps) { Audio8.sfx('click'); const q = A.byId[sel]; fecha(); return A.passo(q, +ps.dataset.passo); }
      if (t.closest('[data-vai]')) { const q = A.byId[sel]; fecha(); if (A.S().act[q.id]) A.segue(q); else A.busca(q); } });
  }
  return { abrir, fecha, TIPO, get aberto() { return !!el; } };
})();
