// =====================================================================
//  🔩 CADA PEÇA É UMA (31/12, o Ludi: "essas minhas armas estão com o mesmo refino e despertar... assim que eu desequipo a refinada,
//  as 2 na bag ficam iguais").
//
//  Antes, o refino (P.refine), as estrelas (P.desp) e a ascensão (P.asc) eram guardados pelo TIPO da peça: quem tinha duas iguais via o
//  mesmo +10 nas duas. Agora a peça que foi melhorada ganha um número só dela, no fim do nome:
//
//      espinho_soberano            → peça comum. As comuns continuam empilhadas: P.inv.espinho_soberano = 3
//      espinho_soberano__pk3f9a    → UMA peça melhorada: P.inv[...] = 1, e P.refine / P.desp / P.asc com esse mesmo nome
//
//  ITEMS['espinho_soberano__pk3f9a'] devolve a ficha do espinho_soberano sozinho (nome, força, conjunto...), sem aparecer em Object.keys(ITEMS).
//  Então vestir, baú, sacola, quebrar e vender funcionam sem saber de nada. Só precisa de cuidado quem COMPARA nomes de item:
//
//   · "a pessoa tem esta peça?"  → Pecas.tem(id) (mochila ou corpo) · Pecas.naBolsa(id) (quantas, contando as melhoradas)
//   · nome do tipo (desenho, preço, Livro, Manual, tabela)  → Pecas.base(id)
//   · tirar uma da mochila sem escolher  → Pecas.tira(id): leva a comum primeiro e devolve o nome da que saiu
//   · vai melhorar  → Pecas.separa(espaço) ou Pecas.propria(id) ANTES de escrever em P.refine / P.desp / P.asc
//   · sai para outra pessoa ou para o servidor  → sempre Pecas.base(id): lá fora ninguém conhece o número (e o refino não vai junto, como sempre foi)
//   · guardar UMA peça escolhida em outro lugar (o Livro) e devolver a mesma  → const r = Pecas.guarda(id) · Pecas.devolve(r). r = { id, r, d, a } é o
//     registro inteiro dela (nome com o número, refino, estrelas, ascensão): basta salvar r. P.livro.g já está protegido da limpeza.
//     A carta não entra: ela é do ESPAÇO do corpo (P.cards.arma, P.cards.elmo...), não da peça, e continua no espaço quando a peça sai
//   · lugar novo onde uma peça pode ficar guardada  → Pecas.LUGARES.push(() => o_objeto), senão o limparRefino (vida.js) apaga o refino dela
//
//  arruma() faz a passagem de quem já jogava e conserta o que alguém escrever pelo tipo. Ninguém perde peça, refino, estrela nem ascensão:
//  a que está no corpo fica com tudo (dois anéis iguais no corpo: os dois ficam); sem nenhuma no corpo, fica a da mochila, depois a do baú,
//  do Livro, da sacola, da banca. As outras iguais voltam a ser o que sempre foram: comuns.
//
//  PARA VOLTAR ATRÁS: não desfazer o commit (os salvamentos já têm os números). Trocar LIGADO para false e publicar: tudo volta a ser por tipo.
// =====================================================================
'use strict';
const Pecas = (() => {
  const LIGADO = true, RX = /^(?!cf_)(.+?)__p([a-z0-9]{4,8})$/, ONDE = ['refine', 'desp', 'asc'], LUGARES = [];
  const base = id => { if (typeof id !== 'string' || id.indexOf('__p') < 0) return id; const m = RX.exec(id); return m ? m[1] : id; };
  const una = id => base(id) !== id, val = (k, id) => (P[k] && P[k][id]) || 0, marcada = id => ONDE.some(k => val(k, id) > 0);

  /* a ficha da peça numerada é a do tipo dela. Só passa por aqui quem não existe na lista: item comum continua direto */
  Object.setPrototypeOf(ITEMS, new Proxy({}, {   /* a fusão de cartas (cartas_poder.js) usa o mesmo jeito e fica na frente deste */
    get(t, k) { const b = typeof k === 'string' ? base(k) : k; if (b !== k && Object.prototype.hasOwnProperty.call(ITEMS, b)) { Object.defineProperty(ITEMS, k, { value: ITEMS[b], enumerable: false, configurable: true, writable: true }); return ITEMS[b]; } return undefined; },
  }));

  const corpo = () => (P._duelo || P).equip || {}, bau = () => (P.casa && P.casa.bau) || {}, livro = () => (P.chap && P.chap.p) || {};
  function nova(b) { let id; do id = b + '__p' + Math.random().toString(36).slice(2, 7).padEnd(4, '0'); while (marcada(id) || P.inv[id] > 0); return id; }
  function passa(b, id) { for (const k of ONDE) { const v = val(k, b); if (v) (P[k] = P[k] || {})[id] = v; } return id; }
  function limpa(b) { for (const k of ONDE) if (P[k]) delete P[k][b]; }

  /* a peça deste espaço do corpo passa a ter número (se ainda não tem) e devolve o nome dela */
  function separa(sl) { const E = corpo(), id = E[sl]; if (!LIGADO || !id || una(id)) return id; const n = nova(id); E[sl] = n; if (P.encanto && P.encanto.sl === sl && P.encanto.id === id) P.encanto.id = n; return n; }
  /* uma peça que é da pessoa, no corpo ou na mochila */
  function propria(id) { if (!LIGADO || una(id)) return id; const sl = Object.keys(corpo()).find(s => corpo()[s] === id); if (sl) return separa(sl); if (P.inv[id] > 0) { const n = nova(id); P.inv[id]--; P.inv[n] = 1; return n; } return id; }

  const irmas = (id, o = P.inv) => { const b = base(id); return Object.keys(o || {}).filter(k => o[k] > 0 && base(k) === b); };
  const naBolsa = id => P.inv[id] > 0 && !ehPeca(id) ? P.inv[id] : irmas(id).reduce((s, k) => s + P.inv[k], 0), ehPeca = id => !!ITEMS[id] && ITEMS[id].kind === 'equip';
  const vestida = id => { const b = base(id); return Object.values(P.equip || {}).some(q => q && base(q) === b); }, tem = id => naBolsa(id) > 0 || vestida(id);
  function tira(id) { const b = base(id), k = P.inv[b] > 0 ? b : irmas(b).sort((x, y) => val('refine', x) + val('desp', x) + val('asc', x) - val('refine', y) - val('desp', y) - val('asc', y))[0]; if (!k) return null; P.inv[k]--; if (una(k) && !(P.inv[k] > 0)) delete P.inv[k]; return k; }
  /* tira da mochila exatamente ESTA (a comum, se o nome vier sem número) e devolve o registro inteiro dela; null se não estiver na mochila */
  function guarda(id) { if (!(P.inv[id] > 0) || !ehPeca(id)) return null; P.inv[id]--; if (una(id) && !(P.inv[id] > 0)) delete P.inv[id]; return una(id) ? { id, r: val('refine', id), d: val('desp', id), a: val('asc', id) } : { id, r: 0, d: 0, a: 0 }; }
  /* a mesma peça de volta na mochila, com tudo o que era dela; devolve o nome com que ela ficou */
  function devolve(q) { if (!q || !q.id || !ITEMS[base(q.id)]) return null; let id = q.id; const m = { refine: q.r | 0, desp: q.d | 0, asc: q.a | 0 }, tinha = Object.values(m).some(v => v > 0); if (tinha && (!una(id) || P.inv[id] > 0)) id = nova(base(id)); if (tinha && LIGADO) for (const k of ONDE) if (m[k]) (P[k] = P[k] || {})[id] = Math.max(m[k], val(k, id)); if (!tinha && !marcada(id)) id = base(id); P.inv[id] = (P.inv[id] || 0) + 1; return id; }
  /* { espinho__pabcd: 1, espinho: 2 } → { espinho: 3 }: o que os outros veem */
  const paraFora = o => { const r = {}; for (const k in o || {}) r[base(k)] = (r[base(k)] || 0) + o[k]; return r; };

  /* todos os lugares onde uma peça numerada pode estar, num texto só (o limparRefino pergunta aqui) */
  const guardadas = () => { const s = [P.graves, P.grave, bau(), livro(), P.livro && P.livro.g, P.leilao && [P.leilao.env, P.leilao.pc]]; for (const f of LUGARES) try { s.push(f()); } catch (e) { } return JSON.stringify(s); };

  function arruma() {
    if (!P || !P.inv || !Object.keys(P.inv).length || P._duelo) return; if (!LIGADO) return junta(); const E = P.equip || {}, B = bau();
    const tipos = new Set(ONDE.flatMap(k => Object.keys(P[k] || {}).filter(id => !una(id))));
    for (const b of tipos) {
      if (!ITEMS[b]) continue; if (!marcada(b)) { limpa(b); continue; }
      const no = Object.keys(E).filter(sl => E[sl] === b); if (no.length) { for (const sl of no) passa(b, separa(sl)); limpa(b); continue; }
      const caixa = [P.inv, B, ...(P.graves || []).map(g => g.items)].find(o => o && o[b] > 0);
      if (caixa) { const n = passa(b, nova(b)); caixa[b]--; if (!(caixa[b] > 0) && caixa !== P.inv) delete caixa[b]; caixa[n] = 1; limpa(b); continue; }
      if (P.grave && P.grave.id === b && !(P.grave.n > 1)) { P.grave.id = passa(b, nova(b)); limpa(b); continue; }
      if (P.chap && P.chap.a && P.chap.a[b]) { const n = livro()[b]; if (n) { for (const k of ONDE) if (val(k, b) > val(k, n)) (P[k] = P[k] || {})[n] = val(k, b); } else (P.chap.p = P.chap.p || {})[b] = passa(b, nova(b)); limpa(b); }   /* o que não achou lugar o limparRefino resolve, como antes */
    }
    for (const o of [P.inv, B]) for (const k of Object.keys(o)) if (una(k)) {
      const q = o[k]; if (!(q > 0)) { delete o[k]; continue; }
      if (!marcada(k)) { delete o[k]; o[base(k)] = (o[base(k)] || 0) + q; } else if (q > 1) { o[k] = 1; o[base(k)] = (o[base(k)] || 0) + q - 1; }   /* número sem melhoria não precisa existir; e número é de uma só */
    }
  }
  /* o caminho de volta (LIGADO = false): tudo por tipo outra vez, com o melhor de cada um */
  function junta() {
    const E = P.equip || {}; for (const sl in E) E[sl] = base(E[sl]); for (const o of [P.inv, bau(), ...(P.graves || []).map(g => g.items)]) for (const k of Object.keys(o || {})) if (una(k)) { const q = o[k]; delete o[k]; o[base(k)] = (o[base(k)] || 0) + q; }
    if (P.grave) P.grave.id = base(P.grave.id); if (P.encanto) P.encanto.id = base(P.encanto.id); if (P.chap) delete P.chap.p; for (const q of Object.values(P.livro && P.livro.g || {})) if (q && q.id) q.id = base(q.id); if (P.leilao) { delete P.leilao.pc; for (const o of Object.values(P.leilao.env || {})) delete o.pc; }
    for (const k of ONDE) for (const id of Object.keys(P[k] || {})) if (una(id)) { P[k][base(id)] = Math.max(P[k][base(id)] || 0, P[k][id]); delete P[k][id]; }
  }
  return { base, una, separa, propria, naBolsa, vestida, tem, tira, guarda, devolve, irmas, paraFora, guardadas, arruma, LUGARES };
})();
