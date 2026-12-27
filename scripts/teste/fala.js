// Conversa com o jogo aberto pelo vivo.js.  node scripts/teste/fala.js 'código ou @arquivo.js' [foto.png] [espera em ms]
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const [, , cod, foto, espera] = process.argv, porta = process.env.PORTA || '9333';
  const b = await chromium.connectOverCDP('http://localhost:' + porta), p = b.contexts()[0].pages()[0];
  const js = cod.startsWith('@') ? fs.readFileSync(cod.slice(1), 'utf8') : cod;
  const r = await p.evaluate(async js => { const f = /\b(return|const|let|for|if|await)\b/.test(js) ? new Function('return (async()=>{' + js + '})()') : new Function('return (' + js + ')'); const v = await f(); return v === undefined ? null : typeof v === 'string' ? v : JSON.stringify(v); }, js);
  if (r !== null) console.log(r);
  if (foto) { await p.waitForTimeout(Number(espera) || 1200); await p.screenshot({ path: foto }); console.log('foto', foto); }
  process.exit(0);   /* só solta a conversa: o jogo continua aberto */
})().catch(e => { console.log('FALHOU', e.message.slice(0, 600)); process.exit(1); });
