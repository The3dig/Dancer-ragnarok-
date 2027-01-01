// =====================================================================
//  ⚖️ Força: a régua dos eventos (01/01/2027). O dano de um herói cresce milhares de vezes do nível 15 ao 300, então vida fixa não serve: o que
//  dura uma hora para um cai num golpe para outro. Aqui ficam as três contas que os eventos usam para valer o mesmo em qualquer nível:
//    Forca.regua(nível)       dano por segundo de um herói fraco daquele nível (medido em scripts/teste/balanco)
//    Forca.medidor({...})     transforma o dano da pessoa em "segundos de luta". A força conta, mas pela raiz: quem bate dez vezes mais rende três
//                             nivel: a régua de um lugar com nível próprio (masmorra): quem passou muito dele anda rápido. No bicho, m.nivelF faz o mesmo com o golpe
//    Forca.veste(m, nível, {...})   põe um bicho de evento no nível de quem joga (seg = quantos segundos ele dura na mão de um herói fraco)
//    m.fere = .05             cada golpe dele tira 5% da vida de quem está começando naquele nível; quem tem equipamento bom sente menos (até menos da metade).
//                             O dano sai da defesa e da vida de quem apanha, na hora: tirar a armadura antes da luta só piora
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
  const tipos = L => Object.keys(MOBDEF).filter(t => { const d = MOBDEF[t]; return !d.boss && !d.mini && !d.world && !d.alfa && !d.field && d.drops && d.lv < 900 && !/^jb_/.test(t); }).sort((a, b) => Math.abs(MOBDEF[a].lv - L) - Math.abs(MOBDEF[b].lv - L));
  function veste(m, L, { nome, seg = 2, fere = .035, def = 1, xp = 1, escala = 1, mini = false, cr = 12 } = {}) {
    m.d = { ...m.d, name: nome || m.d.name, lv: L, hp: Math.max(20, Math.round(regua(L) * seg)), atk: Math.max(3, Math.round(Devorador.conta(L, 2))), def: Math.round(Devorador.conta(L, 3) * def), xp: Math.round((typeof Tower !== 'undefined' ? Tower.xpCampo(L) : m.d.xp) * xp), zeny: [Math.round(L * cr * .7), Math.round(L * cr * 1.3)], aggro: 30, respawn: 1e9, mini, boss: false, alfa: false, field: false, drops: [] };
    m.hp = m.maxHp = m.hpV = m.d.hp; m.fere = fere; m.noRespawn = true; if (escala !== 1) m.model.g.scale.multiplyScalar(escala);
    const sp = m.lab.querySelector('span'); if (sp) sp.innerHTML = `${m.d.name} <small>Nv ${L}</small>`; return m;
  }
  return { regua, medidor, tipos, veste, vigor, atk };
})();
