// Estúdio de filmagem: abre o jogo em tamanho de vídeo e fica esperando na porta PORTA. Quem filma é o filma.js.
//   PORTA=9341 node scripts/video/estudio.js 1280 720 mundo     (dentro do jogo, para paisagens e batalhas)
//   PORTA=9342 node scripts/video/estudio.js 1280 720 palco     (tela de escolha, para mostrar os heróis)
const { chromium } = require('playwright');
(async () => {
  const [, , W = 1280, H = 720, tipo = 'mundo'] = process.argv, b = await chromium.launch({ args: ['--remote-debugging-port=' + (process.env.PORTA || 9341)] });
  const p = await (await b.newContext({ viewport: { width: +W, height: +H } })).newPage(), errs = []; await p.addInitScript(() => { window.VITRINE_MS = 6000; try { localStorage.setItem('kvx_abertura', '1'); } catch (e) { } }); p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 300)));
  await p.goto('http://localhost:8765/3d/index.html?servidor=' + encodeURIComponent('ws://localhost:8790') + '#dia', { timeout: 60000 }); await p.waitForSelector('.in-go', { timeout: 60000 }); await p.waitForFunction(() => !document.getElementById('btn-new').disabled, null, { timeout: 120000 });
  await p.$eval('.in-go', e => e.click()); await p.waitForSelector('.lg-form', { timeout: 30000 }); const ws = await p.evaluate(() => Nuvem.WS); if (!/^ws:\/\/(localhost|127\.0\.0\.1):/.test(ws)) throw new Error('PARADO: ia entrar no servidor de verdade');
  const suf = String(Date.now()).slice(-6); await p.fill('.lg-form input[name=u]', 'teste' + suf); await p.fill('.lg-form input[name=s]', 'senha123'); await p.$eval('.lg-novo', e => e.click());
  for (let i = 0; i < 60; i++) { if (await p.evaluate(() => Palco.modo === 'criar')) break; await p.evaluate(() => { const a = document.getElementById('avisos'); if (a && !a.classList.contains('hidden')) { const bt = a.querySelector('button'); if (bt) bt.click(); } }); await p.waitForTimeout(400); }
  if (tipo === 'mundo') { await p.fill('#name-in', 'Pr' + suf); await p.$eval('#btn-new', e => e.click()); await p.waitForFunction(() => running, null, { timeout: 90000 }); await p.waitForTimeout(3000); await p.evaluate(() => { try { closeDialog(); } catch (e) { } const q = document.getElementById('pres'); if (q) q.remove(); dialogOpen = false; }); }
  process.on('SIGTERM', () => process.exit(0)); await p.evaluate(() => Promise.all(['800 60px Cinzel', '600 40px Cinzel', '700 30px Nunito'].map(f => document.fonts.load(f)))); await p.evaluate(() => { window.requestAnimationFrame = () => 0; });   /* pronto: para de desenhar até a filmadora chegar (senão a máquina fica ocupada à toa) */
  console.log('PRONTO', tipo, W, H, errs.slice(0, 4)); setInterval(() => { if (errs.length) console.log('ERROS', errs.splice(0).join(' || ')); }, 3000);
})().catch(e => { console.log('FALHOU', e.message.slice(0, 500)); process.exit(1); });
