// tira as fotos (cor + relevo) dos modelos no jogo aberto: node retratos.js pasta tipo1 tipo2 ...
const { chromium } = require('playwright'); const fs = require('fs');
const DEF = `
window.RETRATO = async function (tipo, o) {
  const W = 720, H = 1080, rt = new THREE.WebGLRenderTarget(W, H, { samples: 4 }); rt.texture.encoding = THREE.sRGBEncoding; const rn = new THREE.WebGLRenderTarget(W, H, { samples: 4 });
  const cena = new THREE.Scene(); cena.add(new THREE.HemisphereLight(o.ceu, o.chao, .85)); const sol = new THREE.DirectionalLight(o.sol, 1.9); sol.position.set(-4.5, 5.5, 5); cena.add(sol); const rim = new THREE.DirectionalLight(o.rim, 2.2); rim.position.set(5, 4, -5); cena.add(rim); const bx0 = new THREE.DirectionalLight(o.rim, .35); bx0.position.set(3, -3, 4); cena.add(bx0);
  const r = MOBDEF[tipo] ? mobModel(tipo) : Modelos3D.mob(tipo, { g: new THREE.Group(), mats: [] }, tipo); cena.add(r.g); r.g.position.set(0, 0, 0); await new Promise(f => setTimeout(f, 80));
  const gy = window.groundY; const fake = { moving: false, swing: o.sw || 0, flash: 0, face: 0, seed: 1, d: MOBDEF[tipo] || {}, hp: 1, maxHp: 1, model: r, type: tipo, x: 0, z: 0 };
  for (let k = 0; k < 6; k++) { try { r.anim(fake, (o.t || 2.2) + k * .02); } catch (e) { } }
  const lim = performance.now() + 9000; while (Pintura3D.pendentes && performance.now() < lim) await new Promise(f => setTimeout(f, 60));
  r.g.updateMatrixWorld(true); let sk = null; r.g.traverse(m => { if (m.isSkinnedMesh) sk = m; });
  /* caixa de verdade: os vértices com o esqueleto na pose */
  const v = new THREE.Vector3(), bb = new THREE.Box3(), cab = new THREE.Box3(); 
  if (sk) { const n = sk.geometry.attributes.position.count, bones = sk.skeleton.bones, nomes = bones.map(b => b.name), si = sk.geometry.attributes.skinIndex, iC = o.osso ? nomes.indexOf(o.osso) : undefined; for (let i = 0; i < n; i += 3) { v.fromBufferAttribute(sk.geometry.attributes.position, i); sk.boneTransform(i, v); v.applyMatrix4(sk.matrixWorld); bb.expandByPoint(v); if (iC !== undefined && si.getX(i) === iC) cab.expandByPoint(v); } } else bb.setFromObject(r.g);
  const c = bb.getCenter(new THREE.Vector3()), t = bb.getSize(new THREE.Vector3()), fov = 24, asp = W / H; const alvo = new THREE.Vector3(); let meia;
  if (o.u && sk) { const b = sk.skeleton.bones.find(q => q.name === o.osso), esc = sk.getWorldScale(new THREE.Vector3()).y; b.getWorldPosition(alvo); const lado = new THREE.Vector3(Math.cos(o.ang), 0, -Math.sin(o.ang)); alvo.y += (o.dy || 0) * esc; alvo.addScaledVector(lado, (o.dx || 0) * esc); meia = o.u * esc; }
  else if (!cab.isEmpty()) { cab.getCenter(alvo); const q = cab.getSize(new THREE.Vector3()); meia = Math.max(q.y / 2, Math.max(q.x, q.z * .7) / 2 / asp) / (o.enche || .55); alvo.y += (o.sobe || 0) * meia; }
  else { const larg = Math.abs(t.x * Math.cos(o.ang)) + Math.abs(t.z * Math.sin(o.ang)) * .5; alvo.set(c.x, bb.min.y + t.y * o.foco, c.z * .5); meia = Math.max(t.y / 2, larg / 2 / asp * (o.lat === undefined ? .75 : o.lat)) * 1.06 / o.zoom; }
  const d = meia / Math.tan(fov * Math.PI / 360) + t.z * .3, cam = new THREE.PerspectiveCamera(fov, asp, .05, 900); cam.position.set(alvo.x + Math.sin(o.ang) * Math.cos(o.el) * d, alvo.y + Math.sin(o.el) * d, alvo.z + Math.cos(o.ang) * Math.cos(o.el) * d); cam.lookAt(alvo);
  const A = renderer.getRenderTarget(), C = renderer.getClearColor(new THREE.Color()), F = renderer.getClearAlpha(), tm = renderer.toneMapping; const le = (alvoRT) => { const px = new Uint8Array(W * H * 4); renderer.readRenderTargetPixels(alvoRT, 0, 0, W, H, px); const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d'), im = x.createImageData(W, H); for (let y = 0; y < H; y++) im.data.set(px.subarray((H - 1 - y) * W * 4, (H - y) * W * 4), y * W * 4); for (let i = 3; i < im.data.length; i += 4) if (im.data[i] > 0 && im.data[i] < 255) im.data[i] = Math.max(im.data[i], 1); x.putImageData(im, 0, 0); return cv.toDataURL('image/png'); };
  renderer.setClearColor(0x000000, 0); renderer.setRenderTarget(rt); renderer.clear(); renderer.render(cena, cam); const cor = le(rt);
  cena.overrideMaterial = new THREE.MeshNormalMaterial({ side: THREE.DoubleSide }); renderer.toneMapping = THREE.NoToneMapping; renderer.setRenderTarget(rn); renderer.clear(); renderer.render(cena, cam); const nor = le(rn); cena.overrideMaterial = null;
  renderer.toneMapping = tm; renderer.setRenderTarget(A); renderer.setClearColor(C, F); rt.dispose(); rn.dispose(); cena.remove(r.g); return [cor, nor];
};`;
(async () => {
  const [, , pasta, conf] = process.argv; fs.mkdirSync(pasta, { recursive: true }); const lista = JSON.parse(fs.readFileSync(conf)); const b = await chromium.connectOverCDP('http://localhost:' + (process.env.PORTA || '9333')), p = b.contexts()[0].pages()[0];
  await p.evaluate(d => { (0, eval)(d); }, DEF); 
  /* as Terras só entram no jogo quando a pessoa chega lá: aqui entram todas, e as esculturas dos chefes já vêm prontas */
  await p.evaluate(async () => { if (typeof Terras === 'undefined') return; await Terras.carrega(Terras.FI[0]); for (const L of Terras.FI) Terras.registra(L); for (const k of TerrasMvp.K) await Criaturas3D.carrega(TerrasMvp.M[k].f).catch(() => { }); });
  const so = (process.env.SO || '').split(' ').filter(Boolean); let n = 0;
  for (const o of lista) { if (so.length && !so.includes(o.t0)) continue; try { const [cor, nor] = await p.evaluate(([t, o]) => RETRATO(t, o), [o.t0, o]); fs.writeFileSync(`${pasta}/${o.t0}_cor.png`, Buffer.from(cor.split(',')[1], 'base64')); fs.writeFileSync(`${pasta}/${o.t0}_nor.png`, Buffer.from(nor.split(',')[1], 'base64')); n++; } catch (e) { console.log('ERRO', o.t0, e.message.slice(0, 160)); } }
  console.log('fotos', n); process.exit(0);
})().catch(e => { console.log('FALHOU', e.message.slice(0, 400)); process.exit(1); });
