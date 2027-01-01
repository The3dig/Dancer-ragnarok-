/* 📸 Foto de estúdio dos chefes da janela MVP (01/01/2027). O corpo é o que o jogo desenha hoje (mobModel), sempre com a mesma luz, a mesma câmera e a mesma folga.
   Roda DENTRO do jogo aberto (qualquer navegador de teste): define window.fotoChefe(tipo, lado, opcoes) e devolve um PNG sem fundo (data:image/png).
   Quem grava em 3d/arte/chefes/ é o scripts/retratos/chefes.py. Trocou o corpo de um chefe? Rodar de novo só para ele. */
window.fotoChefe = async function (tipo, lado = 1024, op = {}) {
  const dorme = ms => new Promise(s => setTimeout(s, ms)), esc = typeof Criaturas3D !== 'undefined' && Criaturas3D.escultura(tipo); if (esc) await Criaturas3D.carrega(esc).catch(() => { });
  /* o Guerreiro Cristalizado só ganha o corpo de verdade quando aparece no mapa (modelos-ia.js): chama um longe e espera */
  if (tipo === 'cristalizado' && !ModelosIA.has(tipo)) { const m = spawnMob(tipo, null, { x: P.x + 40, z: P.z + 40 }); for (let i = 0; i < 60 && !ModelosIA.has(tipo); i++) await dorme(500); m.dead = true; mobs = mobs.filter(o => o !== m); scene.remove(m.model.g); m.lab.remove(); }
  const r = op.corpo ? op.corpo() : mobModel(tipo), cena = new THREE.Scene(); cena.add(r.g); await dorme(esc ? 1500 : 400);
  /* luz: principal quente de cima e da esquerda, enchimento frio fraco, contorno forte por trás dos dois lados (separa o preto do fundo) */
  cena.add(new THREE.HemisphereLight(0xdfe6ff, 0x4a3a44, op.ceu || .62)); const luz = (c, f, x, y, z) => { const l = new THREE.DirectionalLight(c, f); l.position.set(x, y, z); cena.add(l); };
  luz(0xfff0d8, op.sol || 1.15, -3, 5, 6); luz(0x9fb8ff, op.borda || 1.1, 5, 4, -5); luz(0xc79cff, (op.borda || 1.1) * .7, -6, 2.5, -4);
  const fake = { moving: false, swing: 0, flash: 0, face: 0, seed: 1, hp: 1, maxHp: 1, d: MOBDEF[tipo] || {}, type: tipo, x: 0, z: 0 }; const t0 = op.t || 1.2;
  for (let i = 0; i < 40; i++) { try { if (r.anim) r.anim(fake, t0 * i / 40, .03); } catch (e) { if (!window.__fa) window.__fa = String(e); } try { if (r.spr && r.spr.update) r.spr.update(.03, { face: 0, moving: false }); } catch (e) { } }
  r.g.rotation.y = 0; r.g.position.set(0, 0, 0);
  /* sombra pintada no chão e disco escuro não entram na foto */
  r.g.traverse(o => { if (o.isMesh && o.geometry && /Circle|Ring|Plane/.test(o.geometry.type) && (!op.fica || !op.fica(o))) { const q = new THREE.Box3().setFromObject(o).getSize(new THREE.Vector3()); if (q.y < .05 * Math.max(q.x, q.z)) o.visible = false; } });
  if (op.tira) r.g.traverse(o => { if (op.tira(o)) o.visible = false; }); r.g.updateMatrixWorld(true);
  const antes = renderer.getRenderTarget(), cor = renderer.getClearColor(new THREE.Color()), alfa = renderer.getClearAlpha(), cam = new THREE.PerspectiveCamera(22, 1, .05, 900), gira = op.gira === undefined ? .36 : op.gira, sobe = op.sobe === undefined ? .1 : op.sobe;
  const pinta = (N, c, d) => { const rt = new THREE.WebGLRenderTarget(N, N, { samples: renderer.capabilities.isWebGL2 ? 4 : 0 }); rt.texture.encoding = THREE.sRGBEncoding; cam.position.set(c.x + Math.sin(gira) * d * Math.cos(sobe), c.y + Math.sin(sobe) * d, c.z + Math.cos(gira) * d * Math.cos(sobe)); cam.lookAt(c); cam.updateMatrixWorld(); renderer.setRenderTarget(rt); renderer.setClearColor(0, 0); renderer.clear(); renderer.render(cena, cam); const px = new Uint8Array(N * N * 4); renderer.readRenderTargetPixels(rt, 0, 0, N, N, px); renderer.setRenderTarget(antes); rt.dispose(); return px; };
  /* mede pelo desenho de verdade (as esculturas mexem na placa de vídeo e a caixa do modelo mente): duas voltas até o corpo caber justo */
  const bx = new THREE.Box3().setFromObject(r.g), c = bx.getCenter(new THREE.Vector3()), tam = bx.getSize(new THREE.Vector3()); let d = Math.max(tam.x, tam.y, tam.z, 1) * 4.2; const tg = Math.tan(11 * Math.PI / 180);
  for (let volta = 0, mais = 0; volta < 3; volta++) { const N = 256, px = pinta(N, c, d); let x0 = N, x1 = -1, y0 = N, y1 = -1; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (px[(y * N + x) * 4 + 3] > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } if (x1 < 0) return 'VAZIO'; if ((x0 < 2 || y0 < 2 || x1 > N - 3 || y1 > N - 3) && mais++ < 6) { d *= 1.35; volta = -1; continue; }
    const un = 2 * d * tg / N, dx = ((x0 + x1 + 1) / 2 - N / 2) * un, dy = ((y0 + y1 + 1) / 2 - N / 2) * un, cima = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 1), dir = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0); c.addScaledVector(dir, dx).addScaledVector(cima, dy); d *= Math.max(x1 - x0 + 1, y1 - y0 + 1) / N / .94; }
  const px = pinta(lado, c, d); renderer.setClearColor(cor, alfa); const k = document.createElement('canvas'); k.width = k.height = lado; const x = k.getContext('2d'), im = x.createImageData(lado, lado); for (let y = 0; y < lado; y++) im.data.set(px.subarray((lado - 1 - y) * lado * 4, (lado - y) * lado * 4), y * lado * 4);
  /* a placa entrega a cor já multiplicada pela transparência: desfaz, senão a beirada sai escura */
  for (let i = 0; i < im.data.length; i += 4) { const a = im.data[i + 3]; if (a && a < 255) for (let q = 0; q < 3; q++) im.data[i + q] = Math.min(255, im.data[i + q] * 255 / a); }
  x.putImageData(im, 0, 0); return k.toDataURL('image/png');
};
