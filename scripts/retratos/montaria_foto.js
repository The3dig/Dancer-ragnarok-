// Foto sem fundo de uma montaria correndo com um herói em cima:  PORTA=9333 node montaria_foto.js saida.png corcel kravenox <fase do herói> <nível da montaria> <giro> <ponto do passo, 0 a 6,28>
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
(async () => { const b = await chromium.connectOverCDP('http://localhost:' + (process.env.PORTA || 9333)), p = b.contexts()[0].pages()[0], [, , saida, id, cls, fase = '5', n = '10', gira = '.9', passo = '2.4'] = process.argv;
  await p.evaluate(fs.readFileSync(path.join(__dirname, 'chefes.js'), 'utf8'));
  const u = await p.evaluate(async ({ id, cls, fase, n, gira, passo }) => {
    const dorme = ms => new Promise(r => setTimeout(r, ms)), g = new THREE.Group(), m = Montaria.criar(n, id); m.inteira = true; if (m.disco) m.disco.visible = false; if (m.chao) m.chao.visible = false; g.add(m.raiz); for (let i = 0; i < 100 && m.pronta && !m.pronta(); i++) await dorme(60);
    const at = Formas.ator(cls, fase, true, { limpo: 1 }), st = () => ({ face: 0, moving: false, atk: 0, vel: 8, sit: true, jump: Montaria.altura(m), mt: m }); g.add(at.root); for (let i = 0; i < 90 && !at.B; i++) { at.update(.02, st()); await dorme(60); }
    for (let i = 0; i < 90; i++) { m.fase = passo; m.t += .025; Raras3D.animar(m, .025, true, 8); m.raiz.updateMatrixWorld(true); at.update(.025, st()); } if (m.chao) m.chao.visible = false;
    return window.fotoChefe('pompom', 1400, { corpo: () => ({ g }), gira, sobe: .06, borda: 1.9, sol: 1.5, ceu: .7 });
  }, { id, cls, fase: +fase, n: +n, gira: +gira, passo: +passo }); fs.writeFileSync(saida, Buffer.from(u.split(',')[1], 'base64')); console.log('foto', saida); process.exit(0);
})().catch(e => { console.log('ERRO', e.message.slice(0, 700)); process.exit(1); });
