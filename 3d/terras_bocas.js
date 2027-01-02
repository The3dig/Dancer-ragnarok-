// =====================================================================
//  🪨 As duas entradas das Terras, vistas dos mapas antigos (02/01/2027): a trilha de cinza entre duas pedras, no sul dos Campos Dourados, e a plataforma de
//  pedra com runas, no alto das ruínas de Valdora. Discretas de propósito: nenhum mapa, aviso ou placa conta que elas existem. As runas só acendem para quem já
//  tem o nível de passar. A passagem em si (raio, nível, destino) está em Terras.FORA (terras_lugares.js); aqui é só o que se vê e o que tem colisão.
// =====================================================================
'use strict';
(() => {
  if (typeof Terras === 'undefined' || !Terras.FORA.length || typeof Casas3D === 'undefined') return;
  const { M, afila, rocha, placa, sorteio } = Pintura3D, { sin, cos, PI, hypot, max, min } = Math, T2 = PI * 2, LUZ = c => new THREE.MeshBasicMaterial({ color: c });
  const PED = M(0x6d6670, { tx: 'pedra', musgo: .35 }), PE2 = M(0x4f4a55, { tx: 'pedra' }), RAIZ = M(0x2a2024, { tx: 'pano' }), AZUL = M(0x46506a, { tx: 'pedra' }), AZ2 = M(0x2f3850, { tx: 'pedra' });
  const PECA = {
    /* +z é de onde a pessoa vem */
    t1(o) {
      const r = sorteio(31); o.p(rocha(5, 2, .17), PED, -2.55, 1.05, 0, .66, 1.62, .52, .05, .3, .09); o.p(rocha(9, 2, .17), PED, 2.45, .86, -.1, .60, 1.36, .50, -.04, 1.2, -.12); for (let i = 0; i < 13; i++) { const s = i % 2 ? 1 : -1, x = s * (1.9 + r() * 1.7), z = (r() - .5) * 4.6, k = .14 + r() * .24; o.p(rocha(20 + i, 1, .2), i % 3 ? PED : PE2, x, k * .35, z, k * 1.2, k * .8, k, 0, r() * 6, 0); }
      /* os dois espinhos riscados em cada pedra, quase apagados */ const ris = LUZ(0x8a3226); for (const [x, y, z, k, g] of [[-2.5, 1.34, .53, 1, .06], [2.44, 1.06, .42, .85, -.1]]) for (const s of [-1, 1]) o.p(afila([[s * .06, -.28, 0], [s * .15, .02, .02], [s * .05, .34, 0]], .026, .006, 9, 5), ris, x, y, z, k, k, k, -.03, g, 0);
      for (let i = 0; i < 7; i++) { const a = (r() - .5) * 2.4, z0 = 2.2 - i * .75; o.p(afila([[-2.5 + r() * .4, .10, z0], [-1 + a * .3, .05 + r() * .05, z0 - .3 + r() * .6], [.9 + a * .3, .04, z0 + r() * .5 - .2], [2.4 - r() * .5, .08, z0 - .3]], .055, .014, 16, 5), RAIZ); }
      for (const [x, z, h] of [[-3.5, .9, 1.1], [3.4, -1.1, .9], [-3.1, -1.8, .7]]) for (let i = 0; i < 6; i++) { const a = i / 6 * T2 + r(), e = .18 + r() * .25; o.p(afila([[x, 0, z], [x + sin(a) * e, h * .5, z + cos(a) * e], [x + sin(a) * e * 2.1, h * (.8 + r() * .3), z + cos(a) * e * 2.1]], .030, .006, 8, 4), RAIZ); }
    },
    t2(o) {
      o.p(new THREE.CylinderGeometry(3.15, 3.3, .8, 44), AZUL, 0, -.32, 0); o.p(new THREE.TorusGeometry(3.12, .11, 7, 52).rotateX(PI / 2), AZ2, 0, .07, 0); o.p(new THREE.TorusGeometry(1.5, .05, 6, 40).rotateX(PI / 2), AZ2, 0, .085, 0); for (let i = 0; i < 12; i++) { const a = i / 12 * T2; o.p(afila([[sin(a) * 1.56, .085, cos(a) * 1.56], [sin(a) * 3.0, .085, cos(a) * 3.0]], .022, .022, 3, 4), AZ2); }
      for (let i = 0; i < 4; i++) { const a = PI / 4 + i * PI / 2, x = sin(a) * 4.1, z = cos(a) * 4.1, h = [2.9, 1.2, 2.6, .8][i]; o.p(new THREE.CylinderGeometry(.56, .62, .34, 8), AZ2, x, .12, z); o.p(new THREE.CylinderGeometry(.34, .42, h, 8), AZUL, x, .28 + h / 2, z, 1, 1, 1, i === 1 ? .05 : 0, .4, i === 3 ? .06 : 0); if (h > 2) o.p(new THREE.CylinderGeometry(.56, .40, .30, 8), AZ2, x, .42 + h, z); else for (let k = 0; k < 4; k++) o.p(rocha(40 + k + i, 1, .2), AZUL, x + (k - 1.5) * .46, .16, z + (k % 2 ? .6 : -.5), .26, .2, .24, 0, k * 1.7, 0); }
    },
  };
  function chao(f, comp, larg, cor) {   /* a mancha no chão, por cima do relevo */
    const nz = 26, nx = 6, pos = [], uv = [], ind = [], a = f.olha, c = document.createElement('canvas'); c.width = 64; c.height = 256; const g = c.getContext('2d'), im = g.createImageData(64, 256), r = sorteio(77), R = Array.from({ length: 40 }, () => r() * 6.28);
    for (let y = 0; y < 256; y++) for (let x = 0; x < 64; x++) { const u = Math.abs(x / 31.5 - 1), v = y / 255, e = .62 + .14 * sin(v * 17 + R[1]) + .10 * sin(v * 41 + R[2]) + .06 * sin(v * 83 + (x < 32 ? R[3] : R[4])), k = max(0, min(1, (e - u) / .30)) * min(1, v / .18) * min(1, (1 - v) / .22), n = .82 + .18 * sin(x * 1.7 + y * .9) * sin(x * .6 - y * .43); const q = (y * 64 + x) * 4; im.data[q] = im.data[q + 1] = im.data[q + 2] = 255 * k * n; im.data[q + 3] = 255; } g.putImageData(im, 0, 0);
    for (let i = 0; i <= nz; i++) for (let j = 0; j <= nx; j++) { const lz = comp[0] + (comp[1] - comp[0]) * i / nz, lx = (j / nx - .5) * larg + .5 * sin(lz * .45), x = f.x + cos(a) * lx + sin(a) * lz, z = f.z - sin(a) * lx + cos(a) * lz; pos.push(x, groundY(x, z) + .045, z); uv.push(j / nx, i / nz); }
    for (let i = 0; i < nz; i++) for (let j = 0; j < nx; j++) { const A = i * (nx + 1) + j, b = A + nx + 1; ind.push(A, b, A + 1, b, b + 1, A + 1); } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); q.setIndex(ind); q.computeVertexNormals();
    const m = new THREE.Mesh(q, new THREE.MeshLambertMaterial({ color: cor, alphaMap: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 })); m.receiveShadow = true; m.renderOrder = 1; scene.add(m);
  }
  function cinza(f) {   /* fagulhas que sobem devagar entre as pedras */
    const n = 22, p = new Float32Array(n * 3), s = Array.from({ length: n }, (_, i) => [Math.sin(i * 12.9) * .5 + .5, Math.sin(i * 78.2) * .5 + .5, Math.sin(i * 37.7) * .5 + .5]), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1.4, 0), 5);
    const m = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xff8a5a, size: .07, transparent: true, opacity: .75, depthWrite: false, blending: THREE.AdditiveBlending })); m.position.set(f.x, groundY(f.x, f.z), f.z); m.onBeforeRender = () => { const t = performance.now() / 1000; for (let i = 0; i < n; i++) { const [a, b, c] = s[i], v = (t * (.10 + .08 * a) + b) % 1; p[i * 3] = (a - .5) * 4.2 + .3 * sin(t + i); p[i * 3 + 1] = v * 2.8; p[i * 3 + 2] = (c - .5) * 3.4 + .2 * cos(t * .8 + i); } g.attributes.position.needsUpdate = true; }; scene.add(m);
  }
  function runas(f, pai) {   /* acende quando a pessoa já pode passar */
    const L = [], r = sorteio(12); for (let i = 0; i < 12; i++) { const a = (i + .5) / 12 * T2, c = [sin(a) * 2.28, cos(a) * 2.28], e = (u, v) => [c[0] + cos(a) * u + sin(a) * v, c[1] - sin(a) * u + cos(a) * v], P0 = Array.from({ length: 3 + (i % 2) }, () => e((r() - .5) * .62, (r() - .5) * .86)); for (let k = 0; k + 1 < P0.length; k++) L.push([P0[k], P0[k + 1]]); } for (let i = 0; i < 4; i++) { const a = i * PI / 2, b = a + PI * .75; L.push([[sin(a) * 1.28, cos(a) * 1.28], [sin(b) * 1.28, cos(b) * 1.28]]); }
    const pos = [], ind = []; for (const [p, q] of L) { const d = hypot(q[0] - p[0], q[1] - p[1]) || 1, nx = -(q[1] - p[1]) / d * .032, nz = (q[0] - p[0]) / d * .032, b = pos.length / 3; pos.push(p[0] + nx, 0, p[1] + nz, p[0] - nx, 0, p[1] - nz, q[0] + nx, 0, q[1] + nz, q[0] - nx, 0, q[1] - nz); ind.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(ind);
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0x223a52, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -5 })); m.position.y = .096; m.frustumCulled = false; const ap = new THREE.Color(0x223a52), ac = new THREE.Color(0x7fd8ff); m.onBeforeRender = () => { const k = P.lv >= (f.lv || 0) ? .72 + .28 * sin(performance.now() / 700) : 0; m.material.color.copy(ap).lerp(ac, k); }; pai.add(m);
  }
  for (const f of Terras.FORA) {
    if (!PECA[f.para]) continue; const g = Casas3D.peca('boca_' + f.para, PECA[f.para], {}, [9, 4, 9]), y = groundY(f.x, f.z); g.position.set(f.x, y + (f.para === 't2' ? .06 : -.05), f.z); g.rotation.y = f.olha; const a = f.olha;
    if (f.para === 't2') { const n = new THREE.Vector3(-(groundY(f.x + 3, f.z) - groundY(f.x - 3, f.z)) / 6, 1, -(groundY(f.x, f.z + 3) - groundY(f.x, f.z - 3)) / 6).normalize(); g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), n); runas(f, g); for (let i = 0; i < 4; i++) { const b = PI / 4 + i * PI / 2; addOb(f.x + sin(b) * 4.1, f.z + cos(b) * 4.1, .55); } }
    else { chao(f, [14, -7], 4.4, 0x4a3e3c); cinza(f); for (const [lx, lz, r] of [[-2.55, 0, .75], [2.45, -.1, .68]]) addOb(f.x + cos(a) * lx + sin(a) * lz, f.z - sin(a) * lx + cos(a) * lz, r); }
    scene.add(g);
  }
})();
