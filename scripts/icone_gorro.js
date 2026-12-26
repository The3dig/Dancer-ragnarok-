// Foto do gorro (3d/gorro.js) para a Loja de Visuais: 3d/arte/icones/gorro_natal.webp. Precisa de um jogo de teste aberto (scripts/teste/vivo.js) na PORTA.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
(async () => {
  const b = await chromium.connectOverCDP('http://localhost:' + (process.env.PORTA || 9333), { timeout: 60000 }), p = b.contexts()[0].pages()[0];
  const d = await p.evaluate(() => { const N = 384, q = Gorro.peca(), s = new THREE.Scene(), c = new THREE.PerspectiveCamera(26, 1, .1, 50), rt = new THREE.WebGLRenderTarget(N, N); rt.texture.encoding = THREE.sRGBEncoding; q.g.rotation.y = -.35; s.add(q.g, new THREE.HemisphereLight(0xffffff, 0x8a7a70, 1.0)); const l = new THREE.DirectionalLight(0xfff2dc, 1.5); l.position.set(3, 6, 6); s.add(l); c.position.set(0, 2.2, 7.4); c.lookAt(.24, .92, 0);
    const r0 = renderer.getRenderTarget(), a0 = renderer.getClearAlpha(), c0 = renderer.getClearColor(new THREE.Color()); renderer.setRenderTarget(rt); renderer.setClearColor(0, 0); renderer.clear(); renderer.render(s, c); const px = new Uint8Array(N * N * 4); renderer.readRenderTargetPixels(rt, 0, 0, N, N, px); renderer.setRenderTarget(r0); renderer.setClearColor(c0, a0);
    const cv = document.createElement('canvas'); cv.width = cv.height = N; const g = cv.getContext('2d'), im = g.createImageData(N, N); for (let y = 0; y < N; y++) im.data.set(px.subarray((N - 1 - y) * N * 4, (N - y) * N * 4), y * N * 4); g.putImageData(im, 0, 0); return cv.toDataURL('image/png').slice(22); });
  const t = '/tmp/gorro.png', out = path.join(__dirname, '../3d/arte/icones/gorro_natal.webp'); fs.writeFileSync(t, Buffer.from(d, 'base64')); execFileSync('python3', ['-c', `from PIL import Image
i=Image.open('${t}').convert('RGBA');b=i.getbbox();i=i.crop(b);m=max(i.size);c=Image.new('RGBA',(m,m));c.paste(i,((m-i.width)//2,(m-i.height)//2));c.resize((192,192),Image.LANCZOS).save('${out}',quality=90)
c.resize((192,192),Image.LANCZOS).save('/tmp/gorro_ver.png')`]); console.log(out); process.exit(0);
})().catch(e => { console.log('FALHOU', e.message.slice(0, 500)); process.exit(1); });
