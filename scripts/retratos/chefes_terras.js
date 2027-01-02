const { chromium } = require('playwright'), fs = require('fs');
(async () => { const b = await chromium.connectOverCDP('http://localhost:' + (process.env.PORTA || 9333)), p = b.contexts()[0].pages()[0], L = process.argv.slice(3), dir = process.argv[2]; fs.mkdirSync(dir, { recursive: true });
  await p.evaluate(fs.readFileSync('/home/user/Dancer-ragnarok-/scripts/retratos/chefes.js', 'utf8')); await p.evaluate(async () => { if (typeof TerrasMvps === 'undefined') await Terras.carrega(Terras.POR.t1); });
  for (const t of L) { const u = await p.evaluate(async t => { const f = TerrasMvp.M[t].f; await Criaturas3D.carrega(f); return window.fotoChefe(t, 1024, { borda: 1.5, sol: 1.35, ceu: .75, gira: t === 'tmMao' ? .5 : .36 }); }, t); fs.writeFileSync(`${dir}/${t}.png`, Buffer.from(u.split(',')[1], 'base64')); console.log(t); } process.exit(0);
})().catch(e => { console.log('ERRO', e.message.slice(0, 700)); process.exit(1); });
