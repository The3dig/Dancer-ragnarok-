// miniaturas transparentes de cada bicho, do modelo do jogo
const fs=require('fs'),{execFileSync}=require('child_process');
module.exports = async K => { const {T,vai,espera}=K; await require('./laboratorio/base').entra(K);
 const conf=JSON.parse(fs.readFileSync(__dirname+'/conf.json')); const so=(process.env.SO||'').split(' ').filter(Boolean); const N=+process.env.N||360; const sai=process.env.SAI||'/tmp/lab/mini'; fs.mkdirSync(sai,{recursive:true});
 T(`window.MINI = async function (tipo, o, N) {
  const rt = new THREE.WebGLRenderTarget(N, N, { samples: 4 }); rt.texture.encoding = THREE.sRGBEncoding; const cena = new THREE.Scene();
  cena.add(new THREE.HemisphereLight(0xfff6ec, 0x5a5068, 1.0)); const s1 = new THREE.DirectionalLight(0xfff4e6, 1.6); s1.position.set(-4, 5.5, 5.5); cena.add(s1); const s2 = new THREE.DirectionalLight(0xb8ccff, 1.6); s2.position.set(5, 3, -4); cena.add(s2);
  const r = mobModel(tipo); cena.add(r.g); { const e = tipo === 'devorador1' ? 'devorador' : Criaturas3D.escultura(tipo); if (e) { await Criaturas3D.carrega(e); await new Promise(f => setTimeout(f, 60)); } } r.g.position.set(0,0,0); const fake = { moving: false, swing: o.sw || 0, flash: 0, face: 0, seed: 1, d: MOBDEF[tipo] || {}, hp: 1, maxHp: 1, model: r, type: tipo, x: 0, z: 0 };
  for (let k = 0; k < 6; k++) { try { r.anim(fake, (o.t || 2.2) + k * .02); } catch (e) { } }
  for (let i=0;i<150 && Pintura3D.pendentes;i++) await new Promise(f => setTimeout(f, 60));
  r.g.updateMatrixWorld(true); let sk = null; r.g.traverse(m => { if (m.isSkinnedMesh) sk = m; }); const v = new THREE.Vector3(), bb = new THREE.Box3();
  if (sk) { const n = sk.geometry.attributes.position.count; for (let i = 0; i < n; i += 3) { v.fromBufferAttribute(sk.geometry.attributes.position, i); sk.boneTransform(i, v); v.applyMatrix4(sk.matrixWorld); bb.expandByPoint(v); } } else bb.setFromObject(r.g);
  const c = bb.getCenter(new THREE.Vector3()), t = bb.getSize(new THREE.Vector3()), fov = 24, alvo = new THREE.Vector3(); let meia;
  if (o.u && sk && !o.inteiro) { const b = sk.skeleton.bones.find(q => q.name === o.osso), esc = sk.getWorldScale(new THREE.Vector3()).y; b.getWorldPosition(alvo); const lado = new THREE.Vector3(Math.cos(o.ang), 0, -Math.sin(o.ang)); alvo.y += (o.dy || 0) * esc; alvo.addScaledVector(lado, (o.dx || 0) * esc); meia = o.u * esc; }
  else { const larg = Math.abs(t.x * Math.cos(o.ang)) + Math.abs(t.z * Math.sin(o.ang)) * .5; const f=o.inteiro?.5:o.foco, z=o.inteiro?1:o.zoom; alvo.set(c.x, bb.min.y + t.y * f, o.inteiro ? c.z : c.z * .5); meia = Math.max(t.y / 2, larg / 2 * (o.inteiro?1:(o.lat === undefined ? .9 : o.lat))) * 1.06 / z; }
  const d = meia / Math.tan(fov * Math.PI / 360) + t.z * .3, cam = new THREE.PerspectiveCamera(fov, 1, .05, 900); cam.position.set(alvo.x + Math.sin(o.ang) * Math.cos(o.el) * d, alvo.y + Math.sin(o.el) * d, alvo.z + Math.cos(o.ang) * Math.cos(o.el) * d); cam.lookAt(alvo);
  const A = renderer.getRenderTarget(), C = renderer.getClearColor(new THREE.Color()), F = renderer.getClearAlpha(); renderer.setClearColor(0x000000, 0); renderer.setRenderTarget(rt); renderer.clear(); renderer.render(cena, cam);
  const px = new Uint8Array(N * N * 4); renderer.readRenderTargetPixels(rt, 0, 0, N, N, px); const cv = document.createElement('canvas'); cv.width = cv.height = N; const x = cv.getContext('2d'), im = x.createImageData(N, N); for (let y = 0; y < N; y++) im.data.set(px.subarray((N - 1 - y) * N * 4, (N - y) * N * 4), y * N * 4); x.putImageData(im, 0, 0);
  renderer.setRenderTarget(A); renderer.setClearColor(C, F); rt.dispose(); cena.remove(r.g); return cv.toDataURL('image/png'); };`);
 const alvoT = t => T(`Criaturas3D.escultura('${t}')||''`); const isca=JSON.parse(T('JSON.stringify(Mascotes.TIPOS)')); let n=0;
 for (const t of isca) { if (so.length && !so.includes(t)) continue; const o=conf[t]||{foco:.55,zoom:1,ang:.35,el:.05}; if (process.env.INTEIRO || o.i) o.inteiro=1; try { T(`window.RR=null; MINI(${JSON.stringify(t)}, ${JSON.stringify(o)}, ${N}).then(u=>{RR=u}, e=>{RR="ERRO "+e.stack})`); T("window.PULA=1"); for(let i=0;i<200&&!T("RR");i++){ await vai(.034); await espera(8);} const u=T("RR"); if(!u||u.startsWith("ERRO")) throw new Error(u); fs.writeFileSync(sai+'/'+t+'.png',Buffer.from(u.split(',')[1],'base64')); n++; } catch(e){ console.log('ERRO',t,String(e).slice(0,200)); } }
 console.log('RES fotos',n); };
