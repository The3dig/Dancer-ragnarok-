// Passarela: o andar e a corrida, passo a passo, numa folha (para ver se ninguém anda igual João-bobo).
//   PORTA=9348 node scripts/teste/passarela.js saida.jpg lado|frente|quina "kravenox:2:6.2" "lyra:3:1.4" "povo:Bento:1.3" ...     (herói:fase:velocidade)
// Precisa do estúdio do palco aberto: PORTA=9348 node scripts/video/estudio.js 640 480 palco
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process'), R = path.join(__dirname, '../..');
(async () => {
  const [, , out, lado, ...L] = process.argv, b = await chromium.connectOverCDP('http://localhost:' + (process.env.PORTA || 9348), { timeout: 100000 }), p = b.contexts()[0].pages()[0], le = f => fs.readFileSync(path.join(R, f), 'utf8'), NF = +(process.env.FASES || 8), fs2 = [];
  await p.evaluate(le('scripts/video/camera.js')); await p.evaluate(() => { FILMA.liga(); Palco._.roda(null); Palco._.limpa(); Palco._.fica(null); });
  if (process.env.NOVO) await p.evaluate(le('3d/andar.js').replace('const Andar =', 'window.ANDARN =') + ';Andar.troca = ANDARN.troca; Andar.ritmo = ANDARN.ritmo; Andar.corre = ANDARN.corre; window.FORMASN = null;');
  for (const [li, q] of L.entries()) {
    const r = await p.evaluate(async ([q, lado, NF, li]) => {
      const [c, f, v] = q.split(':'), vel = +v || 6.2, X = -1500, Z = 1200, g = new THREE.Group(); g.position.set(X, 0, Z); scene.add(g); let at, h; const povo = c === 'povo';
      if (povo) { at = Povo3D.ator('', f); h = 1.8; } else { at = Formas.ator(c, +f, true, { limpo: 1 }); h = at.h; } g.add(at.root); const pausa = ms => FILMA.espera(ms); for (let i = 0; i < 80 && !povo && !at.B; i++) await pausa(100);
      const o = { moving: true, vel, face: 0, jump: 0, atk: 0 }; if (povo) { P.x = X + 6; P.z = Z + 6; } for (let i = 0; i < 40; i++) { if (povo) { try { Povo3D.update(.3); } catch (e) { } g.position.z = Z + i * .001; g.updateMatrixWorld(true); } at.update(.05, o); }
      const out = [], D = { lado: [5.2, 0], frente: [0, 5.2], quina: [3.6, 3.7] }[lado], k = h / 1.75; for (let i = 0; i < NF; i++) { if (povo) for (let k = 0; k < 14; k++) { at.fixa(i / NF * Math.PI * 2); at.update(.1, o); if (k === 13) at.fixa(i / NF * Math.PI * 2); } else at.fz = i / NF; at.update(.0001, o); FILMA.cam = [X + D[0] * k, h * .62, Z + D[1] * k, X, h * .50, Z, 25]; FILMA.passo(16, true); at.update(.0001, o); out.push(FILMA.quadro(480, 360)); }
      scene.remove(g); at.dispose(); return out; }, [q, lado, NF, li]); r.forEach((d, i) => { const f = `/tmp/ps${li}_${i}.jpg`; fs.writeFileSync(f, Buffer.from(d, 'base64')); fs2.push(f); });
  }
  execFileSync('python3', ['-c', `import sys
from PIL import Image, ImageDraw
n=int(sys.argv[2]);L=sys.argv[3].split('|');I=[Image.open(f) for f in sys.argv[4:]];w,h=190,300;c=Image.new('RGB',(w*n,h*len(L)))
for k,i in enumerate(I):
  s=h/i.height;i=i.resize((int(i.width*s),h),Image.LANCZOS);x=(i.width-w)//2;c.paste(i.crop((x,0,x+w,h)),((k%n)*w,(k//n)*h))
d=ImageDraw.Draw(c)
for k,t in enumerate(L): d.text((6,k*h+4),t,fill=(255,240,120))
c.save(sys.argv[1],quality=86)`, out, String(NF), L.join('|'), ...fs2]); console.log(out); process.exit(0);
})().catch(e => { console.log('FALHOU', e.message.slice(0, 700)); process.exit(1); });
