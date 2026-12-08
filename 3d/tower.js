// =====================================================================
//  Reino Quebrado — Cidadela do Cisma e a Torre do Cisma (90 andares + topo)
//  Inimigos do universo Kravenox: Larvas da Essência, Vermes de Dentes,
//  Sentinelas Esféricas e Sentinelas do Vazio. No topo desce o Primeiro Silêncio (sábado, 20h).
// =====================================================================
'use strict';
const Tower = (() => {
  const STONE = 0x2a2430, STONE_D = 0x1a1620, PURPLE = 0x9a4dff, RED = 0xff2a2a;
  const glow = c => new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: 1 });
  const lam = c => new THREE.MeshLambertMaterial({ color: c, flatShading: true });
  // arte pintada da Torre (folha do Gemini, pedido do Rone: tudo medieval). Criado para o jogo, não está no livro.
  const ARTE_T = {};
  const arteT = (n, pasta = 'torre') => ARTE_T[n] || (ARTE_T[n] = (() => { const t = new THREE.TextureLoader().load((window.GAME_BASE || '') + 'arte/' + pasta + '/' + n + '.webp'); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; return t; })());

  // ---------------- Cidadela do Cisma: casas góticas (térreo de pedra, andar de enxaimel, telhado de duas águas, janelas acesas)
  const citTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; return t; };
  const JANELA = citTex(64, 96, g => {                                                    // janela em arco, vidro aceso em cruz
    g.fillStyle = '#2a1a14'; g.fillRect(0, 0, 64, 96);
    const l = g.createLinearGradient(0, 10, 0, 92); l.addColorStop(0, '#ffe7a0'); l.addColorStop(1, '#ff9a3a'); g.fillStyle = l;
    g.beginPath(); g.moveTo(8, 90); g.lineTo(8, 34); g.arc(32, 34, 24, Math.PI, 0); g.lineTo(56, 90); g.fill();
    g.fillStyle = '#2a1a14'; g.fillRect(30, 8, 4, 84); g.fillRect(8, 52, 48, 4); g.strokeStyle = '#2a1a14'; g.lineWidth = 3; g.strokeRect(1.5, 1.5, 61, 93);
  });
  const PORTA = citTex(64, 128, g => {
    g.fillStyle = '#3a2418'; g.fillRect(0, 0, 64, 128);
    for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? '#5a3a24' : '#4a2e1c'; g.fillRect(4 + i * 14.5, 20, 13, 106); }
    g.fillStyle = '#1a0e08'; g.fillRect(0, 50, 64, 5); g.fillRect(0, 96, 64, 5); g.fillStyle = '#c8a050'; g.beginPath(); g.arc(50, 76, 3.5, 0, 6.3); g.fill();
    g.fillStyle = '#20140c'; g.beginPath(); g.moveTo(0, 0); g.lineTo(64, 0); g.lineTo(64, 22); g.arc(32, 32, 32, 0, Math.PI, true); g.lineTo(0, 0); g.fill();
  });
  const pedraC = PM('deserto_parede.jpg', [1.6, 1], 0xf4ead8), pedraE = PM('pedra.jpg', [1, 1], 0xb8a890), reboco = PM('deserto_parede.jpg', [1.3, 0.8], 0xfff4e4),   // barro do deserto gasto pelo vento (Gemini)
   viga = PM('madeira.jpg', [0.3, 2], 0x4a3020);
  const janM = new THREE.MeshBasicMaterial({ map: JANELA, toneMapped: false }), portaM = new THREE.MeshLambertMaterial({ map: arteT('porta_velha', 'deserto') }), tapM = new THREE.MeshLambertMaterial({ map: arteT('janela_tapada', 'deserto') });
  let nJan = 0;                                                                            // algumas janelas ficam tapadas com tábuas (casas castigadas pelo vento)
  const TELHAS = [0x6a4a8a, 0x8a3a4a, 0x4a5a7a, 0x5a3a6a, 0x7a4a3a].map(c => PM('telha.jpg', [3, 3], c));
  const luzM = new THREE.SpriteMaterial({ map: citTex(64, 64, g => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,220,150,1)'); r.addColorStop(0.3, 'rgba(255,170,80,.5)'); r.addColorStop(1, 'rgba(255,120,40,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); }), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
  // telhado de duas águas: prisma triangular (cumeeira ao longo de z)
  function telhado(W, D, H, mt) { const sh = new THREE.Shape(); sh.moveTo(-W / 2, 0); sh.lineTo(W / 2, 0); sh.lineTo(0, H); sh.closePath(); const geo = new THREE.ExtrudeGeometry(sh, { depth: D, bevelEnabled: false }); geo.translate(0, 0, -D / 2); return new THREE.Mesh(geo, mt); }
  function casaCisma(x, z, k) {
    const g = new THREE.Group(); g.position.set(x, groundY(x, z), z); g.rotation.y = Math.atan2(CIT.x - x, CIT.z - z); scene.add(g);
    const W = 5.6 + (k % 2) * 0.8, D = 5.2 + (k % 3) * 0.5, H1 = 3.0, H2 = 2.6, RH = 3.4 + (k % 2) * 0.8;
    const box = (w, h, d, mt, px, py, pz, sh = true) => mesh(new THREE.BoxGeometry(w, h, d), mt, px, py, pz, g, sh);
    box(W, H1, D, pedraC, 0, H1 / 2, 0);                                                    // térreo de pedra clara
    box(W + 0.3, 0.3, D + 0.3, pedraE, 0, 0.15, 0, false);                                  // rodapé
    box(W + 0.5, H2, D + 0.5, reboco, 0, H1 + H2 / 2, 0);                                   // andar de cima (um pouco maior: "balanço")
    box(W + 0.7, 0.28, D + 0.7, viga, 0, H1 + 0.05, 0, false);                              // viga do piso
    box(W + 0.7, 0.24, D + 0.7, viga, 0, H1 + H2, 0, false);                                // viga do topo
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(0.24, H2, 0.24, viga, sx * (W / 2 + 0.26), H1 + H2 / 2, sz * (D / 2 + 0.26), false);   // cantos
    for (const f of [1, -1]) {                                                              // enxaimel na frente e atrás: montantes e mãos-francesas
      for (const vx of [-W / 6, W / 6]) box(0.18, H2, 0.12, viga, vx, H1 + H2 / 2, f * (D / 2 + 0.27), false);
      for (const dx of [-1, 1]) { const b = box(0.16, H2 * 1.1, 0.12, viga, dx * W * 0.36, H1 + H2 / 2, f * (D / 2 + 0.28), false); b.rotation.z = dx * 0.6; }
    }
    const tl = telhado(W + 1.4, D + 1.4, RH, TELHAS[k % TELHAS.length]); tl.position.y = H1 + H2 + 0.1; tl.castShadow = true; g.add(tl);
    for (const f of [1, -1]) { const ff = new THREE.Mesh(new THREE.ShapeGeometry((() => { const sh = new THREE.Shape(); sh.moveTo(-(W + 0.5) / 2, 0); sh.lineTo((W + 0.5) / 2, 0); sh.lineTo(0, RH * 0.92); sh.closePath(); return sh; })()), reboco); ff.position.set(0, H1 + H2 + 0.1, f * (D / 2 + 0.26)); if (f < 0) ff.rotation.y = Math.PI; g.add(ff);
      const jg = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 1.0), janM); jg.position.set(0, H1 + H2 + 1.0, f * (D / 2 + 0.28)); if (f < 0) jg.rotation.y = Math.PI; g.add(jg); }   // janelinha do sótão
    // janelas acesas nos quatro lados
    const jan = (px, py, pz, ry, w = 0.85, h = 1.25) => { const tap = (nJan++ * 7 + k) % 3 === 0, j = new THREE.Mesh(new THREE.PlaneGeometry(tap ? w * 1.25 : w, tap ? h * 1.1 : h), tap ? tapM : janM); j.position.set(px, py, pz); j.rotation.y = ry; g.add(j); };
    for (const f of [1, -1]) { jan(-W / 3, H1 + H2 * 0.5, f * (D / 2 + 0.27), f > 0 ? 0 : Math.PI); jan(W / 3, H1 + H2 * 0.5, f * (D / 2 + 0.27), f > 0 ? 0 : Math.PI); }
    for (const f of [1, -1]) { jan(f * (W / 2 + 0.27), H1 + H2 * 0.5, 0, f * Math.PI / 2); jan(f * (W / 2 + 0.02), H1 * 0.55, -D / 4, f * Math.PI / 2, 0.75, 1.1); }
    jan(-W / 3, H1 * 0.55, -(D / 2 + 0.02), Math.PI, 0.75, 1.1); jan(W / 3, H1 * 0.55, -(D / 2 + 0.02), Math.PI, 0.75, 1.1);
    jan(W / 3, H1 * 0.55, D / 2 + 0.02, 0, 0.75, 1.1);
    // porta em arco com moldura de pedra, degrau e lanterna
    const pt = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 2.4), portaM); pt.position.set(-W / 6, 1.2, D / 2 + 0.03); g.add(pt);
    box(1.7, 0.25, 0.3, pedraE, -W / 6, 2.5, D / 2 + 0.1, false); box(0.22, 2.4, 0.3, pedraE, -W / 6 - 0.76, 1.2, D / 2 + 0.1, false); box(0.22, 2.4, 0.3, pedraE, -W / 6 + 0.76, 1.2, D / 2 + 0.1, false);
    box(1.8, 0.2, 0.7, pedraE, -W / 6, 0.1, D / 2 + 0.4, false);
    box(0.08, 0.5, 0.08, viga, -W / 6 + 1.1, 2.3, D / 2 + 0.25, false);
    const lan = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.3, 0.22), new THREE.MeshBasicMaterial({ color: 0xffc070, toneMapped: false })); lan.position.set(-W / 6 + 1.1, 1.98, D / 2 + 0.3); g.add(lan);
    const lt = new THREE.Sprite(luzM); lt.position.set(-W / 6 + 1.1, 1.98, D / 2 + 0.32); lt.scale.setScalar(0.85); g.add(lt);
    // chaminé
    box(0.8, RH + 1.2, 0.8, pedraE, W / 4, H1 + H2 + RH / 2 + 0.3, -D / 5);
    box(1.0, 0.2, 1.0, pedraE, W / 4, H1 + H2 + RH + 0.95, -D / 5, false);
    addOb(x, z, Math.max(W, D) / 2 + 0.6);
    return g;
  }
  { const casasC = new THREE.Group(); scene.add(casasC);
    [[CIT.x - 16, CIT.z - 8], [CIT.x - 18, CIT.z + 14], [CIT.x + 16, CIT.z + 14], [CIT.x + 18, CIT.z - 6], [CIT.x - 2, CIT.z + 20]].forEach(([x, z], k) => casasC.attach(casaCisma(x, z, k)));
    fundir(casasC); decor(casasC, 30); }
  // braseiros pintados pela cidade (antes eram cristais roxos; o Rone pediu tudo medieval)
  const brilhoC = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,.8)'); r.addColorStop(0.35, 'rgba(255,255,255,.25)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  const brasM = new THREE.SpriteMaterial({ map: arteT('luz_braseiro', 'cenario'), alphaTest: 0.35, color: 0xf0ece4 });
  brasM.userData.fixo = true;
  const cristAm = new THREE.SpriteMaterial({ map: arteT('cristal_ametista', 'cenario'), alphaTest: 0.4, color: 0xf4eef8 }), cristFu = new THREE.SpriteMaterial({ map: arteT('cristal_quartzo_fume', 'cenario'), alphaTest: 0.4, color: 0xf8f4f0 });
  const brasBrilho = new THREE.SpriteMaterial({ map: brilhoC, color: 0xff8a30, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.55 });
  // cacho de cristais 3D (prismas de 6 lados com ponta saindo de uma pedra) e braseiro de pedra com fogo, no lugar dos desenhos
  const geoCr = new THREE.LatheGeometry([new THREE.Vector2(0, 0), new THREE.Vector2(1, 0), new THREE.Vector2(1, 0.72), new THREE.Vector2(0, 1)], 6);
  const cAmM = new THREE.MeshPhongMaterial({ color: 0x9a6ad0, emissive: 0x2a0e4a, specular: 0xffffff, shininess: 110, flatShading: true, transparent: true, opacity: 0.94 });
  const cFuM = new THREE.MeshPhongMaterial({ color: 0x8a7a6a, emissive: 0x1a120c, specular: 0xffffff, shininess: 120, flatShading: true, transparent: true, opacity: 0.92 });
  const pedraCr = new THREE.MeshLambertMaterial({ color: 0x8a7a68, flatShading: true }), pedraGeo = new THREE.DodecahedronGeometry(0.7, 0);
  function cacho3D(g, mat, esc, sem) {
    const base = new THREE.Mesh(pedraGeo, pedraCr); base.scale.set(1.3 * esc, 0.55 * esc, 1.1 * esc); base.position.y = 0.2 * esc; g.add(base);
    for (let k = 0; k < 7; k++) { const ang = k / 7 * TAU + sem, d = k === 0 ? 0 : 0.35 * esc, h = (k === 0 ? 1.9 : 0.9 + ((sem * 3 + k * 5) % 5) * 0.18) * esc, c = new THREE.Mesh(geoCr, mat);
      c.scale.set((k === 0 ? 0.28 : 0.17) * esc, h, (k === 0 ? 0.28 : 0.17) * esc); c.position.set(Math.cos(ang) * d, 0.3 * esc, Math.sin(ang) * d);
      c.rotation.set(k === 0 ? 0 : Math.sin(ang) * 0.45, ang, k === 0 ? 0 : -Math.cos(ang) * 0.45); c.castShadow = true; g.add(c); }
  }
  const brasPe = new THREE.MeshLambertMaterial({ color: 0x8a7e70, flatShading: true }), brasFerro = new THREE.MeshLambertMaterial({ color: 0x3a3430 }), fogoM = new THREE.MeshBasicMaterial({ color: 0xffa040 }), fogoM2 = new THREE.MeshBasicMaterial({ color: 0xffe080 });
  function braseiro3D(g, esc) {
    const pe = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.4, 1.3, 8), brasPe); pe.position.y = 0.65 * esc; pe.scale.setScalar(esc); g.add(pe);
    const tg = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.25, 0.35, 10, 1, true), brasFerro); tg.material.side = THREE.DoubleSide; tg.position.y = 1.45 * esc; tg.scale.setScalar(esc); g.add(tg);
    for (let k = 0; k < 4; k++) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.16 + (k === 0) * 0.08, 0.6 + (k === 0) * 0.3, 5), k ? fogoM : fogoM2); f.position.set(k ? Math.cos(k * 2.1) * 0.2 : 0, 1.75 * esc + (k === 0) * 0.1, k ? Math.sin(k * 2.1) * 0.2 : 0); f.userData.fogo = k; g.add(f); }
  }
  const cristaisG = new THREE.Group(); scene.add(cristaisG);
  for (let i = 0; i < 14; i++) {
    const a = i / 14 * TAU, r = 25 + (i % 3) * 3, x = CIT.x + Math.cos(a) * r, z = CIT.z + Math.sin(a) * r;
    if (Math.hypot(x - TOWER.x, z - TOWER.z) < 14 || Math.abs(z) < 4) continue;
    const g = new THREE.Group(); g.position.set(x, groundY(x, z), z); cristaisG.add(g);
    if (i % 3 === 0) { braseiro3D(g, 1);
      const gl = new THREE.Sprite(brasBrilho); gl.position.y = 2.4; gl.scale.setScalar(4.5); g.add(gl); }
    else cacho3D(g, i % 3 === 1 ? cAmM : cFuM, 1 + (i % 4) * 0.15, i);   // ametista e quartzo fumê em 3D (os desenhos em pé pareciam "jogados ali no meio", Rone 04/12)
    addOb(x, z, 0.8);
  }
  decor(cristaisG, 30);

  // ---------------- Torre do Cisma (exterior): peça única lisa e afinando (perfil torneado), cornijas arredondadas,
  // contrafortes, janelas em ogiva acesas e coroa de espinhos curvos — nada de caixas
  const ext = new THREE.Group(); ext.position.set(TOWER.x, groundY(TOWER.x, TOWER.z), TOWER.z); scene.add(ext);
  const etex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; return t; };
  const ALT = 96, NIV = 6;                                       // altura da torre e quantos "anéis" de cornija
  const raio = y => 10.2 - 5.2 * Math.pow(y / ALT, 0.85);        // afina para o alto
  const perfil = [new THREE.Vector2(0, -1), new THREE.Vector2(11.4, -1), new THREE.Vector2(11.4, 0.6), new THREE.Vector2(10.9, 1.1), new THREE.Vector2(10.9, 2.2), new THREE.Vector2(raio(2.6), 2.6)];
  for (let n = 1; n <= NIV; n++) {                               // cada anel: o fuste sobe e faz uma cornija arredondada
    const y = n * ALT / NIV, r = raio(y);
    perfil.push(new THREE.Vector2(r, y - 1.2), new THREE.Vector2(r + 0.55, y - 0.9), new THREE.Vector2(r + 0.75, y - 0.45), new THREE.Vector2(r + 0.55, y), new THREE.Vector2(r - 0.05, y + 0.25));
  }
  perfil.push(new THREE.Vector2(raio(ALT) + 0.9, ALT + 0.5), new THREE.Vector2(raio(ALT) + 0.9, ALT + 1.6), new THREE.Vector2(0, ALT + 1.6));
  const corpo = new THREE.Mesh(new THREE.LatheGeometry(perfil, 40), PM('pedra.jpg', [10, 26], 0xb4accb, { emissive: 0x141020 })); corpo.castShadow = true; corpo.receiveShadow = true; ext.add(corpo);
  let ty = ALT + 1.6;
  // contrafortes: lâminas de pedra inclinadas com bordas arredondadas
  const lamina = (() => { const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(4.2, 0); s.quadraticCurveTo(2.2, 6, 0.4, 16); s.lineTo(0, 16); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: 1.0, bevelEnabled: true, bevelThickness: 0.18, bevelSize: 0.18, bevelSegments: 3, curveSegments: 10 }); })();
  lamina.translate(0, 0, -0.5);
  const pedraCtf = PM('pedra.jpg', [0.4, 1.6], 0xa49cb8, { emissive: 0x141020 });
  for (let k = 0; k < 8; k++) {
    const a = k / 8 * TAU + TAU / 16; if (Math.cos(a) > 0.85) continue;                    // deixa a frente livre para o portal
    const b = new THREE.Mesh(lamina, pedraCtf); b.position.set(Math.sin(a) * 9.4, 0, Math.cos(a) * 9.4); b.rotation.y = a - Math.PI / 2; b.castShadow = true; ext.add(b);
    addOb(TOWER.x + Math.sin(a) * 11.5, TOWER.z + Math.cos(a) * 11.5, 1.4);
  }
  // janelas em ogiva com vitral aceso (planos encostados no fuste)
  const VITRAL = etex(64, 128, g => {
    g.fillStyle = '#1a0e10'; g.fillRect(0, 0, 64, 128);
    const arco = () => { g.beginPath(); g.moveTo(8, 126); g.lineTo(8, 50); g.quadraticCurveTo(8, 14, 32, 4); g.quadraticCurveTo(56, 14, 56, 50); g.lineTo(56, 126); g.closePath(); };
    const l = g.createLinearGradient(0, 0, 0, 128); l.addColorStop(0, '#ffb070'); l.addColorStop(0.5, '#ff5a3a'); l.addColorStop(1, '#7a1020'); g.fillStyle = l; arco(); g.fill();
    g.strokeStyle = '#1a0e10'; g.lineWidth = 3; g.beginPath(); g.moveTo(32, 8); g.lineTo(32, 126); g.moveTo(8, 70); g.lineTo(56, 70); g.moveTo(8, 100); g.lineTo(56, 100); g.stroke();
    g.beginPath(); g.arc(32, 38, 9, 0, TAU); g.stroke(); g.lineWidth = 4; arco(); g.stroke();
  });
  const vitM = new THREE.MeshBasicMaterial({ map: arteT('vitral_vidro'), toneMapped: false });   // só o vidro pintado (Gemini); a moldura é de pedra 3D
  // janela em ogiva 3D: vidro com a ponta em arco, moldura de pedra saliente e peitoril (antes era o desenho inteiro colado na parede
  // e o Rone achou que parecia figura jogada, 04/12)
  const molduraM = new THREE.MeshLambertMaterial({ color: 0xb4a894, flatShading: true });
  function arcoShape(w, h) { const s = new THREE.Shape(), r = w / 2, hb = h - w * 0.75; s.moveTo(-r, 0); s.lineTo(r, 0); s.lineTo(r, hb); s.quadraticCurveTo(r, h - w * 0.2, 0, h); s.quadraticCurveTo(-r, h - w * 0.2, -r, hb); s.closePath(); return s; }
  function janela3D(vidroM, w, h) {
    const g = new THREE.Group();
    const vg = new THREE.ShapeGeometry(arcoShape(w, h), 8), uv = vg.attributes.uv, ps = vg.attributes.position;
    for (let i = 0; i < ps.count; i++) uv.setXY(i, (ps.getX(i) + w / 2) / w, ps.getY(i) / h);
    vg.translate(0, -h / 2, 0); const v = new THREE.Mesh(vg, vidroM); v.position.z = 0.06; g.add(v);
    const fora = arcoShape(w + 0.5, h + 0.32); fora.holes.push(new THREE.Path(arcoShape(w, h).getPoints(16).map(p => new THREE.Vector2(p.x, p.y + 0.12))));
    const mg = new THREE.ExtrudeGeometry(fora, { depth: 0.28, bevelEnabled: false, curveSegments: 8 }); mg.translate(0, -h / 2 - 0.12, 0);
    const m = new THREE.Mesh(mg, molduraM); m.castShadow = true; g.add(m);
    const pt = new THREE.Mesh(new THREE.BoxGeometry(w + 0.8, 0.2, 0.5), molduraM); pt.position.set(0, -h / 2 - 0.12, 0.2); g.add(pt);
    return g;
  }
  for (let n = 0; n < NIV; n++) for (let k = 0; k < 4; k++) {
    const y = (n + 0.5) * ALT / NIV + (n === 0 ? 3 : 0), a = k / 4 * TAU + (n % 2) * TAU / 8 + 0.3, r = raio(y) + 0.06;
    if (n === 0 && Math.cos(a) > 0.6) continue;
    const w = janela3D(vitM, 1.35, 2.7); w.position.set(Math.sin(a) * (r + 0.02), y, Math.cos(a) * (r + 0.02)); w.rotation.y = a; ext.add(w);
  }
  // coroa de espinhos curvos no topo (como a cabeça do Kravenox)
  const espM = new THREE.MeshLambertMaterial({ color: 0x1a141e });
  const espinho = new THREE.LatheGeometry([new THREE.Vector2(0.75, 0), new THREE.Vector2(0.6, 2), new THREE.Vector2(0.35, 4.5), new THREE.Vector2(0.12, 6.4), new THREE.Vector2(0, 7.2)], 12);
  for (let k = 0; k < 14; k++) {
    const a = k / 14 * TAU, r0 = raio(ALT) + 0.4, sp = new THREE.Mesh(espinho, espM);
    sp.position.set(Math.sin(a) * r0, ty - 0.4, Math.cos(a) * r0); sp.rotation.set(Math.cos(a) * 0.42, 0, -Math.sin(a) * 0.42); sp.scale.setScalar(k % 2 ? 0.75 : 1.05); sp.castShadow = true; ext.add(sp);
  }
  const beacon = new THREE.Mesh(new THREE.IcosahedronGeometry(1.5, 1), new THREE.MeshLambertMaterial({ color: RED, emissive: RED, emissiveIntensity: 1, flatShading: true })); beacon.position.y = ty + 4; ext.add(beacon);
  const BRILHO_E = etex(64, 64, g => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,.95)'); r.addColorStop(0.3, 'rgba(255,255,255,.4)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
  const bGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: BRILHO_E, color: 0xff3030, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); bGlow.scale.setScalar(9); beacon.add(bGlow);

  // ---------------- entrada: portal gótico (arco pontudo de pedra esculpida), portas abertas, névoa na passagem
  const dz = 10.6, pedraP = PM('pedra.jpg', [0.6, 0.6], 0xe4dcef, { emissive: 0x2a2236 }), pedraP2 = PM('pedra.jpg', [0.6, 0.6], 0xc4bcd2, { emissive: 0x1e1828 });   // pedra clara com leve brilho: aparece à noite
  const ogiva = (w, h, s = new THREE.Shape()) => { s.moveTo(-w / 2, 0); s.lineTo(-w / 2, h - w * 0.62); s.quadraticCurveTo(-w / 2, h - w * 0.1, 0, h); s.quadraticCurveTo(w / 2, h - w * 0.1, w / 2, h - w * 0.62); s.lineTo(w / 2, 0); s.closePath(); return s; };
  const moldura = (wo, ho, wi, hi, prof, mt, z) => {
    const s = ogiva(wo, ho), p = ogiva(wi, hi);
    s.holes.push(new THREE.Path(p.getPoints(24)));
    const geo = new THREE.ExtrudeGeometry(s, { depth: prof, bevelEnabled: true, bevelThickness: 0.2, bevelSize: 0.2, bevelSegments: 4, curveSegments: 24 });
    const m = new THREE.Mesh(geo, mt); m.position.set(0, 0, z); m.castShadow = true; m.receiveShadow = true; ext.add(m); return m;
  };
  moldura(8.6, 11.2, 5.0, 8.2, 1.4, pedraP2, dz - 1.3);                       // arco de fora
  moldura(6.2, 9.4, 4.6, 7.7, 0.6, pedraP, dz + 0.05);                         // arquivolta (segunda camada, mais clara)
  // colunas torneadas (base, fuste e capitel) dos dois lados
  const coluna = new THREE.LatheGeometry([new THREE.Vector2(0, 0), new THREE.Vector2(0.62, 0), new THREE.Vector2(0.62, 0.3), new THREE.Vector2(0.48, 0.5), new THREE.Vector2(0.38, 0.75), new THREE.Vector2(0.34, 6.2), new THREE.Vector2(0.42, 6.45), new THREE.Vector2(0.62, 6.8), new THREE.Vector2(0.62, 7.05), new THREE.Vector2(0, 7.05)], 20);
  for (const sx of [-1, 1]) for (const dd of [0, 0.9]) { const c = new THREE.Mesh(coluna, pedraP); c.position.set(sx * (3.0 + dd), 0, dz + 0.6 - dd * 0.4); c.castShadow = true; ext.add(c); }
  // passagem: fundo escuro e névoa roxa que se mexe (no formato do arco)
  const formaPorta = ogiva(4.6, 7.7);
  const fundo = new THREE.Mesh(new THREE.ShapeGeometry(formaPorta, 24), new THREE.MeshBasicMaterial({ color: 0x07020c })); fundo.position.set(0, 0, dz - 0.9); ext.add(fundo);
  const NEVOA = etex(128, 128, g => { const im = g.createImageData(128, 128); for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) { const v = 0.5 + 0.25 * Math.sin(x * 0.098 + Math.sin(y * 0.07) * 2) + 0.25 * Math.sin(y * 0.11 + Math.cos(x * 0.05) * 3); const o = (y * 128 + x) * 4; im.data[o] = 150 + v * 90; im.data[o + 1] = 60 + v * 60; im.data[o + 2] = 255; im.data[o + 3] = 70 + v * 150; } g.putImageData(im, 0, 0); });
  NEVOA.wrapS = NEVOA.wrapT = THREE.RepeatWrapping;
  const nevoaGeo = new THREE.ShapeGeometry(formaPorta, 24); { const pos = nevoaGeo.attributes.position, uv = nevoaGeo.attributes.uv; for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) / 4.6, pos.getY(i) / 7.7); }
  const portalM = new THREE.MeshBasicMaterial({ map: NEVOA, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, opacity: 0.85, side: THREE.DoubleSide });
  const doorGlow = new THREE.Mesh(nevoaGeo, portalM); doorGlow.position.set(0, 0, dz - 0.6); ext.add(doorGlow);
  // selo rúnico roxo girando no meio da passagem (o símbolo que o Rone pediu, pintado pelo Gemini)
  const selo = new THREE.Mesh(new THREE.CircleGeometry(2.05, 48), new THREE.MeshBasicMaterial({ map: arteT('selo'), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide }));
  selo.position.set(0, 3.9, dz - 0.45); ext.add(selo);
  // estandartes vermelhos com a torre e a coroa, pendurados no fuste dos dois lados do portal
  const estM = new THREE.MeshLambertMaterial({ map: arteT('estandarte'), transparent: true, alphaTest: 0.4, side: THREE.DoubleSide, emissive: 0x200808 });
  for (const sx of [-1, 1]) { const a = sx * 0.7, rr = raio(8) + 0.12, e = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 3.3), estM); e.position.set(Math.sin(a) * rr, 8, Math.cos(a) * rr); e.rotation.y = a; ext.add(e); }
  const faisca = new THREE.SpriteMaterial({ map: BRILHO_E, color: 0xc890ff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
  const faiscas = []; for (let k = 0; k < 14; k++) { const sp = new THREE.Sprite(faisca); sp.scale.setScalar(0.25); sp.userData = { x: rand(-1.8, 1.8), t: rand(0, 1), v: rand(0.15, 0.35) }; ext.add(sp); faiscas.push(sp); }
  // portas de madeira pesadas, abertas para dentro, com ferragens e cravos
  const portaG = new THREE.ExtrudeGeometry(ogiva(2.25, 7.5), { depth: 0.22, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 2, curveSegments: 16 }); portaG.translate(1.12, 0, 0);
  const madeira = PM('madeira.jpg', [0.6, 1.2], 0x9a7254, { emissive: 0x1a0e08 }), ferro = new THREE.MeshLambertMaterial({ color: 0x2a2630 });
  for (const sx of [-1, 1]) {
    const pg = new THREE.Group(); pg.position.set(sx * 2.25, 0.05, dz - 0.75); pg.rotation.y = sx > 0 ? Math.PI + 1.15 : -1.15; ext.add(pg);
    const fol = new THREE.Mesh(portaG, madeira); fol.castShadow = true; pg.add(fol);
    for (const y of [1.2, 3.6, 6.0]) { const fb = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 2.1, 6), ferro); fb.rotation.z = Math.PI / 2; fb.position.set(1.12, y, 0.28); pg.add(fb);
      for (const xx of [0.35, 1.12, 1.9]) { const c = new THREE.Mesh(new THREE.SphereGeometry(0.08, 6, 5), ferro); c.position.set(xx, y, 0.33); pg.add(c); } }
  }
  // degraus em meia-lua
  for (let k = 0; k < 3; k++) { const d = new THREE.Mesh(new THREE.CylinderGeometry(5.6 - k * 0.9, 5.7 - k * 0.9, 0.32, 40, 1, false, -Math.PI / 2, Math.PI), pedraP2); d.position.set(0, 0.16 + k * 0.32, dz + 0.2); d.receiveShadow = true; ext.add(d); }
  // braseiros de pedra torneada com fogo
  const FOGO = etex(64, 128, g => { const r = g.createRadialGradient(32, 92, 2, 32, 80, 50); r.addColorStop(0, 'rgba(255,250,210,1)'); r.addColorStop(0.25, 'rgba(255,180,60,.95)'); r.addColorStop(0.6, 'rgba(255,70,20,.5)'); r.addColorStop(1, 'rgba(120,0,0,0)'); g.fillStyle = r; g.beginPath(); g.moveTo(32, 4); g.quadraticCurveTo(62, 70, 32, 124); g.quadraticCurveTo(2, 70, 32, 4); g.fill(); });
  const braseiro = new THREE.LatheGeometry([new THREE.Vector2(0, 0), new THREE.Vector2(0.55, 0), new THREE.Vector2(0.5, 0.15), new THREE.Vector2(0.22, 0.4), new THREE.Vector2(0.2, 1.1), new THREE.Vector2(0.35, 1.25), new THREE.Vector2(0.75, 1.45), new THREE.Vector2(0.85, 1.75), new THREE.Vector2(0.7, 1.8), new THREE.Vector2(0.3, 1.55), new THREE.Vector2(0, 1.55)], 18);
  const fires = [];
  for (const sx of [-5.6, 5.6]) {
    const b = new THREE.Mesh(braseiro, pedraP2); b.position.set(sx, 0, dz + 1.6); b.castShadow = true; ext.add(b); addOb(TOWER.x + sx, TOWER.z + dz + 1.6, 0.8);
    const f = new THREE.Sprite(new THREE.SpriteMaterial({ map: FOGO, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); f.position.set(sx, 2.5, dz + 1.6); f.scale.set(1.1, 1.9, 1); ext.add(f); fires.push(f);
    const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: BRILHO_E, color: 0xff7a30, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.45 })); gl.position.set(sx, 2.2, dz + 1.6); gl.scale.setScalar(4); ext.add(gl);
  }
  // nome gravado na pedra, em cima do arco
  const placa = etex(512, 96, g => { g.fillStyle = '#8a8298'; g.fillRect(0, 0, 512, 96); g.strokeStyle = '#5a5266'; g.lineWidth = 6; g.strokeRect(4, 4, 504, 88); g.font = 'bold 50px Georgia'; g.textAlign = 'center'; g.fillStyle = '#3a3442'; g.fillText('TORRE DO CISMA', 256, 66); g.fillStyle = 'rgba(255,240,255,.35)'; g.fillText('TORRE DO CISMA', 255, 64); });
  const pl = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 0.98), new THREE.MeshLambertMaterial({ map: placa })); pl.position.set(0, 12.0, dz - 0.4); ext.add(pl);
  addOb(TOWER.x, TOWER.z, 10.4); for (const sx of [-1, 1]) addOb(TOWER.x + sx * 3.4, TOWER.z + dz + 0.4, 1.0);
  const DOOR = { x: TOWER.x, z: TOWER.z + dz + 1.2 };
  decor(ext, 120);                                              // a torre alta aparece de mais longe
  // ---------------- a boca do Abismo, no fundo da Cratera do Cisma (o contrário da Torre: desce)
  const BOCA = (() => {
    const g = new THREE.Group(), y = groundY(LAIR.x, LAIR.z); g.position.set(LAIR.x, y + 0.08, LAIR.z); scene.add(g);
    const sw = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.translate(64, 64); const r = x.createRadialGradient(0, 0, 0, 0, 0, 64); r.addColorStop(0, 'rgba(0,0,0,1)'); r.addColorStop(0.55, 'rgba(40,0,0,.95)'); r.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = r; x.fillRect(-64, -64, 128, 128);
      for (let k = 0; k < 5; k++) { x.rotate(TAU / 5); x.beginPath(); for (let t = 0.15; t < 1; t += 0.02) x.lineTo(Math.cos(t * 5) * t * 60, Math.sin(t * 5) * t * 60); x.strokeStyle = 'rgba(255,70,20,.75)'; x.lineWidth = 4; x.stroke(); }
      const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; return t; })();
    const disco = new THREE.Mesh(new THREE.CircleGeometry(3.4, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: sw, transparent: true, depthWrite: false, toneMapped: false })); g.add(disco);
    const borda = new THREE.Mesh(new THREE.TorusGeometry(3.5, 0.45, 8, 28).rotateX(Math.PI / 2), lam(0x2a1612)); g.add(borda);
    for (let k = 0; k < 9; k++) { const a = k / 9 * TAU, d = mesh(new THREE.ConeGeometry(0.5, 2.2 + (k % 3) * 0.7, 5), lam(0x1a0e0c), Math.sin(a) * 3.9, 0.8, Math.cos(a) * 3.9, g); d.rotation.x = Math.cos(a) * 0.35; d.rotation.z = -Math.sin(a) * 0.35; }
    const brilho = new THREE.Sprite(new THREE.SpriteMaterial({ map: BRILHO_E, color: 0xff3a10, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.55, toneMapped: false })); brilho.position.y = 1.2; brilho.scale.setScalar(9); g.add(brilho);
    const pc = document.createElement('canvas'); pc.width = 512; pc.height = 128; const x2 = pc.getContext('2d'); x2.fillStyle = 'rgba(20,6,4,.9)'; x2.fillRect(0, 0, 512, 128); x2.strokeStyle = '#ff7a40'; x2.lineWidth = 6; x2.strokeRect(3, 3, 506, 122);
    x2.fillStyle = '#ffd0a0'; x2.font = 'bold 46px Georgia'; x2.textAlign = 'center'; x2.fillText('ABISMO DO CISMA ↓', 256, 58); x2.font = 'bold 30px Georgia'; x2.fillStyle = '#ff9a60'; x2.fillText('30 andares · Nv 60–100', 256, 102);
    const pt = new THREE.CanvasTexture(pc); pt.encoding = THREE.sRGBEncoding; const pl = new THREE.Sprite(new THREE.SpriteMaterial({ map: pt, transparent: true, depthWrite: false })); pl.position.y = 5.2; pl.scale.set(5.6, 1.4, 1); g.add(pl);
    return { g, disco, brilho };
  })();

  // ---------------- andares (fora do mapa, em z ≈ 420)
  const ctex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; return t; };
  const RUNE = ctex(256, 256, g => { g.translate(128, 128); g.strokeStyle = '#fff'; g.fillStyle = '#fff'; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, 120, 0, 6.29); g.stroke(); g.lineWidth = 2; g.beginPath(); g.arc(0, 0, 100, 0, 6.29); g.stroke(); g.beginPath(); g.arc(0, 0, 46, 0, 6.29); g.stroke();
    for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; g.beginPath(); g.moveTo(Math.cos(a) * 46, Math.sin(a) * 46); g.lineTo(Math.cos(a + 2.36) * 100, Math.sin(a + 2.36) * 100); g.stroke(); }
    g.font = 'bold 16px serif'; g.textAlign = 'center'; const R = 'ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗ'; for (let i = 0; i < 20; i++) { g.save(); g.rotate(i / 20 * 6.283); g.fillText(R[i], 0, -105); g.restore(); } });
  const SWIRL = ctex(128, 128, g => { g.translate(64, 64); const r = g.createRadialGradient(0, 0, 0, 0, 0, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.4, 'rgba(255,255,255,.6)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(-64, -64, 128, 128);
    for (let k = 0; k < 5; k++) { g.rotate(6.283 / 5); g.beginPath(); for (let t = 0; t < 1; t += 0.02) g.lineTo(Math.cos(t * 5) * t * 60, Math.sin(t * 5) * t * 60); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 5; g.stroke(); } });
  const FIRE = ctex(64, 128, g => { const r = g.createRadialGradient(32, 92, 2, 32, 80, 50); r.addColorStop(0, 'rgba(255,250,210,1)'); r.addColorStop(0.25, 'rgba(255,180,60,.95)'); r.addColorStop(0.6, 'rgba(255,70,20,.5)'); r.addColorStop(1, 'rgba(120,0,0,0)'); g.fillStyle = r; g.beginPath(); g.moveTo(32, 4); g.quadraticCurveTo(62, 70, 32, 124); g.quadraticCurveTo(2, 70, 32, 4); g.fill(); });
  const WINDOW = ctex(64, 128, g => { g.fillStyle = '#000'; g.fillRect(0, 0, 64, 128); const l = g.createLinearGradient(0, 0, 0, 128); l.addColorStop(0, '#ff6a40'); l.addColorStop(1, '#6a0010'); g.fillStyle = l; g.beginPath(); g.moveTo(8, 124); g.lineTo(8, 40); g.arc(32, 40, 24, Math.PI, 0); g.lineTo(56, 124); g.fill(); g.fillStyle = '#1a0a0a'; g.fillRect(30, 16, 4, 108); g.fillRect(8, 70, 48, 4); });
  const BANNER = ctex(64, 160, g => { g.fillStyle = '#4a0a14'; g.beginPath(); g.moveTo(0, 0); g.lineTo(64, 0); g.lineTo(64, 140); g.lineTo(32, 160); g.lineTo(0, 140); g.fill(); g.fillStyle = '#b08a3a'; g.fillRect(0, 0, 64, 6); g.fillStyle = '#120608';
    g.beginPath(); g.arc(32, 66, 14, 0, 6.29); g.fill(); for (let k = 0; k < 7; k++) { const a = -Math.PI + k / 6 * Math.PI; g.beginPath(); g.moveTo(32 + Math.cos(a - 0.15) * 12, 66 + Math.sin(a - 0.15) * 12); g.lineTo(32 + Math.cos(a) * 28, 66 + Math.sin(a) * 28); g.lineTo(32 + Math.cos(a + 0.15) * 12, 66 + Math.sin(a + 0.15) * 12); g.fill(); }
    g.fillStyle = '#ff3a3a'; g.fillRect(26, 62, 4, 3); g.fillRect(34, 62, 4, 3); });
  const BRILHO = ctex(64, 64, g => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,.9)'); r.addColorStop(0.25, 'rgba(255,255,255,.45)'); r.addColorStop(0.6, 'rgba(255,255,255,.12)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
  const add_ = (map, color, o = {}) => new THREE.MeshBasicMaterial({ map, color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, ...o });
  const FX = [];                                          // peças animadas do andar atual (runas, fogo, barreira, brasas)
  // três "alas" com cor própria: 1–10 roxa (Essência), 11–20 brasa (Cisma), 21–30 gelo do Vazio; o topo é vermelho
  const THEMES = [
    { wall: [1.45, 1.38, 1.6], rune: PURPLE, rune2: 0xc890ff, fire: [0xffffff, 0xc080ff], glow: [0x9a4dff, 0xff7a30], crys: [0x8a40ff, 0x4a10a0], ember: [0xb070ff, 0xff5a3a] },
    { wall: [1.5, 1.15, 1.05], rune: 0xff5a20, rune2: 0xffb060, fire: [0xffffff, 0xffa040], glow: [0xff5a20, 0xffa040], crys: [0xff4020, 0x801000], ember: [0xff7a30, 0xffd060] },
    { wall: [1.1, 1.3, 1.6], rune: 0x40c0ff, rune2: 0xa0e8ff, fire: [0xa0e0ff, 0xffffff], glow: [0x40a0ff, 0x80e0ff], crys: [0x60d0ff, 0x104080], ember: [0x80e0ff, 0xd0f0ff] },
    // Abismo do Cisma (descendo): 1–10 rocha em brasa, 11–20 veneno da terra, 21–30 e o Fundo: o vazio negro
    { wall: [0.95, 0.62, 0.5], rune: 0xff3a10, rune2: 0xff9040, fire: [0xffffff, 0xff7020], glow: [0xff4010, 0xff9040], crys: [0xff3010, 0x600800], ember: [0xff5020, 0xffb050] },
    { wall: [0.62, 0.8, 0.5], rune: 0x60ff40, rune2: 0xc0ff80, fire: [0xe0ffc0, 0x80ff40], glow: [0x50e030, 0xa0ff60], crys: [0x50e030, 0x104008], ember: [0x80ff50, 0xd0ffa0] },
    { wall: [0.5, 0.42, 0.62], rune: 0xc040ff, rune2: 0xff40a0, fire: [0xffffff, 0xd060ff], glow: [0x9030ff, 0xff3080], crys: [0x9030ff, 0x200040], ember: [0xb050ff, 0xff60c0] },
  ];
  const TH = {};
  function theme(f) {
    const t = f.ab ? 3 + (f.fundo ? 2 : Math.min(2, Math.floor(f.k / 10))) : f.i === TOP || f.i >= 80 ? 5 : Math.floor(f.i / 10) % 3;
    if (TH[t]) return TH[t];
    const d = THEMES[t], C3 = (a, k = 1) => new THREE.Color(a[0] * k, a[1] * k, a[2] * k);
    return (TH[t] = { ...d,
      floorM: PM('torre_piso.jpg', [9, 9], C3(d.wall, 0.95)), wallM: PM('torre_parede.jpg', [1.5, 6], C3(d.wall, 0.95)), wallM2: PM('torre_parede.jpg', [1.5, 6], C3(d.wall, 0.82)),
      colM: PM('torre_parede.jpg', [1, 3], C3(d.wall, 1.0)), trimM: PM('pedra.jpg', [3, 0.3], C3(d.wall, 0.7)), stepM: PM('torre_piso.jpg', [1, 1], C3(d.wall, 0.85)), sideStepM: PM('torre_parede.jpg', [1, 1], C3(d.wall, 0.72)), tetoM: PM('torre_parede.jpg', [9, 9], C3(d.wall, 0.85), { emissive: C3(d.wall, 0.45), emissiveMap: photo('torre_parede.jpg', [9, 9]) }),   /* laje de pedra (era madeira; Rone 05/12: "não tem sentido ser de madeira") */ vigaM: PM('madeira.jpg', [1, 4], 0x5a3e2a, { emissive: 0x6a4a34, emissiveMap: photo('madeira.jpg', [1, 4]) }), corrM: PM('torre_parede.jpg', [5, 4], C3(d.wall, 0.8)),
      sideM: PM('pedra.jpg', [8, 0.4], 0x4a4458), topM: PM('torre_piso.jpg', [11, 11], 0x8a7a80),
      winM: new THREE.MeshBasicMaterial({ map: arteT('vitral_vidro'), toneMapped: false, color: t === 1 || t === 3 ? 0xffd0a0 : t === 2 ? 0xa0d0ff : t === 4 ? 0xb0ff90 : t === 5 ? 0xd090ff : 0xffffff }),
      banM: new THREE.MeshLambertMaterial({ map: arteT('estandarte'), transparent: true, alphaTest: 0.4, side: THREE.DoubleSide, emissive: 0x200808 }),
      gateM: new THREE.MeshLambertMaterial({ map: arteT('portao'), transparent: true, alphaTest: 0.4, emissive: 0x1a120a }),
      crM: new THREE.MeshPhongMaterial({ color: d.crys[0], emissive: d.crys[1], shininess: 90 }), darkM: new THREE.MeshBasicMaterial({ color: 0x000000 }), spikeM: lam(0x120e16) });
  }
  const opened = {};                                     // escadarias abertas (andar limpo)
  let built = null;                                      // andar construído agora (só um por vez: o celular agradece)
  function unbuild() {
    if (!built) return;
    scene.remove(built.g);
    built.g.traverse(o => { if (o.geometry && o.geometry !== CAIXA && o.geometry !== BALAUSTRE && o.geometry !== TETO && !o.userData.guardada) o.geometry.dispose(); if (o.isSprite && o.material && !o.material.userData.fixo) o.material.dispose(); });
    built.own.forEach(m => m.dispose()); FX.length = 0; built = null;
  }
  // várias cópias da mesma peça num desenho só (degraus, paredes, colunas, corrimão): o celular agradece
  function inst(geo, mat, lista, g, sombra = true) {
    if (!lista.length) return null;
    const im = new THREE.InstancedMesh(geo, mat, lista.length), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3(), p = new THREE.Vector3();
    lista.forEach((o, i) => { p.set(o.x, o.y, o.z); q.setFromEuler(e.set(0, o.ry || 0, 0)); s.set(o.sx || 1, o.sy || 1, o.sz || 1); m4.compose(p, q, s); im.setMatrixAt(i, m4); });
    im.castShadow = sombra && !TOUCH; im.receiveShadow = true; im.frustumCulled = false; g.add(im); return im;
  }
  const CAIXA = new THREE.BoxGeometry(1, 1, 1);
  const BALAUSTRE = new THREE.LatheGeometry([[0, 0], [0.17, 0], [0.17, 0.1], [0.1, 0.16], [0.07, 0.3], [0.13, 0.5], [0.07, 0.72], [0.09, 0.86], [0.15, 0.94], [0.15, 1.0], [0, 1.0]].map(([x, y]) => new THREE.Vector2(x, y)), 10);
  const TETO = new THREE.CircleGeometry(1, 48).rotateX(Math.PI / 2);          // virado para baixo: de cima a câmera enxerga através
  // degraus numa peça só, com a textura no tamanho de verdade (em metros): em cima a lajota do piso, nos lados a parede
  // de pedra (antes a caixa esticava a textura e a lateral da escada ficava feia; pedido do Rone)
  function degrausGeo(lista) {
    const pos = [], nor = [], uv = [], idx = [[], []], LP = 2.8, LW = 3.5;
    const F = [[[0, 1, 0], [1, 0, 0], [0, 0, -1]], [[0, -1, 0], [1, 0, 0], [0, 0, 1]], [[1, 0, 0], [0, 0, -1], [0, 1, 0]], [[-1, 0, 0], [0, 0, 1], [0, 1, 0]], [[0, 0, 1], [1, 0, 0], [0, 1, 0]], [[0, 0, -1], [-1, 0, 0], [0, 1, 0]]];
    for (const o of lista) {
      const c = Math.cos(o.ry), sn = Math.sin(o.ry), h = [o.sx / 2, o.sy / 2, o.sz / 2];
      const gira = v => [v[0] * c + v[2] * sn, v[1], -v[0] * sn + v[2] * c];
      F.forEach(([n, u, v], fi) => {
        const b0 = pos.length / 3, L = fi < 2 ? LP : LW;
        for (const [su, sv] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
          const l = [0, 1, 2].map(k => n[k] * h[k] + u[k] * su * h[k] + v[k] * sv * h[k]), w = gira(l);
          pos.push(o.x + w[0], o.y + w[1], o.z + w[2]); nor.push(...gira(n));
          const arco = o.ry * Math.hypot(o.x, o.z);                                // posição ao longo da curva da escada
          const hu = fi < 2 ? arco + l[0] : fi < 4 ? l[2] * -n[0] : arco + l[0] * n[2], hv = fi < 2 ? l[2] : o.y + l[1];
          uv.push(hu / L, hv / L);
        }
        idx[fi === 0 ? 0 : 1].push(b0, b0 + 1, b0 + 2, b0, b0 + 2, b0 + 3);
      });
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geo.setIndex([...idx[0], ...idx[1]]); geo.addGroup(0, idx[0].length, 0); geo.addGroup(idx[0].length, idx[1].length, 1);
    return geo;
  }
  // escadaria lateral, colada na parede: 'sobe' (até +7 m, porta do andar de cima) ou 'desce' (por um vão no chão, até -7 m)
  const PORTAS = new Map();
  function portaGeo(w) {                     // moldura em arco ogival: largura da passagem w, 7,4 m de altura
    const k = w.toFixed(2); if (PORTAS.has(k)) return PORTAS.get(k);
    const L = w / 2 + 0.9, h0 = 4.6, sh = new THREE.Shape();
    sh.moveTo(-L, 0); sh.lineTo(-w / 2, 0); sh.lineTo(-w / 2, h0); sh.quadraticCurveTo(-w / 2, h0 + 2.2, 0, h0 + 2.8); sh.quadraticCurveTo(w / 2, h0 + 2.2, w / 2, h0);
    sh.lineTo(w / 2, 0); sh.lineTo(L, 0); sh.lineTo(L, h0 + 1.6); sh.quadraticCurveTo(L - 0.2, h0 + 3.6, 0, h0 + 4.2); sh.quadraticCurveTo(-L + 0.2, h0 + 3.6, -L, h0 + 1.6); sh.lineTo(-L, 0);
    const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.9, bevelEnabled: true, bevelSize: 0.12, bevelThickness: 0.12, bevelSegments: 2 }); geo.translate(0, 0, -0.45);
    const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 0.25, uv.getY(i) * 0.25);
    PORTAS.set(k, geo); return geo;
  }
  function escadaria(f, g, T, fx, tipo, own) {
    const a0 = tipo === 'sobe' ? RAMPA.sobe : RAMPA.desce, N = 28, H = STAIR_H * (tipo === 'sobe' ? 1 : -1);
    const rin = f.r - RAMPA.larg - 0.3, rout = f.r + 0.3, W = rout - rin, rc = (rin + rout) / 2, tl = rc * RAMPA.volta / N + 0.06;
    const deg = [];
    for (let k = 0; k < N; k++) {
      const th = a0 + (k + 0.5) / N * RAMPA.volta, topo = (k + 0.5) / N * H, base = tipo === 'sobe' ? -0.1 : -STAIR_H - 1.5;
      deg.push({ x: Math.sin(th) * rc, y: (topo + base) / 2, z: Math.cos(th) * rc, ry: th, sx: tl, sy: topo - base, sz: W });
    }
    const dg = new THREE.Mesh(degrausGeo(deg), [T.stepM, T.sideStepM]); dg.receiveShadow = true; dg.castShadow = !TOUCH; g.add(dg);   // pisada de lajota e lateral de parede de pedra
    // corrimão na beira de dentro (deixa a entrada livre) — os postes de colisão ficam mais juntos que os desenhados
    const postes = [], arco = rin * RAMPA.volta;
    for (let d = 0.12 * arco; d <= arco; d += 1.1) {
      const p = d / arco, th = a0 + p * RAMPA.volta, x = Math.sin(th) * (rin - 0.15), z = Math.cos(th) * (rin - 0.15);
      if (!f.obs) addOb(f.x + x, f.z + z, 0.55);
      postes.push({ x, y: tipo === 'sobe' ? p * H : 0, z });
    }
    // balaustrada de pedra: balaústres torneados e o corrimão por cima, acompanhando a subida (pedido do Rone)
    inst(BALAUSTRE, T.colM, postes, g, false);
    if (postes.length > 1) {
      const im = new THREE.InstancedMesh(CAIXA, T.trimM, postes.length - 1), o3 = new THREE.Object3D();
      for (let k = 0; k < postes.length - 1; k++) {
        const a = postes[k], b = postes[k + 1];
        o3.position.set((a.x + b.x) / 2, (a.y + b.y) / 2 + 1.08, (a.z + b.z) / 2); o3.lookAt(b.x, b.y + 1.08, b.z);
        o3.scale.set(0.3, 0.16, Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z) + 0.08); o3.updateMatrix(); im.setMatrixAt(k, o3.matrix);
      }
      im.frustumCulled = false; g.add(im);
    }
    if (tipo === 'desce') {                                                    // o vão no chão: parede curva de dentro e a parede do fim
      const pw = new THREE.Mesh(new THREE.CylinderGeometry(rin, rin, STAIR_H + 2, 24, 1, true, a0, RAMPA.volta), T.corrM.clone()); pw.material.side = THREE.DoubleSide; own.push(pw.material);
      pw.position.y = -(STAIR_H + 2) / 2; g.add(pw);
      const thf = a0 + RAMPA.volta, fim = new THREE.Mesh(new THREE.PlaneGeometry(W + 0.6, STAIR_H + 2), pw.material); fim.position.set(Math.sin(thf) * rc, -(STAIR_H + 2) / 2, Math.cos(thf) * rc); fim.rotation.y = thf - Math.PI / 2; g.add(fim);
    }
    // porta no fim da escadaria, DE FRENTE para quem vem (antes ficava de lado, presa na parede de fora):
    // moldura de pedra em arco ogival atravessando a escada, passagem escura e duas tochas
    const the = a0 + RAMPA.volta, ye = H, tx = Math.cos(the), tz = -Math.sin(the);      // (tx, tz) = sentido de quem anda na escada
    const rx = Math.sin(the), rz = Math.cos(the), cx = rx * rc, cz = rz * rc;
    const Wp = W + 0.2, moldura = portaGeo(Wp);
    const pm = new THREE.Mesh(moldura, T.colM); pm.position.set(cx + tx * 0.35, ye - 0.2, cz + tz * 0.35); pm.rotation.y = the + Math.PI / 2; pm.userData.guardada = true; g.add(pm);
    const dk = new THREE.Mesh(new THREE.PlaneGeometry(Wp, 7), T.darkM); dk.position.set(cx + tx * 0.9, ye + 3.3, cz + tz * 0.9); dk.rotation.y = the - Math.PI / 2; g.add(dk);
    const pt = new THREE.Mesh(new THREE.PlaneGeometry(Wp, Wp / 1.1), T.gateM); pt.position.set(cx + tx * 0.8, ye + Wp / 2.2, cz + tz * 0.8); pt.rotation.y = the - Math.PI / 2; g.add(pt);   // portão pintado (Gemini)
    for (const o of [-1, 1]) {                                                 // tochas dos dois lados da porta, do lado de quem chega
      const px = cx + rx * o * (Wp / 2 + 0.55) - tx * 0.3, pz = cz + rz * o * (Wp / 2 + 0.55) - tz * 0.3;
      const fl = new THREE.Sprite(new THREE.SpriteMaterial({ map: FIRE, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, color: T.fire[0] }));
      fl.position.set(px, ye + 4.4, pz); fl.scale.set(0.6, 1.1, 1); g.add(fl); fx.fires.push(fl);
      const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: BRILHO, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.3, color: T.glow[0] })); gl.position.copy(fl.position); gl.scale.setScalar(1.8); g.add(gl); fx.fires.push(gl);
    }
    // placa: o que tem do outro lado
    const c = document.createElement('canvas'); c.width = 256; c.height = 64; const x2 = c.getContext('2d'); x2.fillStyle = 'rgba(16,8,24,.85)'; x2.fillRect(0, 0, 256, 64); x2.strokeStyle = '#f2c86a'; x2.lineWidth = 3; x2.strokeRect(2, 2, 252, 60);
    x2.fillStyle = '#f2e0ff'; x2.font = 'bold 32px Georgia'; x2.textAlign = 'center';
    x2.fillText(f.ab ? (tipo === 'desce' ? (f.k + 1 === AB_N ? '↓ O FUNDO' : `↓ ${f.k + 2}º andar`) : (f.k === 0 ? '↑ Saída' : `↑ ${f.k}º andar`)) : tipo === 'sobe' ? (f.i + 1 === TOP ? '↑ TOPO' : `↑ ${f.i + 2}º andar`) : (f.i === 0 ? '↓ Saída' : `↓ ${f.i}º andar`), 128, 44);
    const txp = new THREE.CanvasTexture(c); own.push(txp); const pl = new THREE.Sprite(new THREE.SpriteMaterial({ map: txp, transparent: true, depthWrite: false })); own.push(pl.material);
    const pp = pontoRampa(f, tipo, 0.02); pl.position.set(pp.x - f.x, 3.2, pp.z - f.z); pl.scale.set(2.6, 0.65, 1); g.add(pl);
  }
  function buildFloor(f) {
    if (built && built.f === f) return;
    unbuild();
    const T = theme(f), own = [];
    const g = new THREE.Group(); g.position.set(f.x, f.y, f.z); scene.add(g);
    const top = f.i === TOP || f.fundo, fx = { f, runes: [], fires: [], embers: [], own, barrier: null }; FX[0] = fx;
    // chão: miolo inteiro + faixa da beira com o vão da escadaria que desce
    const rin = f.r - RAMPA.larg - 0.3;
    const miolo = new THREE.Mesh(new THREE.CylinderGeometry(rin, rin, 1.2, 64), [T.sideM, top ? T.topM : T.floorM, T.floorM]); miolo.position.y = -0.6; miolo.receiveShadow = true; g.add(miolo);
    const faixa = new THREE.Mesh(new THREE.RingGeometry(rin, f.r + 1, 72, 1, RAMPA.desce + RAMPA.volta - Math.PI / 2, TAU - RAMPA.volta).rotateX(-Math.PI / 2), top ? T.topM : T.floorM); faixa.receiveShadow = true; g.add(faixa);
    const am = (c, op) => { const m = add_(RUNE, c, { opacity: op }); own.push(m); return m; };
    const rn = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), am(top ? RED : T.rune, 0.75)); rn.scale.setScalar(rin * 1.6); rn.position.y = 0.03; g.add(rn); fx.runes.push(rn);
    const rn2 = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), am(top ? 0xff8a40 : T.rune2, 0.35)); rn2.scale.setScalar(rin * 0.7); rn2.position.y = 0.04; g.add(rn2); fx.runes.push(rn2);
    // paredes altas (descem até o fundo do vão), colunas, janelas acesas, estandartes e tochas
    const n = top ? 40 : 36, R = f.r + 0.6, hT = top ? 2.4 : 12, yB = top ? -0.5 : -STAIR_H - 2, paredes = [[], []], cols = [], capit = [];
    for (let k = 0; k < n; k++) {
      const a = k / n * TAU, sa = Math.sin(a), ca = Math.cos(a);
      paredes[k % 2].push({ x: sa * R, y: (hT + yB) / 2, z: ca * R, ry: a, sx: TAU * R / n + 0.15, sy: hT - yB, sz: 1.2 });
      if (top) continue;
      const a2 = a + Math.PI / n, cx = Math.sin(a2) * (R - 0.45), cz = Math.cos(a2) * (R - 0.45);
      if (k % 2 === 0) { cols.push({ x: cx, y: (hT + 0.6 + yB) / 2, z: cz, sx: 1, sy: hT + 0.6 - yB, sz: 1 }); capit.push({ x: cx, y: hT + 0.4, z: cz, sx: 1.5, sy: 0.45, sz: 1.5 }); }
      if (k % 3 === 0) { const w = janela3D(T.winM, 1.2, 2.4); w.position.set(sa * (R - 0.6), 9, ca * (R - 0.6)); w.rotation.y = a + Math.PI; g.add(w); }
      else if (k % 6 === 1) { const bn = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 3.05), T.banM); bn.position.set(sa * (R - 0.64), 9.2, ca * (R - 0.64)); bn.rotation.y = a + Math.PI; g.add(bn); }
      if (k % 4 === 0) {
        const tx = Math.sin(a2) * (R - 1.05), tz = Math.cos(a2) * (R - 1.05), ty = 4.2 + stairRise(f, f.x + tx, f.z + tz);
        const fl = new THREE.Sprite(new THREE.SpriteMaterial({ map: FIRE, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, color: T.fire[k % 2] })); fl.position.set(tx, ty, tz); fl.scale.set(0.8, 1.4, 1); g.add(fl); fx.fires.push(fl);
        const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: BRILHO, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.3, color: T.glow[k % 2] })); gl.position.set(tx, ty - 0.1, tz); gl.scale.setScalar(2.2); g.add(gl); fx.fires.push(gl);
      }
    }
    inst(CAIXA, T.wallM, paredes[0], g); inst(CAIXA, T.wallM2, paredes[1], g);
    // teto: laje reta de pedra, do mesmo material das paredes, com cornija na borda (antes era madeira com vigas; o topo continua aberto, é onde dorme o Kravenox)
    if (!top) {
      const tt = new THREE.Mesh(TETO, T.tetoM); tt.scale.setScalar(R + 0.7); tt.position.y = hT; g.add(tt);
      const corn = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.7, R + 0.2, 0.7, 64, 1, true), T.cornM || (T.cornM = Object.assign(T.trimM.clone(), { side: THREE.DoubleSide }))); corn.position.y = hT - 0.35; g.add(corn);
    }
    inst(new THREE.CylinderGeometry(0.55, 0.65, 1, 10), T.colM, cols, g); inst(CAIXA, T.trimM, capit, g, false);
    if (top) for (let k = 0; k < 8; k++) {
      const a = k / 8 * TAU + 0.2, sp = mesh(new THREE.ConeGeometry(1.2, 9, 6), T.spikeM, Math.sin(a) * (f.r + 1), 4, Math.cos(a) * (f.r + 1), g);
      sp.rotation.x = Math.cos(a) * 0.25; sp.rotation.z = -Math.sin(a) * 0.25;
    }
    // pilares do salão com cristais da ala
    if (!top) {
      const pil = [], bases = [], cris = [];
      for (let k = 0; k < 6; k++) {
        const a = k / 6 * TAU + Math.PI / 6, x = Math.sin(a) * rin * 0.62, z = Math.cos(a) * rin * 0.62;
        pil.push({ x, y: 4, z, sx: 1, sy: 8, sz: 1 }); bases.push({ x, y: 0.3, z, sx: 2.3, sy: 0.6, sz: 2.3 }, { x, y: 8.1, z, sx: 2.1, sy: 0.5, sz: 2.1 });
        for (let j = 0; j < 0; j++) { const ang = a + j * 2.1; cris.push({ x: x + Math.sin(ang) * 1.2, y: 0.5 + j * 0.15, z: z + Math.cos(ang) * 1.2, ry: ang, sx: 0.4 + j * 0.12, sy: 0.9 + j * 0.25, sz: 0.4 + j * 0.12 }); }
        if (!f.obs) addOb(f.x + x, f.z + z, 1.15);
      }
      inst(new THREE.CylinderGeometry(0.85, 1.0, 1, 12), T.colM, pil, g); inst(CAIXA, T.trimM, bases, g, false);
      for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + Math.PI / 6, rr = rin * 0.62 - 1.9, b = new THREE.Group(); b.position.set(Math.sin(a) * rr, 0, Math.cos(a) * rr); braseiro3D(b, 0.75); g.add(b); }   // braseiros pintados no lugar dos cristais
    }
    for (let k = 0; k < (top ? 22 : 14); k++) { const e = new THREE.Sprite(new THREE.SpriteMaterial({ map: BRILHO, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, color: T.ember[k % 3 ? 0 : 1] })); e.scale.setScalar(rand(0.15, 0.3)); e.userData = { a: rand(0, TAU), r: rand(2, rin - 1), y: rand(0, 8), v: rand(0.4, 1) }; g.add(e); fx.embers.push(e); }
    // escadarias laterais: a que sobe fica selada (barreira vermelha) até o andar ficar limpo
    // escadaria que AVANÇA (Torre: a que sobe; Abismo: a que desce) fica selada até o andar ficar limpo
    const av = avanca(f);
    if (f.ab || !top) escadaria(f, g, T, fx, 'sobe', own);
    if (!f.fundo) escadaria(f, g, T, fx, 'desce', own);
    if (!top) {
      const bm = add_(SWIRL, 0xff3a3a, { opacity: 0.6 }); own.push(bm);
      const pb = pontoRampa(f, av, 0.1), bar = new THREE.Mesh(new THREE.PlaneGeometry(RAMPA.larg + 0.8, 5), bm);
      bar.position.set(pb.x - f.x, 2.5 + 0.1 * (av === 'sobe' ? STAIR_H : -STAIR_H), pb.z - f.z); bar.rotation.y = pb.th + Math.PI / 2; g.add(bar); fx.barrier = bar;
      if (!(f.i === 0 || f.i === 100)) { const vt = av === 'sobe' ? 'desce' : 'sobe', pv = pontoRampa(f, vt, 0.1), b2 = new THREE.Mesh(new THREE.PlaneGeometry(RAMPA.larg + 0.8, 5), bm);
        b2.position.set(pv.x - f.x, 2.5 + 0.1 * (vt === 'sobe' ? STAIR_H : -STAIR_H), pv.z - f.z); b2.rotation.y = pv.th + Math.PI / 2; g.add(b2); fx.barrier2 = b2; }
    }
    f.obs = true;
    // número do andar no alto da parede
    const c = document.createElement('canvas'); c.width = 256; c.height = 96; const x2 = c.getContext('2d'); x2.fillStyle = 'rgba(16,8,24,.8)'; x2.fillRect(0, 0, 256, 96); x2.strokeStyle = '#' + new THREE.Color(T.rune).getHexString(); x2.lineWidth = 5; x2.strokeRect(3, 3, 250, 90);
    x2.fillStyle = '#f2e0ff'; x2.font = 'bold 50px Georgia'; x2.textAlign = 'center'; x2.fillText(f.fundo ? 'FUNDO' : f.ab ? `${f.k + 1}º ↓` : top ? 'TOPO' : `${f.i + 1}º`, 128, 66);
    const tx = new THREE.CanvasTexture(c), sm = new THREE.SpriteMaterial({ map: tx, transparent: true, depthWrite: false }); own.push(tx);
    const sign = new THREE.Sprite(sm); sign.scale.set(3.4, 1.25, 1); sign.position.set(0, top ? 5 : 12.5, top ? f.r - 1 : -f.r + 0.5); g.add(sign);
    built = { f, g, own };
    try { renderer.compile(scene, camera); } catch (e) { }                   // prepara tudo agora, com a tela ainda escura (sem travão depois)
  }
  function animFloor(dt) {
    const fx = FX[0]; if (!fx) return;
    fx.runes.forEach((r, k) => { r.rotation.y += dt * (k % 2 ? -0.6 : 0.35); });
    fx.fires.forEach((s2, k) => { if (k % 2 === 0) s2.scale.set(0.75 + Math.sin(time * 13 + k) * 0.08, 1.35 + Math.sin(time * 9 + k * 2) * 0.18, 1); else s2.material.opacity = 0.24 + Math.sin(time * 7 + k) * 0.05; });
    for (const e of fx.embers) { const u = e.userData; u.y += u.v * dt; u.a += dt * 0.2; if (u.y > 9) u.y = 0; e.position.set(Math.sin(u.a) * u.r, u.y, Math.cos(u.a) * u.r); e.material.opacity = Math.min(1, u.y) * (1 - u.y / 9); }
    if (fx.barrier2) fx.barrier2.visible = !opened[fx.f.i];
    if (fx.barrier) { fx.barrier.visible = !opened[fx.f.i]; fx.barrier.material.rotation = time; fx.barrier.material.opacity = 0.45 + Math.sin(time * 4) * 0.15; }
  }

  // Kravenox adormecido no topo (quando não é o horário do evento)
  const roof = FLOORS[TOP];
  const sleeper = new THREE.Group(); scene.add(sleeper);
  let sleeperR = null;
  function buildSleeper() {
    const r = { g: sleeper, mats: [] };
    /* 🤫 o Primeiro Silêncio paira quieto no topo até sábado às 20h */
    silencioModel(r, c => { const m = new THREE.MeshLambertMaterial({ color: c }); r.mats.push(m); return m; });
    sleeper.position.set(roof.x, roof.y, roof.z - 6); sleeper.rotation.y = 0;
    sleeperR = r;
  }

  // ---------------- monstros dos andares
  // nível sobe do 18 (1º andar) ao 58 (30º); a cada 5 andares um Guardião; no 10º, 20º e 30º um chefe de verdade
  /* do 31º ao 90º (Rone 06/12): o nível continua subindo até ~151 */
  const lvOf = i => i >= 100 ? 60 + Math.round(Math.min(29, i - 100) * 40 / 29) : i < 30 ? 18 + Math.round(i * 40 / 29) : 58 + Math.round((i - 29) * 1.55);
  /* vida extra (Rone 06/12: "a partir do 30 começa os 4x vida e assim por diante"): 31º–40º 4x, 41º–50º 5x ... 81º–90º 9x */
  const vidaX = i => i >= 100 || i < 30 ? 1 : 4 + Math.floor((i - 30) / 10);
  /* curva lisa do 31º ao 90º (Rone 08/12: "regulou o XP e a dificuldade?"). Antes a vida pulava 11x do 30º para o 31º, subia e descia
     conforme o bicho, e o XP passava de 3x o das Catacumbas do mesmo nível. Agora tudo cresce um pouco a cada andar, a partir do 30º:
     vida x1,09, ataque x1,045 e XP x1,06 por andar (no 63º, Nv ~110: vida ~110 mil, ataque ~800, XP ~45 mil, como nas Catacumbas) */
  const curva = i => { const n = i - 29; return { hp: Math.round(6300 * Math.pow(1.09, n)), atk: Math.round(180 * Math.pow(1.045, n)), xp: Math.round(6200 * Math.pow(1.06, n)) }; };
  const alto = i => i >= 30 && i < 100;
  const avanca = f => f.ab ? 'desce' : 'sobe';                      // a escadaria que leva adiante
  function waveOf(i) {
    if (i >= 100) { const k = i - 100, pool = k < 10 ? ['larvaAntiga', 'raizOssuda', 'larvaCristal', 'memoria'] : k < 20 ? ['maoPalida', 'sombraVale', 'guardaOssos', 'damaSemOlhos'] : ['larvaAbismo', 'ecoCidade', 'sentinelaSubmersa', 'cristalVivo'];
      return Array.from({ length: Math.min(22, 14 + Math.floor(k / 3)) }, (_, j) => pool[(j * 7 + k) % pool.length]); }
    const pool = i < 4 ? ['larva', 'verme'] : i < 10 ? ['larva', 'verme', 'esfera'] : i < 20 ? ['verme', 'esfera', 'sentinela', 'larva'] : i < 30 ? ['sentinela', 'esfera', 'sentinela', 'verme']
      : i < 50 ? ['sentinela', 'maoPalida', 'guardaOssos', 'esfera'] : i < 70 ? ['sombraVale', 'damaSemOlhos', 'sentinelaSubmersa', 'guardaOssos'] : ['larvaAbismo', 'cristalVivo', 'ecoCidade', 'sentinelaSubmersa'];
    const n = Math.min(i < 30 ? 18 : 20, 10 + Math.floor(i / 2));
    return Array.from({ length: n }, (_, k) => pool[(k * 7 + i) % pool.length]);
  }
  const GUARD_AB = { 4: 'Escavador de Pedra', 9: 'Mãe das Larvas Rubras', 14: 'Devorador Ácido', 19: 'Serpente das Profundezas', 24: 'Boca do Vazio', 29: 'Guardião do Ninho' };
  const guardOf = i => i >= 100 ? GUARD_AB[i - 100] : GUARD[i];
  const GUARD = { 4: 'Guardião do Portão', 9: 'Carcereiro do Cisma', 14: 'Guardião das Brasas', 19: 'Arauto do Soberano', 24: 'Guardião do Gelo Vazio', 29: 'Carrasco do Cisma',
    /* do 35º ao 90º: criados para o jogo, não estão no livro */
    34: 'Vigia Sem Voz', 39: 'Senhor dos Ecos Partidos', 44: 'Guardião da Cinza Fria', 49: 'Coração de Sentinela', 54: 'Tecelã de Sombras', 59: 'Rei dos Ossos Calados',
    64: 'Olho que Não Pisca', 69: 'Arauto do Silêncio', 74: 'Guardião do Último Som', 79: 'Boca Costurada', 84: 'Sombra Antes da Luz', 89: 'Mão do Primeiro Silêncio' };
  const RESPAWN = 90;                          // segundos até o andar se encher de novo
  let cur = -1, clearedAt = {}, leaveT = 0, lastCount = -1, portaArmada = true, crateraArmada = true;
  function clearFloorMobs() {                                       // os compartilhados continuam no servidor: quem voltar pede de novo
    const sai = m => m.towerFloor !== undefined;
    for (const m of mobs.filter(sai)) { m.dead = true; scene.remove(m.model.g); m.lab.remove(); }
    mobs = mobs.filter(m => !sai(m));
  }
  // XP igual ao de um monstro comum dos mapas do mesmo nível (ideia do Ludi: antes rendia quase o dobro e subia nível rápido demais),
  // inclusive para os Guardiões de cada 5 andares
  const XPC = Object.values(MOBDEF).filter(d => !d.boss && !d.mini && !d.world && d.xp > 0).map(d => [d.lv, d.xp]).sort((a, b) => a[0] - b[0]);
  function xpCampo(L) {
    const n = XPC.length; if (L <= XPC[0][0]) return XPC[0][1];
    if (L >= XPC[n - 1][0]) return Math.round(XPC[n - 1][1] * Math.pow(L / XPC[n - 1][0], 2.3));
    let i = 0; while (XPC[i + 1][0] < L) i++; const [l0, x0] = XPC[i], [l1, x1] = XPC[i + 1];
    return Math.round(l1 === l0 ? Math.max(x0, x1) : x0 + (x1 - x0) * (L - l0) / (l1 - l0));
  }
  function scaleMob(m, L, k) {
    const d0 = m.d, kf = L / d0.lv;
    m.d = { ...d0, lv: L, hp: Math.round(d0.hp * Math.pow(kf, 1.7) * 1.4 * k), atk: Math.round(d0.atk * kf * 1.2 * Math.sqrt(k)), def: Math.round(d0.def * kf), xp: xpCampo(L), zeny: [Math.round(d0.zeny[0] * kf * k), Math.round(d0.zeny[1] * kf * 1.3 * k)], aggro: Math.max(d0.aggro, 18) };
    m.hp = m.maxHp = m.d.hp; const sm = m.lab.querySelector('small'); if (sm) sm.textContent = 'Nv ' + L;
  }
  // ---------------- 🌍 Torre e Abismo compartilhados (pedido do Rone: "o mundo é o mesmo", "é feito pra jogar junto")
  // Os monstros do andar vão para o servidor com um nome igual para todos (dg:torre:*:<andar>-<tempo>:<n>): todo mundo
  // que está no mesmo andar vê e bate nos MESMOS bichos, com grupo ou sem. Quem chega pede ao servidor os que já estão lá.
  const online = () => typeof Net !== 'undefined' && Net.connected && typeof Partilha !== 'undefined';
  let espera = 0;                                                    // esperando o servidor dizer quem já está no andar
  function criarUm(i, k, x, z) {                                     // k = posição na onda, ou 'g' para o Guardião
    const f = FL(i), kk = i >= 100 ? i - 100 : i;
    if (k !== 'g') {
      const type = waveOf(i)[k]; if (!type) return null;
      const m = spawnMob(type, null, { x, z });
      m.towerFloor = i; m.noRespawn = true; scaleMob(m, lvOf(i), f.ab ? 2.8 : 1);
      if (alto(i)) { const c = curva(i), v = 0.9 + ((type.length * 7) % 5) * 0.05; m.hp = m.maxHp = m.d.hp = Math.round(c.hp * v); m.d.atk = Math.round(c.atk * (2 - v)); m.d.xp = Math.round(c.xp * v); }   /* v: cada bicho um pouco diferente (0,9 a 1,1), quem tem mais vida bate um pouco menos */   /* mais vida, um pouco mais de XP */   // Abismo: bem pior que a Torre (vida x2,8, ataque x1,7)
      if (f.ab) m.d.perfura = 0.55;                                    // e o golpe atravessa mais a defesa
      // materiais do Despertar ★ e do refino: a Torre e o Abismo sempre valem a pena, mesmo para quem já tem tudo
      if (f.ab) m.d.drops = [...m.d.drops, ['frag_cisma', 0.12], ['nucleo_abismo', 0.025], ['minerio', 0.12], ['tempera', 0.12]];
      else if (kk >= 15) m.d.drops = [...m.d.drops, ['frag_cisma', 0.05], ['minerio', 0.06], ['tempera', 0.06]];
      return m;
    }
    const big = kk % 10 === 9;
    const GN = guardOf(i), m = spawnMob(f.ab ? 'verme' : 'guardiao', null, { x, z });   // guarda a escadaria que sobe
    m.towerFloor = i; m.noRespawn = true; m.towerGuard = true; scaleMob(m, lvOf(i) + 3, big ? 1.6 : 0.9);
    m.d.name = GN; m.d.mini = true; m.d.respawn = 1e9; m.hp = m.maxHp = m.d.hp = Math.round(14000 * Math.pow(m.d.lv / 22, 1.5) * (big ? 1.5 : 0.8) * (f.ab ? 3 : 1) * vidaX(i));
    if (alto(i)) { const cv = curva(i); m.hp = m.maxHp = m.d.hp = Math.round(cv.hp * (big ? 4 : 3)); m.d.atk = Math.round(cv.atk * (big ? 1.6 : 1.3)); m.d.xp = Math.round(cv.xp * (big ? 8 : 4)); }   /* guardião: 3 a 4 vezes a vida do bicho do andar e 4 a 8 vezes o XP */
    if (f.ab) { m.d.atk = Math.round(m.d.atk * 2.6); m.d.perfura = 0.6; }   // antes batia mais fraco que os monstros comuns do andar
    m.d.drops = [...m.d.drops, ['essencia', 1], ...(f.ab ? [['presa_verme', 1], ...(big ? [['lamina_verme', 0.15], ['couraca_verme', 0.15], ['anel_ninho', 0.1]] : [['couraca_verme', 0.06]])] : []), ...(f.ab ? [] : big ? [['arma_cisma', 0.25], ['manto_cisma', 0.2], ['coroa_espinhos', 0.2], ['garras_cisma', 0.2], ['passos_cisma', 0.2], ['anel_kravenox', 0.12], ['marca', 0.1]] : [['arm_negra', 0.2], ['couraca_sentinela', 0.2], ['arma_essencia', 0.2]])];
    const vezes = (id, n) => Array.from({ length: n }, () => [id, 1]);
    m.d.drops = [...m.d.drops, ...vezes('frag_cisma', f.ab ? (big ? 10 : 6) : (big ? 6 : 3)), ...(f.ab ? vezes('nucleo_abismo', big ? 4 : 2) : []), ...vezes('minerio', big ? 4 : 2), ...vezes('tempera', big ? 4 : 2), ['selo_forja', f.ab ? (big ? 0.5 : 0.3) : (big ? 0.25 : 0.1)]];
    const sp = m.lab.querySelector('span'); if (sp) sp.innerHTML = `${GN} <small>Nv ${m.d.lv}</small>`;
    m.model.g.scale.multiplyScalar(big ? 1.5 : 1.2);
    return m;
  }
  // onde cada um nasce (igual em todos os jogos do grupo)
  function lugares(i) {
    const f = FL(i), list = waveOf(i), out = list.map((_, k) => { const rin = f.r - RAMPA.larg - 0.3, a = (k / list.length) * TAU + i * 0.7, r = rin * (0.25 + (k % 3) * 0.22); return { k, x: f.x + Math.sin(a) * r, z: f.z + Math.cos(a) * r }; });
    if (guardOf(i)) { const pg = pontoRampa(f, avanca(f), 0); out.push({ k: 'g', x: f.x + (pg.x - f.x) * 0.55, z: f.z + (pg.z - f.z) * 0.55 }); }
    return out;
  }
  function criarOnda(i) {
    if (!online()) { for (const L of lugares(i)) criarUm(i, L.k, L.x, L.z); return; }
    const pref = `dg:torre:*:${i}-${Math.floor(Date.now() / 20000).toString(36)}`   /* cada onda com nome próprio (de 2 min passou a 20 s: o andar renasce em 90 s e a onda nova pegava o nome da velha, com a vida velha do servidor) */, ja = new Set(mobs.map(m => m.nid)), novos = [];
    for (const L of lugares(i)) {
      const id = `${pref}:${L.k}`; if (ja.has(id)) continue;            // outro jogador criou no mesmo instante: o servidor fica com um só
      const m = criarUm(i, L.k, L.x, L.z); if (!m) continue; m.nid = id; m.dg = pref; m.dono = Net.me; m.nx = m.x; m.nz = m.z; novos.push(m);
    }
    for (let j = 0; j < novos.length; j += 100) Net.send({ t: 'semente+', l: novos.slice(j, j + 100).map(m => ({ id: m.nid, type: m.type, max: m.maxHp, hp: m.hp, resp: 3600, x: +m.x.toFixed(2), z: +m.z.toFixed(2) })) });
  }
  const vivosNo = i => mobs.some(m => m.towerFloor === i && !m.dead);
  function spawnFloor(i, renasce) {
    if (i === TOP || i === AB_FUNDO) return;
    const recente = clearedAt[i] && time - clearedAt[i] < RESPAWN;
    if (!online()) { if (recente) return; criarOnda(i); clearedAt[i] = 0; return; }
    // pergunta ao servidor quem já está no andar; se ninguém (e o andar não foi limpo agorinha), cria a onda para todos
    Net.send({ t: 'dgver', pref: `dg:torre:*:${i}-` }); espera = time + 2; const ii = i;
    setTimeout(() => { if (cur !== ii) return; espera = 0; if (vivosNo(ii)) { clearedAt[ii] = 0; return; } if (recente && !renasce) return; criarOnda(ii); clearedAt[ii] = 0; }, 1300);
  }
  // monstro do andar que nasceu no jogo de outro jogador (chega pelo servidor): só cria se eu estou nesse andar
  function criarRemoto(o) {
    const p = String(o.id).split(':'); if (p[1] !== 'torre') return null;
    const i = parseInt(p[3], 10), k = p[4] === 'g' ? 'g' : +p[4]; if (!(i >= 0) || !FL(i) || i !== cur) return null;
    const m = criarUm(i, k, o.x, o.z); if (!m) return null;
    m.nid = o.id; m.dg = p.slice(0, 4).join(':'); m.dono = o.dono; m.nx = o.x; m.nz = o.z; m.hp = Math.min(m.maxHp, o.hp ?? m.maxHp);
    return m;
  }
  // presença: em que andar estou e quais o grupo já pode atravessar
  const pres = () => ({});
  const fade = (() => { const d = document.createElement('div'); d.id = 'tfade'; document.body.appendChild(d); return d; })();
  function blackout() { fade.style.transition = 'none'; fade.style.opacity = 1; void fade.offsetWidth; fade.style.transition = 'opacity .6s'; requestAnimationFrame(() => requestAnimationFrame(() => { fade.style.opacity = 0; })); }
  // ponto de retorno: depois de vencer o chefe do 10º/20º andar, a entrada deixa começar do 11º/21º
  function enterFromDoor() {
    const cp = P.towerCp || 0, sac = (P.graves || []).filter(gv => gv.andar != null && gv.andar < 100).pop();
    if (!cp && !sac) { enter(0); return; }
    const opts = [{ label: '🗼 1º andar', fn: () => enter(0) }];
    if (sac) opts.unshift({ label: `🎒 Voltar até a sua sacola (${sac.andar === TOP ? 'topo' : sac.andar + 1 + 'º andar'})`, fn: () => { enter(sac.andar); log('🎒 Sua sacola está neste andar, onde você caiu. Cuidado: os monstros voltaram.', 'gold'); } });
    for (const c of [10, 20, 30, 40, 50, 60, 70, 80]) if (cp >= c) opts.push({ label: `🗼 ${c + 1}º andar (ponto de retorno)`, fn: () => enter(c) });
    opts.push({ label: 'Agora não', fn: () => { } });
    dialog('🗼 Torre do Cisma', 'São <b>90 andares</b> e o topo, onde desce o <b>Primeiro Silêncio</b>. A cada 10 andares vencidos você ganha um ponto de retorno.<br>Por onde você quer começar a subida?', opts);
  }
  function enterFromCrater() {
    if (P.lv < 58) { log('🕳️ Um calor podre sobe da Cratera. <b>O Abismo do Cisma é para o nível 60</b> (a partir do 58).', 'bad'); P.z = LAIR.z + 6; return; }
    const cp = P.abismoCp || 0, sac = (P.graves || []).filter(gv => gv.andar >= 100).pop();
    const opts = [{ label: '🕳️ 1º andar do Abismo', fn: () => enter(100) }];
    if (sac) opts.unshift({ label: `🎒 Voltar até a sua sacola (${sac.andar === AB_FUNDO ? 'Fundo' : sac.andar - 99 + 'º andar'})`, fn: () => { enter(sac.andar); log('🎒 Sua sacola está neste andar, onde você caiu. Cuidado: os monstros voltaram.', 'gold'); } });
    for (const c of [10, 20]) if (cp >= c) opts.push({ label: `🕳️ ${c + 1}º andar (ponto de retorno)`, fn: () => enter(100 + c) });
    opts.push({ label: 'Agora não', fn: () => { P.z = LAIR.z + 6; } });
    dialog('🕳️ Abismo do Cisma', 'A Torre sobe para o céu; o Abismo desce para dentro da terra. São <b>30 andares</b> (monstros nível 60 a 100) até o <b>Fundo</b>, o ninho do <b>Verme Colossal</b>.<br>Por onde você quer começar a descida?', opts);
  }
  function enter(i, fromAbove) {
    // 🏆 ranking: Torre do 1º andar ao topo, Abismo do 1º andar ao Fundo (começar do meio, pelo ponto de retorno, não conta)
    if (typeof Ranking !== 'undefined') {
      if (i < 0 || i === 99) Ranking.cancelar();
      else if (cur < 0 && i === 0) Ranking.comecar('torre');
      else if (cur < 0 && i === 100) Ranking.comecar('abismo');
      else if (cur < 0) Ranking.cancelar();
      else if (i === TOP) Ranking.terminar('torre');
      else if (i === AB_FUNDO) Ranking.terminar('abismo');
    }
    clearFloorMobs();
    if (i === 99) {                                                    // sai do Abismo pela Cratera
      cur = -1; unbuild(); P.x = LAIR.x; P.z = LAIR.z + 7; P.y = groundY(P.x, P.z); P.face = 0; camS.yaw = Math.PI; crateraArmada = false; blackout();
      log('Você subiu de volta para a <b>Cratera do Cisma</b>.', 'sys'); return;
    }
    if (i < 0) {                                                       // sai da torre
      cur = -1; unbuild(); P.x = DOOR.x; P.z = DOOR.z + 6; P.y = groundY(P.x, P.z); P.face = 0; camS.yaw = Math.PI; portaArmada = false; blackout();   // sai bem à frente do portal
      log('Você saiu da Torre do Cisma.', 'sys'); return;
    }
    cur = i; const f = FL(i); buildFloor(f);
    if (fromAbove) opened[i] = true;                                    // quem volta já passou por aqui: a escadaria fica aberta
    // avançou: chega no começo da escadaria de volta (no chão do andar novo); voltou: chega no fim da que avança
    const av = avanca(f), volta = av === 'sobe' ? 'desce' : 'sobe';
    // avançando, chega no chão ao lado do pé da escadaria de volta, fora dela: ela fica selada até limpar o andar,
    // e chegar em cima do trecho selado deixava a pessoa presa na escada (bug do Ludi no Abismo)
    let pc = fromAbove ? pontoRampa(f, av, 0.9) : pontoRampa(f, volta, 0.06);
    if (!fromAbove) { const rr = f.r - RAMPA.larg - 1.6, a0 = Math.atan2(pc.x - f.x, pc.z - f.z); pc = { x: f.x + Math.sin(a0) * rr, z: f.z + Math.cos(a0) * rr }; }
    P.x = pc.x; P.z = pc.z; P.face = Math.atan2(f.x - P.x, f.z - P.z);
    P.y = groundY(P.x, P.z); camS.yaw = P.face + Math.PI; camS.x = P.x; camS.z = P.z; camS.y = P.y; camS.pitch = Math.max(camS.pitch, 0.42);
    // a chegada é colada na parede: com a câmera atrás do herói ela batia na parede e ficava grudada nele
    // (aparecia o Kravenox gigante na tela). Gira a câmera para o lado de dentro do andar até caber inteira.
    { const D = Math.max(6, camS.dist || 9), base = camS.yaw;
      for (const off of [0, 0.35, -0.35, 0.7, -0.7, 1.05, -1.05, 1.4, -1.4, 1.75, -1.75, 2.1, -2.1, 2.6, -2.6, Math.PI]) {
        const y = base + off, cx = P.x + Math.sin(y) * Math.cos(camS.pitch) * D, cz = P.z + Math.cos(y) * Math.cos(camS.pitch) * D;
        if (Math.hypot(cx - f.x, cz - f.z) < f.r - 1.5) { camS.yaw = y; break; } } }
    camS.cur = camS.dist || 9;
    P.protT = time + 3;                                                 // 3 s sem apanhar ao chegar (dá para se situar)
    if (i === TOP || i === AB_FUNDO) { camS.dist = Math.max(camS.dist, 24); camS.pitch = Math.max(camS.pitch, 0.32); }
    blackout();
    if (f.ab) {
      const k = i - 100;
      if ((k === 10 || k === 20) && (P.abismoCp || 0) < k) { P.abismoCp = k; log(`📍 <b>Ponto de retorno</b> liberado: a Cratera agora deixa começar no <b>${k + 1}º andar do Abismo</b>.`, 'gold'); }
      if (k > (P.abismoBest || 0)) P.abismoBest = k;
      banner(f.fundo ? 'O FUNDO DO ABISMO' : `${k + 1}º ANDAR DO ABISMO`);
      if (k === 0 && !fromAbove) log('⚔️ <b>O Abismo, como a Torre, é zona de guerra:</b> PvP livre (menos com a sua guilda).', 'bad');
      spawnFloor(i);
      if (f.fundo) log(typeof Verme !== 'undefined' ? Verme.msgFundo() : '🐛 O ninho do Verme Colossal.', 'gold');
      else log(`🕳️ Abismo do Cisma — <b>${k + 1}º andar</b> (monstros nível ${lvOf(i)}).${guardOf(i) ? ` ☠ <b>${guardOf(i)}</b> guarda a escadaria!` : ''} Derrote todos para abrir a escadaria que desce.`, guardOf(i) ? 'bad' : 'sys');
      lastCount = -1; return;
    }
    if (i % 10 === 0 && i > 0 && i < TOP) if ((P.towerCp || 0) < i) { P.towerCp = i; log(`📍 <b>Ponto de retorno</b> liberado: a entrada da Torre agora deixa começar no <b>${i + 1}º andar</b>.`, 'gold'); }
    if (i > (P.towerBest || 0)) P.towerBest = i;
    banner(i === TOP ? 'TOPO DA TORRE' : `${i + 1}º ANDAR`);
    if (i === 0 && !fromAbove) log('⚔️ <b>A Torre é zona de guerra:</b> aqui o PvP é livre e qualquer jogador pode atacar você, menos quem é da sua guilda. Matar aqui não deixa o nome vermelho.', 'bad');
    spawnFloor(i);
    if (i === TOP) log(Kvx.active ? '🤫 <b>O Primeiro Silêncio está aqui!</b> Quebre o Silêncio!' : '🤫 O <b>Primeiro Silêncio</b> paira aqui em cima, imóvel... Ele desce todo <b>sábado às 20h</b> e fica <b>6 horas</b> (até as 2h de domingo).', Kvx.active ? 'bad' : 'gold');
    else log(`🗼 Torre do Cisma — <b>${i + 1}º andar</b> (monstros nível ${lvOf(i)}).${GUARD[i] ? ` ☠ <b>${GUARD[i]}</b> guarda a escadaria!` : ''} Derrote todos para abrir a escadaria que sobe pela paredee.`, GUARD[i] ? 'bad' : 'sys');
    lastCount = -1;
  }
  // andar ainda com monstros: as DUAS escadas ficam trancadas (antes dava para fugir para o andar de trás e voltar, e ficava fácil)
  // só a saída do 1º andar continua livre (para ninguém ficar preso lá dentro)
  function selada(f, x, z) {
    if (f.casa || f.mina || f.i === TOP || f.fundo || opened[f.i]) return false; const r = rampa(f, x, z); if (!r || r.p >= 0.16) return false;
    if (r.tipo === avanca(f)) return true;
    return !(f.i === 0 || f.i === 100);
  }
  function corridor() { return false; }

  function update(dt) {
    BOCA.disco.rotation.y -= dt * 0.8; BOCA.brilho.material.opacity = 0.45 + Math.sin(time * 2.2) * 0.15;
    beacon.rotation.y += dt; beacon.position.y = ty + 4 + Math.sin(time * 2) * 0.4;
    NEVOA.offset.set(time * 0.03, time * 0.08); doorGlow.material.opacity = 0.4 + Math.sin(time * 2) * 0.1; selo.rotation.z = time * 0.25; selo.material.opacity = 0.85 + Math.sin(time * 3) * 0.15;     // névoa da passagem se mexendo devagar
    for (const f of fires) f.scale.set(1.1 + Math.sin(time * 11 + f.position.x) * 0.08, 1.9 + Math.sin(time * 8 + f.position.x) * 0.2, 1);
    for (const sp of faiscas) { const u = sp.userData; u.t = (u.t + u.v * 0.016) % 1; sp.position.set(u.x + Math.sin(u.t * 9 + u.x) * 0.25, 0.3 + u.t * 7.2, dz - 0.4); sp.material.opacity = Math.sin(u.t * Math.PI); }
    if (!sleeperR && typeof silencioModel === 'function' && running) buildSleeper();
    sleeper.visible = !Kvx.active && cur === TOP;
    if (sleeperR && sleeper.visible) sleeperR.anim({ moving: false, roar: 0, enraged: false, sleeping: true }, time);
    leaveT -= dt;
    if (P.dead || leaveT > 0) return;
    // o portal só funciona de novo depois que a pessoa se afasta dele (senão quem acabou de sair entra sozinho)
    const dPorta = Math.hypot(P.x - DOOR.x, P.z - DOOR.z);
    if (!inTower(P.z) && !portaArmada && dPorta > 5) portaArmada = true;
    if (!portalTravado() && !inTower(P.z) && portaArmada && dPorta < 3.2) { leaveT = 2.5; portaArmada = false; P.z = DOOR.z + 4; enterFromDoor(); return; }
    // a boca do Abismo, no meio da Cratera do Cisma
    const dCrat = Math.hypot(P.x - LAIR.x, P.z - LAIR.z);
    if (!inTower(P.z) && !crateraArmada && dCrat > 6) crateraArmada = true;
    if (!portalTravado() && !inTower(P.z) && crateraArmada && dCrat < 2.8) { leaveT = 2.5; crateraArmada = false; enterFromCrater(); return; }
    if (!inTower(P.z)) { placaSaida.visible = false; if (cur !== -1) { cur = -1; clearFloorMobs(); unbuild(); } return; }
    const f = floorAt(P.x, P.z); if (!f || f.casa || f.mina) return;
    if (f.i !== cur) { cur = f.i; buildFloor(f); }                  // asa de mosca / volta de outro jeito
    animFloor(dt); marcarSaida();
    // escadaria norte: abre quando o andar está limpo e fica aberta
    const left = mobs.filter(m => m.towerFloor === cur).length;
    if (cur !== TOP && cur !== AB_FUNDO && time >= espera) {
      if (left === 0 && !clearedAt[cur]) clearedAt[cur] = time;
      if (left === 0 && clearedAt[cur] && time - clearedAt[cur] > RESPAWN && Math.hypot(P.x - f.x, P.z - f.z) < f.r) { spawnFloor(cur, true); log('👁️ Mais criaturas da Essência surgiram neste andar.', 'bad'); }
      if (left === 0 && !opened[cur]) { opened[cur] = true; Audio8.sfx('level'); log(f.ab ? `✨ Andar limpo! A escadaria para o <b>${cur + 1 === AB_FUNDO ? 'Fundo' : (cur - 98) + 'º andar'}</b> do Abismo se abriu (a que desce pelo vão).` : `✨ Andar limpo! A escadaria para o <b>${cur + 1 === TOP ? 'topo' : (cur + 2) + 'º andar'}</b> se abriu (a que sobe pela parede).`, 'gold'); }
      const pe = pontoRampa(f, avanca(f), 0.08);
      const pv = pontoRampa(f, avanca(f) === 'sobe' ? 'desce' : 'sobe', 0.08), naVolta = !(cur === 0 || cur === 100) && Math.hypot(P.x - pv.x, P.z - pv.z) < 4;
      if (!opened[cur] && (Math.hypot(P.x - pe.x, P.z - pe.z) < 4 || naVolta) && left !== lastCount) { lastCount = left; log(`As escadarias estão seladas (as duas). Faltam <b>${left}</b> inimigos neste andar.`, 'bad'); }
    }
    const rp = rampa(f, P.x, P.z);                                       // chegou no fim de uma escadaria: troca de andar
    if (rp && rp.p > 0.97) { leaveT = 1; const fwd = rp.tipo === avanca(f); enter(fwd ? cur + 1 : cur - 1, !fwd); }
  }
  // 🚪 saída do 1º andar bem à mostra (o Balhulk ficou preso: "não tem saída"): placa em cima da escadaria que desce
  // e um botão "Sair da Torre" perto dela (pergunta antes de sair)
  const placaSaida = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 96; const x = c.getContext('2d'); x.fillStyle = 'rgba(20,60,30,.9)'; x.fillRect(0, 0, 256, 96); x.strokeStyle = '#8affb0'; x.lineWidth = 6; x.strokeRect(3, 3, 250, 90);
    x.fillStyle = '#d8ffe0'; x.font = 'bold 50px Georgia'; x.textAlign = 'center'; x.fillText('⬇ SAÍDA', 128, 66);
    const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false, toneMapped: false })); sp.scale.set(3.2, 1.2, 1); sp.visible = false; scene.add(sp); return sp; })();
  function marcarSaida() {
    const f = cur >= 0 ? FL(cur) : null, ok = f && (cur === 0 || cur === 100);
    placaSaida.visible = !!ok; if (!ok) return;
    const p = pontoRampa(f, avanca(f) === 'sobe' ? 'desce' : 'sobe', 0.2); placaSaida.position.set(p.x, (p.y != null ? p.y : groundY(p.x, p.z)) + 3.2, p.z);
    placaSaida.material.opacity = 0.75 + Math.sin(time * 4) * 0.25;
  }
  // o botão só aparece PERTO da placa de saída e pergunta antes (a Lady Ingrid tocava no 💬 no meio do andar e saía sem querer)
  function nearest() {
    if (cur !== 0 && cur !== 100) return null;
    const f = FL(cur); if (!f) return null;
    const p = pontoRampa(f, avanca(f) === 'sobe' ? 'desce' : 'sobe', 0.2); if (Math.hypot(p.x - P.x, p.z - P.z) > 5) return null;
    const fora = cur === 0 ? 'Sair da Torre' : 'Voltar para a Cratera', ir = cur === 0 ? -1 : 99;
    return { label: '🚪 ' + fora, fn: () => dialog('🚪 ' + fora, cur === 0 ? 'Quer mesmo <b>sair da Torre</b>?' : 'Quer mesmo <b>voltar para a Cratera</b>?', [{ label: '✅ Sim, sair', fn: () => enter(ir) }, { label: 'Ficar' }]) };
  }
  function minimap(g) {
    const W = g.canvas.width, H = g.canvas.height, x0 = W / 2 - 42, bw = 84 / (TOP + 1);
    if (cur >= 100) {                                                   // Abismo: barras que descem
      const k = cur - 100; g.fillStyle = '#140a08'; g.fillRect(0, 0, W, H); g.textAlign = 'center'; g.fillStyle = '#ff9050'; g.font = 'bold 12px Georgia'; g.fillText('Abismo do Cisma', W / 2, H / 2 - 26);
      for (let j = 0; j <= AB_N; j++) { g.globalAlpha = j === k ? 1 : j < k ? 0.6 : 0.25; g.fillStyle = j === AB_N ? '#ff3a3a' : ['#ff6020', '#70e040', '#b050ff'][Math.floor(j / 10)]; const h = 6 + j * 0.8; g.fillRect(x0 + j * bw, H / 2 - 18, Math.max(1, bw - 0.6), h); }
      g.globalAlpha = 1; g.fillStyle = '#ece6f6'; g.font = 'bold 13px sans-serif'; g.fillText(k === AB_N ? 'O Fundo' : `${k + 1}º andar`, W / 2, H / 2 + 28);
      g.fillStyle = '#d0a890'; g.font = '11px sans-serif'; if (k < AB_N) g.fillText(`monstros Nv ${lvOf(cur)}`, W / 2, H / 2 + 41); g.textAlign = 'left'; return;
    }
    g.fillStyle = '#1a1020'; g.fillRect(0, 0, W, H);
    g.textAlign = 'center'; g.fillStyle = '#f2c86a'; g.font = 'bold 12px Georgia';
    g.fillText('Torre do Cisma', W / 2, H / 2 - 26);
    for (let i = 0; i <= TOP; i++) { const c = i === TOP ? '#e8ecff' : i >= 80 ? '#b050ff' : ['#9a4dff', '#ff7a30', '#40c0ff'][Math.floor(i / 10) % 3]; g.globalAlpha = i === cur ? 1 : i < cur ? 0.6 : 0.25; g.fillStyle = c; const h = 6 + i * 0.26; g.fillRect(x0 + i * bw, H / 2 + 12 - h, Math.max(1, bw - 0.6), h); }
    g.globalAlpha = 1; g.fillStyle = '#ece6f6'; g.font = 'bold 13px sans-serif';
    g.fillText(cur === TOP ? 'Topo' : `${cur + 1}º andar`, W / 2, H / 2 + 28);
    g.fillStyle = '#b8a8d0'; g.font = '11px sans-serif'; if (cur < TOP) g.fillText(`monstros Nv ${lvOf(Math.max(0, cur))}`, W / 2, H / 2 + 41);
    g.textAlign = 'left';
  }
  return { nearest, update, minimap, enter, corridor, selada, criarRemoto, pres, lvOf, xpCampo, get floor() { return cur; }, door: DOOR, roof };
})();

// ---------------------------------------------------------------- modelos dos inimigos do Reino Quebrado
function towerMobModel(type, r, mt) {
  const g = r.g, b = new THREE.Group(); g.add(b);
  const glowM = c => { const m = new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: 1 }); return m; };
  if (type === 'larva') {
    const segs = [];
    for (let i = 0; i < 6; i++) { const s = mesh(new THREE.SphereGeometry(0.55 - i * 0.05, 12, 10), mt(i % 2 ? 0x5a4a66 : 0x4a3c56), 0, 0.55, -i * 0.55, b); s.scale.set(1.1, 0.9, 1); segs.push(s); }
    const head = mesh(new THREE.SphereGeometry(0.62, 14, 12), mt(0x5a4a66), 0, 0.7, 0.45, b);
    [-0.25, 0.25].forEach(x => mesh(new THREE.SphereGeometry(0.11, 8, 6), glowM(0xb060ff), x, 0.95, 0.98, b));
    mesh(new THREE.SphereGeometry(0.3, 10, 8), mt(0x1a0a14), 0, 0.5, 1.0, b).scale.set(1.2, 0.9, 0.5);
    for (let k = 0; k < 6; k++) { const t = mesh(new THREE.ConeGeometry(0.04, 0.16, 4), mt(0xe8e0d0), -0.2 + k * 0.08, 0.66, 1.08, b); t.rotation.x = Math.PI; }
    for (let i = 1; i < 5; i++) [-1, 1].forEach(sd => { const l = mesh(new THREE.CylinderGeometry(0.05, 0.03, 0.5), mt(0x3a2c46), sd * 0.5, 0.25, -i * 0.55, b); l.rotation.z = sd * 0.6; });
    r.anim = (m, t) => { segs.forEach((s, i) => { s.position.y = 0.55 + Math.sin(t * 6 + i) * (m.moving ? 0.08 : 0.03); s.position.x = Math.sin(t * 3 + i * 0.7) * 0.08; }); head.rotation.x = -(m.swing || 0) * 0.6; };
    r.h = 1.4;
  } else if (type === 'verme') {
    const segs = [];
    for (let i = 0; i < 7; i++) segs.push(mesh(new THREE.SphereGeometry(0.42 - i * 0.03, 12, 10), mt(i % 2 ? 0x5a7a3a : 0x4a6a2e), 0, 0.4 + i * 0.32, -i * 0.12, b));
    const head = new THREE.Group(); head.position.set(0, 2.5, 0.1); b.add(head);
    mesh(new THREE.SphereGeometry(0.5, 14, 12), mt(0x5a7a3a), 0, 0, 0, head);
    mesh(new THREE.SphereGeometry(0.36, 12, 10), mt(0x3a0a10), 0, 0, 0.3, head).scale.set(1, 1, 0.5);
    for (let k = 0; k < 10; k++) { const a = k / 10 * TAU, t = mesh(new THREE.ConeGeometry(0.05, 0.22, 4), mt(0xf0e8d8), Math.cos(a) * 0.3, Math.sin(a) * 0.3, 0.42, head); t.rotation.x = Math.PI / 2; t.rotation.z = a; }
    r.anim = (m, t) => { segs.forEach((s, i) => s.position.x = Math.sin(t * 3 + i * 0.6) * 0.12 * i / 3); head.position.x = Math.sin(t * 3 + 4) * 0.4; head.rotation.x = 0.3 - (m.swing || 0) * 0.9; };
    r.h = 3.1;
  } else if (type === 'esfera') {
    const body = mesh(new THREE.SphereGeometry(0.6, 16, 14), mt(0x1c1822), 0, 1.1, 0, b);
    mesh(new THREE.TorusGeometry(0.6, 0.05, 6, 24), mt(0x3a3046), 0, 1.1, 0, b).rotation.x = Math.PI / 2;
    const eye = mesh(new THREE.SphereGeometry(0.2, 12, 10), glowM(0xb060ff), 0, 1.15, 0.5, b);
    const legs = [];
    for (let k = 0; k < 3; k++) { const p = new THREE.Group(); p.position.set(Math.sin(k / 3 * TAU) * 0.45, 0.8, Math.cos(k / 3 * TAU) * 0.45); p.rotation.y = k / 3 * TAU; b.add(p);
      const l = mesh(new THREE.CylinderGeometry(0.06, 0.04, 0.9), mt(0x2a2430), 0, -0.35, 0.2, p); l.rotation.x = 0.5;
      const c = mesh(new THREE.ConeGeometry(0.08, 0.3, 4), mt(0x8a8090), 0, -0.75, 0.45, p); c.rotation.x = 1.2; legs.push(p); }
    r.anim = (m, t) => { body.position.y = 1.1 + Math.sin(t * 5) * 0.05; legs.forEach((p, i) => p.rotation.x = m.moving ? Math.sin(t * 12 + i * 2) * 0.4 : 0); eye.scale.setScalar(1 + (m.swing || 0) * 0.5); };
    r.h = 1.8;
  } else if (type === 'sentinela') {
    if (ModelKit.ready) {
      const inst = ModelKit.instance('hooded_adventurer', 2.25);
      inst.mats.forEach(m => { m.color.set(m.name === 'Metal' || m.name === 'Metal_Dark' ? 0x2a2632 : 0x15121a); });
      b.add(inst.root);
      const head = inst.attach('Head');
      [-0.05, 0.05].forEach(x => mesh(new THREE.SphereGeometry(0.03, 8, 6), glowM(0xb060ff), x, 0.12, 0.12, head));
      r.mats = inst.mats.filter(m => m.emissive);
      r.inst = inst; r.def = { die: 'Death' };
      inst.play('Idle_Sword');
      let lt = 0, ls = 0;
      r.anim = (m, t) => {
        const dt = Math.min(0.1, lt ? t - lt : 0); lt = t; const sw = m.swing || 0;
        if (sw > 0.9 && ls <= 0.9) inst.play('Sword_Slash', { once: true, restart: true, speed: 1.4 });
        else if (sw <= 0.05) inst.play(m.moving ? 'Walk' : 'Idle_Sword');
        ls = sw; inst.update(dt);
      };
    } else {
      mesh(new THREE.BoxGeometry(0.9, 1.6, 0.6), mt(0x15121a), 0, 1.4, 0, b);
      mesh(new THREE.SphereGeometry(0.3, 10, 8), mt(0x15121a), 0, 2.45, 0, b);
      r.anim = () => { };
    }
    r.h = 2.6;
  }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return r;
}
