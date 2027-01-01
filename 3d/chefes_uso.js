// =====================================================================
//  🎯 Para que serve cada chefe (01/01/2027). O Rone, na janela dos MVPs: "Os Minis a gente não usa pra nada né" e "Reveja essa aba
//  inteira dos Mvp inclusive com os ícones e as fotos e históricos". Eles serviam para muita coisa e a janela não contava.
//    ChefesUso.de(tipo)        → { vezes, caca, abertas, depois, arma, rel, carta }   o que aquele chefe vale para quem está jogando
//    ChefesUso.quedas(lista)   → a tabela de quedas sem repetir item: [{ id, n, ch, peso }], o que mais interessa primeiro
//    ChefesUso.viu(l) e .ultimos(id)   → os últimos que derrubaram cada chefe (este aparelho vai anotando o que o servidor conta)
//  Aqui não mora regra nenhuma: missão, arma, relíquia, carta, tarefa e prêmio são lidos do arquivo de cada um.
// =====================================================================
'use strict';
const ChefesUso = (() => {
  const tenta = (f, d) => { try { const v = f(); return v == null ? d : v; } catch (e) { return d; } }, D = t => MOBDEF[t] || {};
  /* quantas vezes eu já derrotei: o Bestiário, as contas dos chefes do mundo e a contagem dos desafios (que também conta a ajuda) */
  const vezes = t => t === 'kravenox' ? P.kvxKills || 0 : t === 'vermeColosso' ? P.vermeKills || 0 : typeof Devorador !== 'undefined' && t === Devorador.TIPO ? P.devorou || 0 : Math.max((P.bestiary || {})[t] || 0, tenta(() => Desafios.S().k[t], 0) || 0);

  // ---------------- 📜 quem pede este chefe agora e quem ainda vai pedir
  /* uma volta só por todos os desafios a cada 2 segundos: a janela se desenha de novo a cada segundo */
  let indice = null, feitoEm = 0;
  const GRUPO = { campo: t => D(t).field, guardiao: t => t === 'guardiao', kravenox: t => t === 'kravenox', alfa: t => D(t).alfa };
  function pedidos() {
    if (indice && Date.now() - feitoEm < 2000) return indice; feitoEm = Date.now(); const L = [];
    for (const q of tenta(() => Quests.pedidos(), [])) if (q.de && q.de.kill && q.tem < q.n) { const M = Quests.byId[q.k.split(':')[1]] || {}; L.push({ t: q.de.kill, txt: M.title || 'Missão', quem: M.giver || '', tem: q.tem, n: q.n, ja: true, img: 'btn_missoes2' }); }
    { const E = tenta(() => Evo.diario(), null); for (const l of (E && E.L) || []) if (l.de && l.de.kill && l.tem < l.n) L.push({ t: l.de.kill, txt: E.title, quem: 'Vigia Morvan', tem: l.tem, n: l.n, ja: true, img: 'btn_evo' }); }
    const S = tenta(() => Desafios.S(), { feito: {} }), F = S.feito || {};
    const AM = new Set(tenta(() => Desafios.AMIGOS, []).map(a => a[0])); for (const [k, M] of Object.entries(tenta(() => Desafios.MESTRES, {}))) for (const d of M.lista) { if (F[d.id]) continue; const ja = !d.req || !!F[d.req]; for (const l of Desafios.linhas(d)) { if (l.tem >= l.n || !l.de || !(l.de.kill || l.de.g || l.de.p === 'kvx')) continue; L.push({ t: l.de.kill || null, g: l.de.g || (l.de.p ? 'kravenox' : null), dano: !!l.de.p, txt: d.t, quem: M.nome, tem: l.tem, n: l.n, ja, img: AM.has(k) ? 'btn_amigos' : 'ic_trofeu' }); } }
    for (const q of Object.values(tenta(() => Quests.byId, {}))) if (q && q.steps && !Quests.ativa(q.id) && !Quests.feita(q.id)) for (const st of q.steps) if (st.kill && D(st.kill).boss) L.push({ t: st.kill, txt: q.title, quem: q.giver || '', tem: 0, n: st.n || 1, ja: false, historia: true, img: 'btn_missoes2' });
    { const c = tenta(() => Renascer.prog(), null), M = tenta(() => Renascer.metas, null); if (c && M) for (const k of ['mini', 'mvp']) if (c[k] < M[k]) L.push({ ciclo: k, txt: 'O Grande Ciclo', quem: 'Vigia Morvan', tem: c[k], n: M[k], ja: true, geral: true, img: 'ic_ciclo' }); }
    for (const o of tenta(() => Tarefas.abertas('chefe'), [])) L.push({ todos: true, txt: o.txt, quem: o.quem, tem: o.tem, n: o.n, ja: true, geral: true, img: 'btn_tarefas' });
    return (indice = L);
  }
  const serve = (q, t) => q.todos ? true : q.ciclo ? (q.ciclo === 'mini' ? !!D(t).mini : !!D(t).boss && !D(t).mini) : q.t ? q.t === t : q.g ? !!(GRUPO[q.g] && GRUPO[q.g](t)) : false;

  // ---------------- 🎁 o que ele dá só para quem joga
  function arma(t) { const L = tenta(() => Object.entries(Linhagem.DE), []).filter(([i, m]) => m === t && ITEMS[i] && ITEMS[i].cls === P.cls); if (!L.length) return null; const i = L[0][0], q = (D(t).drops || []).find(([k]) => k === i); return { id: i, ch: q ? q[1] : 0, tem: tenta(() => Linhagem.tem(i), false), conjunto: tenta(() => Linhagem.HEROI[P.cls].S[ITEMS[i].linha][0], ''), nivel: ITEMS[i].linha }; }
  function relquia(t) {
    if (typeof Reliquias === 'undefined') return null; const m = { type: t, d: D(t), devora: typeof Devorador !== 'undefined' && t === Devorador.TIPO };
    if (t === 'cataGuardiao') { const L = [...new Set([1, 2, 3, 4, 5, 6, 7, 8, 9].map(k => Reliquias.de({ ...m, cata: k })))].filter(Boolean); return { varias: L.length, tem: L.filter(i => Reliquias.tem(i)).length, id: L[0] }; }
    const id = tenta(() => Reliquias.de(m), null); return id ? { id, tem: Reliquias.tem(id), est: Reliquias.estrelas(id), nome: Reliquias.nome(id), poder: tenta(() => Poderes.txt(Reliquias.poder(id, Math.max(1, Reliquias.estrelas(id)))), '') } : null;
  }
  function carta(t, drops) { const id = 'carta_' + t, q = (drops || D(t).drops || []).find(([i]) => i === id); return q && ITEMS[id] ? { id, ch: q[1], efeito: String(ITEMS[id].efeito || '').replace(/\.$/, '') } : null; }
  function de(t, drops) { const L = pedidos().filter(q => serve(q, t)); return { vezes: vezes(t), caca: P.bestiary && !D(t).world && typeof Vida !== 'undefined' ? Vida.nivelCaca(t) : null, abertas: L.filter(q => q.ja).sort((a, b) => !!a.geral - !!b.geral || (a.n - a.tem) - (b.n - b.tem)), depois: L.filter(q => !q.ja), arma: arma(t), rel: relquia(t), carta: carta(t, drops) }; }

  // ---------------- 📦 as quedas: o mesmo item uma vez só, com a quantidade; o que mais interessa na frente
  function peso(id) { const I = ITEMS[id] || {}; if (I.cls) return I.cls === P.cls ? 200 : 45; if (I.kind === 'equip') return 60 + (I.rar || 0) * 12; if (I.mestre) return 130; if (I.kind === 'carta') return 70; if (I.kind === 'isca') return 2; if (I.kind === 'comida') return 1; return 8 + Math.min(40, Math.log2(1 + (I.sell || 0)) * 3.4); }
  function quedas(L) {
    const M = new Map(); for (const [id, ch, n] of L || []) { if (!ITEMS[id] || /^(red|blue)(_|$)/.test(id)) continue; const o = M.get(id) || { id, n: 0, falta: 1 }; if (ch >= 1) o.n += n || 1; else { o.falta *= 1 - ch; o.q = n || 1; } M.set(id, o); }
    return [...M.values()].map(o => ({ id: o.id, n: o.n || o.q || 1, ch: o.n ? 1 : 1 - o.falta, peso: peso(o.id) })).sort((a, b) => b.peso - a.peso || b.ch - a.ch);
  }

  // ---------------- 🏆 os últimos que derrubaram. O servidor só guarda o último de cada chefe; aqui ficam os 5 mais novos que este aparelho viu
  const CHAVE = 'kvx_chefes_hist', MAX = 5; let H = null; const ler = () => H || (H = tenta(() => JSON.parse(localStorage.getItem(CHAVE)), null) || {});
  function viu(l) { const h = ler(); let novo = false; for (const o of l || []) { if (!o || !o.matou || !o.quando) continue; const L = h[o.id] || (h[o.id] = []); if (L.some(q => q[1] === o.quando)) continue; L.push([String(o.matou).slice(0, 24), o.quando]); L.sort((a, b) => b[1] - a[1]); L.length = Math.min(L.length, MAX); novo = true; } if (novo) try { localStorage.setItem(CHAVE, JSON.stringify(h)); } catch (e) { } }
  const ultimos = id => ler()[id] || [];
  return { de, vezes, quedas, viu, ultimos, pedidos, serve };
})();
