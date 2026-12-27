// Fotografa os seis heróis em todas as fases, para mostrar os OUTROS jogadores (8 direções x 11 poses: parado, 8 passos de corrida, 2 de ataque).
// Rodar de novo sempre que o corpo, as peças ou o andar (3d/andar.js) mudarem, e subir FOLHAS_V em 3d/formas.js.
//   PORTA=9348 node scripts/video/estudio.js 640 480 palco &          (abre o jogo na tela de escolha)
//   PORTA=9348 node scripts/folhas_outros.js [herói ...] [herói:fase ...]     grava 3d/arte/formas/<herói>/NN_anda.webp
// Cada foto sai no dobro do tamanho e é reduzida (bordas lisas); a cor da beirada escorre para fora, para não sobrar contorno preto.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process'), R = path.join(__dirname, '..');
(async () => {
  const b = await chromium.connectOverCDP('http://localhost:' + (process.env.PORTA || 9348), { timeout: 60000 }), p = b.contexts()[0].pages()[0], CEL = +(process.env.CEL || 128), L = [];
  const pede = process.argv.slice(2); for (const c of pede.length ? pede : ['kravenox', 'thornox', 'lyra', 'seraphyne', 'erya', 'mae']) { const [h, f] = c.split(':'); if (f !== undefined) L.push([h, +f]); else for (let i = 0; i <= 10; i++) L.push([h, i]); }
  for (const [c, f] of L) {
    const t0 = Date.now(), d = await p.evaluate(async ([c, f, cel]) => {
      Formas._cel(cel); Formas.folhas.delete(c + f); const F = Formas._folha(c, f); for (let i = 0; i < 600 && !F.rt && !F.erro; i++) await new Promise(r => setTimeout(r, 100)); Formas._cel(0); if (!F.rt) return null;
      const W = F.rt.width, H = F.rt.height, px = new Uint8Array(W * H * 4); renderer.readRenderTargetPixels(F.rt, 0, 0, W, H, px); F.rt.dispose(); Formas.folhas.delete(c + f); let s = ''; const K = 0x8000; for (let i = 0; i < px.length; i += K) s += String.fromCharCode.apply(null, px.subarray(i, i + K)); return { W, H, d: btoa(s) };
    }, [c, f, CEL * 2]);
    if (!d) { console.log('FALHOU', c, f); continue; }
    const raw = `/tmp/folha_${c}_${f}.raw`, out = path.join(R, '3d/arte/formas', c, String(f).padStart(2, '0') + '_anda.webp'); fs.writeFileSync(raw, Buffer.from(d.d, 'base64'));
    const r = execFileSync('python3', ['-c', `
import sys, numpy as np
from PIL import Image
raw,W,H,out=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]
a=np.frombuffer(open(raw,'rb').read(),np.uint8).reshape(H,W,4)[::-1].astype(np.float32)
# a foto vem com a cor multiplicada pela opacidade na beirada: junta de dois em dois já multiplicada
al=a[...,3:]/255; pm=np.concatenate([a[...,:3]*np.where(al>0,1,0),a[...,3:]],2); m=pm.reshape(H//2,2,W//2,2,4).mean((1,3)); A=m[...,3]; ct=(a[...,3]>0).reshape(H//2,2,W//2,2).mean((1,3)); rgb=m[...,:3]/np.maximum(ct,1e-6)[...,None]; ok=ct>0
for _ in range(6):   # a cor da beirada escorre para fora
    s=np.zeros_like(rgb); n=np.zeros(ok.shape,np.float32)
    for dy,dx in ((0,1),(0,-1),(1,0),(-1,0),(1,1),(-1,-1),(1,-1),(-1,1)):
        r2=np.roll(rgb,(dy,dx),(0,1)); o2=np.roll(ok,(dy,dx),(0,1)); s+=r2*o2[...,None]; n+=o2
    novo=(~ok)&(n>0); rgb[novo]=s[novo]/n[novo][...,None]; ok=ok|novo
rgb[~ok]=0; im=Image.fromarray(np.dstack([np.clip(rgb,0,255),A]).astype(np.uint8),'RGBA'); im.save(out,'WEBP',quality=76,alpha_quality=70,method=6,exact=True)
import os; print(im.size, os.path.getsize(out)//1024,'KB')`, raw, String(d.W), String(d.H), out]).toString().trim(); fs.unlinkSync(raw); console.log(c, f, r, ((Date.now() - t0) / 1000).toFixed(1) + 's');
  }
  process.exit(0);
})().catch(e => { console.log('FALHOU', e.message.slice(0, 600)); process.exit(1); });
