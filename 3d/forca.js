// =====================================================================
//  ⚖️ Força: a régua dos eventos (01/01/2027). O dano de um herói cresce milhares de vezes do nível 15 ao 300, então vida fixa não serve: o que
//  dura uma hora para um cai num golpe para outro. Aqui ficam as três contas que os eventos usam para valer o mesmo em qualquer nível:
//    Forca.regua(nível)       dano por segundo de um herói fraco daquele nível (medido em scripts/teste/balanco)
//    Forca.medidor({...})     transforma o dano da pessoa em "segundos de luta". A força conta, mas pela raiz: quem bate dez vezes mais rende três
//                             nivel: a régua de um lugar com nível próprio (masmorra): quem passou muito dele anda rápido. No bicho, m.nivelF faz o mesmo com o golpe
//    Forca.veste(m, nível, {...})   põe um bicho de evento no nível de quem joga (seg = quantos segundos ele dura na mão de um herói fraco)
//    m.fere = .05             cada golpe dele tira 5% da vida de quem está começando naquele nível; quem tem equipamento bom sente menos (até menos da metade).
//                             O dano sai da defesa e da vida de quem apanha, na hora: tirar a armadura antes da luta só piora
//    Forca.coletivo({...})    a vida de um chefe que é de todos ao mesmo tempo e não passa pelo servidor (Primeiro Silêncio, Batalha das Facções, Verme):
//                             cada um publica na presença os SEGUNDOS DE LUTA que já deu, e a vida é o total menos a soma. Ver o comentário na função
// =====================================================================
'use strict';
const Forca = (() => {
  const REGUA = [[1, 25], [8, 90], [15, 250], [40, 3200], [70, 19000], [110, 640000], [150, 2.2e6], [200, 4.6e6], [300, 26e6]];
  const regua = L => { let i = 1; while (i < REGUA.length - 1 && REGUA[i][0] < L) i++; const a = REGUA[i - 1], b = REGUA[i], u = Math.max(0, Math.min(1, (L - a[0]) / (b[0] - a[0]))); return Math.exp(Math.log(a[1]) + (Math.log(b[1]) - Math.log(a[1])) * u); };
  /* leva(dano) a cada golpe e passo(dt) a cada quadro: devolve quantos segundos de luta aquele quadro valeu (entre min e max por segundo, zero para quem parou de bater) */
  function medidor({ pot = .5, min = .25, max = 1, folga = 2, nivel = 0 } = {}) {
    let taxa = 0, ult = -99;
    return { leva(v) { taxa += v / 3; ult = time; }, passo(dt) { taxa *= Math.exp(-dt / 3); if (time - ult > folga || P.dead) return 0; return dt * Math.max(min, Math.min(max, Math.pow(taxa / regua(nivel || P.lv), pot))); }, zera() { taxa = 0; ult = -99; }, get parado() { return time - ult; } };
  }
  /* vida (já com o que a casca segura) e defesa de um herói com equipamento simples, por nível: [nível, vida, defesa] */
  const CORPO = [[1, 331, 5], [5, 379, 12], [15, 561, 18], [30, 2193, 85], [60, 2986, 90], [110, 14293, 465], [200, 25296, 823], [300, 47400, 1471]];
  const corpo = (L, k) => { let i = 1; while (i < CORPO.length - 1 && CORPO[i][0] < L) i++; const a = CORPO[i - 1], b = CORPO[i], u = Math.max(0, Math.min(1, (L - a[0]) / (b[0] - a[0]))); return Math.exp(Math.log(a[k]) + (Math.log(b[k]) - Math.log(a[k])) * u); };
  /* quanto o corpo desta pessoa aguenta a mais que o do iniciante do mesmo nível (1 = igual) */
  const vigor = (L = P.lv) => Math.max(.85, Math.min(2.4, Math.sqrt(stats.maxHp() / stats.casca() / corpo(L, 1) * (1 + stats.def() / corpo(L, 2)) / 2)));
  /* o ataque que tira aquela parte da vida de quem joga aqui (usado no hurtPlayer) */
  const atk = (parte, m) => { const x = parte * stats.maxHp() / vigor(m && m.nivelF) / stats.casca(); return Math.min(x + stats.def(), x / ((m && m.d.perfura) || .4)); };
  /* bicho comum mais perto daquele nível (os de minijogo e os das fendas ficam de fora) */
  const tipos = L => Object.keys(MOBDEF).filter(t => { const d = MOBDEF[t]; return !d.boss && !d.mini && !d.world && !d.alfa && !d.field && !d.terra && d.drops && d.lv < 900 && !/^jb_/.test(t); }).sort((a, b) => Math.abs(MOBDEF[a].lv - L) - Math.abs(MOBDEF[b].lv - L));
  function veste(m, L, { nome, seg = 2, fere = .035, def = 1, xp = 1, escala = 1, mini = false, cr = 12 } = {}) {
    m.d = { ...m.d, name: nome || m.d.name, lv: L, hp: Math.max(20, Math.round(regua(L) * seg)), atk: Math.max(3, Math.round(Devorador.conta(L, 2))), def: Math.round(Devorador.conta(L, 3) * def), xp: Math.round((typeof Tower !== 'undefined' ? Tower.xpCampo(L) : m.d.xp) * xp), zeny: [Math.round(L * cr * .7), Math.round(L * cr * 1.3)], aggro: 30, respawn: 1e9, mini, boss: false, alfa: false, field: false, drops: [] };
    m.hp = m.maxHp = m.hpV = m.d.hp; m.fere = fere; m.noRespawn = true; if (escala !== 1) m.model.g.scale.multiplyScalar(escala);
    const sp = m.lab.querySelector('span'); if (sp) sp.innerHTML = `${m.d.name} <small>Nv ${L}</small>`; return m;
  }
  /* campo: onde fica no personagem (e vai para a presença): { c: id, v: 2, s: segundos lutando, prem: prêmios do caminho, pago, u: { q: segundos }, k: { q: quanto falta } }
     rede: o nome do campo na presença dos outros · cheia(q): quantos segundos de um herói comum sozinho o chefe q dura · gente: com n pessoas, o total anda n elevado a isto
       abre(id)           começa ou retoma a luta daquele id
       bate(m, v)         a cada golpe. O golpe não derruba: quem decide são os segundos
       passo(dt, q, n)    a cada quadro, com n pessoas batendo junto: true se a pessoa está lutando
       junta()            duas vezes por segundo: soma o que os outros publicaram. Quem sai da rede continua contado: a vida não volta
       falta[q]           quanto falta do chefe q, de 1 a 0 · lutou(): os segundos da pessoa nesta luta */
  function coletivo({ campo, rede, cheia, gente = .6, med = {}, quais = ['x'] }) {
    const M = medidor({ pot: .5, min: .35, max: 2, ...med }), falta = {}, outros = new Map(); let id = null, feito = 0; for (const q of quais) falta[q] = 1;
    const meu = () => { const f = P[campo]; return f && f.v === 2 && f.c === id ? f : null; };
    function abre(c) { if (c !== id) { id = c; outros.clear(); M.zera(); for (const q of quais) falta[q] = 1; } if (!meu()) P[campo] = { c, v: 2, s: 0, prem: 0, pago: 0, u: Object.fromEntries(quais.map(q => [q, 0])), k: {} }; return P[campo]; }
    return { falta, abre, meu, medidor: M, lutou: () => (meu() || { s: 0 }).s,
      bate(m, v) { M.leva(v); m.hp = Math.max(m.maxHp * .002, m.hp); },
      passo(dt, q, n = 1) { const f = meu(), v = f ? M.passo(dt) : 0; if (!(v > 0)) return false; f.s += dt; f.u[q] += v / Math.pow(Math.max(1, n), 1 - gente); return true; },
      pesa(q, seg) { const f = meu(); if (f) { f.s += seg; f.u[q] += seg; } },
      junta() {
        const f = meu(); if (!f) return; feito++; f.s = +f.s.toFixed(2); const soma = {}; for (const q of quais) soma[q] = f.u[q] = +f.u[q].toFixed(2);
        for (const r of typeof Net !== 'undefined' && Net.peers ? Net.peers() : []) { const o = r.s && r.s[rede]; if (!o || o.v !== 2 || o.c !== id || !o.u) continue; const g = outros.get(r.peer) || {}; outros.set(r.peer, g); for (const q of quais) { const t = cheia(q); g[q] = Math.max(g[q] || 0, Math.min(t * 1.2, +o.u[q] || 0)); const k = o.k ? +o.k[q] : NaN; if (k >= 0 && k < falta[q]) falta[q] = k; } }
        for (const g of outros.values()) for (const q of quais) soma[q] += g[q] || 0; for (const q of quais) { falta[q] = Math.max(0, Math.min(falta[q], 1 - soma[q] / cheia(q))); f.k[q] = +falta[q].toFixed(4); }
      } };
  }
  return { regua, medidor, tipos, veste, vigor, atk, coletivo };
})();
