// 🏙️ Cartões-postais redondos das cidades (24/12): a foto do lugar de verdade, com moldura dourada. Aparecem ao entrar na
// cidade e no Guia de Viagem. Refazer quando uma cidade mudar:
//   PORTA=9333 node scripts/teste/vivo.js &      node scripts/selos_cidades.js [zona,zona] [so-grade]
// Cada linha: [zona, hora, onde o herói fica, câmera (x, altura, z), alvo (x, altura, z), abertura]
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const CID = [
  ['solmira', 'dia', [-105, 20], [-105, 5.2, 27], [-105, 5.4, -14], 44],
  ['kharum', 'tarde', [120, 76], [108, 5.4, 84], [122, 3.2, 52], 40],
  ['cidadela', 'noite', [188, 12], [188, 5.6, 17.5], [188.5, 4.2, -14], 50],
  ['acampamento', 'dia', [-110, -656], [-109, 4.4, -655], [-111, 2.6, -676], 48],
  ['clareira', 'dia', [366, -742], [368.5, 3.6, -741], [357, 3.6, -757], 52],
  ['praia', 'tarde', [-506, -772], [-503, 4.6, -768], [-540, 2.4, -800], 50],
  ['sitio', 'dia', [-176, 8], [-168, 4.4, 9], [-185.5, 3.4, -3], 42],
  ['vigilia', 'dia', [742, -726], [742, 5.4, -722], [742, 3.4, -748], 44],
  ['refugio', 'dia', null, [-7, 4.6, 9], [2, 2.6, -6], 54],
  ['margem', 'dia', null, [0, 5.2, 18], [0, 3.2, -6], 46],
];
(async () => {
  const so = process.argv[2] && process.argv[2] !== '-' ? process.argv[2].split(',') : null, grade = process.argv[3], sai = path.join(__dirname, '..', '3d', 'arte', 'ui'), tmp = path.join(process.env.TMPDIR || '/tmp', 'selos'); fs.mkdirSync(tmp, { recursive: true });
  const b = await chromium.connectOverCDP('http://localhost:' + (process.env.PORTA || 9333)), p = b.contexts()[0].pages()[0], fs2 = [];
  for (const c of CID) { if (so && !so.includes(c[0])) continue;
    const u = await p.evaluate(async ([z, hora, hero, cam, alvo, fov]) => {
      location.hash = '#' + hora; dialogOpen = false; const base = z === 'refugio' ? CREF : z === 'margem' ? MREF : null; if (base) { hero = [base.x, base.z + 12]; cam = [base.x + cam[0], cam[1], base.z + cam[2]]; alvo = [base.x + alvo[0], alvo[1], base.z + alvo[2]]; }
      P.x = hero[0]; P.z = hero[1]; P.y = groundY(P.x, P.z); P.vy = 0; camS.x = P.x; camS.z = P.z; camS.y = P.y + 1.3; camS.yaw = Math.atan2(cam[0] - alvo[0], cam[2] - alvo[2]); camS.pitch = .3; camS.dist = 12; await new Promise(r => setTimeout(r, 4200));
      const N = 512, rt = new THREE.WebGLRenderTarget(N, N, { samples: 4 }); rt.texture.encoding = THREE.sRGBEncoding; const C = new THREE.PerspectiveCamera(fov, 1, .1, 900), g0 = groundY(alvo[0], alvo[2]), g1 = groundY(cam[0], cam[2]); C.position.set(cam[0], g1 + cam[1], cam[2]); C.lookAt(alvo[0], g0 + alvo[1], alvo[2]); C.updateMatrixWorld();
      const some = []; scene.traverse(o => { if (!o.visible || o === sky) return; const m = o.material; if (o.isSprite || o === lyra || (o.isMesh && m && !Array.isArray(m) && m.blending === THREE.AdditiveBlending && o.geometry.type === 'CylinderGeometry') || (o.isMesh && o.geometry.type === 'RingGeometry')) { o.visible = false; some.push(o); } });
      const r0 = renderer.getRenderTarget(); renderer.setRenderTarget(rt); renderer.render(scene, C); const px = new Uint8Array(N * N * 4); renderer.readRenderTargetPixels(rt, 0, 0, N, N, px); renderer.setRenderTarget(r0); some.forEach(o => o.visible = true); rt.dispose();
      const f = document.createElement('canvas'); f.width = f.height = N; const x = f.getContext('2d'), im = x.createImageData(N, N); for (let y = 0; y < N; y++) im.data.set(px.subarray((N - 1 - y) * N * 4, (N - y) * N * 4), y * N * 4); for (let i = 3; i < im.data.length; i += 4) im.data[i] = 255; x.putImageData(im, 0, 0);
      /* moldura: círculo com sombra por dentro, aro dourado duplo e quatro cravos */
      const o = document.createElement('canvas'); o.width = o.height = N; const g = o.getContext('2d'), c = N / 2, R = 214; g.save(); g.beginPath(); g.arc(c, c, R, 0, 7); g.clip(); g.filter = 'saturate(1.15) contrast(1.08) brightness(1.06)'; g.drawImage(f, c - R, c - R, R * 2, R * 2); g.filter = 'none'; const v = g.createRadialGradient(c, c, R * .62, c, c, R); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(10,4,16,.62)'); g.fillStyle = v; g.fillRect(0, 0, N, N); g.restore();
      const aro = (r, w, cs) => { const q = g.createLinearGradient(c - r, c - r, c + r, c + r); cs.forEach(([t, k]) => q.addColorStop(t, k)); g.strokeStyle = q; g.lineWidth = w; g.beginPath(); g.arc(c, c, r, 0, 7); g.stroke(); };
      g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 14; aro(R + 12, 32, [[0, '#2c1a0a'], [1, '#1a0f06']]); g.shadowBlur = 0; aro(R + 12, 24, [[0, '#fff0b8'], [.28, '#d9a441'], [.55, '#8a5a1c'], [.78, '#e8bc5a'], [1, '#7a4c14']]); aro(R + 1, 4, [[0, '#3a2208'], [1, '#c98f34']]); aro(R + 23, 3, [[0, '#fff6d0'], [1, '#5a360c']]);
      for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + Math.PI / 4, X = c + Math.cos(a) * (R + 12), Y = c + Math.sin(a) * (R + 12), q = g.createRadialGradient(X - 4, Y - 5, 1, X, Y, 13); q.addColorStop(0, '#fffbe0'); q.addColorStop(.5, '#e0aa48'); q.addColorStop(1, '#6a3e10'); g.fillStyle = q; g.beginPath(); g.arc(X, Y, 12, 0, 7); g.fill(); g.strokeStyle = '#3a2208'; g.lineWidth = 2.5; g.stroke(); }
      return o.toDataURL('image/png');
    }, c);
    const f = path.join(tmp, c[0] + '.png'); fs.writeFileSync(f, Buffer.from(u.split(',')[1], 'base64')); fs2.push(f);
    if (!grade) execFileSync('python3', ['-c', 'import sys\nfrom PIL import Image\nim=Image.open(sys.argv[1]).convert("RGBA").resize((224,224),Image.LANCZOS); im.save(sys.argv[2],quality=88,method=6)', f, path.join(sai, 'selo_' + c[0] + '.webp')]);
  }
  execFileSync('python3', ['-c', 'import sys\nfrom PIL import Image\nfs=sys.argv[2:]\nc=Image.new("RGB",(3*300,300*((len(fs)+2)//3)),(40,36,48))\nfor i,f in enumerate(fs):\n  im=Image.open(f).convert("RGBA").resize((300,300),Image.LANCZOS); c.paste(im,((i%3)*300,(i//3)*300),im)\nc.save(sys.argv[1],quality=84)', path.join(tmp, 'grade.jpg'), ...fs2]);
  console.log(path.join(tmp, 'grade.jpg')); process.exit(0);
})().catch(e => { console.log('FALHOU', e.message.slice(0, 500)); process.exit(1); });
