// 📖 As missões dos personagens do livro, do começo ao fim, nos cinco Capítulos (as mortes são contadas de mentira; o resto é o jogo de verdade).
//   bash scripts/teste/sobe.sh ; node scripts/teste/vozes.js
// Confere: a pessoa está lá e dá para chegar nela, as quatro missões em ordem, as três pistas alcançáveis, a página de cada um, a missão
// final com a Cronista Ilda, o título e a aura, e que nada disso aparece para quem é nível baixo.
const { abrir } = require('./base');
(async () => {
  const T = await abrir(), r = await T.p.evaluate(async () => {
    const w = ms => new Promise(f => setTimeout(f, ms)), out = { baixo: Vozes.LISTA.filter(q => Quests.byId[q.id].lv <= P.lv).length }, clica = t => { const b = [...document.querySelectorAll('#dialog .dopts button')].find(x => x.textContent.includes(t)); if (b) b.click(); return !!b; }; P.lv = 299; P.hp = 1e9; stats.maxHp = () => 1e9;
    for (const [i, [k, V]] of Object.entries(Vozes.VOZ).entries()) {
      Capitulos.entrar(i); for (let t = 0; t < 60 && !(V.S.feito && V.pistas); t++) await w(200); await w(1200); P.protT = time + 999; const o = out[k] = { corpo: !!(V.n.povo && V.n.povo.q), cara: !!Retratos.de(V.nome), livre: !blocked(V.n.x, V.n.z + 1.8, .4), passos: [] };
      for (const [j, q] of V.q.entries()) {
        P.x = V.n.x; P.z = V.n.z + 2; if (!Quests.ativa(q.id)) { talk(V.n); await w(80); clica(q.t); await w(80); clica('Aceitar'); await w(80); } if (!Quests.ativa(q.id)) { o.passos.push('NÃO ACEITOU ' + q.t); break; } closeDialog(); const Q = Quests.byId[q.id];
        for (const [s, st] of Q.steps.entries()) if (st.kill) for (let n = 0; n < st.n; n++) Quests.onKill({ type: st.kill }); else { if (blocked(st.reach[0], st.reach[1], .4)) o.passos.push('pista presa ' + s); P.x = st.reach[0] + 1; P.z = st.reach[1]; for (let t = 0; t < 12 && !Quests.prog(q.id, s); t++) await w(150); if (!Quests.prog(q.id, s)) o.passos.push('pista não contou ' + s); closeDialog(); }
        P.x = V.n.x; P.z = V.n.z + 2; talk(V.n); await w(80); const ok = clica('Entregar'); await w(450); closeDialog(); o.passos.push(ok && Quests.feita(q.id) ? 'ok' : 'NÃO ENTREGOU ' + q.t);
      }
    }
    out.paginas = P.inv.pagina_fim || 0; Central.ir(); let I = null; for (let t = 0; t < 60 && !I; t++) { await w(250); I = NPCS.find(n => n.name === 'Cronista Ilda'); } if (I) { talk(I); await w(80); clica('O que Fica'); await w(80); clica('Aceitar'); await w(80); talk(I); await w(80); clica('Entregar'); await w(3600); } out.fim = { feita: Quests.feita('cap_fim'), titulo: Cos.tem('titulo', 'leitor_fim'), aura: Cos.tem('aura', 'paginas_fim'), sobrou: P.inv.pagina_fim || 0 }; return out;
  });
  console.log('RES', JSON.stringify(r), 'ERROS', JSON.stringify(T.errs.slice(0, 5))); await T.fim();
})().catch(e => { console.log('FALHOU', e.message.slice(0, 600)); process.exit(1); });
