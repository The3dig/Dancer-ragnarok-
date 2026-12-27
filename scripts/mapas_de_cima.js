// 🗺️ Fotografa os mapas do jogo de cima (o minimapa e o mapa grande usam estas fotos: 3d/mapas.js).
//   PORTA=9341 node scripts/video/estudio.js 640 640 mundo          (estúdio aberto, em segundo plano)
//   PORTA=9341 node scripts/mapas_de_cima.js reino [praia ...]       → /tmp/mapas/<mapa>/i_j.jpg (continua de onde parou)
//   python3 scripts/mapas_de_cima.py reino [praia ...]               → junta, pinta e grava 3d/arte/mapas/<mapa>.webp
// Refazer o mapa que mudar de verdade (cidade nova, estrada nova). Uma foto a cada LADO metros; so = "i0,j0,i1,j1" refaz só um pedaço.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const LADO = 30, PX = 9;   /* metros de cada foto e pontos por metro (sai com o dobro do que o jogo usa) */
(async () => {
  const b = await chromium.connectOverCDP('http://localhost:' + (process.env.PORTA || 9341), { timeout: 100000 }), p = b.contexts()[0].pages()[0]; await p.evaluate(fs.readFileSync(path.join(__dirname, 'video/camera.js'), 'utf8'));
  await p.evaluate(({ LADO, PX }) => {
    FILMA.liga(); location.hash = '#dia'; const N = LADO * PX, cam = new THREE.OrthographicCamera(-LADO / 2, LADO / 2, LADO / 2, -LADO / 2, 1, 400); cam.up.set(0, 0, -1);
    const MAPA = { reino: () => ({ x0: -WX, z0: -WZ, w: WX * 2, h: WZ * 2 }), praia: () => Praia.map, valdora: () => Valdora.map, floresta: () => Floresta.map, vale: () => Vale.map, cidade: () => Cidade.map, memorias: () => Memorias.map, /* o Limiar com a Arena das Facções ao sul */ limiar: () => ({ x0: Catacumba.LIM.x - 185, z0: Catacumba.LIM.z - 155, w: 345, h: 590 }) };
    const cv = document.createElement('canvas'); cv.width = cv.height = N; const g = cv.getContext('2d');
    window.AEREA = { info: r => { const m = MAPA[r](); return { x0: m.x0, z0: m.z0, w: m.w, h: m.h }; }, async foto(x, z, primeira, reg) {
      /* na filmagem a câmera do jogo fica parada, e era ela que atualizava as árvores e o sol */ const acerta = () => { refreshTrees(); sun.position.set(P.x + SUN_OFF.x, P.y + SUN_OFF.y, P.z + SUN_OFF.z); sun.target.position.set(P.x, P.y, P.z); sun.target.updateMatrixWorld(); };
      /* no Limiar o herói não pode sair da ilha (o jogo esconde tudo): ele fica no ponto mais perto, e só a câmera vai */ const cx = x, cz = z; if (reg === 'limiar') { const L = Catacumba.LIM, q = ArenaFac.doQuadro(ArenaFac.AC.x, ArenaFac.AC.z), [ax, az, r] = z < L.z + 150 ? [L.x, L.z, 138] : [L.x + q[0], L.z + q[1], 60], d = Math.hypot(x - ax, z - az); if (d > r) { x = ax + (x - ax) / d * r; z = az + (z - az) / d * r; } }
      P.x = x; P.z = z; P.y = groundY(x, z); camS.x = x; camS.z = z; P.qGo = null; P.hp = stats.maxHp(); FILMA.limpo = true; FILMA.heroi = false; FILMA.cam = [cx, P.y + 24, cz + 8, cx, P.y, cz, 60];
      for (let i = 0; i < (primeira ? 60 : 16); i++) { P.x = x; P.z = z; acerta(); FILMA.passo(60, i % 8 === 7); if (i % 4 === 3) await FILMA.espera(primeira ? 250 : 90); }
      for (let i = 0; i < 60 && Pintura3D.pendentes; i++) { FILMA.passo(60, false); await FILMA.espera(100); }
      P.x = x; P.z = z; acerta(); const rel = new Map(), para = m => { if (m && m.uniforms) for (const k of ['t', 'uT', 'uTempo']) { const u = m.uniforms[k]; if (u && typeof u.value === 'number' && !rel.has(u)) { rel.set(u, u.value); u.value = 20; } } };   /* mar e redemoinho parados, para não aparecer emenda */
      /* fora da foto: gente, bichos, placas, brilhos, céu, capim */
      const fora = [], some = o => { if (o.visible) { o.visible = false; fora.push(o); } }; for (const m of mobs) if (m.model) some(m.model.g); for (const n of NPCS) if (n.g) some(n.g); some(lyra); some(sky); if (window.grassIM) some(grassIM);
      scene.traverse(o => { if (o.isSprite || o.isPoints || o.isLine || o.isSkinnedMesh) return some(o); if (!o.isMesh) return; const m = Array.isArray(o.material) ? o.material[0] : o.material; if (!m) return; para(m); if ((reg === 'vale' || reg === 'memorias') && m.uniforms && (m.transparent || reg === 'memorias')) return some(o);   /* a névoa baixa do Vale e a flor d'água do Rio das Memórias tapariam tudo */
        if (reg === 'memorias' && !o.isInstancedMesh) { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); const bb = o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld); if (bb.max.x - bb.min.x > 200 && bb.max.y > 12) return some(o); if (bb.min.y > 14) return some(o); } if (m.fog === false && !m.uniforms || m.blending === THREE.AdditiveBlending || o.userData.capim || (o.isInstancedMesh && o.userData.relva)) some(o); });
      const f = scene.fog, a = [f.near, f.far, f.density]; f.near = 1e5; f.far = 1e6; if (f.density) f.density = 0; const H = Pintura3D.HEROI.value, w0 = H.w; H.w = 0;
      cam.position.set(cx, 220, cz); cam.lookAt(cx, 0, cz); cam.updateMatrixWorld(true); const s0 = renderer.getSize(new THREE.Vector2()), pr = renderer.getPixelRatio(); renderer.setPixelRatio(1); renderer.setSize(N, N, false); renderer.shadowMap.needsUpdate = true; renderer.setRenderTarget(null); renderer.render(scene, cam); g.drawImage(renderer.domElement, 0, 0); const n = renderer.info.render.calls;
      renderer.setPixelRatio(pr); renderer.setSize(s0.x, s0.y, false); [f.near, f.far] = a; if (a[2]) f.density = a[2]; H.w = w0; for (const o of fora) o.visible = true; for (const [u, v] of rel) u.value = v; return [cv.toDataURL('image/jpeg', .93).slice(23), n]; } };
  }, { LADO, PX });
  const so = (process.env.SO || '').split(',').map(Number);
  for (const r of process.argv.slice(2)) {
    const M = await p.evaluate(r => AEREA.info(r), r), D = '/tmp/mapas/' + r; fs.mkdirSync(D, { recursive: true }); fs.writeFileSync(D + '/info.json', JSON.stringify({ ...M, LADO, PX })); const nx = Math.ceil(M.w / LADO), nz = Math.ceil(M.h / LADO); let feitas = 0, t0 = Date.now(); console.log(r, JSON.stringify(M), nx + 'x' + nz);
    if (r === 'limiar') await p.evaluate(async () => { Catacumba.irLimiar('central'); for (let i = 0; i < 120; i++) { FILMA.passo(60, i % 10 === 9); if (i % 5 === 4) await FILMA.espera(120); } });   /* a ilha é montada na primeira visita */
    for (let j = 0; j < nz; j++) for (let k = 0; k < nx; k++) { const i = j % 2 ? nx - 1 - k : k; if (so.length === 4 && (i < so[0] || j < so[1] || i > so[2] || j > so[3])) continue; const f = `${D}/${i}_${j}.jpg`; if (fs.existsSync(f) && !process.env.DENOVO) continue;
      const [d, n] = await p.evaluate(([x, z, pr, reg]) => AEREA.foto(x, z, pr, reg), [M.x0 + (i + .5) * LADO, M.z0 + (j + .5) * LADO, !feitas, r]); fs.writeFileSync(f, Buffer.from(d, 'base64')); feitas++; if (feitas % 6 === 1) console.log(r, i, j, n + ' peças', Math.round((Date.now() - t0) / 1000) + 's'); }
    console.log(r, 'PRONTO', feitas, Math.round((Date.now() - t0) / 1000) + 's');
  }
  process.exit(0);
})().catch(e => { console.log('FALHOU', e.message.slice(0, 700)); process.exit(1); });
