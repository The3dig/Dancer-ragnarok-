// =====================================================================
//  🌀 CENTRAL DAS MASMORRAS no Limiar do Ossário (pedido do Rone, 04/12):
//  "joga o Templo do Eco Selado, a Arena e a DG de cartas lá pra terra onde está a entrada da
//  catacumba; lá vamos fazer várias DG, vai ser tipo uma central". Solmira fica só com os NPCs.
//  Cada masmorra ganha um portal grande de pedra velha no mesmo molde (padrão), com a cor e o
//  enfeite dela em cima. Pisar no portal abre a conversa da masmorra.
//  Criado para o jogo, não está no livro.
// =====================================================================
const Central = (() => {
  const C = typeof Catacumba !== 'undefined' ? Catacumba : null;
  if (!C || !C.EXTRAS) return null;
  const nome = () => (P && P.name) || '';
  // posições na ilha (relativas ao centro do Limiar). A entrada das Catacumbas fica ao norte (z = -80),
  // o portal de volta ao sul (z = +144). As masmorras ficam dos dois lados do caminho, viradas para ele.
  const DG = [
    { id: 'templo', nome: 'Templo do Eco Selado', sub: 'enigmas e armadilhas · Nv 30+', lv: 'Nv 30+', lugar: 'Enigmas, armadilhas e chefe', x: -46, z: 34, cor: 0x5fd8e8, css: '#5fd8e8', abrir: () => Templo.npc(nome()) },
    { id: 'cripta', nome: 'Cripta das Cartas', sub: 'fragmentos e Cartas Arcanas · Nv 20+', lv: 'Nv 20+', lugar: 'Fragmentos e Cartas Arcanas', x: -46, z: -26, cor: 0xb070ff, css: '#c890ff', abrir: () => typeof Cartas !== 'undefined' && Cartas.npc(nome()) },
    { id: 'arena', nome: 'Arena', sub: 'duelos com ranking', lv: 'Todos os níveis', lugar: 'Duelos com ranking', x: 46, z: 34, cor: 0xffa040, css: '#ffb050', abrir: () => Arena.npc(nome()) },
  ];
  for (const d of DG) d.ry = d.x < 0 ? Math.PI / 2 : -Math.PI / 2;   /* frente (+z local) virada para o caminho do meio */
  const W = 3.4;   /* meia largura do vão do portal */
  const K = 1.5;   /* pedido do Rone 05/12: portais das masmorras maiores (tudo abaixo está na medida antiga e o grupo é escalado) */

  const arco = (w, h) => { const s = new THREE.Shape(), r = w / 2, hb = h - w * 0.75; s.moveTo(-r, 0); s.lineTo(r, 0); s.lineTo(r, hb); s.quadraticCurveTo(r, h - w * 0.2, 0, h); s.quadraticCurveTo(-r, h - w * 0.2, -r, hb); s.closePath(); return s; };
  // redemoinho do portal (desenhado uma vez, tingido pela cor de cada masmorra)
  const giro = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
    const r = g.createRadialGradient(128, 128, 4, 128, 128, 128); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.35, 'rgba(255,255,255,.55)'); r.addColorStop(1, 'rgba(255,255,255,.08)'); g.fillStyle = r; g.fillRect(0, 0, 256, 256);
    g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
    for (let k = 0; k < 7; k++) { g.beginPath(); for (let t = 0; t < 1; t += 0.01) { const a = k / 7 * Math.PI * 2 + t * 5.5, rr = 10 + t * 118; g.lineTo(128 + Math.cos(a) * rr, 128 + Math.sin(a) * rr); } g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 9; g.stroke(); }
    const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; return t; })();
  const fogoTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 40, 2, 32, 36, 30); r.addColorStop(0, 'rgba(255,250,220,1)'); r.addColorStop(0.35, 'rgba(255,255,255,.85)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  function placa(d) {
    const c = document.createElement('canvas'); c.width = 1024; c.height = 220; const g = c.getContext('2d');
    g.fillStyle = '#241a12'; g.fillRect(0, 0, 1024, 220); g.strokeStyle = '#c8a050'; g.lineWidth = 10; g.strokeRect(8, 8, 1008, 204); g.strokeStyle = d.css; g.lineWidth = 3; g.strokeRect(24, 24, 976, 172);
    g.textAlign = 'center'; g.fillStyle = '#ffe2a0'; let fs = 84; do { g.font = `bold ${fs}px Cinzel, Georgia, serif`; fs -= 4; } while (g.measureText(d.nome.toUpperCase()).width > 940 && fs > 30); g.fillText(d.nome.toUpperCase(), 512, 112);   /* o nome cabe na placa (o do Templo saía cortado) */
    g.fillStyle = d.css; g.font = 'bold 40px Nunito, sans-serif'; g.fillText(d.sub, 512, 172);
    const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; return t;
  }
  // enfeite de cada masmorra em cima do arco (3D, nada de desenho em pé)
  function enfeite(d, g) {
    const brilho = new THREE.MeshBasicMaterial({ color: d.cor, toneMapped: false });
    if (d.id === 'templo') {   /* o olho do Eco: cristal flutuante com dois anéis */
      const cr = new THREE.Mesh(new THREE.OctahedronGeometry(1.3, 0), new THREE.MeshPhongMaterial({ color: 0x9af0ff, emissive: 0x1a6a80, specular: 0xffffff, shininess: 90, flatShading: true })); cr.scale.y = 1.5; cr.position.y = 15.2; g.add(cr);
      const a1 = new THREE.Mesh(new THREE.TorusGeometry(2.1, 0.07, 6, 40), brilho); a1.position.y = 15.2; g.add(a1); const a2 = a1.clone(); a2.rotation.x = Math.PI / 2; g.add(a2);
      return t => { cr.rotation.y = t * 0.8; a1.rotation.y = t * 0.6; a2.rotation.z = t * 0.5; cr.position.y = 15.2 + Math.sin(t * 1.4) * 0.3; };
    }
    if (d.id === 'arena') {   /* escudo redondo com duas espadas cruzadas */
      const ouro = new THREE.MeshPhongMaterial({ color: 0xd9a63a, specular: 0xfff0c0, shininess: 80 }), aco = new THREE.MeshPhongMaterial({ color: 0xdfe6f0, specular: 0xffffff, shininess: 100 });
      const gg = new THREE.Group(); gg.position.set(0, 14.4, 0.2); g.add(gg);
      const esc = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 0.3, 28), new THREE.MeshPhongMaterial({ color: 0x8a1a22, shininess: 30 })); esc.rotation.x = Math.PI / 2; gg.add(esc);
      const aro = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.13, 8, 32), ouro); gg.add(aro);
      const umbo = new THREE.Mesh(new THREE.SphereGeometry(0.4, 14, 10), ouro); umbo.position.z = 0.2; gg.add(umbo);
      for (const s of [-1, 1]) { const e = new THREE.Group(); e.rotation.z = 0.75 * s; e.position.z = -0.2; gg.add(e);
        const l = new THREE.Mesh(new THREE.BoxGeometry(0.22, 4.2, 0.06), aco); l.position.y = 0.6; e.add(l);
        const gu = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.16, 0.16), ouro); gu.position.y = -1.5; e.add(gu);
        const cb = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.8, 6), new THREE.MeshLambertMaterial({ color: 0x4a2a18 })); cb.position.y = -1.95; e.add(cb); }
      return t => { gg.rotation.y = Math.sin(t * 0.7) * 0.25; };
    }
    /* cripta: cinco cartas grandes girando em volta de uma chama roxa */
    const cv = document.createElement('canvas'); cv.width = 128; cv.height = 180; const x = cv.getContext('2d');
    x.fillStyle = '#efe0bc'; x.fillRect(0, 0, 128, 180); x.strokeStyle = '#7a4ac8'; x.lineWidth = 10; x.strokeRect(6, 6, 116, 168); x.strokeStyle = '#c8a050'; x.lineWidth = 3; x.strokeRect(16, 16, 96, 148);
    x.fillStyle = '#5a2a98'; x.beginPath(); x.moveTo(64, 46); x.lineTo(92, 90); x.lineTo(64, 134); x.lineTo(36, 90); x.closePath(); x.fill();
    const tc = new THREE.CanvasTexture(cv); tc.encoding = THREE.sRGBEncoding;
    const verso = new THREE.MeshLambertMaterial({ color: 0x3a1a6a }), frente = new THREE.MeshLambertMaterial({ map: tc, emissive: 0x2a1a40 });
    const roda = new THREE.Group(); roda.position.y = 15; g.add(roda);
    for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2, c = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.55, 0.04), [verso, verso, verso, verso, frente, verso]); c.position.set(Math.sin(a) * 2.2, 0, Math.cos(a) * 2.2); c.rotation.y = a; roda.add(c); }
    const ch = new THREE.Sprite(new THREE.SpriteMaterial({ map: fogoTex, color: d.cor, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); ch.scale.set(2.2, 3, 1); roda.add(ch);
    return t => { roda.rotation.y = t * 0.5; roda.position.y = 15 + Math.sin(t * 1.2) * 0.25; ch.material.opacity = 0.75 + Math.sin(t * 9) * 0.2; };
  }
  // o portal (mesmo molde para todas as masmorras)
  function portal(d, pai) {
    const g = new THREE.Group(); g.position.set(d.x, 0, d.z); g.rotation.y = d.ry; g.scale.setScalar(K); pai.add(g); d.g = g;
    const pedra = pedraVelha(0xcfc6b8, 0, 1), pedraE = pedraVelha(0x8e8678, 0, 1), brilho = new THREE.MeshBasicMaterial({ color: d.cor, toneMapped: false });
    const add = (geo, mat, x, y, z, sombra = true) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); o.castShadow = sombra; o.receiveShadow = true; g.add(o); return o; };
    /* plataforma redonda com dois degraus e um anel brilhante no chão */
    add(new THREE.CylinderGeometry(8.6, 9, 0.5, 40), pedraE, 0, 0.25, 0, false);
    add(new THREE.CylinderGeometry(7.4, 7.6, 0.4, 40), pedra, 0, 0.7, 0, false);
    const anel = add(new THREE.RingGeometry(5.6, 5.9, 48).rotateX(-Math.PI / 2), brilho, 0, 0.92, 0, false);
    /* pilares com base e capitel, arco ogival de pedra e as aduelas em volta */
    for (const s of [-1, 1]) { const x = s * (W + 0.9);
      add(new THREE.BoxGeometry(2.2, 0.9, 2.2), pedraE, x, 1.35, 0); add(new THREE.BoxGeometry(1.7, 7.2, 1.7), pedra, x, 5.2, 0); add(new THREE.BoxGeometry(2.1, 0.6, 2.1), pedraE, x, 9.1, 0);
      /* braseiro na frente de cada pilar */
      add(new THREE.CylinderGeometry(0.16, 0.3, 1.8, 8), pedraE, s * (W + 2.6), 1.8, 2.4); add(new THREE.CylinderGeometry(0.6, 0.35, 0.45, 12), pedraE, s * (W + 2.6), 2.9, 2.4);
      for (let k = 0; k < 2; k++) { const f = new THREE.Sprite(new THREE.SpriteMaterial({ map: fogoTex, color: k ? 0xffc060 : d.cor, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); f.position.set(s * (W + 2.6), 3.5 + k * 0.3, 2.4); f.scale.set(1.3 - k * 0.4, 1.8 - k * 0.5, 1); g.add(f); (d.fogos = d.fogos || []).push(f); }
      /* estandarte da cor da masmorra */
      const est = add(new THREE.PlaneGeometry(1.3, 4.2), new THREE.MeshLambertMaterial({ color: d.cor, emissive: d.cor, emissiveIntensity: 0.15, side: THREE.DoubleSide }), x, 5.6, 0.9, false); est.material.color.multiplyScalar(0.55);
      add(new THREE.BoxGeometry(1.5, 0.12, 0.12), pedraE, x, 7.75, 0.9, false); }
    const fora = arco(2 * W + 3.4, 13.4); fora.holes.push(new THREE.Path(arco(2 * W, 11.6).getPoints(24)));
    const ag = new THREE.ExtrudeGeometry(fora, { depth: 1.9, bevelEnabled: false, curveSegments: 16 }); ag.translate(0, 0.9, -0.95); add(ag, pedra, 0, 0, 0);
    const fio = arco(2 * W + 0.5, 12.1); fio.holes.push(new THREE.Path(arco(2 * W, 11.6).getPoints(24)));
    add(new THREE.ExtrudeGeometry(fio, { depth: 2.1, bevelEnabled: false, curveSegments: 16 }).translate(0, 0.9, -1.05), brilho, 0, 0, 0, false);
    /* o redemoinho dentro do arco */
    const vg = new THREE.ShapeGeometry(arco(2 * W, 11.6), 16), uv = vg.attributes.uv, ps = vg.attributes.position;
    for (let k = 0; k < ps.count; k++) uv.setXY(k, (ps.getX(k) + W) / (2 * W), ps.getY(k) / 11.6);
    const tx = (typeof Valdora !== 'undefined' && Valdora.NEVOA ? Valdora.NEVOA : giro).clone(); tx.needsUpdate = true; tx.center.set(0.5, 0.42);   /* névoa no lugar da espiral (Rone 06/12) */
    const vm = new THREE.MeshBasicMaterial({ map: tx, color: d.cor, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
    const vao = add(vg, vm, 0, 0.9, 0, false); d.tx = tx; d.vm = vm;
    { const t2 = tx.clone(); t2.needsUpdate = true; const v2 = vm.clone(); v2.map = t2; v2.color = new THREE.Color(d.cor).lerp(new THREE.Color(0xffffff), 0.5); v2.opacity = 0.45; for (const zz of [0.15, -0.15]) add(vg, v2, 0, 0.9, zz, false); d.tx2 = t2; }
    if (typeof Valdora !== 'undefined' && Valdora.nevoaSaindo) Valdora.nevoaSaindo(g, d.cor, 2 * W * 0.9, 11, 0.9);
    const fundo = add(new THREE.ShapeGeometry(arco(2 * W, 11.6), 16), new THREE.MeshBasicMaterial({ color: 0x0a0614 }), 0, 0.9, -0.3, false);
    /* placa com o nome em cima do arco (pintura em superfície plana, dos dois lados) */
    const pm = new THREE.MeshBasicMaterial({ map: placa(d), toneMapped: false });
    add(new THREE.BoxGeometry(8.6, 1.9, 0.3), pedraE, 0, 12.4, 1.1); add(new THREE.PlaneGeometry(8.2, 1.76), pm, 0, 12.4, 1.27, false);
    const pt = add(new THREE.PlaneGeometry(8.2, 1.76), pm, 0, 12.4, -1.27, false); pt.rotation.y = Math.PI;
    /* coluna de luz que se vê de longe e aviso ao chegar perto (mesmo padrão dos portais entre mapas) */
    if (typeof Valdora !== 'undefined' && Valdora.FEIXE) { const fx = add(new THREE.CylinderGeometry(0.35, 1.1, 34, 12, 1, true), new THREE.MeshBasicMaterial({ map: Valdora.FEIXE, color: d.cor, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, fog: false }), 0, 17 + 17, 0, false); fx.castShadow = false;
      Valdora.PORTAIS.push({ x: pai.position.x + d.x, z: pai.position.z + d.z, r: 20, d: [null, d.nome, d.lv, d.lugar, d.cor] }); }
    d.anima = enfeite(d, g); d.anel = anel; d.arm = true;
  }
  function montar(pai) { for (const d of DG) portal(d, pai); }
  function update(dt, lx, lz) {
    const t = performance.now() / 1000;
    if (typeof Valdora !== 'undefined' && Valdora.avisoPortal) Valdora.avisoPortal();
    if (typeof Valdora !== 'undefined' && Valdora.fumosUpdate) Valdora.fumosUpdate(dt);   /* no Limiar o laço do mundo não roda */
    for (const d of DG) {
      if (!d.g) continue;
      d.tx.rotation = -t * 0.06; if (d.tx2) d.tx2.rotation = t * 0.045; d.vm.opacity = 0.7 + Math.sin(t * 2.2) * 0.12; d.anel.material.color.setHex(d.cor).multiplyScalar(0.75 + Math.sin(t * 3) * 0.25);
      for (const f of d.fogos) f.material.opacity = 0.7 + Math.sin(t * 13 + f.position.x + f.position.y) * 0.25;
      d.anima(t);
      /* distância até o vão do portal, nas coordenadas do portal */
      const dx = (lx - d.x) / K, dz = (lz - d.z) / K, c = Math.cos(-d.ry), s = Math.sin(-d.ry), px = dx * c + dz * s, pz = -dx * s + dz * c;
      const dentro = Math.abs(px) < W - 0.4 && pz > -1.2 && pz < 1.6;
      if (!dentro && Math.hypot(px, pz) > 4.5) d.arm = true;
      else if (dentro && d.arm && !P.dead && !dialogOpen) { d.arm = false; Audio8.sfx('warp'); d.abrir(); }
    }
  }
  /* pilares, braseiros e a parte de trás do portal são sólidos; o vão fica livre */
  function bloq(lx, lz, r0) {
    for (const d of DG) {
      const dx = (lx - d.x) / K, dz = (lz - d.z) / K, r = r0 / K; if (dx * dx + dz * dz > 120) continue;
      const c = Math.cos(-d.ry), s = Math.sin(-d.ry), px = dx * c + dz * s, pz = -dx * s + dz * c;
      if (Math.abs(pz) < 1.1 + r && Math.abs(px) > W - 0.1 - r && Math.abs(px) < W + 2.1 + r) return true;   /* pilares */
      if (Math.abs(Math.abs(px) - (W + 2.6)) < 0.6 + r && Math.abs(pz - 2.4) < 0.6 + r) return true;          /* braseiros */
      if (pz < -1.2 - r && pz > -3 && Math.abs(px) < W + 2.1) return true;                                     /* atrás do portal */
    }
    return false;
  }
  C.EXTRAS.push({ montar, update, bloq });
  // a seta da ilha passa a apontar para a central quando se chega pelo Guia de Viagem
  function ir() {
    if (!noLimiar()) P.voltaLim = { x: P.x, z: P.z };
    C.irLimiar('central'); P.qGo = null;
    log('🌀 <b>Central das Masmorras</b>: aqui no Limiar ficam as entradas do <b>Templo do Eco Selado</b>, da <b>Cripta das Cartas</b> e da <b>Arena</b>, além da grande entrada das <b>Catacumbas</b> ao norte. Pise no portal da masmorra para entrar.', 'gold');
  }
  /* opção "ir à central" nas falas da Ilka, da Zaíra e do Brakus (só quando a pessoa está fora do Limiar) */
  const noLimiar = () => Math.hypot(P.x - C.LIM.x, P.z - C.LIM.z) < C.LIM.r + 10;
  const opcao = () => noLimiar() ? [] : [{ label: '🌀 Ir à Central das Masmorras (Limiar)', fn: () => { closeDialog(); ir(); } }];
  return { DG, ir, opcao, noLimiar };
})();
