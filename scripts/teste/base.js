// Base dos testes no navegador (Playwright já vem instalado na máquina da nuvem).
// Uso:  const { abrir } = require('./base');
//       const T = await abrir({ hash: '#faccoes' });            // cria conta + personagem e entra no jogo
//       await T.foto('nome', () => { P.x = 10 }, 3000);          // roda no jogo, espera e fotografa em FOTOS/nome.png
//       const r = await T.p.evaluate(() => ...);                // qualquer coisa dentro do jogo
//       console.log('RES', JSON.stringify(r)); await T.fim();
// Atenção: se o teste falhar calado, ficam fotos velhas. Confira sempre que saiu 'RES'.
// Dicas: '#kravenox' força o chefe do topo; '#faccoes' força a batalha; Catacumba.irLimiar('central') leva à Central;
//        herói imortal: setInterval(() => { P.hp = stats.maxHp(); P.dead = false }, 50)
const { chromium, devices } = require('playwright');
const path = require('path'), fs = require('fs');
const FOTOS = process.env.FOTOS || path.join(process.env.TMPDIR || '/tmp', 'kvx-fotos');
fs.mkdirSync(FOTOS, { recursive: true });

const passo = m => { if (process.env.PASSOS) console.log('passo:', m); };
async function abrir({ hash = '', celular = true, classe = null } = {}) {
  const b = await chromium.launch(process.env.PORTA || process.env.DEPURA ? { args: ['--remote-debugging-port=' + (process.env.PORTA || process.env.DEPURA), ...(process.env.VOZ ? ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', '--autoplay-policy=no-user-gesture-required'] : [])] } : {});   /* VOZ=1: microfone de mentira (apita), para a voz do grupo */   /* PORTA: deixa outros scripts conversarem com este jogo (vivo.js) */
  /* TELA=1: iPhone com o app da Tela de Início medindo 59 pontos a menos (a faixa preta) */
  const ctx = await b.newContext(process.env.TELA ? { ...devices['iPhone 13 landscape'], viewport: { width: 932, height: 371 }, screen: { width: 430, height: 932 } } : celular ? { ...devices['iPhone 13 landscape'], viewport: { width: 844, height: 390 } } : { viewport: { width: 1280, height: 720 } });
  if (process.env.TELA) await ctx.addInitScript(() => { Object.defineProperty(navigator, 'standalone', { get: () => true }); });
  await ctx.addInitScript(() => { window.VITRINE_MS = 6000; try { localStorage.setItem('kvx_abertura', '2'); localStorage.setItem('reino-tela-antiga', '1'); } catch (e) { } });   /* 27/12: entra pela tela simples; a tela nova (3d/escolha) se confere com scripts/escolha/foto.js */   /* a placa de vídeo do teste é de mentira (lenta): quase não desenha a abertura enquanto carrega */
  if (process.env.LEVE) await ctx.addInitScript(() => { try { localStorage.setItem('modoLeve', '1'); } catch (e) { } });   /* LEVE=1: o jogo no modo leve (celular fraco) */
  /* TROCA='catacumbas.js=/caminho/antigo.js': serve outro arquivo no lugar de um do jogo (para comparar antes e depois) */
  for (const t of (process.env.TROCA || '').split(',').filter(Boolean)) { const [n, f] = t.split('='); await ctx.route('**/' + n + '*', r => r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync(f, 'utf8') })); }
  const p = await ctx.newPage(), errs = [];
  p.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 200)); });
  p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 400)));
  const suf = String(Date.now()).slice(-6);
  /* o servidor local às vezes engasga: tenta abrir até 3 vezes (22/12) */
  for (let t = 1; ; t++) { try { await p.goto(`http://localhost:8765/3d/index.html?servidor=${encodeURIComponent('ws://localhost:8790')}${hash}`, { timeout: 40000 }); break; } catch (e) { if (t >= 3) throw e; passo('abrir de novo'); } }
  passo('abrindo');
  await p.waitForSelector('.in-go', { timeout: 60000 });
  await p.waitForFunction(() => !document.getElementById('btn-new').disabled, null, { timeout: 90000 });
  passo('entrando');
  await p.$eval('.in-go', e => e.click());
  await p.waitForSelector('.lg-form', { timeout: 20000 });
  /* trava (24/12): os testes já entraram sem querer no servidor de verdade e encheram ele de contas "Pr123456". Só segue se for o local */
  { const ws = await p.evaluate(() => typeof Nuvem !== 'undefined' ? Nuvem.WS : ''); if (!/^ws:\/\/(localhost|127\.0\.0\.1):/.test(ws)) throw new Error('PARADO: o teste ia entrar no servidor de verdade (' + ws + ')'); }
  await p.fill('.lg-form input[name=u]', 'teste' + suf); await p.fill('.lg-form input[name=s]', 'senha123');
  passo('criando conta');
  await p.$eval('.lg-novo', e => e.click());
  // o aviso de novidades pode aparecer antes das vagas
  for (let i = 0; i < 40; i++) {
    if (await p.evaluate(() => typeof Palco !== 'undefined' && Palco.modo === 'criar' || !!document.querySelector('.sl-card.empty'))) break;
    await p.evaluate(() => { const a = document.getElementById('avisos'); if (a && !a.classList.contains('hidden')) { const bt = a.querySelector('button'); if (bt) bt.click(); } });
    await p.waitForTimeout(500);
  }
  passo('vaga');
  if (await p.evaluate(() => Palco.modo !== 'criar')) await p.$eval('.sl-card.empty', e => e.click());
  await p.fill('#name-in', 'Pr' + suf);
  if (classe) await p.evaluate(c => Palco.escolhe(c.toLowerCase()), classe);
  passo('novo jogo');
  await p.$eval('#btn-new', e => e.click());
  await p.waitForFunction(() => typeof running !== 'undefined' && running, null, { timeout: 60000 });
  await p.waitForTimeout(3000);
  await p.evaluate(() => { try { closeDialog(); } catch (e) { } const pr = document.getElementById('pres'); if (pr) pr.remove(); dialogOpen = false; });
  const foto = async (nome, fn, ms = 3000) => { if (fn) await p.evaluate(fn); await p.waitForTimeout(ms); const f = path.join(FOTOS, nome + '.png'); await p.screenshot({ path: f }); return f; };
  return { b, p, errs, foto, FOTOS, fim: () => b.close() };
}
module.exports = { abrir, FOTOS };
