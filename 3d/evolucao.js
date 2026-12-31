// =====================================================================
//  Evolução de classe: provações longas nos lugares mais difíceis
//  (Torre do Cisma, Ruínas). Quem entrega é o Vigia Morvan, na Cidadela.
// =====================================================================
'use strict';
const Evo = (() => {
  const Q = [null,
    { lv: 20, title: 'Provação da 2ª classe', need: [
      { kill: 'sentinela', n: 15, txt: 'Derrote 15 Sentinelas do Vazio (Torre do Cisma)' },
      { kill: 'guardiao', n: 1, txt: 'Derrote a Sentinela sem Rosto (Ruínas das Areias)' },
      { item: 'lasca', n: 5, txt: 'Traga 5 Lascas de Armadura' }] },
    { lv: 40, title: 'Provação da 3ª classe', need: [
      { kill: 'sentinela', n: 40, txt: 'Derrote 40 Sentinelas do Vazio' },
      { kill: 'esfera', n: 25, txt: 'Derrote 25 Fragmentos Errantes (Torre)' },
      { kill: 'guardiao', n: 3, txt: 'Derrote a Sentinela sem Rosto 3 vezes' },
      { item: 'essencia', n: 3, txt: 'Traga 3 Essências Negras' }] },
  ];
  const next = () => (P.tier || 0) + 1;
  const prog = r => r.kill ? Math.min(r.n, (P.evo.k[r.kill] || 0)) : Math.min(r.n, P.inv[r.item] || 0);
  const done = () => P.evo && Q[P.evo.t].need.every(r => prog(r) >= r.n);
  function onKill(m) { if (P.evo) { P.evo.k[m.type] = (P.evo.k[m.type] || 0) + 1; if (done() && !P.evo.avisou) { P.evo.avisou = 1; log('⚔️ Provação concluída! Volte ao <b>Vigia Morvan</b>, na Cidadela do Cisma.', 'gold'); } } }
  function html() {
    if (!P.evo) return '';
    const q = Q[P.evo.t];
    return `<div class="wt">⚔️ ${q.title}</div><div class="wb">${q.need.map(r => `${prog(r) >= r.n ? '✅' : '▫️'} ${r.txt} <b>${prog(r)}/${r.n}</b>`).join('<br>')}</div>`;
  }
  function mark() {
    const q = Q[next()]; if (!q) return '';
    if (P.evo) return done() ? '?:#c27aff' : '!:#8a7aa8';
    return P.lv >= q.lv ? '!:#c27aff' : '';
  }
  /* 🧭 31/12: cada tarefa é um botão que leva até o lugar dela (o Rone: "podia clicar ali no traga 5 lascas e ir atrás né") */
  const tarefas = () => { if (!P.evo) return []; const N = Q[P.evo.t].need, junto = N.filter(r => r.kill && prog(r) < r.n).map(r => r.kill); return N.map(r => ({ txt: r.txt, tem: prog(r), n: r.n, de: r.item ? { item: r.item, junto } : r })); }, falta = () => tarefas().filter(l => l.tem < l.n && l.de.kill).map(l => l.de.kill);
  /* a provação em andamento, para o Diário de Missões */
  const diario = () => P.evo ? { title: Q[P.evo.t].title, txt: `Prove o seu valor ao Vigia Morvan e abra o caminho para a ${P.evo.t + 1}ª classe: ${(TIERS[P.cls] || [])[P.evo.t]}.`, L: tarefas() } : null;
  /* 🗣️ 31/12: o Morvan fala (voz_npc.js): a sabedoria ao oferecer, o parabéns ao terminar. A legenda é o que ele diz */
  const voz = (f, reserva = '') => (typeof VozNpc !== 'undefined' && VozNpc.abre('morvan', f)) || reserva;
  function talk(eu) {
    const t = next(), q = Q[t]; if (!q) return false;
    const names = TIERS[P.cls] || [];
    if (!P.evo) {
      if (P.lv < q.lv) return false;
      dialog('💬 Vigia Morvan', `${voz('sab' + t)}${eu}, sinto a Essência crescer em você. Está na hora de deixar de ser apenas <b>${names[t - 1]}</b>.<br><br>
        Prove o seu valor e eu abro o caminho para a <b>${t + 1 === 2 ? '2ª' : '3ª'} classe: ${names[t]}</b>.<br><br>${IrAtras.linhas(q.need.map(r => ({ txt: r.txt, tem: r.item ? Math.min(r.n, P.inv[r.item] || 0) : 0, n: r.n, de: r, trava: 1 })))}
        <br><small>As novas habilidades já aparecem na sua árvore (📜) para você ler.</small>`,
        [{ label: 'Aceito a provação', fn: () => { P.evo = { t, k: {} }; log(`⚔️ <b>${q.title}</b> começou. Veja o progresso no canto da tela.`, 'gold'); save(); } }, { label: 'Agora não' }]);
      return true;
    }
    if (!done()) { dialog('💬 Vigia Morvan', `${voz(['falta1', 'falta2'], 'Ainda não.<br>')}${eu}, toque no que falta e eu mostro o caminho.${IrAtras.linhas(tarefas())}`); return true; }
    dialog('💬 Vigia Morvan', `${voz('par' + t)}Você conseguiu, ${eu}. A Torre do Cisma reconhece a sua força.<br><br>Ajoelhe-se… e levante como <b>${names[t]}</b>.`, [{ label: `✨ Evoluir para ${names[t]}`, fn: () => evolve(t) }]);
    return true;
  }
  function evolve(t) {
    for (const r of Q[t].need) if (r.item) P.inv[r.item] -= r.n;
    P.evo = null; const names = TIERS[P.cls], D = typeof Degraus !== 'undefined' ? Degraus : null;
    const troca = () => { P.tier = t; P.statPts += 5; P.skillPts += 2; refreshSkills(); buildHotbar(); P.hp = stats.maxHp(); P.sp = stats.maxSp(); rebuildAvatar(); save(); };
    /* 24/12: a cena das evoluções (formas_cena.js): o corpo racha, vira luz e a forma nova aparece */
    if (typeof Formas !== 'undefined') Formas.cena(P.cls, t, troca, D ? D.forma(t) : names[t], D ? D.poder(t) : names[t], D ? D.PODER[t] : ''); else troca();
    setTimeout(() => {
      log(`🌟 <b>${P.name}</b> evoluiu para a <b>${t + 1}ª classe: ${names[t]}</b>${D ? ` e agora é <b>${D.forma(t)}</b>. Poder novo: <b>${D.poder(t)}</b>. ${D.PODER[t]}` : ''} +5 pontos de atributo, +2 de habilidade e várias habilidades novas na árvore (📜), com ativas e passivas.`, 'gold');
      if (typeof Anuncio !== 'undefined' && Anuncio.global && D) Anuncio.global({ ic: '🐉', cor: 'ouro', tag: `${t}ª EVOLUÇÃO`, titulo: `${P.name} agora é ${D.forma(t)}!`, sub: `${t + 1}ª classe: ${names[t]}.`, seg: 7 });
    }, 5200);
  }
  // aviso clicável na tela: evolução disponível / provação em andamento / pronta para entregar
  function card() {
    const t = next(), q = Q[t]; if (!q) return null;
    const names = TIERS[P.cls] || [], cl = `${t + 1}ª classe: ${names[t] || ''}`;
    if (!P.evo) return P.lv >= q.lv ? { txt: `⭐ Você pode evoluir para a <b>${cl}</b>! Toque para ir até o Vigia Morvan`, mini: `Virar <b>${names[t]}</b>`, k: 'go' } : null;
    if (done()) return { txt: `✨ Provação completa! Toque para voltar ao Vigia Morvan e virar <b>${names[t]}</b>`, mini: `Provação pronta!`, k: 'done' };
    const r = q.need.find(r => prog(r) < r.n);
    return { txt: `⚔️ ${q.title}: ${r.txt} <b>${prog(r)}/${r.n}</b> · toque para ir`, mini: `${r.txt} <b>${prog(r)}/${r.n}</b>`, k: 'hunt', r };
  }
  function target() {
    const c = card(); if (!c) return null;
    if (c.k === 'go' || c.k === 'done') { const n = NPCS.find(n => n.id === 'watch'); return { x: n.x, z: n.z, name: 'Vigia Morvan' }; }
    const d = IrAtras.de(c.r); if (d) d.ir(); return null;   /* já sai andando e, na Torre, entra no andar certo */
  }
  return { card, target, onKill, html, mark, talk, falta, diario, get active() { return !!P.evo; } };
})();
