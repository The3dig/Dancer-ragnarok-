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
    { id: 'templo', nome: 'Templo do Eco Selado', sub: 'enigmas e armadilhas · Nv 30+', lv: 'Nv 30+', lugar: 'Enigmas, armadilhas e chefe', x: -46, z: 34, cor: 0x5fd8e8, css: '#5fd8e8', abrir: () => falar('templo') },
    { id: 'cripta', nome: 'Cripta das Cartas', sub: 'fragmentos e Cartas Arcanas · Nv 20+', lv: 'Nv 20+', lugar: 'Fragmentos e Cartas Arcanas', x: -46, z: -26, cor: 0xb070ff, css: '#c890ff', abrir: () => falar('cripta') },
    { id: 'arena', nome: 'Arena de Duelos', sub: 'duelos com ranking · não é a das Facções', lv: 'Todos os níveis', lugar: 'Duelos com ranking', x: 46, z: 34, cor: 0xffa040, css: '#ffb050', abrir: () => falar('arena') },
    /* ⛏️ a masmorra do ferreiro Doran também abre daqui (Rone 07/12) */
    { id: 'mina', nome: 'Mina da Forja', sub: 'minério, têmpera e Selo da Forja', lv: '5 por semana', lugar: 'Materiais do refino', x: 46, z: 94, cor: 0xff9a40, css: '#ffb060', abrir: () => falar('mina') },
    /* 🌀 Fendas do Vazio (fendas.js, Rone 11/12): as três masmorras do fim do jogo, nas vagas que estavam livres */
    { id: 'fsinos', nome: 'Campanário do Vazio', sub: 'Guardião do Sétimo Sino · Nv 140+', lv: 'Nv 140+', lugar: 'Fenda do Vazio · Conjunto do Vazio', x: -46, z: 94, cor: 0x9a7aff, css: '#b89aff', abrir: () => falar('fsinos') },
    { id: 'fcinzas', nome: 'Cidade das Cinzas', sub: 'Gigante do Vazio · Nv 200+', lv: 'Nv 200+', lugar: 'Fenda do Vazio · Conjunto do Vazio', x: -46, z: -86, cor: 0xff7a3a, css: '#ff9a5a', abrir: () => falar('fcinzas') },
    { id: 'ftrono', nome: 'Trono do Rei do Vazio', sub: 'O Rei do Vazio · Nv 300', lv: 'Nv 300', lugar: 'Fenda do Vazio · Lâmina do Rei', x: 46, z: -86, cor: 0x7a3aff, css: '#a070ff', abrir: () => falar('ftrono') },
    /* 🎮 masmorras de jogo (jogos.js, Rone 20/12): Cofre dos Blocos, Trilha dos Ventos e Fliperama, na fileira de fora */
    ...(typeof Jogos !== 'undefined' && Jogos ? Jogos.DG.map(d => ({ ...d, abrir: () => falar(d.id) })) : []),
    /* 📖 Capítulos do Livro (capitulos.js, Rone 22/12): 5 mapas de caça do Nv 200 ao 300 */
    ...(typeof Capitulos !== 'undefined' && Capitulos ? Capitulos.DG.map(d => ({ ...d, abrir: () => falar(d.id) })) : []),
  ].filter(d => !d.id.startsWith('f') || (typeof Fendas !== 'undefined' && Fendas && MASMORRAS[d.id]));
  for (const d of DG) d.ry = d.x < 0 ? Math.PI / 2 : -Math.PI / 2;   /* frente (+z local) virada para o caminho do meio */
  const W = 3.4;   /* meia largura do vão do portal */
  /* escadinha (Rone 06/12: "queria tipo uma escadaria pequena", sem o herói entrar na pedra): medidas no espaço do portal */
  const ESC_N = 6, ESC_H = 0.24, ESC_D = 0.75, PAT = { w: W + 3.4, z0: -2.4, z1: 3.4 };
  /* altura dos degraus num ponto do mundo local do Limiar (0 fora da escada) */
  function alturaDegrau(lx, lz) {
    let best = 0;
    for (const d of DG) { const dx = (lx - d.x) / K, dz = (lz - d.z) / K; if (dx * dx + dz * dz > 200) continue;
      const c = Math.cos(-d.ry), s = Math.sin(-d.ry), px = dx * c + dz * s, pz = -dx * s + dz * c;
      const fora = Math.max(Math.abs(px) - PAT.w, PAT.z0 - pz, pz - PAT.z1, 0), k = fora <= 0 ? 0 : Math.ceil(fora / ESC_D - 1e-6);
      if (k < ESC_N) best = Math.max(best, (ESC_N - k) * ESC_H * K); }
    return best;
  }
  const K = 1.5;   /* pedido do Rone 05/12: portais das masmorras maiores (tudo abaixo está na medida antiga e o grupo é escalado) */

  const arco = (w, h) => { const s = new THREE.Shape(), r = w / 2, hb = h - w * 0.75; s.moveTo(-r, 0); s.lineTo(r, 0); s.lineTo(r, hb); s.quadraticCurveTo(r, h - w * 0.2, 0, h); s.quadraticCurveTo(-r, h - w * 0.2, -r, hb); s.closePath(); return s; };
  // redemoinho do portal (desenhado uma vez, tingido pela cor de cada masmorra)
  const giro = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
    const r = g.createRadialGradient(128, 128, 4, 128, 128, 128); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.35, 'rgba(255,255,255,.55)'); r.addColorStop(1, 'rgba(255,255,255,.08)'); g.fillStyle = r; g.fillRect(0, 0, 256, 256);
    g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
    for (let k = 0; k < 7; k++) { g.beginPath(); for (let t = 0; t < 1; t += 0.01) { const a = k / 7 * Math.PI * 2 + t * 5.5, rr = 10 + t * 118; g.lineTo(128 + Math.cos(a) * rr, 128 + Math.sin(a) * rr); } g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 9; g.stroke(); }
    const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; return t; })();
  const fogoTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 40, 2, 32, 36, 30); r.addColorStop(0, 'rgba(255,250,220,1)'); r.addColorStop(0.35, 'rgba(255,255,255,.85)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  /* luz do portal: branco no centro de baixo, apagando para as bordas (tingida pela cor da masmorra) */
  const LUZ_PORTAL = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 512; const g = c.getContext('2d');
    g.fillStyle = '#000'; g.fillRect(0, 0, 256, 512);
    const r = g.createRadialGradient(128, 330, 10, 128, 300, 300); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.45, 'rgba(200,200,200,.75)'); r.addColorStop(1, 'rgba(90,90,90,.55)'); g.fillStyle = r; g.fillRect(0, 0, 256, 512);
    const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; return t; })();
  /* uv pelo tamanho real (cada bloco da pedra com o mesmo tamanho em qualquer face): x,y,z = onde a peça vai ficar, e = metros por repetição */
  function uvMundo(geo, ox, oy, oz, e) { const p = geo.attributes.position, n = geo.attributes.normal, u = geo.attributes.uv;
    for (let k = 0; k < p.count; k++) { const x = p.getX(k) + ox, y = p.getY(k) + oy, z = p.getZ(k) + oz, ax = Math.abs(n.getX(k)), ay = Math.abs(n.getY(k));
      if (ay > 0.5) u.setXY(k, x / e, z / e); else if (ax > 0.5) u.setXY(k, z / e, y / e); else u.setXY(k, x / e, y / e); }
    return geo; }
  const GIRO_PORTAL = (() => { const t = new THREE.TextureLoader().load((window.GAME_BASE || '') + 'arte/portal_giro.webp'); t.encoding = THREE.sRGBEncoding; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; })();
  function placa(d) {
    const c = document.createElement('canvas'); c.width = 2048; c.height = 612; const g = c.getContext('2d');
    g.fillStyle = '#120c08'; g.fillRect(0, 0, 2048, 612); g.strokeStyle = '#c8a050'; g.lineWidth = 22; g.strokeRect(14, 14, 2020, 584); g.strokeStyle = d.css; g.lineWidth = 8; g.strokeRect(48, 48, 1952, 516);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    let fs = 230; do { g.font = `900 ${fs}px Cinzel, Georgia, serif`; fs -= 6; } while (g.measureText(d.nome).width > 1860 && fs > 80);
    g.fillStyle = '#fff4d8'; g.fillText(d.nome, 1024, 250);
    g.font = '900 120px Nunito, sans-serif'; g.fillStyle = d.css; g.fillText(d.lv, 1024, 450);
    const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 8; return t;   /* anisotropia: continua legível vista de lado */
  }
  // enfeite de cada masmorra em cima do arco (3D, nada de desenho em pé)
  function enfeite(d, g) {
    const brilho = new THREE.MeshBasicMaterial({ color: d.cor, toneMapped: false });
    if (d.enfeite) return d.enfeite(g, brilho);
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
    if (d.id === 'mina') {   /* duas picaretas cruzadas sobre um cristal de minério em brasa */
      const ferro = new THREE.MeshPhongMaterial({ color: 0x9aa4b0, specular: 0xffffff, shininess: 70 }), cabo = new THREE.MeshLambertMaterial({ color: 0x5a3a20 });
      const gg = new THREE.Group(); gg.position.set(0, 14.6, 0.2); g.add(gg);
      for (const s of [-1, 1]) { const p = new THREE.Group(); p.rotation.z = 0.7 * s; gg.add(p);
        const c = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 4.2, 8), cabo); p.add(c);
        const h = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.3, 0.3), ferro); h.position.y = 2; p.add(h);
        for (const k of [-1, 1]) { const pt = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.7, 6), ferro); pt.rotation.z = -k * Math.PI / 2; pt.position.set(k * 1.6, 2, 0); p.add(pt); } }
      const cr = new THREE.Mesh(new THREE.OctahedronGeometry(0.9, 0), new THREE.MeshPhongMaterial({ color: 0xffa040, emissive: 0x803000, flatShading: true, shininess: 80 })); cr.scale.y = 1.4; cr.position.set(0, 0.3, 0.6); gg.add(cr);
      return t => { cr.rotation.y = t * 0.9; gg.rotation.y = Math.sin(t * 0.6) * 0.2; };
    }
    if (d.id === 'fsinos') {   /* 🔔 um sino de bronze balançando dentro de um anel do Vazio */
      const bronze = new THREE.MeshPhongMaterial({ color: 0xb08a40, specular: 0xffe0a0, shininess: 80, emissive: 0x201406 });
      const piv = new THREE.Group(); piv.position.set(0, 16.4, 0.3); g.add(piv);
      const sino = new THREE.Mesh(new THREE.LatheGeometry([[0, 1.25], [0.25, 1.22], [0.42, 1.0], [0.48, 0.6], [0.6, 0.2], [0.78, 0.02], [0.8, 0]].map(([r, y]) => new THREE.Vector2(r, y)), 24), bronze); sino.scale.setScalar(1.7); sino.position.y = -2.4; piv.add(sino);
      const aro = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.08, 6, 40), brilho); aro.position.set(0, 14.8, 0.3); g.add(aro);
      return t => { piv.rotation.z = Math.sin(t * 1.6) * 0.3; aro.rotation.y = t * 0.5; };
    }
    if (d.id === 'fcinzas') {   /* 🔥 uma torre queimada com brasas subindo */
      const carv = new THREE.MeshLambertMaterial({ color: 0x3a302c, emissive: 0x1a0804 }), gg = new THREE.Group(); gg.position.set(0, 13.4, 0.3); g.add(gg);
      for (const [x, h] of [[-0.9, 2.6], [0, 3.4], [0.9, 2.2]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.8, h, 0.8), carv); b.position.set(x, h / 2, 0); gg.add(b); }
      const fs = [0, 1, 2].map(k => { const f = new THREE.Sprite(new THREE.SpriteMaterial({ map: fogoTex, color: k ? 0xffa040 : d.cor, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); f.scale.set(1.6, 2.2, 1); f.position.set((k - 1) * 0.9, 3.2, 0.5); gg.add(f); return f; });
      return t => { fs.forEach((f, k) => { f.position.y = 3.2 + Math.sin(t * 3 + k * 2) * 0.35; f.material.opacity = 0.7 + Math.sin(t * 9 + k) * 0.25; }); };
    }
    if (d.id === 'ftrono') {   /* 👑 uma coroa negra de espinhos flutuando sobre uma chama roxa */
      const obs = new THREE.MeshPhongMaterial({ color: 0x1a1622, specular: 0xb090ff, shininess: 70 }), gg = new THREE.Group(); gg.position.set(0, 15, 0.3); g.add(gg);
      const anel = new THREE.Mesh(new THREE.TorusGeometry(1.4, 0.22, 8, 28), obs); anel.rotation.x = Math.PI / 2; gg.add(anel);
      for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2, c = new THREE.Mesh(new THREE.ConeGeometry(0.22, 1.3 + (k % 2) * 0.6, 5), obs); c.position.set(Math.sin(a) * 1.4, 0.7 + (k % 2) * 0.3, Math.cos(a) * 1.4); gg.add(c); }
      const f = new THREE.Sprite(new THREE.SpriteMaterial({ map: fogoTex, color: d.cor, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); f.scale.set(2.6, 3, 1); f.position.y = -0.4; gg.add(f);
      return t => { gg.rotation.y = t * 0.6; gg.position.y = 15 + Math.sin(t * 1.2) * 0.3; f.material.opacity = 0.6 + Math.sin(t * 4) * 0.25; };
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
    const g = new THREE.Group(); g.position.set(d.x, ESC_N * ESC_H * K - 0.9 * K, d.z); g.rotation.y = d.ry; g.scale.setScalar(K); pai.add(g); d.g = g;   /* afundado: o topo da plataforma fica rente ao chão e o herói anda por cima (antes ele entrava na pedra) */
    const em = (r) => ({ emissive: new THREE.Color(1.0, 0.95, 1.05), emissiveMap: photo('pedra_templo.jpg', r) }), pedra = PMc('pedra_templo.jpg', [1, 3.5], 0xffffff, em([1, 3.5])), pedraE = PMc('pedra_templo.jpg', [1, 1], 0xe0d8e4, em([1, 1])), arcoM = PMc('pedra_templo.jpg', [0.3, 0.3], 0xffffff, em([0.3, 0.3])), degM = PMc('pedra_templo.jpg', [1, 1], 0xffffff, em([1, 1])), degM2 = PMc('pedra_templo.jpg', [1, 1], 0xd8d0dc, em([1, 1])),   /* brilho próprio: no Limiar escuro a pedra sumia (Rone 06/12) */   /* pedra pintada pelo Gemini (06/12) */ brilho = new THREE.MeshBasicMaterial({ color: d.cor, toneMapped: false });
    const add = (geo, mat, x, y, z, sombra = true) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); o.castShadow = sombra; o.receiveShadow = true; g.add(o); return o; };
    /* o grupo do portal sobe (ESC_N*ESC_H - 0.9) para o arco ficar no patamar; a escada desce o mesmo tanto e começa no chão de verdade (antes o herói afundava 0,8 m nos degraus, Rone 06/12) */
    const DESC = ESC_N * ESC_H - 0.9;
    const quina = new THREE.MeshBasicMaterial({ color: new THREE.Color(d.cor).multiplyScalar(0.7), toneMapped: false });
    /* escadinha de pedra: 3 degraus em volta de um patamar (o herói sobe de verdade: ver alturaDegrau) */
    for (let k = ESC_N - 1; k >= 0; k--) { const hw = PAT.w + k * ESC_D, z0 = PAT.z0 - k * ESC_D, z1 = PAT.z1 + k * ESC_D, h = (ESC_N - k) * ESC_H;
      add(uvMundo(new THREE.BoxGeometry(2 * hw, h, z1 - z0), 0, h / 2 - DESC, (z0 + z1) / 2, 3.2), k % 2 ? degM : degM2, 0, h / 2 - DESC, (z0 + z1) / 2, false);
      add(new THREE.BoxGeometry(2 * hw + 0.08, 0.05, 0.08), quina, 0, h - DESC + 0.02, z1 + 0.01, false);   /* quina da frente acesa */
      for (const sx of [-1, 1]) add(new THREE.BoxGeometry(0.08, 0.05, z1 - z0), quina, sx * (hw + 0.01), h - DESC + 0.02, (z0 + z1) / 2, false); }
    for (const m of [degM, degM2]) Object.assign(m, { polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });   /* degraus atrás do que encosta neles: pilar, arco e fio de luz (piscavam, Rone 07/12) */
    /* pilares com base e capitel, arco ogival de pedra e as aduelas em volta */
    for (const s of [-1, 1]) { const x = s * (W + 0.9);
      add(new THREE.BoxGeometry(2.2, 0.9, 2.2), pedraE, x, 1.35, 0); add(new THREE.BoxGeometry(1.7, 7.2, 1.7), pedra, x, 5.2, 0); add(new THREE.BoxGeometry(2.1, 0.6, 2.1), pedraE, x, 9.1, 0);
      /* braseiro na frente de cada pilar */
      add(new THREE.CylinderGeometry(0.16, 0.3, 1.8, 8), pedraE, s * (W + 2.6), 1.8, 2.4); add(new THREE.CylinderGeometry(0.6, 0.35, 0.45, 12), pedraE, s * (W + 2.6), 2.9, 2.4);
      for (let k = 0; k < 2; k++) { const f = new THREE.Sprite(new THREE.SpriteMaterial({ map: fogoTex, color: k ? 0xffc060 : d.cor, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); f.position.set(s * (W + 2.6), 3.5 + k * 0.3, 2.4); f.scale.set(1.3 - k * 0.4, 1.8 - k * 0.5, 1); g.add(f); (d.fogos = d.fogos || []).push(f); }
      }
    const fora = arco(2 * W + 3.4, 13.4); fora.holes.push(new THREE.Path(arco(2 * W, 11.6).getPoints(24)));
    const ag = new THREE.ExtrudeGeometry(fora, { depth: 1.9, bevelEnabled: false, curveSegments: 16 }); ag.translate(0, 0.9, -0.95); add(ag, arcoM, 0, 0, 0);
    const fio = arco(2 * W + 0.5, 12.1); fio.holes.push(new THREE.Path(arco(2 * W, 11.6).getPoints(24)));
    add(new THREE.ExtrudeGeometry(fio, { depth: 2.1, bevelEnabled: false, curveSegments: 16 }).translate(0, 0.92, -1.05), brilho, 0, 0, 0, false);
    /* o redemoinho dentro do arco */
    const vg = new THREE.ShapeGeometry(arco(2 * W, 11.6), 16), uv = vg.attributes.uv, ps = vg.attributes.position;
    for (let k = 0; k < ps.count; k++) uv.setXY(k, (ps.getX(k) + W) / (2 * W), ps.getY(k) / 11.6);
    /* superfície do portal (Rone 06/12: "a tela tá quebrando e vazando"): luz lisa por dentro do arco + fios de luz subindo devagar, nada sai do arco */
    const vm = new THREE.MeshBasicMaterial({ map: LUZ_PORTAL, color: new THREE.Color(d.cor).multiplyScalar(0.55), transparent: true, opacity: 0.9, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
    add(vg, vm, 0, 0.9, 0, false);
    /* redemoinho pintado pelo Gemini (06/12), tingido na cor da masmorra e girando devagar; o círculo cabe no arco, nada vaza */
    const gg = vg.clone(), u2 = gg.attributes.uv, p2 = gg.attributes.position, D = 9.4, CY = 5.6;
    for (let k = 0; k < p2.count; k++) u2.setXY(k, p2.getX(k) / D + 0.5, (p2.getY(k) - CY) / D + 0.5);
    const tx = GIRO_PORTAL.clone(); tx.needsUpdate = true; tx.center.set(0.5, 0.5);
    const fm = new THREE.MeshBasicMaterial({ map: tx, color: new THREE.Color(d.cor).lerp(new THREE.Color(0xffffff), 0.35), transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
    add(gg, fm, 0, 0.9, 0.05, false); d.tx = tx; d.vm = fm;
    const fundo = add(new THREE.ShapeGeometry(arco(2 * W, 11.6), 16), new THREE.MeshBasicMaterial({ color: 0x0a0614 }), 0, 0.9, -0.3, false);
    /* placa com o nome em cima do arco (pintura em superfície plana, dos dois lados) */
    /* só a estela baixa com o nome (a placa no alto do arco saiu: ninguém conseguia ler, Rone 06/12) */
    { const ex = -(W + 5.4), ez = 10.0, pm = new THREE.MeshBasicMaterial({ map: placa(d), toneMapped: false }), y0 = -(ESC_N * ESC_H);   /* y0: o chão do Limiar no espaço do portal */
      for (const s of [-1, 1]) add(new THREE.BoxGeometry(0.45, 5.2, 0.45), pedraE, ex + s * 3.5, y0 + 2.6, ez);
      add(new THREE.BoxGeometry(7.4, 2.4, 0.3), pedraE, ex, y0 + 4.0, ez);
      add(new THREE.PlaneGeometry(7.15, 2.15), pm, ex, y0 + 4.0, ez + 0.16, false);
      const tr = add(new THREE.PlaneGeometry(7.15, 2.15), pm, ex, y0 + 4.0, ez - 0.16, false); tr.rotation.y = Math.PI; }
    /* coluna de luz que se vê de longe e aviso ao chegar perto (mesmo padrão dos portais entre mapas) */
    if (typeof Valdora !== 'undefined' && Valdora.FEIXE) { const fx = add(new THREE.CylinderGeometry(0.35, 1.1, 34, 12, 1, true), new THREE.MeshBasicMaterial({ map: Valdora.FEIXE, color: d.cor, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, fog: false }), 0, 17 + 17, 0, false); fx.castShadow = false;
      Valdora.PORTAIS.push({ x: pai.position.x + d.x, z: pai.position.z + d.z, r: 14, d: [null, d.nome, d.lv, d.lugar, d.cor] }); }
    /* faixa com o nome bem alta, sempre virada para quem olha: dá para ler do meio da ilha (Rone 06/12: "tem que chegar muito perto pra ler") */
    { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: placa(d), toneMapped: false, depthWrite: false, fog: false })); sp.scale.set(9, 2.7, 1); sp.position.set(0, 19.5, 0); g.add(sp); }
    if (d.id === 'templo') {   /* medalhão do Olho do Eco (Gemini 06/12) na pedra de fecho do arco, dos dois lados */
      const mt = new THREE.TextureLoader().load((window.GAME_BASE || '') + 'arte/olho_eco.webp'); mt.encoding = THREE.sRGBEncoding; mt.anisotropy = 8;
      const mm = new THREE.MeshBasicMaterial({ map: mt, transparent: true, alphaTest: 0.4, toneMapped: false });
      for (const zz of [1.12, -1.12]) { const md = add(new THREE.CircleGeometry(1.0, 40), mm, 0, 13.35, zz, false); if (zz < 0) md.rotation.y = Math.PI; } }
    d.anima = enfeite(d, g); d.brilho = brilho; d.arm = true;
  }
  // ---------------- pregoeiros: um NPC em cada porta, como na entrada de uma tenda de circo (Rone 06/12). Criado para o jogo, não está no livro.
  function pregoeiroModelo(cor) {   /* refeito 06/12 (Rone: "tá muito 2d e mal feito"): pernas, sapatos, mãos, rosto com nariz, orelhas e bigode, casaca com abas */
    const g = new THREE.Group(), L = (c, o = {}) => new THREE.MeshPhongMaterial({ color: c, shininess: 12, ...o });
    const casaca = L(new THREE.Color(cor).multiplyScalar(0.6).getHex(), { shininess: 30 }), forro = L(new THREE.Color(cor).multiplyScalar(0.35).getHex());
    const ouro = L(0xd9a63a, { specular: 0xfff0c0, shininess: 80 }), pele = L(0xe6bc98, { shininess: 6 }), preto = L(0x1a1418, { shininess: 40 }), branco = L(0xf2eee4), calca = L(0x2a2430);
    const m = (geo, mat, x, y, z, pai = g) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); pai.add(o); return o; };
    /* pernas e sapatos */
    for (const sx of [-1, 1]) { m(new THREE.CapsuleGeometry(0.1, 0.55, 4, 10), calca, sx * 0.13, 0.42, 0);
      const sp = m(new THREE.SphereGeometry(0.12, 12, 8), preto, sx * 0.13, 0.07, 0.07); sp.scale.set(0.9, 0.6, 1.6); }
    /* casaca: tronco arredondado e abas atrás */
    const tronco = m(new THREE.LatheGeometry([[0.01, 0.78], [0.3, 0.8], [0.34, 1.0], [0.33, 1.25], [0.3, 1.45], [0.2, 1.56], [0.01, 1.58]].map(([r, y]) => new THREE.Vector2(r, y)), 24), casaca, 0, 0, 0);
    const abas = m(new THREE.CylinderGeometry(0.33, 0.4, 0.55, 24, 1, true, Math.PI * 0.55, Math.PI * 0.9), Object.assign(casaca.clone(), { side: THREE.DoubleSide }), 0, 0.58, 0);
    m(new THREE.BoxGeometry(0.2, 0.42, 0.05), branco, 0, 1.3, 0.29);   /* peitilho */
    for (const sx of [-1, 1]) { const lp = m(new THREE.BoxGeometry(0.1, 0.4, 0.04), forro, sx * 0.13, 1.3, 0.29); lp.rotation.z = sx * 0.25; }   /* lapelas */
    for (let k = 0; k < 3; k++) m(new THREE.SphereGeometry(0.03, 8, 6), ouro, 0, 0.95 + k * 0.1, 0.33);
    m(new THREE.TorusGeometry(0.33, 0.035, 6, 24).rotateX(Math.PI / 2), ouro, 0, 0.82, 0);   /* cinto dourado */
    const gravata = m(new THREE.SphereGeometry(0.07, 8, 6), L(cor, { emissive: 0x200a0a }), 0, 1.52, 0.27); gravata.scale.set(1.8, 0.8, 0.6);   /* gravata-borboleta */
    /* cabeça com rosto */
    m(new THREE.CylinderGeometry(0.09, 0.1, 0.12, 10), pele, 0, 1.6, 0);
    m(new THREE.SphereGeometry(0.25, 20, 14), pele, 0, 1.82, 0);
    m(new THREE.SphereGeometry(0.05, 10, 8), pele, 0, 1.8, 0.25);   /* nariz */
    for (const sx of [-1, 1]) { const or = m(new THREE.SphereGeometry(0.06, 8, 6), pele, sx * 0.25, 1.82, 0); or.scale.set(0.5, 1, 0.8);
      m(new THREE.SphereGeometry(0.045, 10, 8), branco, sx * 0.09, 1.88, 0.2); m(new THREE.SphereGeometry(0.025, 8, 6), preto, sx * 0.09, 1.88, 0.24);   /* olhos */
      const sb = m(new THREE.BoxGeometry(0.1, 0.022, 0.03), preto, sx * 0.09, 1.96, 0.22); sb.rotation.z = -sx * 0.2;   /* sobrancelhas */
      const bg = m(new THREE.CapsuleGeometry(0.028, 0.11, 3, 8), preto, sx * 0.07, 1.73, 0.24); bg.rotation.z = Math.PI / 2 + sx * 0.4; }   /* bigode */
    /* cartola com faixa na cor da masmorra */
    m(new THREE.CylinderGeometry(0.36, 0.36, 0.035, 24), preto, 0, 2.0, 0);
    m(new THREE.CylinderGeometry(0.22, 0.2, 0.48, 22), preto, 0, 2.25, 0);
    m(new THREE.CylinderGeometry(0.205, 0.205, 0.09, 22), new THREE.MeshBasicMaterial({ color: cor, toneMapped: false }), 0, 2.07, 0);
    /* braço erguido com o megafone e o outro apoiado na bengala */
    const bracoD = new THREE.Group(); bracoD.position.set(0.32, 1.45, 0); g.add(bracoD); bracoD.rotation.z = -0.9; bracoD.rotation.x = -0.5;
    m(new THREE.CapsuleGeometry(0.075, 0.42, 4, 10), casaca, 0, 0.25, 0, bracoD); m(new THREE.SphereGeometry(0.07, 10, 8), pele, 0, 0.52, 0, bracoD);
    const mega = m(new THREE.CylinderGeometry(0.2, 0.05, 0.5, 18, 1, true), Object.assign(ouro.clone(), { side: THREE.DoubleSide }), 0, 0.7, 0.1, bracoD); mega.rotation.x = 0.4;
    const bracoE = new THREE.Group(); bracoE.position.set(-0.33, 1.45, 0.02); bracoE.rotation.z = 0.22; g.add(bracoE);
    m(new THREE.CapsuleGeometry(0.075, 0.45, 4, 10), casaca, 0, -0.3, 0, bracoE); m(new THREE.SphereGeometry(0.07, 10, 8), pele, 0, -0.6, 0.02, bracoE);
    m(new THREE.CylinderGeometry(0.022, 0.022, 0.95, 8), preto, -0.47, 0.48, 0.1); m(new THREE.SphereGeometry(0.06, 10, 8), ouro, -0.47, 0.97, 0.1);
    g.userData.braco = bracoD; g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    return g;
  }
  const semanaTxt = 'A contagem volta a zero toda segunda-feira.';
  const PREG = {
    templo: { nome: 'Pregoeiro Tácio', fala: eu => `🎩 <b>Respeitável público!</b> Chegue mais, ${eu}, chegue mais! Atrás desta porta, o <b>Templo do Eco Selado</b>: seis salas de <b>enigmas, alavancas e armadilhas</b>, e um Guardião esperando no fim. Aqui não basta braço forte: é <b>cabeça, olho e reflexo</b>!<br><br>Nível recomendado: <b>30 ou mais</b>. Você ainda pode entrar <b>${Templo.restam()} de 3 vezes</b> esta semana. ${semanaTxt}`,
      ops: eu => [{ label: `🏛️ Entrar sozinho · restam ${Templo.restam()} de 3`, fn: () => { Templo.entrar(); } },
        { label: Templo.corridaDoGrupo() ? `👥 Entrar com o seu grupo (${Templo.corridaDoGrupo().nome} já começou)` : '👥 Entrar em grupo (2 a 6: guardião mais forte, baú maior)', fn: () => { Templo.entrar('grupo'); } },
        { label: '🏆 Ranking do Templo', fn: () => { Ranking.mostrar('templo', () => falar('templo')); return true; } }] },
    cripta: { nome: 'Pregoeira Belmira', fala: eu => `🎩 <b>Senhoras e senhores!</b> Venha ver, ${eu}, venha ver! Esta é a <b>Cripta das Cartas</b>: ondas de monstros que guardam os <b>🧩 Fragmentos Arcanos</b> e as raras <b>Cartas Arcanas</b>. São <b>5 níveis de dificuldade</b>, do Nv 20 ao 150: quanto mais difícil, maior o saque!<br><br>Você ainda pode entrar <b>${Cartas.Cripta.restam()} de ${Cartas.Cripta.limite} vezes</b> esta semana. ${semanaTxt}<br><small>Os fragmentos viram cartas com a Cartomante Zaíra, em Solmira.</small>`,
      ops: eu => [{ label: `🃏 Entrar sozinho · restam ${Cartas.Cripta.restam()} de ${Cartas.Cripta.limite}`, fn: () => { Cartas.Cripta.entrar(); } },
        { label: Cartas.Cripta.corridaDoGrupo() ? `👥 Entrar com o seu grupo (${Cartas.Cripta.corridaDoGrupo().nome} já começou)` : '👥 Entrar em grupo (2 a 6: mais difícil, saque maior)', fn: () => { Cartas.Cripta.entrar('grupo'); } },
        { label: '🏆 Ranking da Cripta', fn: () => { Ranking.mostrar('cripta', () => falar('cripta')); return true; } }] },
    arena: { nome: 'Pregoeiro Gaspar', fala: eu => `🎩 <b>Atenção, atenção!</b> O maior espetáculo do Limiar, ${eu}! Na <b>Arena de Duelos</b> você enfrenta outros jogadores de verdade, um contra um. <small>(A Arena das Facções é outra: siga a ponte ao sul.)</small> Aqui <b>ninguém perde nada</b> além do orgulho: caiu, volta na porta com a vida cheia. Cada vitória sobe no <b>placar da temporada</b>, que vira no dia 1º de cada mês.<br><br>Entradas: <b>sem limite</b>, quantas vezes quiser!`,
      ops: eu => [{ label: '⚔️ Entrar na Arena de Duelos', fn: () => { Arena.entrar(); } },
        { label: '🏆 Placar da temporada', fn: () => { Arena.ranking(() => falar('arena')); return true; } }] },
    mina: { nome: 'Pregoeiro Bertoldo', fala: eu => `🎩 <b>Venha, venha, ${eu}!</b> A <b>Mina da Forja</b> do Ferreiro Doran: ondas de monstros nas galerias e o <b>Capataz da Mina</b> no fundo. Lá caem o <b>Minério Rúnico</b>, a <b>Pedra de Têmpera</b> e o raro <b>Selo da Forja</b>, tudo para o refino. São <b>5 entradas por semana</b>.`,
      ops: eu => [{ label: `⛏️ Entrar sozinho · restam ${Minas.restam()} de ${Minas.limite}`, fn: () => { Minas.entrar(); } },
        { label: Minas.corridaDoGrupo() ? `👥 Entrar com o seu grupo (${Minas.corridaDoGrupo().nome} já começou)` : '👥 Entrar em grupo (2 a 6: mais difícil, saque maior)', fn: () => { Minas.entrar('grupo'); } },
        { label: '🏆 Ranking da Mina', fn: () => { Ranking.mostrar('minas', () => falar('mina')); return true; } }] },
  };
  /* 🌀 pregoeiros das Fendas do Vazio */
  if (typeof Fendas !== 'undefined' && Fendas) for (const F of Fendas.FENDAS) { const D = MASMORRAS[F.zona]; if (!D) continue; const nomes = { fsinos: 'Sineira Odália', fcinzas: 'Cinzeiro Brás', ftrono: 'Arauto Severino' };
    PREG[F.zona] = { nome: nomes[F.zona], fala: eu => {
      const Lmin = D.nivelMin(), c = D.corridaDoGrupo();
      return `🎩 <b>Cuidado, ${eu}!</b> Esta é uma <b>Fenda do Vazio</b>: o <b>${F.nome}</b>. <i>${F.livro}</i><br><br>` +
        `Três ondas${F.fases.some(f => f.t) ? ', um tenente' : ''} e o chefe em <b>15 minutos</b>. O chefe guarda um <b>baú só seu</b> com <b>🌀 Fragmentos do Vazio</b> e, às vezes, uma peça do <b>Conjunto do Vazio</b>. Com ${F.troca.custo} fragmentos eu troco por uma peça.<br><br>` +
        `Nível: <b>${Lmin} ou mais</b>${Lmin < F.lv ? ` <small>(feita para o ${F.lv}: por enquanto o nível máximo do jogo é ${Lmin})</small>` : ''}. Você ainda pode entrar <b>${D.restam()} de ${D.limite} vezes</b> esta semana. ${semanaTxt}` +
        (c ? `<br><br>👥 <b>${String(c.nome || '').replace(/[<>&]/g, '')}</b> já está lá dentro: quem entrar agora enfrenta os mesmos monstros.` : '') +
        `<br><small>Se cair ou sair no meio, volte pelo portal: a corrida continua sem gastar outra entrada.</small>`; },
      ops: eu => [{ label: `${F.icone} Entrar sozinho · restam ${D.restam()} de ${D.limite}`, fn: () => { D.entrar(); } },
        { label: D.corridaDoGrupo() ? `👥 Entrar com quem já está lá dentro (${String(D.corridaDoGrupo().nome || '').replace(/[<>&]/g, '')})` : '👥 Entrar em grupo (2 a 6: monstros mais fortes, mais XP)', fn: () => { D.entrar('grupo'); } },
        { label: `🌀 Trocar fragmentos (você tem ${(P.inv && P.inv.frag_fenda) || 0})`, fn: () => { Fendas.trocar(F.zona, () => falar(F.zona)); return true; } },
        { label: '❓ Como vencer o chefe', fn: () => { dialog(`${F.icone} ${F.nome}`, F.dicaChefe, [{ label: 'Voltar', fn: () => { falar(F.zona); return true; } }]); return true; } }] }; }
  function falar(id) { const p = PREG[id], eu = (P && P.name) || 'viajante'; if (typeof Audio8 !== 'undefined') Audio8.sfx('pick'); dialog(`💬 ${p.nome}`, p.fala(eu), [...p.ops(eu), { label: 'Até mais' }]); }
  const pregs = [];
  function pregoeiros(pai) {
    if (typeof NPCS === 'undefined') return;
    for (const d of DG) { const p = PREG[d.id]; if (!p) continue;
      /* ao lado direito do portal, um pouco à frente, virado para o caminho */
      const lx = (W + 4.6) * K, lz = 10.0 * K, c = Math.cos(d.ry), sn = Math.sin(d.ry), x = d.x + lx * c + lz * sn, z = d.z - lx * sn + lz * c;
      const g = pregoeiroModelo(d.cor); g.scale.setScalar(1.3); g.position.set(x, alturaDegrau(x, z), z); g.rotation.y = d.ry; pai.add(g);
      const n = { id: 'preg_' + d.id, name: p.nome, x: pai.position.x + x, z: pai.position.z + z, g, falar: () => falar(d.id) };
      if (typeof bangSprite === 'function') { const b = bangSprite(); b.position.y = 2.9; g.add(b); n.bang = b; } else n.bang = new THREE.Object3D();
      const cv = document.createElement('canvas'); cv.width = 512; cv.height = 96; const x2 = cv.getContext('2d'); x2.textAlign = 'center'; x2.lineWidth = 7; x2.strokeStyle = '#000';
      x2.font = 'bold 40px Nunito, sans-serif'; x2.strokeText(p.nome, 256, 44); x2.fillStyle = '#ffe2a0'; x2.fillText(p.nome, 256, 44);
      x2.font = 'bold 28px Nunito, sans-serif'; x2.strokeText(d.nome, 256, 84); x2.fillStyle = d.css; x2.fillText(d.nome, 256, 84);
      const pl = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, depthWrite: false, toneMapped: false })); pl.scale.set(3.2, 0.6, 1); pl.position.y = 2.75; g.add(pl);
      n.bangY = 2.9; n.lx = x; n.lz = z; NPCS.push(n); pregs.push(n); }
  }
  /* ⚖️ painel grande do placar das facções (Rone 06/12): na vaga livre do lado da Cripta, virado para o caminho */
  const PF = { x: 46, z: -26, w: 22, h: 10.4, y: 2.2 };
  let pfTex = null, pfCanvas = null, pfT = 0;
  function painelFaccao(pai) {
    if (typeof Faccoes === 'undefined') return;
    pfCanvas = document.createElement('canvas'); pfCanvas.width = 2048; pfCanvas.height = 968;
    pfTex = new THREE.CanvasTexture(pfCanvas); pfTex.encoding = THREE.sRGBEncoding; pfTex.anisotropy = 8;
    const g = new THREE.Group(); g.position.set(PF.x, 0, PF.z); g.rotation.y = -Math.PI / 2; pai.add(g);
    const pedra = PMc('pedra_templo.jpg', [1, 3], 0xe0d8e4, { emissive: new THREE.Color(0.5, 0.47, 0.52), emissiveMap: photo('pedra_templo.jpg', [1, 3]) });
    const add = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; g.add(o); return o; };
    for (const sx of [-1, 1]) { add(new THREE.BoxGeometry(1.1, PF.y + PF.h + 1.2, 1.1), pedra, sx * (PF.w / 2 + 0.55), (PF.y + PF.h + 1.2) / 2, 0);
      add(new THREE.ConeGeometry(0.75, 1.4, 4), pedra, sx * (PF.w / 2 + 0.55), PF.y + PF.h + 1.9, 0).rotation.y = Math.PI / 4; }
    add(new THREE.BoxGeometry(PF.w + 0.4, PF.h + 0.4, 0.5), pedra, 0, PF.y + PF.h / 2, -0.1);
    const m = new THREE.MeshBasicMaterial({ map: pfTex, toneMapped: false });
    const f = new THREE.Mesh(new THREE.PlaneGeometry(PF.w, PF.h), m); f.position.set(0, PF.y + PF.h / 2, 0.17); g.add(f);
    const lz = new THREE.PointLight(0xffe8c0, 1.2, 22, 1.6); lz.position.set(0, PF.y + PF.h, 4); g.add(lz);
    const redesenha = () => { Faccoes.desenhar(pfCanvas); pfTex.needsUpdate = true; };
    Faccoes.ouvir(redesenha); redesenha(); Faccoes.buscar(true);
  }
  if (typeof Jogos !== 'undefined' && Jogos) Object.assign(PREG, Jogos.PREG);
  if (typeof Capitulos !== 'undefined' && Capitulos) Object.assign(PREG, Capitulos.PREG);
  function montar(pai) { for (const d of DG) portal(d, pai); pregoeiros(pai); painelFaccao(pai); if (C.LIM) C.LIM.ext = (x, z) => alturaDegrau(x - pai.position.x, z - pai.position.z); }
  function update(dt, lx, lz) {
    const t = performance.now() / 1000;
    if (typeof Valdora !== 'undefined' && Valdora.avisoPortal) Valdora.avisoPortal();
    if (typeof Valdora !== 'undefined' && Valdora.fumosUpdate) Valdora.fumosUpdate(dt);
    if (pfTex && (pfT -= dt) <= 0) { pfT = 30; Faccoes.buscar(); Faccoes.desenhar(pfCanvas); pfTex.needsUpdate = true; }   /* placar e relógio */
    for (const n of pregs) { const b = n.g.userData.braco; if (b) b.rotation.z = -0.9 + Math.sin(t * 2.2 + n.x) * 0.25; }   /* no Limiar o laço do mundo não roda */
    for (const d of DG) {
      if (!d.g) continue;
      d.tx.rotation = -t * 0.18; d.vm.opacity = 0.85 + Math.sin(t * 2.2) * 0.1; d.brilho.color.setHex(d.cor).multiplyScalar(0.8 + Math.sin(t * 3) * 0.2);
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
    for (const n of pregs) if (Math.hypot(lx - n.lx, lz - n.lz) < 0.7 + r0) return true;   /* o pregoeiro é sólido */
    if (pfTex && Math.abs(lx - PF.x) < 1.2 + r0 && Math.abs(lz - PF.z) < PF.w / 2 + 1.2 + r0) return true;   /* painel das facções */
    for (const d of DG) {
      const dx = (lx - d.x) / K, dz = (lz - d.z) / K, r = r0 / K; if (dx * dx + dz * dz > 260) continue;
      const c = Math.cos(-d.ry), s = Math.sin(-d.ry), px = dx * c + dz * s, pz = -dx * s + dz * c;
      if (Math.abs(pz) < 1.1 + r && Math.abs(px) > W - 0.1 - r && Math.abs(px) < W + 2.1 + r) return true;   /* pilares */
      if (Math.abs(Math.abs(px) - (W + 2.6)) < 0.6 + r && Math.abs(pz - 2.4) < 0.6 + r) return true;          /* braseiros */
      if (pz < -1.2 - r && pz > -3 && Math.abs(px) < W + 2.1) return true;                                     /* atrás do portal */
      if (Math.abs(px + W + 5.4) < 3.8 + r && Math.abs(pz - 10.0) < 0.35 + r) return true;                       /* estela com o nome */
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
