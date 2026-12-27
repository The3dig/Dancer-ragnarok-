// 🌀 As fotos de dentro das masmorras que aparecem nos portais do Limiar e o selo redondo da placa (24/12). Refazer quando a masmorra mudar:
//   PORTA=9333 node scripts/teste/vivo.js &      node scripts/janelas_masmorras.js [id,id] [so-grade]
// Cada linha: [id, código para entrar, câmera (x, altura, z), alvo (x, altura, z), abertura]; x e z contados de onde o herói nasceu lá dentro.
// Sai em 3d/arte/ui/janela_dg_<id>.webp (320 x 600) e selo_dg_<id>.webp (224 x 224)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const LISTA = [
  ['templo', "MASMORRAS.eco.entrar('solo', 3)", [0, 2.7, -1.5], [0, 2.5, -16], 62],
  ['cripta', "MASMORRAS.cripta.entrar('solo', 3)", [0, 4.4, 4], [0, 2.8, -16], 62],
  ['arena', "Arena.entrar(); P.x = ARENA.x; P.z = ARENA.z + 20", [0, 4.6, -3], [0, 5.4, -40], 62],
  ['mina', "MASMORRAS.minas.entrar('solo', 3)", [-2, 4.2, -3], [0, 3.6, -18], 62],
  ['fsinos', "MASMORRAS.fsinos.entrar('solo')", [4, 3.6, -3], [0, 11.5, -32], 66],
  ['fcinzas', "MASMORRAS.fcinzas.entrar('solo')", [6, 3.6, -4], [-9, 11.5, -44], 62],
  ['ftrono', "MASMORRAS.ftrono.entrar('solo')", [1.5, 4.0, -14], [0, 10, -50], 60],
  ['jblocos', "MASMORRAS.jblocos.entrar()", [0, 4.2, -6], [0, 5.6, -24], 62],
  ['jcorrida', "MASMORRAS.jcorrida.entrar()", [0, 4.4, 5], [0, 2, -16], 62],
  ['jfliper', "MASMORRAS.jfliper.entrar()", [0, 3.0, -4], [0, 3.0, -16], 62],
  ['limiar', "Central.ir()", [0, 4.5, 26], [0, 7, -30], 58],   /* a saída da Arena de Duelos mostra a praça */
  ['capitulos', "Capitulos.entrar(0)", [0, 4.4, 4], [0, 3.4, -20], 62],
];
(async () => {
  const so = process.argv[2] && process.argv[2] !== '-' ? process.argv[2].split(',') : null, grade = process.argv[3], sai = path.join(__dirname, '..', '3d', 'arte', 'ui'), tmp = path.join(process.env.TMPDIR || '/tmp', 'janelas_dg'); fs.mkdirSync(tmp, { recursive: true });
  const b = await chromium.connectOverCDP('http://localhost:' + (process.env.PORTA || 9333)), p = b.contexts()[0].pages()[0], F = [], L = process.env.CENAS ? JSON.parse(process.env.CENAS) : LISTA;
  for (const [id, entra, cam, alvo, fov] of L) { if (so && !so.includes(id)) continue;
    const u = await p.evaluate(async ([entra, cam, alvo, fov]) => {
      const dorme = ms => new Promise(r => setTimeout(r, ms)); window.__vista = null; window.__ims = window.__ims || setInterval(() => { P.hp = P.maxHp = 1e9; P.dead = false; P.lv = Math.max(P.lv, 300); }, 60); if (!Central.noLimiar()) { Central.ir(); await dorme(1200); } dialogOpen = false; await (new Function('return (async()=>{' + entra + '})()'))(); await dorme(1400); try { closeDialog(); } catch (e) { } dialogOpen = false; P.protT = time + 99; const ox = P.x, oz = P.z, oy = P.y; await dorme(2600);
      for (const m of mobs) { m.model.g.visible = false; } const W = 384, H = 720, C = new THREE.PerspectiveCamera(fov, W / H, .1, 400); C.position.set(ox + cam[0], oy + cam[1], oz + cam[2]); C.lookAt(ox + alvo[0], oy + alvo[1], oz + alvo[2]); C.updateMatrixWorld();
      const some = []; scene.traverse(o => { if (o.visible && (o.isSprite && o.material.depthWrite === false && o.material.blending !== THREE.AdditiveBlending || o === lyra)) { some.push(o); } }); some.forEach(o => { o.visible = false; });
      const tira = (w, h, f) => { const rt = new THREE.WebGLRenderTarget(w, h, { samples: 4 }); rt.texture.encoding = THREE.sRGBEncoding; C.aspect = w / h; C.fov = f; C.updateProjectionMatrix(); const r0 = renderer.getRenderTarget(); renderer.setRenderTarget(rt); renderer.clear(); renderer.render(scene, C); const px = new Uint8Array(w * h * 4); renderer.readRenderTargetPixels(rt, 0, 0, w, h, px); renderer.setRenderTarget(r0); rt.dispose(); const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), im = x.createImageData(w, h); for (let y = 0; y < h; y++) im.data.set(px.subarray((h - 1 - y) * w * 4, (h - y) * w * 4), y * w * 4); for (let i = 3; i < im.data.length; i += 4) im.data[i] = 255; x.putImageData(im, 0, 0); const o = document.createElement('canvas'); o.width = w; o.height = h; const g = o.getContext('2d'); g.filter = 'saturate(1.15) contrast(1.06) brightness(1.16)'; g.drawImage(c, 0, 0); return o.toDataURL('image/png'); };
      const sk = sky.position.clone(); sky.position.copy(C.position); const a = tira(W, H, fov), q = tira(400, 400, fov * .72); sky.position.copy(sk); some.forEach(o => { o.visible = true; }); return [a, q];
    }, [entra, cam, alvo, fov]);
    const f = path.join(tmp, id + '.png'), g = path.join(tmp, id + '_q.png'); fs.writeFileSync(f, Buffer.from(u[0].split(',')[1], 'base64')); fs.writeFileSync(g, Buffer.from(u[1].split(',')[1], 'base64')); F.push(f);
    if (!grade) execFileSync('python3', ['-c', `import sys, math
from PIL import Image, ImageDraw, ImageFilter
a, q, sai, id = sys.argv[1:5]
im = Image.open(a).convert('RGB').resize((320, 600), Image.LANCZOS); im.save(f'{sai}/janela_dg_{id}.webp', quality=80, method=6)
N = 672; foto = Image.open(q).convert('RGB').resize((N, N), Image.LANCZOS); base = Image.new('RGBA', (N, N), (0, 0, 0, 0)); c = N / 2
aro = Image.new('RGBA', (N, N), (0, 0, 0, 0)); d = ImageDraw.Draw(aro)
for r in range(330, 283, -1):
    t = (r - 283) / 47; k = .5 + .5 * math.cos((t - .35) * 5.2); d.ellipse([c - r, c - r, c + r, c + r], fill=(int(92 + 163 * k), int(58 + 150 * k), int(20 + 90 * k), 255))
for i in range(24):
    an = i / 24 * math.tau; x, y = c + math.cos(an) * 307, c + math.sin(an) * 307; e = 9 if i % 2 else 13; d.ellipse([x - e, y - e, x + e, y + e], fill=(255, 226, 150, 255), outline=(90, 54, 16, 255), width=3)
m = Image.new('L', (N, N), 0); ImageDraw.Draw(m).ellipse([c - 284, c - 284, c + 284, c + 284], fill=255)
base.alpha_composite(aro); base.paste(foto, (0, 0), m); s = Image.new('L', (N, N), 0); ImageDraw.Draw(s).ellipse([c - 284, c - 284, c + 284, c + 284], outline=255, width=26); s = s.filter(ImageFilter.GaussianBlur(11)); esc = Image.new('RGBA', (N, N), (10, 4, 16, 255)); base.paste(esc, (0, 0), Image.composite(s, Image.new('L', (N, N), 0), m))
base.resize((224, 224), Image.LANCZOS).save(f'{sai}/selo_dg_{id}.webp', quality=86, method=6)`, f, g, sai, id]);
    console.log('ok', id);
  }
  execFileSync('python3', ['-c', 'import sys\nfrom PIL import Image\nfs=sys.argv[2:]\nn=6\nl=(len(fs)+n-1)//n\nc=Image.new("RGB",(n*200,l*375),(40,36,48))\nfor i,f in enumerate(fs):\n  im=Image.open(f).convert("RGB").resize((194,364),Image.LANCZOS); c.paste(im,((i%n)*200+3,(i//n)*375+5))\nc.save(sys.argv[1],quality=86)', path.join(tmp, 'grade.jpg'), ...F]);
  console.log(path.join(tmp, 'grade.jpg')); process.exit(0);
})().catch(e => { console.log('FALHOU', e.message.slice(0, 600)); process.exit(1); });
