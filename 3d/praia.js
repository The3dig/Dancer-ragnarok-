// =====================================================================
//  Praia de Cômodo: lugar tranquilo, criado para o jogo (não está no livro). Refeita em 24/12: as peças estão no praia_pecas.js.
//  Pedido do Rone: um amigo dele nasceu lá. Sem monstros: areia, mar,
//  vila de pescadores, píer com pesca, barcos, palmeiras e um farol.
//  Mapa a oeste (x < -250, z < -300). Passagem no Reino a leste de Solmira (antes no oeste), perto
//  da Vila de Solmira; a viagem rápida também leva até aqui.
// =====================================================================
'use strict';
const Praia = (() => {
  const B = { x0: -600, z0: -880, w: 300, h: 240 };
  const VILA = PVILA, FAROL = PFAROL, PZ = PPIER.z;
  const SHORE = z => -522 + Math.sin(z * 0.035) * 6 + Math.sin(z * 0.011) * 4;      // linha da água (a oeste é mar)
  const P0 = SHORE(PZ), PIER = { x0: P0 - 32, x1: P0 + 4, z: PZ, w: 1.7 };
  const noPier = (x, z) => x > PIER.x0 && x < PIER.x1 && Math.abs(z - PIER.z) < PIER.w;
  const PESCA = { x: PIER.x0 + 2.5, z: PIER.z };

  // ---------------------------------------------------------------- trilhas de areia: portão → vila → cais e farol
  const TRILHAS = [[[PGATE.x - 5, PGATE.z], [-362, -753], [-404, -765], [VILA.x, VILA.z]], [[VILA.x, VILA.z], [-468, -777], [-496, PZ + 1], [P0 + 9, PZ]], [[-470, -778], [-484, -815], [FAROL.x + 9, FAROL.z + 6]], [[VILA.x, VILA.z], [-466, -744], [-494, -728]]];
  function dTrilha(x, z) { let m = 1e9; for (const t of TRILHAS) for (let i = 1; i < t.length; i++) { const [ax, az] = t[i - 1], [bx, bz] = t[i], ux = bx - ax, uz = bz - az, k = Math.max(0, Math.min(1, ((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz))); m = Math.min(m, Math.hypot(x - ax - ux * k, z - az - uz * k)); } return m; }
  // ---------------------------------------------------------------- relevo
  const RAMPA = 5;                                                               // do cais até a areia, em tábuas
  function hb(x, z) {                                                            // o chão sem o cais
    const d = x - SHORE(z); let y;
    if (d < -10) y = -1.35 + Math.max(-5, (d + 10) * 0.07);                        // mar
    else if (d < 7) y = lerp(-1.35, 0.32, smooth(-10, 7, d));                      // a areia desce de mansinho: dá para molhar os pés
    else if (d < 42) y = 0.32 + (d - 7) * 0.021 + (Math.sin(z * 0.3 + x * 0.1) * 0.13 + Math.sin(z * 0.085 + x * 0.15) * 0.34) * smooth(8, 22, d);   // dunas baixas
    else y = 1.1 + (Math.sin(z * 0.085 + x * 0.15) * 0.34) * (1 - smooth(42, 56, d)) + Math.sin(x * 0.05) * Math.cos(z * 0.06) * 1.3 * smooth(42, 70, d);
    y = lerp(y, 1.1, (1 - smooth(26, 36, Math.hypot(x - VILA.x, z - VILA.z))) * smooth(30, 42, d));
    const df = Math.hypot(x - FAROL.x, z - FAROL.z); if (df < 15) y = lerp(y, 2.7, 1 - smooth(4.5, 15, df));   // o morrinho do farol
    const e = Math.max(x - (B.x0 + B.w - 8), B.z0 + 8 - z, z - (B.z0 + B.h - 8), 0);
    return y + e * 0.85 * smooth(3, 24, d);   /* a subida da borda fica escondida atrás das falésias */
  }
  function h(x, z) {
    if (noPier(x, z)) return 1.35;
    if (x >= PIER.x1 && x < PIER.x1 + RAMPA && Math.abs(z - PIER.z) < PIER.w) return lerp(1.35, hb(PIER.x1 + RAMPA, z), (x - PIER.x1) / RAMPA);
    return hb(x, z);
  }
  function out(x, z, r = 0.45) {
    if (x < B.x0 + 4 + r || x > B.x0 + B.w - 8.4 - r || z < B.z0 + 8.4 + r || z > B.z0 + B.h - 8.4 - r) return true;   /* 8,4: o pé das falésias */
    if (noPier(x, z)) return Math.abs(z - PIER.z) > PIER.w - r || x < PIER.x0 + r;
    return x - SHORE(z) < -2.3 + r;                                             // dá para entrar na água até a canela
  }
  const zona = () => 'praia';
  PRAIA_H = h; PRAIA_OUT = out; PRAIA_ZONA = zona;                              // o jogo já pode perguntar o relevo daqui

  function mix(x, z) {
    const n = Math.sin(x * 0.8) * Math.cos(z * 0.7) * 0.03 + Math.sin(x * 0.23 + z * 0.19) * 0.03, d = x - SHORE(z), dg = d + Math.sin(z * 0.21) * 3.5 + Math.sin(z * 0.075 + 2) * 6, tr = dTrilha(x, z) + Math.sin(x * 0.9 + z * 0.7) * 0.35;
    const mato = smooth(33, 47, dg), t = [lerp(1.0, 0.86, mato) + n, lerp(0.95, 0.90, mato) + n, lerp(0.86, 0.74, mato) + n], w = [0, 0, 0, 0];
    w[1] = Math.max(1 - mato, (1 - smooth(1.3, 2.9, tr)) * 0.95); if (mato > 0.3 && w[1] > 0.3) { t[0] = lerp(t[0], 0.98, w[1]); t[1] = lerp(t[1], 0.90, w[1]); t[2] = lerp(t[2], 0.78, w[1]); }
    { const m = 1 - smooth(1.5, 5.5, d + Math.sin(z * 0.35) * 0.8); t[0] = lerp(t[0], 0.66, m); t[1] = lerp(t[1], 0.60, m); t[2] = lerp(t[2], 0.54, m); }   // areia molhada
    if (d < -3) { t[0] = 0.55; t[1] = 0.66; t[2] = 0.62; }
    const dv = Math.hypot(x - VILA.x, z - VILA.z); if (dv < 15) { const k = 1 - smooth(11, 15, dv + Math.sin(Math.atan2(x - VILA.x, z - VILA.z) * 7) * 0.8); w[2] = k; w[1] *= 1 - k; }   // pracinha
    const df = Math.hypot(x - FAROL.x, z - FAROL.z); if (df < 11) { const k = 1 - smooth(6, 11, df); w[3] = k; w[1] *= 1 - k; }
    return { t, w };
  }

  // ---------------------------------------------------------------- tudo do mapa vai num grupo
  const G = new THREE.Group(); G.visible = false; scene.add(G);
  const ctex = (w, hh, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = hh; draw(c.getContext('2d'), w, hh); const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; return t; };
  const rd = Pintura3D.sorteio(2412);

  // chão
  (function terreno() {
    const geo = new THREE.PlaneGeometry(B.w, B.h, TOUCH ? 170 : 240, TOUCH ? 136 : 192); geo.rotateX(-Math.PI / 2); geo.translate(B.x0 + B.w / 2, 0, B.z0 + B.h / 2);
    const pos = geo.attributes.position, col = new Float32Array(pos.count * 3), wts = new Float32Array(pos.count * 4);
    for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), z = pos.getZ(i); pos.setY(i, hb(x, z)); const m = mix(x, z); col.set(m.t, i * 3); wts.set(m.w, i * 4); }
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.setAttribute('aW', new THREE.BufferAttribute(wts, 4)); geo.computeVertexNormals();
    const t = new THREE.Mesh(geo, window.TERRAIN_MAT || new THREE.MeshLambertMaterial({ vertexColors: true })); t.receiveShadow = true; G.add(t);
  })();
  G.add(Praia3D.mar(SHORE, B.z0 - 20, B.z0 + B.h + 20, MAR_Y, hb));

  // ---------------------------------------------------------------- as peças (praia_pecas.js): lista, colisão e solda em blocos quando alguém chega
  const PECAS = [], OC = [], CONSTROI = [], M4 = (x, y, z, rx, ry, rz, sx = 1, sy = sx, sz = sx) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), new THREE.Vector3(sx, sy, sz));
  const livre = (x, z, r) => !out(x, z, r + 0.6) && !OC.some(o => Math.hypot(o[0] - x, o[1] - z) < o[2] + r) && dTrilha(x, z) > r + 1.9 && Math.hypot(x - VILA.x, z - VILA.z) > 13 + r && !(Math.abs(z - PZ) < 3.4 + r && x < P0 + 16) && Math.hypot(x - PGATE.x, z - PGATE.z) > 8 + r;
  /* ob: [[dx, dz, raio]] no jeito da peça */
  function poe(nome, v, x, z, ry, s = 1, ob = [], op = {}) { const y = op.y === undefined ? h(x, z) : op.y, sn = Math.sin(ry), cs = Math.cos(ry); PECAS.push({ nome, v, x, z, m: M4(x, y, z, op.rx || 0, ry, op.rz || 0, s) }); let R = op.raio || 0; for (const [dx, dz, r] of ob) { addOb(x + (dx * cs + dz * sn) * s, z + (-dx * sn + dz * cs) * s, r * s); R = Math.max(R, Math.hypot(dx, dz) * s + r * s); } OC.push([x, z, R]); }

  // falésias em volta da terra
  { const x1 = B.x0 + B.w, z1 = B.z0 + B.h; let k = 0; for (let z = B.z0 + 5; z < z1; z += 13.4) poe('falesia', k++ % 4, x1 - 3.6 + Math.sin(k * 1.7) * 0.8, z, -Math.PI / 2, 1, [], { y: hb(x1 - 9, z) - 0.6, raio: 7 });
    for (const [zz, ry, s] of [[B.z0 + 3.6, 0, 1], [z1 - 3.6, Math.PI, -1]]) for (let x = SHORE(zz) + 9; x < x1 - 4; x += 13.4) poe('falesia', k++ % 4, x, zz + Math.sin(k * 1.7) * 0.8 * s, ry, 1, [], { y: hb(x, zz + s * 5.4) - 0.6, raio: 7 });
    for (const zz of [B.z0 + 4, z1 - 4]) for (const d of [2, -9, -19]) poe('pedraMar', (k++) % 3, SHORE(zz) + d, zz + (rd() - 0.5) * 4, rd() * 6, 1.7 + rd() * 0.9, [], { y: Math.max(-0.7, hb(SHORE(zz) + d, zz) - 0.2), raio: 4 }); }

  // ---------------------------------------------------------------- vila de pescadores
  (function vila() {
    const casasG = new THREE.Group(); G.add(casasG);
    for (const [dx, dz, r, f] of [[-14, -12, 0.3, 0], [14, -13, -0.2, 1], [-18, 6, 1.4, 2], [17, 9, -1.5, 0], [-4, -22, 0.1, 2], [8, 22, 3.1, 1], [-10, 20, 2.9, 0], [24, -3, -1.57, 2]]) { const g = house(VILA.x + dx, VILA.z + dz, r, 5.5, 4.6, null, 'praia' + f); scene.remove(g); casasG.add(g); OC.push([VILA.x + dx, VILA.z + dz, 4.6]); }
    fundir(casasG);
    const po = Casas3D.peca('poco', o => Casas3D.poco(o)); po.position.set(VILA.x, h(VILA.x, VILA.z), VILA.z); G.add(po); addOb(VILA.x, VILA.z, 1.3);
    for (const [dx, dz, r] of [[-8, 9, 0.6], [9, -6, -2.4]]) { const x = VILA.x + dx, z = VILA.z + dz, g = Casas3D.barraca(3, 2.2, 'peixe', '#3a8ab0'); g.position.set(x, h(x, z), z); g.rotation.y = r; G.add(g); addOb(x, z, 1.5); }
    /* redes, varais, armadilhas e pranchas entre as casas e a areia */
    const pau2 = [[-1.9, 0, 0.25], [0, 0, 0.25], [1.9, 0, 0.25]];
    for (const [x, z, r] of [[VILA.x - 30, VILA.z - 15, 0.3], [VILA.x - 34, VILA.z + 11, -0.2], [VILA.x - 48, VILA.z - 31, 0.9], [VILA.x - 25, VILA.z + 24, 1.1]]) poe('redePesca', 0, x, z, r, 1, pau2);
    for (const [x, z, r] of [[VILA.x + 21, VILA.z - 21, 0.5], [VILA.x - 26, VILA.z - 24, 1.9], [VILA.x + 1, VILA.z + 31, 0.1]]) poe('varal', 0, x, z, r, 1, [[-1.5, 0, 0.6], [0, 0, 0.5], [1.5, 0, 0.6]]);
    for (const [x, z, r] of [[VILA.x - 22, VILA.z - 4.5, 1], [P0 + 13, PZ + 6, 2], [VILA.x + 24, VILA.z + 16, 4]]) poe('covos', 0, x, z, r, 1.05, [[0, 0, 1.0]]);
    poe('descanso', 0, VILA.x - 22, VILA.z + 15, 0.8, 1, [[-1.8, 0, 0.3], [1.8, 0, 0.3]]); poe('descanso', 1, VILA.x + 13, VILA.z - 25, 0.2, 1, [[-1.8, 0, 0.3], [1.8, 0, 0.3]]);
  })();

  // ---------------------------------------------------------------- cais, cabana da pesca, barcos
  { let i = 0; for (let x = PIER.x0 + 2; x < PIER.x1; x += 4) poe('cais', [0, 1, 2, 0, 1, 0, 2, 1, 0][i++ % 9], x, PIER.z, 0, 1, [], { y: 1.35, raio: 2 }); poe('quiosque', 0, PIER.x0 + 2.1, PIER.z, 0, 1, [], { y: 1.35 });
    const a = Math.atan2(1.35 - hb(PIER.x1 + RAMPA, PZ), RAMPA); poe('cais', 0, PIER.x1 + RAMPA / 2 - 0.1, PZ, 0, 1.22, [], { y: (1.35 + hb(PIER.x1 + RAMPA, PZ)) / 2 - 0.02, rz: -a, raio: 2 }); }
  for (const [dz, d, r, v] of [[-15, 8, 0.4, 0], [17, 8.5, -0.3, 1], [41, 9, 1.2, 2], [47, 11, 0.9, 4], [-40, 9, 2.6, 5]]) poe('barco', v, SHORE(PZ + dz) + d, PZ + dz, r, 1, [[0, -1.1, 0.95], [0, 0.4, 0.95], [0, 1.4, 0.7]], { rz: 0.17, y: h(SHORE(PZ + dz) + d, PZ + dz) - 0.05 });
  const barcos = []; const poeAgua = (nome, v, x, z, r, s, bal) => { const m = new THREE.Mesh(new THREE.BufferGeometry(), Pintura3D.LITM); m.position.set(x, MAR_Y, z); m.rotation.set(0, r, 0, 'YXZ'); m.scale.setScalar(s); m.castShadow = !TOUCH; m.receiveShadow = true; m.visible = false; G.add(m); CONSTROI.push(function* () { m.geometry = Praia3D.forma(nome, v); m.visible = true; yield; }); const b = { g: m, ph: rd() * 6, bal, y0: MAR_Y - (nome === 'saveiro' ? 0.55 : 0.20) }; barcos.push(b); return b; };
  poeAgua('barco', 3, PIER.x0 + 10, PIER.z + 4.0, 0.12, 1, 0.06); poeAgua('barco', 0, PIER.x0 + 23, PIER.z + 3.9, -0.1, 1, 0.06); poeAgua('saveiro', 0, PIER.x0 + 13, PIER.z - 5.0, Math.PI / 2 + 0.03, 1, 0.022);
  const longe = [poeAgua('saveiro', 1, 0, 0, 0, 1.25, 0.03), poeAgua('saveiro', 0, 0, 0, Math.PI, 1.1, 0.03)];

  // ---------------------------------------------------------------- o farol nas pedras (a luz gira à noite)
  const farol = (() => {
    const y = h(FAROL.x, FAROL.z); poe('farol', 0, FAROL.x, FAROL.z, 0.75, 1, [[0, 0, 3.1]], { y: y - 0.25 });
    for (let k = 0; k < 11; k++) { const a = 2.0 + k / 11 * 4.6, r = 6.2 + rd() * 3.6, x = FAROL.x + Math.sin(a) * r, z = FAROL.z + Math.cos(a) * r; if (Math.hypot(x - FAROL.x - 9, z - FAROL.z - 8) < 4) continue; const s = 0.9 + rd() * 0.75; poe('pedraMar', k % 3, x, z, rd() * 6, s, [[0, 0, 1.7]], { y: h(x, z) - 0.15 }); }
    const pivo = new THREE.Group(); pivo.position.set(FAROL.x, y + 14.2, FAROL.z); G.add(pivo); const fx = [0, Math.PI].map(r => { const f = Praia3D.feixe(); f.rotation.y = r; pivo.add(f); return f; });
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: ctex(64, 64, g => { const r = g.createRadialGradient(32, 32, 1, 32, 32, 32); r.addColorStop(0, 'rgba(255,240,200,1)'); r.addColorStop(0.3, 'rgba(255,214,130,.5)'); r.addColorStop(1, 'rgba(255,190,90,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); }), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); halo.scale.setScalar(6); halo.position.copy(pivo.position); G.add(halo);
    return { pivo, fx, halo };
  })();
  poe('arco', 0, -571, -834, 0.7, 1, [], { y: -1.2 }); for (const [x, z, s] of [[-566, -746, 2.2], [-561, -742, 1.3], [-580, -712, 2.6], [-552, -846, 1.5]]) poe('pedraMar', Math.round(s) % 3, x, z, s * 3, s, [], { y: -0.8 });

  // ---------------------------------------------------------------- a areia: sombreiros, pranchas, luau, troncos e miudezas
  for (const [dz, v] of [[-24, 0], [-33, 1], [31, 2], [58, 3], [-52, 4], [70, 5]]) { const z = PZ + dz, x = SHORE(z) + 13 + (v % 2) * 3; poe('sombreiro', v, x, z, -Math.PI / 2 + (rd() - 0.5) * 0.5, 1, [[0, 0, 0.5], [-0.95, 0.9, 0.7], [0.95, 0.9, 0.7]]); }
  poe('prancha', 0, SHORE(PZ - 28) + 19, PZ - 28.5, -1.4, 1, [[-0.9, 0, 0.4], [0, 0.1, 0.5], [0.9, 0, 0.4]]); poe('prancha', 2, SHORE(PZ + 64) + 18, PZ + 64, -1.7, 1, [[-0.9, 0, 0.4], [0, 0.1, 0.5], [0.9, 0, 0.4]]);
  const fogo = (() => { const x = SHORE(PZ + 26) + 17, z = PZ + 26, y = h(x, z), fg = Casas3D.peca('fogueira', o => Casas3D.fogueira(o), {}, [2, 1, 2]); fg.position.set(x, y, z); G.add(fg); addOb(x, z, 1.0); OC.push([x, z, 4.5]);
    for (const [a, v] of [[0.4, 0], [2.5, 0], [4.4, 1]]) poe('tora', 0, x + Math.sin(a) * 2.9, z + Math.cos(a) * 2.9, a, 0.72, [[-0.9, 0, 0.4], [0, 0, 0.4], [0.9, 0, 0.4]]);
    const F = ctex(64, 128, g => { const r = g.createRadialGradient(32, 92, 2, 32, 80, 50); r.addColorStop(0, 'rgba(255,250,210,1)'); r.addColorStop(0.3, 'rgba(255,170,60,.95)'); r.addColorStop(0.7, 'rgba(255,60,20,.4)'); r.addColorStop(1, 'rgba(120,20,0,0)'); g.fillStyle = r; g.beginPath(); g.moveTo(32, 4); g.quadraticCurveTo(60, 60, 54, 96); g.quadraticCurveTo(32, 128, 10, 96); g.quadraticCurveTo(4, 60, 32, 4); g.fill(); });
    const f = new THREE.Sprite(new THREE.SpriteMaterial({ map: F, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); f.position.set(x, y + 0.8, z); f.scale.set(1.2, 1.9, 1); G.add(f); const l = new LuzP(0xff9a50, 1.1, 16); l.position.set(x, y + 1.5, z); G.add(l); return f; })();
  for (let i = 0, n = 0; i < 400 && n < 7; i++) { const z = B.z0 + 24 + rd() * (B.h - 48), x = SHORE(z) + 6 + rd() * 6; if (!livre(x, z, 2.2)) continue; poe('tora', n % 2, x, z, rd() * 6, 0.9 + rd() * 0.5, [[-1.1, 0, 0.35], [0, 0, 0.35], [1.1, 0.1, 0.35]]); n++; }
  // lanternas de bambu e cerca de corda ao longo das trilhas
  for (const t of TRILHAS) { let k = 0; for (let i = 1; i < t.length; i++) { const [ax, az] = t[i - 1], [bx, bz] = t[i], L = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / L, uz = (bz - az) / L; for (let q = 6; q < L - 3; q += 13) { const s = k++ % 2 ? 1 : -1, x = ax + ux * q - uz * 2.5 * s, z = az + uz * q + ux * 2.5 * s; if (Math.hypot(x - VILA.x, z - VILA.z) < 13 || out(x, z, 1) || OC.some(o => Math.hypot(o[0] - x, o[1] - z) < o[2] + 0.5)) continue; poe('poste', 0, x, z, Math.atan2(uz * s, -ux * s) - Math.PI / 2 + Math.PI, 1, [[0, 0, 0.22]]); if (x - SHORE(z) > 36) for (const d of [3.2, 7.2]) { const cx = x + ux * d, cz = z + uz * d; if (dTrilha(cx, cz) > 1.8 && dTrilha(cx + ux * 2, cz + uz * 2) > 1.8 && !OC.some(o => Math.hypot(o[0] - cx, o[1] - cz) < o[2] + 1.6)) poe('cerca', 0, cx, cz, -Math.atan2(uz, ux), 1, [[-1.7, 0, 0.3], [-0.6, 0, 0.3], [0.6, 0, 0.3], [1.7, 0, 0.3]]); } } } }
  // luzes das lanternas à noite: só as que o jogo escolher acender (LuzP)
  for (const p of PECAS) if (p.nome === 'poste') { const l = new LuzP(0xffb860, 0.9, 11); l.position.set(p.x, h(p.x, p.z) + 2.8, p.z); G.add(l); }

  // ---------------------------------------------------------------- plantas: coqueiral, bananeiras, hibiscos, capim das dunas e flores (bosque.js)
  { const L = [], pl = (e, v, x, z, k, y = h(x, z) - 0.05) => L.push({ x, y, z, k, ry: rd() * 6.28, e, v });
    for (let i = 0, n = 0; i < 2600 && n < 58; i++) { const z = B.z0 + 11 + rd() * (B.h - 22), d = 11 + Math.pow(rd(), 1.5) * 74, x = SHORE(z) + d; if (!livre(x, z, 1.1) || L.some(o => Math.hypot(o.x - x, o.z - z) < (rd() < 0.25 ? 2.2 : 5.5))) continue; pl('coqueiro', n % 4, x, z, 0.92 + rd() * 0.42); addOb(x, z, 0.42); OC.push([x, z, 1.0]); n++; }
    for (let i = 0, n = 0; i < 1500 && n < 26; i++) { const x = B.x0 + 160 + rd() * 128, z = B.z0 + 12 + rd() * (B.h - 24); if (!livre(x, z, 1.4) || L.some(o => Math.hypot(o.x - x, o.z - z) < 4.6)) continue; pl('coqueiro', n % 4, x, z, 0.85 + rd() * 0.4); addOb(x, z, 0.42); OC.push([x, z, 1.0]); n++; }
    for (const [dx, dz] of [[-19, -15], [-9, -17], [19, -17], [21, 13], [2, 26], [-17, 24], [28, 3], [-22, 1.5], [9, -26], [30, -9]]) { const x = VILA.x + dx + rd(), z = VILA.z + dz + rd(); if (OC.some(o => Math.hypot(o[0] - x, o[1] - z) < o[2] - 0.2) || dTrilha(x, z) < 2.4) continue; pl('bananeira', L.length % 2, x, z, 1.05 + rd() * 0.35); addOb(x, z, 0.5); OC.push([x, z, 0.8]); }
    for (let i = 0, n = 0; i < 1600 && n < 46; i++) { const x = SHORE(VILA.z) + 40 + rd() * 170, z = B.z0 + 11 + rd() * (B.h - 22), dv = Math.hypot(x - VILA.x, z - VILA.z); if (x > B.x0 + B.w - 11 || !(dv > 17) || dTrilha(x, z) < 2.7 || OC.some(o => Math.hypot(o[0] - x, o[1] - z) < o[2] + 0.4) || out(x, z, 1) || (dv > 44 && rd() < 0.55)) continue; pl('hibisco', n % 3, x, z, 0.8 + rd() * 0.75); addOb(x, z, 0.55); OC.push([x, z, 0.7]); n++; }
    /* em cima das falésias */ for (const p of PECAS) if (p.nome === 'falesia') for (let k = 0; k < 2; k++) if (rd() < 0.7) { const dx = (rd() - 0.5) * 9, q = new THREE.Vector3(dx, 9.9, -1.6).applyMatrix4(p.m); L.push({ x: q.x, y: q.y, z: q.z, k: 0.62 + rd() * 0.4, ry: rd() * 6.28, e: rd() < 0.62 ? 'coqueiro' : 'hibisco', v: Math.floor(rd() * 3) }); }
    Bosque.mata(L, { cena: G });
    const mk = (geo, mat, l) => { if (!l.length) return; const im = new THREE.InstancedMesh(geo, mat, l.length); l.forEach((m, i) => { im.setMatrixAt(i, m); im.setColorAt(i, new THREE.Color(1, 1, 1)); }); im.frustumCulled = false; im.receiveShadow = true; G.add(im); return im; }, C = [], F = [];
    for (let i = 0; i < (TOUCH ? 5200 : 10000) && C.length < (TOUCH ? 620 : 1300); i++) { const x = SHORE(-760) + 24 + rd() * 190, z = B.z0 + 10 + rd() * (B.h - 20), d = x - SHORE(z); if (d < 24 || Math.sin(x * 0.11 + 1) * Math.cos(z * 0.10) + 0.5 * Math.sin(x * 0.23 - z * 0.19) < (d < 46 ? 0.35 : 0.05) || dTrilha(x, z) < 2.3 || out(x, z, 0.2) || Math.hypot(x - VILA.x, z - VILA.z) < 14 || OC.some(o => o[2] > 2 && Math.hypot(o[0] - x, o[1] - z) < o[2] - 0.4)) continue; C.push(M4(x, h(x, z) - 0.04, z, 0, rd() * 6, 0, 0.5 + rd() * 0.55)); }
    for (let i = 0; i < 3000 && F.length < (TOUCH ? 230 : 480); i++) { const x = SHORE(-760) + 42 + rd() * 170, z = B.z0 + 10 + rd() * (B.h - 20); if (x - SHORE(z) < 44 || Math.sin(x * 0.14 - 0.7) * Math.cos(z * 0.12 + 2) < 0.15 || dTrilha(x, z) < 2.2 || out(x, z, 0.2) || Math.hypot(x - VILA.x, z - VILA.z) < 14) continue; F.push(M4(x, h(x, z) - 0.03, z, 0, rd() * 6, 0, 0.75 + rd() * 0.5)); }
    const c = Bosque.capim(), f = Bosque.flores(); mk(c.geo, c.mat, C); mk(f.geo, f.mat, F);
    /* búzios, estrelas, conchas e algas na linha da maré */
    for (let v = 0; v < 4; v++) { const l = []; for (let i = 0; i < (TOUCH ? 34 : 64); i++) { const z = B.z0 + 12 + rd() * (B.h - 24), x = SHORE(z) + (v === 3 ? 3.4 + rd() * 1.6 + Math.sin(z * 0.4) * 0.6 : 2.5 + rd() * 9); if (Math.abs(z - PZ) < 3) continue; l.push(M4(x, h(x, z) + 0.01, z, 0, rd() * 6, 0, 0.8 + rd() * 0.7)); } const im = mk(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0], 3)), Pintura3D.LITM, l); im.visible = false; CONSTROI.push(function* () { im.geometry = Praia3D.forma('miudo', v); im.visible = true; yield; }); } }

  // solda as peças paradas em blocos de 44 m, um pouco por quadro, começando pelas de perto
  CONSTROI.unshift(function* () { const F = new Map(), Bl = new Map(); for (const p of PECAS) { const k = Math.floor(p.x / 44) + ',' + Math.floor(p.z / 44); if (!Bl.has(k)) Bl.set(k, []); Bl.get(k).push(p); }
    for (const b of [...Bl.values()].sort((a, c) => Math.hypot(a[0].x - P.x, a[0].z - P.z) - Math.hypot(c[0].x - P.x, c[0].z - P.z))) { let cx = 0, cz = 0; for (const p of b) { const c = p.nome + p.v; if (!F.has(c)) { F.set(c, Praia3D.forma(p.nome, p.v)); yield; } cx += p.x / b.length; cz += p.z / b.length; } const d = new THREE.Matrix4().makeTranslation(-cx, 0, -cz), g = Pintura3D.soldar(b.map(p => [{ geometry: F.get(p.nome + p.v) }, d.clone().multiply(p.m)])); g.computeBoundingSphere(); const m = new THREE.Mesh(g, Pintura3D.LITM); m.position.set(cx, 0, cz); m.castShadow = !TOUCH || b.some(p => p.nome !== 'falesia'); m.receiveShadow = true; G.add(m); yield; } });

  // ---------------------------------------------------------------- bandeirinhas da vila (uma malha só)
  { const CORES = [0xff5a4a, 0xffcf40, 0x4ac0e8, 0x86d86a, 0xff8ac0, 0xfff4e0].map(c => new THREE.Color(c)), pos = [], cor = [], y0 = h(VILA.x, VILA.z) + 4.6, fio = new THREE.Color(0x4a3c2c);
    for (const [ax, az, bx, bz] of [[-14, -12, 14, 9], [-18, 6, 14, -13], [-10, 20, 17, 9]]) { const n = Math.round(Math.hypot(bx - ax, bz - az) / 0.62), ux = (bx - ax) / n, uz = (bz - az) / n, em = i => { const t = i / n; return [VILA.x + ax + ux * i, y0 - Math.sin(t * Math.PI) * 1.2, VILA.z + az + uz * i]; };
      for (let i = 0; i < n; i++) { const a = em(i), b = em(i + 1), c = CORES[i % 6], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 0.42, (a[2] + b[2]) / 2], e = 0.12; const q = k => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], p0 = q(e), p1 = q(1 - e); pos.push(...p0, ...p1, ...m); for (let k = 0; k < 3; k++) cor.push(c.r, c.g, c.b); pos.push(...a, ...b, a[0], a[1] - 0.03, a[2], ...b, b[0], b[1] - 0.03, b[2], a[0], a[1] - 0.03, a[2]); for (let k = 0; k < 6; k++) cor.push(fio.r, fio.g, fio.b); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3)); g.computeVertexNormals(); G.add(new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, emissive: 0x2a2620 }))); }

  // ---------------------------------------------------------------- vida: gaivotas, golfinhos e peixes que pulam (cópias: um desenho por tipo)
  const vida = (() => {
    const vaz = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0], 3)), im = (nome, n, v = 0) => { const m = new THREE.InstancedMesh(vaz, Pintura3D.LITM, n); m.frustumCulled = false; m.visible = false; G.add(m); CONSTROI.push(function* () { m.geometry = Praia3D.forma(nome, v); m.visible = true; yield; }); return m; };
    const gv = Array.from({ length: 9 }, (_, i) => ({ cx: i < 6 ? SHORE(PZ) - 8 + rd() * 26 : FAROL.x - 6, cz: i < 6 ? PZ - 44 + i * 17 : FAROL.z, y: 7 + rd() * 6 + (i < 6 ? 0 : 6), r: 12 + rd() * 16, ph: rd() * 6, v: (0.16 + rd() * 0.12) * (i % 2 ? 1 : -1), bate: rd() * 6 })), corpo = im('gaivota', 9), asa = im('asaG', 18), golf = im('golfinho', 3), pul = im('golfinho', 4), a = new THREE.Matrix4(), b = new THREE.Matrix4(), nada = new THREE.Matrix4().makeScale(0, 0, 0);
    const golfs = [0, 1, 2].map(i => ({ z: VILA.z - 40 + i * 35, d: 35 + i * 12, ph: i * 2.1, v: 0.7 + i * 0.15 })), pulos = [0, 1, 2, 3].map(() => ({ t: rd() * 5, k: 2, x: 0, z: 0 }));
    function anima(t, dt) {
      gv.forEach((g, i) => { g.ph += dt * g.v; const x = g.cx + Math.cos(g.ph) * g.r, z = g.cz + Math.sin(g.ph) * g.r, y = g.y + Math.sin(g.ph * 3 + i) * 0.7, plana = Math.sin(t * 0.33 + g.bate) > 0.1, w = plana ? 0.12 + Math.sin(t * 1.3 + i) * 0.05 : Math.sin(t * 8.5 + g.bate) * 0.62, dir = Math.atan2(-Math.sin(g.ph) * Math.sign(g.v), Math.cos(g.ph) * Math.sign(g.v)); a.copy(M4(x, y, z, 0, dir, -Math.sign(g.v) * 0.28, 1.25)); corpo.setMatrixAt(i, a); for (const s of [0, 1]) { b.copy(a).multiply(M4(s ? -0.08 : 0.08, 0.05, 0.04, 0, s ? Math.PI : 0, w, 1)); if (s) b.copy(a).multiply(new THREE.Matrix4().makeScale(-1, 1, 1)).multiply(M4(0.08, 0.05, 0.04, 0, 0, w, 1)); asa.setMatrixAt(i * 2 + s, b); } }); corpo.instanceMatrix.needsUpdate = asa.instanceMatrix.needsUpdate = true;
      golfs.forEach((o, i) => { const c = (t * o.v + o.ph) % 6, x = SHORE(o.z) - o.d; if (c < 1.6) { const k = c / 1.6; golf.setMatrixAt(i, M4(x, MAR_Y - 0.5 + Math.sin(k * Math.PI) * 2.7, o.z + (k - 0.5) * 7, -Math.cos(k * Math.PI) * 0.95, 0, 0, 1.25)); } else golf.setMatrixAt(i, nada); }); golf.instanceMatrix.needsUpdate = true;
      pulos.forEach((p, i) => { if ((p.t -= dt) < 0) { p.t = rand(2, 6); p.z = PZ + rand(-12, 12); p.x = PIER.x0 + rand(-8, 6); p.k = 0; } p.k += dt * 1.6; if (p.k < 1) pul.setMatrixAt(i, M4(p.x, MAR_Y - 0.1 + Math.sin(p.k * Math.PI) * 1.1, p.z + p.k * 1.5, -Math.cos(p.k * Math.PI) * 1.2, 0, 0, 0.17)); else pul.setMatrixAt(i, nada); }); pul.instanceMatrix.needsUpdate = true;
      longe.forEach((b2, i) => { const s = i ? -1 : 1, q = ((t * (1.6 + i * 0.5) + i * 130) % (B.h + 160)) - 80; b2.g.position.x = SHORE(VILA.z) - 128 - i * 55; b2.g.position.z = s > 0 ? B.z0 + q : B.z0 + B.h - q; });
    }
    return { anima };
  })();

  // ---------------------------------------------------------------- passagem de volta para o Reino (e a do Reino para cá)
  if (typeof Valdora !== 'undefined' && Valdora.arch) {
    Valdora.arch(G, PGATE.x + 1, PGATE.z, Math.PI / 2, 'Reino Quebrado →', h(PGATE.x + 1, PGATE.z));
    Valdora.arch(scene, RGATE_P.x - 1, RGATE_P.z, -Math.PI / 2, '← Praia de Cômodo', groundY(RGATE_P.x - 1, RGATE_P.z));
  }

  // ---------------------------------------------------------------- mapas
  const map = { x0: B.x0, z0: B.z0, w: B.w, h: B.h, places: [[VILA, 'Vila de Cômodo'], [{ x: PESCA.x, z: PESCA.z }, 'Píer (pesca)'], [FAROL, 'Farol'], [{ x: PGATE.x - 4, z: PGATE.z }, 'Reino →']], cities: [{ c: VILA, z: 'praia', n: 'Praia de Cômodo', R: 30 }] };
  function paint(W, H) {
    const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), img = x.createImageData(W, H);
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const wx = B.x0 + (i + 0.5) / W * B.w, wz = B.z0 + (j + 0.5) / H * B.h, d = wx - SHORE(wz), o = (j * W + i) * 4;
      let r, g, b;
      if (noPier(wx, wz)) { r = 140; g = 104; b = 70; } else if (d < 0) { r = 40; g = 110 + Math.max(-40, d) | 0; b = 150; } else if (d < 40 || dTrilha(wx, wz) < 2.2) { r = 226; g = 206; b = 150; } else { r = 96; g = 140; b = 70; }
      img.data[o] = r; img.data[o + 1] = g; img.data[o + 2] = b; img.data[o + 3] = 255;
    }
    x.putImageData(img, 0, 0); return c;
  }
  let painted = false;
  map.pintar = () => ensureMaps();
  function ensureMaps() { if (painted) return; painted = true; map.mm = paint(180, 144); map.base = paint(B.w, B.h); }

  // ---------------------------------------------------------------- pesca no píer (como no Ragnarok: fica parado, a vara balança e vem o peixe)
  const PEIXES = [['sardinha', 34], ['tainha', 24], ['robalo', 16], ['polvo', 9], ['lagosta', 5], ['concha_rara', 3], ['garrafa', 2], ['pocao_sorte', 1.5], ['perola', 1], ['cristal_mare', 0.7], ['perola_negra', 0.35]];
  const RAROS = new Set(['polvo', 'lagosta', 'concha_rara', 'garrafa', 'pocao_sorte', 'perola', 'cristal_mare', 'perola_negra']);   // 🪝 o Anzol Encantado dobra a chance destes
  const NOVOS = {
    sardinha: ['Sardinha', '🐟', 8, 'comida', { heal: 0.06 }], tainha: ['Tainha', '🐟', 15, 'comida', { heal: 0.1 }], robalo: ['Robalo', '🐠', 30, 'comida', { heal: 0.15 }],
    polvo: ['Polvo', '🐙', 60, 'comida', { heal: 0.2 }], lagosta: ['Lagosta', '🦞', 150, 'comida', { heal: 0.35 }],
    concha_rara: ['Concha Rara', '🐚', 800, 'mat'],
    // 🎨 itens novos da pesca (criados para o jogo a partir de ícones extras da arte do Rone)
    anzol: ['Anzol Encantado', '🪝', 50, 'mat', { desc: 'Com anzol na mochila, cada pescada no píer sai na metade do tempo e com o dobro de chance de vir coisa rara. Gasta um por pescada.' }],
    pocao_sorte: ['Poção da Sorte', '🍀', 400, 'uso', { use: 'sorte', desc: 'Beba pela mochila: +30% de chance de drop por 15 minutos.' }],
    cristal_mare: ['Cristal da Maré', '🔹', 6000, 'mat', { desc: 'Um cristal azul que o mar de Cômodo guarda. Raro e valioso.' }],
    perola_negra: ['Pérola Negra', '⚫', 15000, 'mat', { desc: 'A pesca mais rara do píer de Cômodo.' }], perola: ['Pérola de Cômodo', '⚪', 2500, 'mat'], garrafa: ['Garrafa com Mensagem', '🍾', 1, 'mat', { use: 'garrafa' }],
  };
  for (const [id, [name, ic, sell, kind, ex]] of Object.entries(NOVOS)) ITEMS[id] = { name, ic, sell, price: sell * 2, kind, ...(ex || {}) };
  // os bichos do mar soltam o que vem do mar
  const MAR = { caranguejo: [['sardinha', 0.25], ['concha_rara', 0.01]], medusa: [['tainha', 0.15]], tartaruga: [['robalo', 0.15]], serpenteOnda: [['polvo', 0.12], ['perola', 0.004]], reiCaranguejo: [['perola', 0.3], ['lagosta', 1], ['concha_rara', 0.6]] };
  for (const [t, l] of Object.entries(MAR)) if (MOBDEF[t]) MOBDEF[t].drops.push(...l);
  let pescando = null;
  const S = () => (P.pesca = P.pesca || { n: 0 });
  function pescar() {
    if (pescando || P.dead) return;
    const anz = (P.inv.anzol || 0) > 0; if (anz) P.inv.anzol--;
    pescando = { t: anz ? rand(1.5, 3) : rand(3, 6), x: P.x, z: P.z, anz }; P.face = -Math.PI / 2; Audio8.sfx('click');
    log(anz ? `🎣🪝 Você joga a linha com um <b>Anzol Encantado</b>… fique parado. <small>(${P.inv.anzol} anzóis)</small>` : '🎣 Você joga a linha no mar… fique parado.', 'sys');
  }
  function fisgou(anz) {
    const pesos = PEIXES.map(([pid, w]) => [pid, anz && RAROS.has(pid) ? w * 2 : w]);
    let r = Math.random() * pesos.reduce((t, p) => t + p[1], 0), id = pesos[0][0];
    for (const [pid, w] of pesos) { if ((r -= w) <= 0) { id = pid; break; } }
    P.inv[id] = (P.inv[id] || 0) + 1; const s = S(); s.n++;
    Audio8.sfx(id === 'perola' || id === 'perola_negra' || id === 'cristal_mare' ? 'level' : 'pick'); floater(P.x, P.y + 2.4, P.z, ITEMS[id].ic, 'heal');
    log(`🎣 Você pescou <b>${ITEMS[id].ic} ${ITEMS[id].name}</b>!${id === 'perola' || id === 'cristal_mare' ? ' Que sorte!' : id === 'perola_negra' ? ' <b>A pesca mais rara do píer!</b>' : ''} <small>(${s.n} peixes no total)</small>`, id === 'perola' || id === 'lagosta' || id === 'perola_negra' || id === 'cristal_mare' ? 'gold' : 'item');
    if (s.n === 100 && typeof Cos !== 'undefined' && Cos.ganhar) { Cos.ganhar('titulo', 'comodo'); banner('🎣 FILHO DE CÔMODO'); log('🎣 Cem peixes! O Zé do Mar te dá o título <b>« Filho de Cômodo »</b>.', 'gold'); }
    if (typeof save === 'function') save();
  }
  if (typeof Cos !== 'undefined' && Cos.exclusivo) Cos.exclusivo('titulo', 'comodo', '« Filho de Cômodo »', '🎣', { desafio: 'Pesque 100 peixes no píer da Praia de Cômodo' });
  // a garrafa: abre e sai uma mensagem (e às vezes umas coroas)
  const MSGS = ['"Quem achar esta garrafa: o mar de Cômodo devolve tudo, cedo ou tarde."', '"Saudades da praia. Volto no verão."', '"Se você está lendo isto, olhe o pôr do sol do farol."', '"Aqui nasceu gente boa. Cuide bem deste lugar."'];
  function abrirGarrafa() { if (!(P.inv.garrafa > 0)) return; P.inv.garrafa--; const cr = Math.random() < 0.5 ? irand(100, 600) : 0; P.zeny += cr; dialog('🍾 Garrafa com Mensagem', `${MSGS[irand(0, MSGS.length - 1)]}${cr ? `<br><br>Dentro, enrolado no papel: <b>${cr} cr</b>.` : ''}`); }
  function nearest() {
    if (!inPraia(P.x, P.z)) return null;
    if (Math.hypot(P.x - PESCA.x, P.z - PESCA.z) < 3.2) return { label: pescando ? '🎣 Pescando…' : '🎣 Pescar', fn: pescar };
    return null;
  }
  function talk(n) {
    const eu = P.name;
    if (n.id === 'pescador') dialog(`💬 ${n.name}`, `Ô, <b>${eu}</b>! Aqui em Cômodo ninguém tem pressa. Vai lá na ponta do píer e joga a linha: sardinha, tainha, robalo, polvo… e, com sorte, uma <b>Pérola de Cômodo</b>.<br><small>Peixe cura (é só comer pela mochila ou pôr na barra). Quem pescar <b>100 peixes</b> ganha o título « Filho de Cômodo ». Você já pescou <b>${S().n}</b>.</small><br><br>🪝 Quer pescar melhor? Tenho <b>Anzol Encantado</b>: a linha volta na metade do tempo e vem o dobro de coisa rara (até <b>Pérola Negra</b> e <b>Cristal da Maré</b>). <small>Você tem ${P.inv.anzol || 0}.</small>`, [
      { label: '🪝 Comprar 5 Anzóis Encantados — 500 cr', fn: () => { if (P.zeny < 500) { log('🪝 Faltam coroas: 5 anzóis custam 500 cr.', 'bad'); Audio8.sfx('miss'); return; } P.zeny -= 500; P.inv.anzol = (P.inv.anzol || 0) + 5; Audio8.sfx('coin'); log('🪝 Você comprou <b>5 Anzóis Encantados</b>. Vá até a ponta do píer e pesque!', 'item'); if (typeof save === 'function') save(); } },
      { label: '🪝 Comprar 20 Anzóis Encantados — 1.800 cr', fn: () => { if (P.zeny < 1800) { log('🪝 Faltam coroas: 20 anzóis custam 1.800 cr.', 'bad'); Audio8.sfx('miss'); return; } P.zeny -= 1800; P.inv.anzol = (P.inv.anzol || 0) + 20; Audio8.sfx('coin'); log('🪝 Você comprou <b>20 Anzóis Encantados</b>.', 'item'); if (typeof save === 'function') save(); } },
      { label: 'Até mais, Zé!', fn: () => { } }]);
    else dialog(`💬 ${n.name}`, `Esse farol nunca apagou, <b>${eu}</b>. Nem no dia do Cisma. Daqui de cima dá para ver o mar inteiro… e às vezes umas garrafas boiando com mensagens de quem foi embora.<br><small>Se pescar uma, abra pela mochila.</small>`);
  }

  // ---------------------------------------------------------------- atravessar as passagens (Reino ↔ Praia)
  function blackout() { const f = document.getElementById('tfade'); if (!f) return; f.style.transition = 'none'; f.style.opacity = 1; void f.offsetWidth; f.style.transition = 'opacity .7s'; requestAnimationFrame(() => requestAnimationFrame(() => { f.style.opacity = 0; })); }
  function go(to) {
    const t = to === 'praia' ? { x: PGATE.x - 15, z: PGATE.z, face: -Math.PI / 2 } : { x: RGATE_P.x + 9, z: RGATE_P.z, face: Math.PI / 2 };
    P.x = t.x; P.z = t.z; P.y = groundY(P.x, P.z); P.vy = 0; P.face = t.face; camS.x = P.x; camS.z = P.z; camS.y = P.y; camS.yaw = P.face + Math.PI; camS.dist = Math.min(camS.dist, 12); camS.cur = 6;
    if (typeof AUTO !== 'undefined') { AUTO.cx = P.x; AUTO.cz = P.z; AUTO.chk = 0; AUTO.tgT = 0; }
    blackout(); Audio8.sfx('warp');
    if (to === 'praia') { P.warps = P.warps || {}; P.warps.praia = 1; if (!P.praiaSeen) { P.praiaSeen = 1; log('🏖️ O cheiro do mar chega antes da vista: <b>Praia de Cômodo</b>. Aqui não tem monstro. Descanse, pesque no píer e veja o pôr do sol do farol.', 'gold'); } }
    else log('Você voltou ao <b>Reino Quebrado</b>.', 'sys');
  }
  let dentro = false, armada = true, cool = 0;
  function update(dt) {
    cool -= dt;
    const v = inPraia(P.x, P.z); if (v !== dentro) { dentro = v; G.visible = v; if (v) ensureMaps(); }
    const dR = Math.hypot(P.x - RGATE_P.x, P.z - RGATE_P.z), dP = Math.hypot(P.x - PGATE.x, P.z - PGATE.z);
    if (!armada && (v ? dP : dR) > 7) armada = true;
    if (!P.dead && cool <= 0 && armada) {
      if (!v && !inVal(P.z) && !inTower(P.z) && dR < 3.4) { if (!portalTravado()) { cool = 1.5; armada = false; go('praia'); return; } }
      if (v && dP < 3.4) { if (!portalTravado()) { cool = 1.5; armada = false; go('reino'); return; } }
    }
    if (pescando) {
      if ((P.moving && Math.hypot(P.x - pescando.x, P.z - pescando.z) > 1.5) || P.dead) { pescando = null; log('A linha soltou: você saiu do lugar.', 'sys'); }
      else if ((pescando.t -= dt) <= 0) { const anz = pescando.anz; pescando = null; fisgou(anz); }
    }
    if (!v) return;
    const t = time;
    Praia3D.U.uT.value = t % 3600; if (scene.fog) Praia3D.U.uCeu.value.copy(scene.fog.color); if (typeof Bosque !== 'undefined') Praia3D.U.uSol.value.copy(Bosque.SOL.value);
    if (CONSTROI.length) { if (typeof CONSTROI[0] === 'function') CONSTROI[0] = CONSTROI[0](); if (CONSTROI[0].next().done) CONSTROI.shift(); }   /* uma peça por quadro */
    for (const b of barcos) { b.g.position.y = b.y0 + Math.sin(t * 1.1 + b.ph) * 0.10; b.g.rotation.z = Math.sin(t * 0.9 + b.ph) * b.bal; b.g.rotation.x = Math.sin(t * 0.7 + b.ph * 2) * b.bal * 0.6; }
    { const no = Pintura3D.NOITE.value; farol.pivo.rotation.y = t * 0.55; for (const f of farol.fx) { f.material.uniforms.f.value = 0.55 * no; f.visible = no > 0.03; } farol.halo.material.opacity = 0.15 + 0.85 * no; }
    fogo.scale.set(1.2 * (1 + Math.sin(t * 9) * 0.08), 1.9 * (1 + Math.sin(t * 11) * 0.1), 1); vida.anima(t, dt);
  }
  return { update, map, nearest, talk, abrirGarrafa, get dentro() { return dentro; } };
})();
