// Filma as tomadas de tomadas.js no estúdio aberto (estudio.js).
//   PORTA=9341 node scripts/video/filma.js previa saida.jpg [colunas] [larg] id[@0.1,0.5,0.9] ...    fotos de cada tomada, em grade
//   PORTA=9341 node scripts/video/filma.js grava pasta fps id ...                                     todos os quadros: pasta/id/00000.jpg
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
(async () => {
  const [, , modo, alvo, a1, a2, ...resto] = process.argv, b = await chromium.connectOverCDP('http://localhost:' + (process.env.PORTA || 9341), { timeout: 150000 }), p = b.contexts()[0].pages()[0], le = f => fs.readFileSync(path.join(__dirname, f), 'utf8');
  await p.evaluate(le('camera.js')); await p.evaluate(le('tomadas.js')); await p.evaluate(() => FILMA.liga()); const VP = p.viewportSize() || await p.evaluate(() => ({ width: innerWidth, height: innerHeight })), pe = !!process.env.EMPE;
  if (modo === 'previa') {
    const cols = +a1 || 3, larg = +a2 || 426, fs2 = []; for (const q of resto) { const [id, us] = q.split('@'), L = (us || '.5').split(',').map(Number); const r = await p.evaluate(async ([id, L, w, h, pe]) => { try { await TOMADA.abre(id, pe); const out = []; for (const u of L) { await TOMADA.ate(u); out.push(FILMA.quadro(w, h, (g, W, H) => { g.fillStyle = '#fff'; g.font = '700 ' + Math.round(H * .055) + 'px sans-serif'; g.shadowColor = '#000'; g.shadowBlur = 4; g.fillText(id + ' ' + u, 6, H * .07); g.shadowBlur = 0; })); } return { out, info: TOMADA.info() }; } catch (e) { return { erro: e.message + ' ' + (e.stack || '').split('\n')[1] }; } }, [id, L, larg, Math.round(larg * VP.height / VP.width), pe]).catch(e => ({ erro: e.message.slice(0, 200) })); if (r.erro) { console.log(id, 'ERRO', r.erro); continue; } if (r.info) console.log(id, r.info); r.out.forEach((d, i) => { const f = `/tmp/prev_${process.env.PORTA || 9341}_${fs2.length}.jpg`; fs.writeFileSync(f, Buffer.from(d, 'base64')); fs2.push(f); }); }
    if (fs2.length) execFileSync('python3', ['-c', `import sys
from PIL import Image
n=int(sys.argv[2]);I=[Image.open(f) for f in sys.argv[3:]];w,h=I[0].size;c=Image.new('RGB',(w*n,h*((len(I)+n-1)//n)))
for k,i in enumerate(I):c.paste(i,((k%n)*w,(k//n)*h))
c.save(sys.argv[1],quality=84)`, alvo, String(cols), ...fs2]); console.log(alvo, fs2.length);
  } else {
    const fps = +a1 || 24; for (const it of [a2, ...resto].filter(Boolean)) { const [id, seg] = it.split(':'), d = path.join(alvo, id); if (fs.existsSync(path.join(d, 'pronto')) && !process.env.DENOVO) { console.log(id, 'já filmada'); continue; } fs.mkdirSync(d, { recursive: true }); const n = await p.evaluate(async ([id, fps, pe, seg]) => { await TOMADA.abre(id, pe, seg); return Math.round(TOMADA.dur * fps); }, [id, fps, pe, Number(seg) || 0]); const t0 = Date.now(); for (let i = 0; i < n; i++) { const q = await p.evaluate(([i, fps]) => { TOMADA.segue(i, fps); return FILMA.quadro(innerWidth, innerHeight); }, [i, fps]); fs.writeFileSync(path.join(d, String(i).padStart(5, '0') + '.jpg'), Buffer.from(q, 'base64')); if (i % 24 === 0) console.log(id, i + '/' + n, ((Date.now() - t0) / 1000 | 0) + 's'); } fs.writeFileSync(path.join(d, 'pronto'), String(n)); console.log(id, 'FEITO', n, 'quadros', ((Date.now() - t0) / 1000 | 0) + 's'); }
  }
  process.exit(0);
})().catch(e => { console.log('FALHOU', e.message.slice(0, 600)); process.exit(1); });
