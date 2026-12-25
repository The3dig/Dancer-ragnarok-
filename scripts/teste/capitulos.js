// Teste dos Capítulos do Livro (capitulos.js) e dos brasões da viagem rápida.  node scripts/teste/capitulos.js
const { abrir } = require('./base');
(async () => {
  const T = await abrir();
  const r = { caps: [] };
  await T.p.evaluate(() => { P.lv = 300; setInterval(() => { P.hp = stats.maxHp(); P.dead = false; }, 50); P.zeny = 1e6; });
  /* viagem rápida com todas as cidades (uma trancada) */
  await T.foto('cap_viagem', () => { P.warps = { solmira: 1, kharum: 1, cidadela: 1, acampamento: 1, clareira: 1, praia: 1, vigilia: 1, refugio: 1 }; Quests.warp('solmira'); }, 800);
  r.viagem = await T.p.evaluate(() => document.querySelectorAll('#dialog .dest-ic.brasao').length);
  await T.p.evaluate(() => closeDialog());
  const fecha = () => T.p.evaluate(() => { document.querySelectorAll('#pres, .anuncio, #anuncio').forEach(e => e.remove()); });
  for (let i = 0; i < 5; i++) {
    await fecha();
    await T.p.evaluate(i => Capitulos.entrar(i), i);
    await T.p.waitForTimeout(2500);
    await fecha(); await T.foto('cap_' + i, () => { }, 1500);
    const o = await T.p.evaluate(i => { const S = Capitulos.SALAS[i]; const ms = mobs.filter(m => m.capS === S); const ch = ms.find(m => m.chefe);
      /* mata um para ver se volta */
      const a = ms.find(m => !m.chefe); if (a) { a.hp = 1; } return { zona: zoneOf(P.x, P.z), n: ms.length, chefe: ch ? ch.d.name + ' ' + Math.round(ch.hp) : null, tipos: [...new Set(ms.map(m => m.d.name))], xp: ms[0] && ms[0].d.xp, hp: ms[0] && ms[0].d.hp }; }, i);
    r.caps.push(o);
  }
  /* sai pelo arco do último */
  r.sair = await T.p.evaluate(async () => { const S = Capitulos.SALAS[4]; P.x = S.saidaIn.x; P.z = S.saidaIn.z + 6; await new Promise(f => setTimeout(f, 2000)); P.x = S.saidaIn.x; P.z = S.saidaIn.z; await new Promise(f => setTimeout(f, 1500)); return { zona: zoneOf(P.x, P.z), sobra: mobs.filter(m => m.capS).length, naCena: !!S.g.parent }; });
  /* a Central com o portal novo */
  await T.foto('cap_central', () => { }, 1500);
  r.erros = T.errs.slice(0, 8);
  console.log('RES', JSON.stringify(r));
  await T.fim();
})().catch(e => { console.log('FALHOU', e.message); process.exit(1); });
