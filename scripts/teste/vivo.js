// Deixa um jogo aberto, já dentro do mundo, para testar várias coisas sem abrir tudo de novo a cada vez.
//   PORTA=9333 node scripts/teste/vivo.js &            # celular (use MAC=1 para a tela de computador)
//   node scripts/teste/fala.js 'P.lv'                   # roda no jogo e mostra a resposta
//   node scripts/teste/fala.js @arquivo.js foto.png      # roda o arquivo e fotografa
// Mudou o código do jogo? Feche este (pkill -f vivo.js) e abra de novo.
if (!process.env.PORTA) process.env.PORTA = '9333';
const { abrir } = require('./base');
(async () => {
  const t = Date.now(), T = await abrir({ hash: process.env.HASH || '', celular: !process.env.MAC });
  await T.p.evaluate(() => { window.__erros = []; window.addEventListener('error', e => window.__erros.push(String(e.message).slice(0, 200))); setInterval(() => { if (!window.MORTAL) { P.hp = stats.maxHp(); P.dead = false; } }, 50); });
  /* a tela da Presença abre sozinha uma vez por dia e tapava as fotos: fecha ela */
  await T.p.evaluate(() => { setInterval(() => { const b = [...document.querySelectorAll('button')].find(b => b.offsetParent && b.textContent.trim() === 'Depois'); if (b) b.click(); }, 600); });
  console.log('PRONTO', process.env.PORTA, Math.round((Date.now() - t) / 1000) + 's', JSON.stringify(T.errs.slice(0, 5)));
  setInterval(() => { if (T.errs.length > (T.vistos || 0)) { console.log('ERRO', T.errs.slice(T.vistos || 0).join('\n')); T.vistos = T.errs.length; } }, 1000);
})().catch(e => { console.log('FALHOU', e.message); process.exit(1); });
