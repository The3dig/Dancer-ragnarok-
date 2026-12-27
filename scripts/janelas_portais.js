// 🌀 As fotos que aparecem dentro dos portais entre mapas (24/12): o lugar de destino, tirado do próprio jogo. Refazer quando ele mudar:
//   PORTA=9333 node scripts/teste/vivo.js &      node scripts/janelas_portais.js [tema,tema] [so-grade]
// Cada linha: [tema, hora, onde o herói fica, câmera (x, altura, z), alvo (x, altura, z), abertura]. Sai em 3d/arte/ui/janela_<tema>.webp
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const CID = [
  ['reino', 'dia', [-105, 24], [-105, 4.4, 30], [-105, 8.6, -40], 46],
  ['praia', 'tarde', [-500, -826], [-497, 3.2, -818], [-506, 8.4, -858], 56],
  ['valdora', 'noite', [70, -782], [68, 3.2, -780], [85, 13, -812], 56],
  ['floresta', 'tarde', [366, -742], [370, 3.2, -738], [357, 5.2, -757], 56],
  ['vale', 'noite', [884, -800], [882, 3.8, -796], [904, 6.4, -864], 56],
];
(async () => {
  const so = process.argv[2] && process.argv[2] !== '-' ? process.argv[2].split(',') : null, grade = process.argv[3], sai = path.join(__dirname, '..', '3d', 'arte', 'ui'), tmp = path.join(process.env.TMPDIR || '/tmp', 'janelas'); fs.mkdirSync(tmp, { recursive: true });
  const L = process.env.CENAS ? JSON.parse(process.env.CENAS) : CID, b = await chromium.connectOverCDP('http://localhost:' + (process.env.PORTA || 9333)), p = b.contexts()[0].pages()[0], fs2 = [];
  for (const c of L) { if (so && !so.includes(c[0])) continue;
    const u = await p.evaluate(async ([z, hora, hero, cam, alvo, fov]) => {
      location.hash = '#' + hora; dialogOpen = false; P.x = hero[0]; P.z = hero[1]; P.y = groundY(P.x, P.z); P.vy = 0; camS.x = P.x; camS.z = P.z; camS.y = P.y + 1.3; camS.yaw = Math.atan2(cam[0] - alvo[0], cam[2] - alvo[2]); camS.pitch = .3; camS.dist = 12; await new Promise(r => setTimeout(r, 6500));
      const ff = scene.fog.far; scene.fog.far = ff * (z === 'reino' ? 2.6 : 1.5); const W = 384, H = 720, rt = new THREE.WebGLRenderTarget(W, H, { samples: 4 }); rt.texture.encoding = THREE.sRGBEncoding; const C = new THREE.PerspectiveCamera(fov, W / H, .1, 900), g0 = groundY(alvo[0], alvo[2]), g1 = groundY(cam[0], cam[2]); C.position.set(cam[0], g1 + cam[1], cam[2]); C.lookAt(alvo[0], g0 + alvo[1], alvo[2]); C.updateMatrixWorld(true);
      const some = []; scene.traverse(o => { if (!o.visible || o === sky) return; const m = o.material; if (o.isSprite || o === lyra || (o.isMesh && m && !Array.isArray(m) && m.blending === THREE.AdditiveBlending && o.geometry.type === 'CylinderGeometry')) { some.push(o); o.visible = false; } }); for (const m of mobs) if (m.model && m.model.g && m.model.g.visible) { some.push(m.model.g); m.model.g.visible = false; }
      const r0 = renderer.getRenderTarget(); renderer.setRenderTarget(rt); renderer.render(scene, C); const px = new Uint8Array(W * H * 4); renderer.readRenderTargetPixels(rt, 0, 0, W, H, px); renderer.setRenderTarget(r0); some.forEach(o => { o.visible = true; }); scene.fog.far = ff; rt.dispose();
      const f = document.createElement('canvas'); f.width = W; f.height = H; const x = f.getContext('2d'), im = x.createImageData(W, H); for (let y = 0; y < H; y++) im.data.set(px.subarray((H - 1 - y) * W * 4, (H - y) * W * 4), y * W * 4); for (let i = 3; i < im.data.length; i += 4) im.data[i] = 255; x.putImageData(im, 0, 0);
      const o = document.createElement('canvas'); o.width = W; o.height = H; const g = o.getContext('2d'); g.filter = 'saturate(1.18) contrast(1.08) brightness(1.08)'; g.drawImage(f, 0, 0); return o.toDataURL('image/png');
    }, c);
    const f = path.join(tmp, c[0] + (process.env.CENAS ? fs2.length : '') + '.png'); fs.writeFileSync(f, Buffer.from(u.split(',')[1], 'base64')); fs2.push(f);
    if (!grade) execFileSync('python3', ['-c', 'import sys\nfrom PIL import Image\nim=Image.open(sys.argv[1]).convert("RGB").resize((320,600),Image.LANCZOS); im.save(sys.argv[2],quality=80,method=6)', f, path.join(sai, 'janela_' + c[0] + '.webp')]);
  }
  execFileSync('python3', ['-c', 'import sys\nfrom PIL import Image\nfs=sys.argv[2:]\nc=Image.new("RGB",(len(fs)*250,460),(40,36,48))\nfor i,f in enumerate(fs):\n  im=Image.open(f).convert("RGB").resize((240,450),Image.LANCZOS); c.paste(im,(i*250+5,5))\nc.save(sys.argv[1],quality=84)', path.join(tmp, 'grade.jpg'), ...fs2]);
  console.log(path.join(tmp, 'grade.jpg')); process.exit(0);
})().catch(e => { console.log('FALHOU', e.message.slice(0, 500)); process.exit(1); });
