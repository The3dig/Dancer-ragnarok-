// Tela de escolha do herói (palco.js): abre até a criação e fica aberta na porta PORTA para fotografar com fala.js.
//   PORTA=9335 node scripts/teste/escolha.js [larg] [alt] [celular 0/1]
const { chromium, devices } = require('playwright');
(async () => {
  const [, , w = 844, h = 390, cel = 1] = process.argv.map((v, i) => i > 1 ? Number(v) : v), b = await chromium.launch({ args: ['--remote-debugging-port=' + (process.env.PORTA || 9335)] });
  const ctx = await b.newContext(cel ? { ...devices['iPhone 13'], viewport: { width: w, height: h } } : { viewport: { width: w, height: h } }); await ctx.addInitScript(() => { window.VITRINE_MS = 6000; try { localStorage.setItem('reino-tela-antiga', '1'); } catch (e) { } try { if (!window.COM_ABERTURA) localStorage.setItem('kvx_abertura', '2'); } catch (e) { } });
  const p = await ctx.newPage(), errs = []; p.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 200)); }); p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 400)));
  await p.goto('http://localhost:8765/3d/index.html?servidor=' + encodeURIComponent('ws://localhost:8790'), { timeout: 40000 }); await p.waitForSelector('.in-go', { timeout: 60000 }); await p.waitForFunction(() => !document.getElementById('btn-new').disabled, null, { timeout: 90000 });
  await p.$eval('.in-go', e => e.click()); await p.waitForSelector('.lg-form', { timeout: 20000 });
  { const ws = await p.evaluate(() => typeof Nuvem !== 'undefined' ? Nuvem.WS : ''); if (!/^ws:\/\/(localhost|127\.0\.0\.1):/.test(ws)) throw new Error('PARADO: o teste ia entrar no servidor de verdade (' + ws + ')'); }
  const suf = String(Date.now()).slice(-6); await p.fill('.lg-form input[name=u]', 'teste' + suf); await p.fill('.lg-form input[name=s]', 'senha123'); await p.$eval('.lg-novo', e => e.click());
  for (let i = 0; i < 40; i++) { if (await p.evaluate(() => typeof Palco !== 'undefined' && Palco.modo === 'criar' || !!document.querySelector('.sl-card.empty'))) break; await p.evaluate(() => { const a = document.getElementById('avisos'); if (a && !a.classList.contains('hidden')) { const bt = a.querySelector('button'); if (bt) bt.click(); } }); await p.waitForTimeout(400); }
  if (await p.evaluate(() => Palco.modo !== 'criar')) await p.$eval('.sl-card.empty', e => e.click()); console.log('PRONTO', errs.slice(0, 5)); setInterval(() => { if (errs.length) { console.log('ERROS', errs.splice(0).join(' || ')); } }, 2000);
})().catch(e => { console.log('FALHOU', e.message.slice(0, 500)); process.exit(1); });
