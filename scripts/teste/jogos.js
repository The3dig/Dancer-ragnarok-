// Testa as masmorras de jogo (jogos.js): Central, Cofre dos Blocos, Trilha dos Ventos e Fliperama.
const { abrir } = require('./base');
(async () => {
  const T = await abrir(), p = T.p, out = {};
  await p.evaluate(() => { setInterval(() => { P.hp = 1e9; P.dead = false; const e = document.getElementById('pres'); if (e) e.remove(); }, 50); });
  await p.evaluate(() => Catacumba.irLimiar('central')); await p.waitForTimeout(2500);
  await p.evaluate(() => { const d = Jogos.DG[0]; P.x = Catacumba.LIM.x + d.x + 12; P.z = Catacumba.LIM.z + d.z; P.face = -Math.PI / 2; camS.yaw = Math.PI / 2; });
  await p.waitForTimeout(1500); out.central = await T.foto('j_central');
  await p.evaluate(() => Jogos.Blocos.entrar()); await p.waitForTimeout(2500);
  out.blocos = await T.foto('j_blocos');
  out.bl = await p.evaluate(async () => { const ms = mobs.filter(m => m.jb); let n = 0; for (const m of ms.slice(0, 12)) { dmgMob(m, 1e9); n++; } await new Promise(r => setTimeout(r, 3000)); return { total: Jogos.TOTAL, objs: ms.length, hud: document.querySelector('.jg-hud:not(.hidden)')?.textContent }; });
  out.blocos2 = await T.foto('j_blocos2');
  await p.evaluate(() => Jogos.Corrida.entrar()); await p.waitForTimeout(6000);
  out.corrida = await T.foto('j_corrida');
  out.co = await p.evaluate(() => document.querySelector('.jg-hud:not(.hidden)')?.textContent);
  await p.evaluate(() => Jogos.Fliper.entrar()); await p.waitForTimeout(2500);
  out.fliper = await T.foto('j_fliper');
  for (const j of (process.env.TELAS ? ['selva', 'invasores', 'tijolada'] : [])) { await p.evaluate(j => { closeDialog && closeDialog(); Jogos.Arcade.abrir(j); }, j); await p.keyboard.down('ArrowRight'); await p.waitForTimeout(1200); await p.keyboard.press('Space'); await p.waitForTimeout(800); await p.keyboard.up('ArrowRight'); out[j] = await T.foto('j_' + j); await p.evaluate(() => Jogos.Arcade.fechar()); }
  console.log('RES', JSON.stringify({ ...out, erros: T.errs.slice(0, 8) }));
  await T.fim();
})().catch(e => { console.log('FALHOU', e.message); process.exit(1); });
