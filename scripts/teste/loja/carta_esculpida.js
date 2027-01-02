// foto do cartão da loja de uma montaria esculpida:  node scripts/teste/loja/carta_esculpida.js corcel '5,.72,{x:.1}'   (com o sobe.sh ligado)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
(async () => {
  const [, , id, jeito = '5,.72', saida] = process.argv, b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1500, height: 900 } }), D = saida || path.join(__dirname, '../../../3d/arte/raros', `montaria_${id}.webp`);
  await p.goto('http://localhost:8765/scripts/teste/loja/atelie.html'); await p.waitForFunction(() => typeof carta !== 'undefined' && typeof Esculpidas !== 'undefined');
  await p.evaluate(async id => { const q = Esculpidas.pega(id); while (!q.x && !q.erro) await new Promise(r => setTimeout(r, 50)); }, id);
  await p.evaluate(a => eval(a), `carta('${id}',${jeito})`); await p.waitForTimeout(200); const u = await p.evaluate(() => renderer.domElement.toDataURL('image/png')); fs.writeFileSync('/tmp/cm.png', Buffer.from(u.split(',')[1], 'base64'));
  execFileSync('python3', ['-c', `from PIL import Image\nimport sys\nim=Image.open('/tmp/cm.png').convert('RGB'); print(im.size); im.resize((240,300),Image.LANCZOS).save(sys.argv[1],quality=86)`, D]); console.log('foto em', D, await p.title()); process.exit(0);
})().catch(e => { console.log('ERRO', e.message.slice(0, 500)); process.exit(1); });
