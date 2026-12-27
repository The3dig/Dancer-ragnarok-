// Exemplo: entra no jogo, fotografa a cidade e imprime os erros.  node scripts/teste/exemplo.js
const { abrir } = require('./base');
(async () => {
  const T = await abrir();
  const f = await T.foto('exemplo');
  console.log('RES', JSON.stringify({ foto: f, erros: T.errs.slice(0, 5), lv: await T.p.evaluate(() => P.lv) }));
  await T.fim();
})().catch(e => { console.log('FALHOU', e.message); process.exit(1); });
