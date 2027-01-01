// =====================================================================
//  Efeitos 3D das habilidades. Cada habilidade ganha um "elemento" pelo
//  nome/ícone (luz, sombra, sangue, veneno, raio, terra, vento, cristal,
//  flecha, dança, físico) e cada elemento tem o próprio visual para cada
//  tipo de golpe: corte, explosão em volta, área no alvo, projétil,
//  dreno, investida, buff e cura. Tudo em brilho aditivo, peças 3D
//  (pilares, espinhos, pedras, arcos de corte) e partículas suaves.
// =====================================================================
'use strict';
const VFX = (() => {
  const CALMA = typeof Calma !== 'undefined' ? Calma : null, setTimeout = CALMA ? CALMA.espera : window.setTimeout.bind(window);   /* 🌫️ calma.js: a espera lembra de quem era o golpe */
  const live = [];                 // efeitos em andamento
  let parts = 0;                   // partículas vivas (limite para não pesar)
  const PMAX = TOUCH ? 260 : 600;
  const ADD = THREE.AdditiveBlending;

  // ---------------- texturas desenhadas
  const tex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); return t; };
  const T = {
    glow: tex(64, 64, (g, w) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.25, 'rgba(255,255,255,.6)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); }),
    spark: tex(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.12, 'rgba(255,255,255,.9)'); r.addColorStop(0.3, 'rgba(255,255,255,.15)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); g.fillStyle = 'rgba(255,255,255,.8)'; g.fillRect(30, 2, 4, 60); g.fillRect(2, 30, 60, 4); }),
    wave: tex(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,0)'); r.addColorStop(0.62, 'rgba(255,255,255,0)'); r.addColorStop(0.82, 'rgba(255,255,255,1)'); r.addColorStop(0.9, 'rgba(255,255,255,.5)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); }),
    beam: tex(16, 128, (g) => { const l = g.createLinearGradient(0, 0, 0, 128); l.addColorStop(0, 'rgba(255,255,255,0)'); l.addColorStop(0.35, 'rgba(255,255,255,.7)'); l.addColorStop(1, 'rgba(255,255,255,1)'); g.fillStyle = l; g.fillRect(0, 0, 16, 128); for (let i = 0; i < 10; i++) { g.fillStyle = `rgba(255,255,255,${0.15 + Math.random() * 0.3})`; g.fillRect(Math.random() * 16, Math.random() * 128, 1.5, 10 + Math.random() * 30); } }),
    slash: tex(256, 32, (g) => { const l = g.createLinearGradient(0, 0, 256, 0); l.addColorStop(0, 'rgba(255,255,255,0)'); l.addColorStop(0.7, 'rgba(255,255,255,.55)'); l.addColorStop(0.97, 'rgba(255,255,255,1)'); l.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = l; g.fillRect(0, 0, 256, 32); g.globalCompositeOperation = 'destination-in'; const v = g.createLinearGradient(0, 0, 0, 32); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(0.55, 'rgba(0,0,0,1)'); v.addColorStop(0.8, 'rgba(0,0,0,1)'); v.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = v; g.fillRect(0, 0, 256, 32); }),
    rune: tex(256, 256, (g) => {
      g.translate(128, 128); g.strokeStyle = '#fff'; g.fillStyle = '#fff'; g.lineWidth = 4;
      g.beginPath(); g.arc(0, 0, 120, 0, 6.29); g.stroke(); g.lineWidth = 2; g.beginPath(); g.arc(0, 0, 104, 0, 6.29); g.stroke(); g.beginPath(); g.arc(0, 0, 60, 0, 6.29); g.stroke();
      for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; g.beginPath(); g.moveTo(Math.cos(a) * 104, Math.sin(a) * 104); g.lineTo(Math.cos(a + 2.094) * 104, Math.sin(a + 2.094) * 104); g.stroke(); }
      g.font = 'bold 15px serif'; g.textAlign = 'center'; const R = 'ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒ';
      for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283; g.save(); g.rotate(a); g.fillText(R[i], 0, -108); g.restore(); }
    }),
    swirl: tex(128, 128, (g) => { g.translate(64, 64); for (let k = 0; k < 4; k++) { g.rotate(Math.PI / 2); g.beginPath(); for (let t = 0; t < 1; t += 0.02) { const r = t * 62, a = t * 5; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 7; g.stroke(); } const r = g.createRadialGradient(0, 0, 0, 0, 0, 64); r.addColorStop(0, 'rgba(255,255,255,0)'); r.addColorStop(0.3, 'rgba(255,255,255,.4)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(-64, -64, 128, 128); }),
    smoke: tex(64, 64, (g) => { for (let i = 0; i < 9; i++) { const x = 18 + Math.random() * 28, y = 18 + Math.random() * 28, r = g.createRadialGradient(x, y, 0, x, y, 20); r.addColorStop(0, 'rgba(255,255,255,.35)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); } }),
    plus: tex(64, 64, (g) => { g.shadowColor = '#fff'; g.shadowBlur = 10; g.fillStyle = '#fff'; g.fillRect(26, 10, 12, 44); g.fillRect(10, 26, 44, 12); }),
    note: tex(64, 64, (g) => { g.fillStyle = '#fff'; g.font = 'bold 50px serif'; g.textAlign = 'center'; g.fillText('♫', 32, 50); }),
    feather: tex(32, 96, (g) => { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(16, 48, 9, 44, 0, 0, 6.3); g.fill(); g.strokeStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.moveTo(16, 4); g.lineTo(16, 92); g.stroke(); }),
  };
  T.beam.wrapT = THREE.RepeatWrapping;
  // espírito: cabeça redonda, cauda ondulada e olhos vazados
  T.ghost = tex(160, 240, (g) => {
    /* 23/12: redesenhado em tamanho grande: cabeça redonda, bracinhos, cauda que afina e enrola, borda acesa e corpo translúcido */
    const forma = () => { g.beginPath(); g.moveTo(30, 92); g.bezierCurveTo(26, 34, 58, 18, 82, 18); g.bezierCurveTo(112, 18, 138, 40, 132, 94); g.bezierCurveTo(150, 100, 154, 122, 142, 128); g.bezierCurveTo(134, 131, 128, 124, 126, 120); g.bezierCurveTo(124, 158, 104, 176, 98, 194); g.bezierCurveTo(94, 208, 104, 216, 114, 212); g.bezierCurveTo(106, 232, 74, 228, 70, 202); g.bezierCurveTo(66, 180, 42, 160, 36, 120); g.bezierCurveTo(34, 126, 24, 132, 17, 126); g.bezierCurveTo(8, 116, 14, 98, 30, 92); g.closePath(); };
    g.save(); g.shadowColor = '#fff'; g.shadowBlur = 16; forma(); g.fillStyle = 'rgba(255,255,255,.5)'; g.fill(); g.restore();
    g.save(); forma(); g.clip(); const r = g.createRadialGradient(80, 70, 6, 80, 92, 96); r.addColorStop(0, 'rgba(255,255,255,.75)'); r.addColorStop(.55, 'rgba(255,255,255,.25)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 160, 240);
    g.strokeStyle = 'rgba(255,255,255,.28)'; g.lineWidth = 5; for (const x of [58, 82, 106]) { g.beginPath(); g.moveTo(x, 124); g.quadraticCurveTo(x + 6, 160, 86, 196); g.stroke(); } g.restore();
    g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 4; forma(); g.stroke();
    g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; for (const [x, a] of [[62, .12], [100, -.12]]) { g.beginPath(); g.ellipse(x, 74, 9, 14, a, 0, 6.3); g.fill(); } g.beginPath(); g.ellipse(81, 104, 8, 6, 0, 0, 6.3); g.fill();
    g.globalCompositeOperation = 'source-over'; g.fillStyle = '#fff'; for (const x of [65, 103]) { g.beginPath(); g.arc(x, 69, 3.4, 0, 6.3); g.fill(); }
  });

  // ---------------- geometrias reutilizadas
  const G = {
    plane: (() => { const g = new THREE.PlaneGeometry(1, 1); g.rotateX(-Math.PI / 2); return g; })(),
    vplane: new THREE.PlaneGeometry(1, 1),
    pillar: new THREE.CylinderGeometry(1, 1, 1, 24, 1, true).translate(0, 0.5, 0),
    cone: new THREE.ConeGeometry(0.32, 1, 6).translate(0, 0.5, 0),
    shard: new THREE.OctahedronGeometry(0.28, 0),
    rock: new THREE.DodecahedronGeometry(0.5, 0),
    arrow: new THREE.BoxGeometry(0.05, 0.05, 1.0),
    seg: new THREE.CylinderGeometry(0.05, 0.05, 1, 5, 1, true).rotateX(Math.PI / 2).translate(0, 0, 0.5),
    tornado: new THREE.CylinderGeometry(1.6, 0.35, 1, 20, 1, true).translate(0, 0.5, 0),
  };
  // arco de corte em 3D (u ao longo do arco: a ponta brilha, a cauda some)
  function arcGeo(r1, r2, span) {
    const segs = 24, pos = [], uv = [], idx = [];
    for (let i = 0; i <= segs; i++) { const u = i / segs, a = -span / 2 + span * u; for (const [r, v] of [[r1, 0], [r2, 1]]) { pos.push(Math.sin(a) * r, 0, Math.cos(a) * r); uv.push(u, v); } }
    for (let i = 0; i < segs; i++) { const b = i * 2; idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return g;
  }
  const ARC = arcGeo(0.9, 2.3, Math.PI * 1.1), ARC_BIG = arcGeo(1.2, 3.4, Math.PI * 1.3);

  const mat = (map, color, o = {}) => new THREE.MeshBasicMaterial({ map, color, transparent: true, blending: ADD, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, fog: false, ...o });
  const smat = (map, color, o = {}) => new THREE.SpriteMaterial({ map, color, transparent: true, blending: ADD, depthWrite: false, toneMapped: false, fog: false, ...o });
  const add = (obj, life, upd, done) => { scene.add(obj); live.push({ obj, t: 0, life, upd, done, cx: CALMA && CALMA.cx }); return obj; };
  const C = c => new THREE.Color(c);

  // ---------------- peças básicas
  function particle(pos, color, o = {}) { if (typeof naoVisto === 'function' && typeof running !== 'undefined' && running && naoVisto()) return;
    if (parts >= PMAX) return; if (CALMA && CALMA.cx) { if (!CALMA.passa()) return; color = CALMA.corDe(color); }
    parts++;
    const s = new THREE.Sprite(smat(o.map || T.glow, color, { opacity: o.op ?? 1 }));
    s.position.copy(pos); const sz = o.size ?? 0.35; s.scale.setScalar(sz);
    const v = o.v || new THREE.Vector3(rand(-1, 1), rand(0.5, 2), rand(-1, 1)).multiplyScalar(o.speed ?? 2);
    const gr = o.g ?? 0, drag = o.drag ?? 1.5, grow = o.grow ?? 0, spin = o.spin ? rand(-4, 4) : 0;
    add(s, o.life ?? rand(0.4, 0.8), (k, dt) => {
      v.y -= gr * dt; v.multiplyScalar(Math.max(0, 1 - drag * dt)); s.position.addScaledVector(v, dt);
      s.scale.setScalar(sz * (1 + grow * k) * (o.shrink ? 1 - k * 0.8 : 1)); s.material.opacity = (o.op ?? 1) * (1 - k) * (k < 0.1 ? k * 10 : 1);
      if (spin) s.material.rotation += spin * dt;
    }, () => { parts--; });
  }
  function puff(pos, color, n, o = {}) { for (let i = 0; i < n; i++) particle(pos, color, o); }
  /* 23/12: as peças de luz (estalo, onda, círculo, coluna, raio...) são desenhadas no shader de golpes.js. Antes eram texturas de 64 e
     128 pixels em cilindros e placas: a coluna tinha borda dura e tapava o herói de branco */
  function flash(pos, color, size = 2.5, life = 0.25) { Golpes.luz('estalo', { x: pos.x, y: pos.y, z: pos.z, h: size * 1.45, cor: C(color).getHex(), life: life * 1.35, frente: 0.5 + size * 0.2 }); }
  function wave(x, z, r, color, life = 0.5, y) { Golpes.luz('onda', { x, y: (y ?? groundY(x, z)) + 0.12, z, h: r * 2.15, cor: C(color).getHex(), life: life * 1.2 }); }
  function rune(x, z, r, color, life = 1, follow) { Golpes.luz('circulo', { x, y: groundY(x, z) + 0.09, z, h: r * 2.1, cor: C(color).getHex(), life, p: [1 / Math.max(0.6, Math.min(1.4, life)), 1, 1], upd: follow ? (k, dt, f) => f.m.position.set(P.x, P.y + 0.09, P.z) : null }); }
  function pillar(x, z, r, h, color, life = 0.7, follow, op = 1) { Golpes.luz('coluna', { x, y: groundY(x, z), z, w: r * 3.6, h: h * 1.1, cor: C(color).getHex(), life, forca: 0.35 + op * 0.65, frente: 0.1, upd: follow ? (k, dt, f) => f.m.position.set(P.x, P.y, P.z) : null }); }
  /* brotos 3D (golpes.js): pedra, cristal ou espinho em brasa quando a cor é de sangue ou de breu */
  function spikes(x, z, n, r, color, kind, life = 0.9, h = 1.6) {
    const c = C(color), escuro = Math.max(c.r, c.g, c.b) < 0.6; Golpes.brotos(x, z, n, r, kind === 'rocha' ? 0x8f8172 : escuro ? 0xff1c2c : color, kind === 'rocha' ? 'rocha' : escuro ? 'espinho' : 'cristal', life, h);
    puff(new THREE.Vector3(x, groundY(x, z) + 0.3, z), kind === 'rocha' ? 0x8a7a68 : color, 6, { map: T.smoke, size: 1.2, grow: 1.5, speed: 2, op: 0.35 });
  }
  // raio em zigue-zague (de cima ou entre dois pontos)
  function bolt(from, to, color, life = 0.35, width = 1) {
    Golpes.luz('raio', { de: from, para: to, h: 2.6 * width, cor: C(color).getHex(), life: life * 1.3, p: [0.11, 1.15, 0], frente: 0.4 }); flash(to, color, 2.4, 0.3);
  }
  // corte: arco colorido varrendo na frente do personagem, com um núcleo branco
  function arc(color, big, tilt = rand(-0.5, 0.5), dir = 1) {
    const geo = big ? ARC_BIG : ARC, g = new THREE.Group();
    const m = new THREE.Mesh(geo, mat(T.slash, color)), w = new THREE.Mesh(geo, mat(T.slash, 0xffffff)); g.add(m); g.add(w);
    g.position.set(P.x, P.y + 1.05, P.z); g.rotation.set(0, P.face, tilt);
    add(g, 0.26, k => {
      g.position.set(P.x, P.y + 1.05, P.z);
      const s = 1 + k * 0.25, ry = (-0.9 + k * 1.8) * dir, op = k < 0.2 ? 1 : 1 - (k - 0.2) / 0.8;
      m.rotation.y = ry; m.scale.set(s * dir, s, s); m.material.opacity = op;
      w.rotation.y = ry; w.scale.set(s * 0.96 * dir, s, s * 0.96); w.material.opacity = op * 0.7;
    }, () => { m.material.dispose(); w.material.dispose(); });
  }
  const ZV = new THREE.Vector3(0, 0, 1);
  /* cauda de luz atrás de um projétil: segue(posição, direção, distância) a cada quadro; cresce conforme ele se afasta da mão */
  function cometa(from, color, h, comp, life) {
    const v0 = from.clone(), n = new THREE.Vector3(), f = Golpes.luz('cometa', { de: from, para: from.clone().add(new THREE.Vector3(0, 0.01, 0)), h, cor: C(color).getHex(), life, frente: 0.35 });
    f.segue = (p, dir, d) => { n.copy(dir).multiplyScalar(1 / Math.max(0.001, d)); const c = Math.max(h * 0.6, Math.min(comp, p.distanceTo(v0) + h * 0.5)), a = f.u.uDe.value, b = f.u.uPara.value; b.copy(p).addScaledVector(n, h * 0.5); a.copy(b).addScaledVector(n, -c - h * 0.5); f.u.uAsp.value = (c + h * 0.5) / (h * 0.5); };
    return f;
  }
  function projectile(from, tgt, color, style, onHit, speed = 22) {
    const g = new THREE.Group(); g.position.copy(from);
    let body = null;
    if (style === 'flecha') { body = new THREE.Mesh(G.arrow, new THREE.MeshBasicMaterial({ color: 0xe8dcc0 })); g.add(body); }
    else if (style === 'cristal') { body = new THREE.Mesh(G.shard, new THREE.MeshPhongMaterial({ color, emissive: C(color).multiplyScalar(0.6), shininess: 100 })); g.add(body); }
    else if (style === 'sombra') { body = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), new THREE.MeshBasicMaterial({ color: 0x08000c })); g.add(body); }
    const halo = new THREE.Sprite(smat(T.glow, color)); halo.scale.setScalar(style === 'flecha' ? 0.5 : style === 'sombra' ? 1.3 : 1.0); g.add(halo);
    if (style !== 'flecha') { const c = new THREE.Sprite(smat(T.spark, 0xffffff)); c.scale.setScalar(0.6); g.add(c); }
    let done = false, trailT = 0;
    const tp = new THREE.Vector3(), dir = new THREE.Vector3(), cauda = cometa(from, color, style === 'flecha' ? 0.45 : 1.05, style === 'flecha' ? 1.6 : 2.6, 3); halo.visible = false;
    add(g, 3, (k, dt) => {
      if (done) return;
      if (!tgt || tgt.dead) { done = true; return; }
      tp.set(tgt.x, groundY(tgt.x, tgt.z) + Math.min(tgt.model.h * 0.5, 3), tgt.z);
      dir.subVectors(tp, g.position); const d = dir.length(); cauda.segue(g.position, dir, d);
      if (d < 0.6) { done = true; onHit && onHit(tgt); impact(tp, color, style); return; }
      dir.multiplyScalar(1 / d); g.position.addScaledVector(dir, Math.min(d, speed * dt));
      if (body) { if (style === 'flecha') body.quaternion.setFromUnitVectors(ZV, dir); else { body.rotation.x += dt * 9; body.rotation.y += dt * 7; } }
      halo.material.rotation += dt * 6;
      if ((trailT -= dt) <= 0) { trailT = 0.05; particle(g.position, color, { map: T.spark, size: style === 'flecha' ? 0.16 : 0.3, speed: 0.9, life: 0.4, shrink: true, op: 0.9 }); if (style === 'sombra') particle(g.position, 0x6a20a0, { map: T.smoke, size: 0.7, speed: 0.6, life: 0.5, op: 0.6 }); }
    }, () => { cauda.acaba(); g.traverse(o => { if (o.material) o.material.dispose(); }); });
    live[live.length - 1].alive = () => !done;
  }
  function impact(p, color, style) {
    flash(p, color, style === 'flecha' ? 1.2 : 2.2, 0.25);
    puff(p, color, style === 'flecha' ? 4 : 10, { map: T.spark, size: 0.3, speed: 5, g: 6, life: 0.45, spin: true });
  }

  // ---------------- elemento de cada habilidade
  const RX = [
    ['luz', /sagrad|luz|fé|bênç|divin|santu|julgam|dourad|aurora|radiant|prisma|purific|promessa|muralha|auren|✝|☀|🌟|✨|💛|🔆|🌅/i],
    ['sangue', /sangu|drenar|absorver|vorazes|fúria|massacre|🩸|😡/i],
    ['veneno', /venen|praga|pútrid|☠|☣|🦠|areia nos olhos/i],
    ['raio', /elétric|trovej|sobrecarga|raio(?! sagrado| da essência)|bigorna|⚡|🌩|🔋|🗼/i],
    ['terra', /pedra|avalanche|esmag|terremoto|🪨|🗿|bruta|pesado|martelada atordoante/i],
    ['vento', /brisa|redemoinho|giratório|tempestade de lâminas|espíritos|🌀|🍃|🌪|🪶/i],
    ['cristal', /memória|lembrança|cristal|espelho|prisão|💙|🦋|🪞|🔷/i],
    ['flecha', /flecha|tiro|🏹|➹|falcão|setas/i],
    ['danca', /encantador|finale|dança|chicote/i],
    ['espinho', /espinho/i],
    ['sombra', /sombr|abismo|vazio|eclipse|pacto|maldiç|esfera|fome|portal|apagar|essência|entre|escolha|possibilidades|voltem|🌑|🔮|🕳|⚫|🟣|🌘|⛓/i],
    ['vida', /cura|abraço|eco da vida|💖|🤍|💗|🙏/i],
  ];
  const cache = {};
  function elem(s) {
    if (cache[s.id + s.name]) return cache[s.id + s.name];
    const t = s.name + ' ' + (s.icon || '') + ' ' + (s.desc || '');
    let e = 'fisico';
    for (const src of [s.name, s.icon || '', t]) { for (const [k, rx] of RX) if (rx.test(src)) { e = k; break; } if (e !== 'fisico') break; }
    return (cache[s.id + s.name] = e);
  }
  const at = (m, up = 0.5) => new THREE.Vector3(m.x, groundY(m.x, m.z) + Math.min(m.model.h * up, 3.2), m.z);
  const me = (up = 1) => new THREE.Vector3(P.x, P.y + up, P.z);

  // ---------------- por tipo de habilidade
  /* 23/12: cada habilidade dos heróis tem a própria cena (cenas.js); o que vem abaixo só vale para quem não tem */
  const cena = (s, tgt, o) => typeof Cenas !== 'undefined' && Cenas.toca(s, tgt, o);
  function strike(s, tgt) { if (cena(s, tgt)) return;
    const e = elem(s), c = s.color, p = at(tgt);
    const n = Math.min(3, s.hits || 1);
    for (let i = 0; i < n; i++) setTimeout(() => arc(c, s.mult >= 2.5, i % 2 ? 0.6 : -0.5, i % 2 ? -1 : 1), i * 90);
    setTimeout(() => {
      flash(p, c, 2.6);
      if (e === 'raio') bolt(p.clone().add(new THREE.Vector3(rand(-1, 1), 9, rand(-1, 1))), p, 0xbfe4ff, 0.35);
      else if (e === 'luz') { pillar(tgt.x, tgt.z, 0.9, 6, 0xffe8a0, 0.5); wave(tgt.x, tgt.z, 2.2, 0xffd060, 0.4); }
      else if (e === 'terra') { spikes(tgt.x, tgt.z, 5, 1.6, 0xb0a090, 'rocha', 0.8, 1.2); wave(tgt.x, tgt.z, 2.6, 0xc0a070, 0.4); }
      else if (e === 'sombra' || e === 'sangue') puff(p, e === 'sangue' ? 0xc01020 : 0x7a30c0, 14, { map: T.spark, size: 0.35, speed: 6, g: 4, life: 0.5, spin: true });
      else puff(p, c, 10, { map: T.spark, size: 0.3, speed: 6, g: 5, life: 0.45, spin: true });
      if (s.plunder || s.steal) puff(p, 0xffcf40, 8, { map: T.spark, size: 0.25, speed: 4, g: 7 });
    }, 70);
  }
  function nova(s) { if (cena(s)) return;
    const e = elem(s), c = s.color, r = s.r || 4, x = P.x, z = P.z;
    wave(x, z, r, c, 0.55); setTimeout(() => wave(x, z, r * 0.7, 0xffffff, 0.4), 80);
    flash(me(1), c, 3, 0.3);
    if (ESP_NOVA[s.id]) { ESP_NOVA[s.id](s, x, z); return; }
    if (e === 'vento' || /redemoinho|giratório|tempestade/i.test(s.name)) {
      const m = new THREE.Mesh(G.tornado, mat(T.beam, c)); m.position.set(x, groundY(x, z), z);
      add(m, 0.8, (k, dt) => { m.position.set(P.x, P.y, P.z); m.rotation.y += dt * 14; const w = r * 0.45 * Math.min(1, k * 4); m.scale.set(w, 3.2 * Math.min(1, k * 3), w); m.material.opacity = (1 - k) * 0.42; m.material.map.offset.y -= dt * 3; });
      for (let i = 0; i < 3; i++) setTimeout(() => arc(c, true, rand(-0.3, 0.3), i % 2 ? 1 : -1), i * 80);
      for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; particle(new THREE.Vector3(x + Math.cos(a) * r * 0.6, groundY(x, z) + 0.4, z + Math.sin(a) * r * 0.6), c, { v: new THREE.Vector3(-Math.sin(a) * 6, 3, Math.cos(a) * 6), size: 0.35, life: 0.6, drag: 1 }); }
    } else if (e === 'luz') {
      for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, px = x + Math.cos(a) * r * 0.7, pz = z + Math.sin(a) * r * 0.7; setTimeout(() => pillar(px, pz, 0.55, 7, 0xffe8a0, 0.6), i * 40); }
      rune(x, z, r * 0.8, 0xffd870, 0.9);
    } else if (e === 'terra' || /bigorna/i.test(s.name)) {
      spikes(x, z, 12, r, 0xb0a090, 'rocha', 1.0, 1.6);
      if (/bigorna/i.test(s.name)) for (let i = 0; i < 6; i++) setTimeout(() => meteor(x + rand(-r, r) * 0.7, z + rand(-r, r) * 0.7, 0x808890, 0.6), i * 70);
    } else if (/^espinhos/.test(s.fx || '')) { /* os espinhos já vêm do skillFx */
    } else if (e === 'sangue' || e === 'espinho') {
      spikes(x, z, 14, r, e === 'sangue' ? 0x8a0a14 : 0x2a1020, 'cristal', 0.9, 1.9);
    } else if (e === 'cristal') {
      spikes(x, z, 12, r, 0x8ad8ff, 'cristal', 1.1, 1.7);
    } else if (e === 'sombra') {
      dome(x, z, r, 0x6a20b0);
    } else if (e === 'danca') {
      for (let i = 0; i < 10; i++) particle(me(1.6), [0xff4fa3, 0xffcf40, 0x4fd1ff][i % 3], { map: T.note, size: 0.6, speed: 3.5, g: -1, life: 1.0, op: 1 });
      for (let i = 0; i < 2; i++) setTimeout(() => arc(c, true, rand(-0.3, 0.3), i ? -1 : 1), i * 100);
    } else if (e === 'raio') {
      for (let i = 0; i < 5; i++) setTimeout(() => { const a = rand(0, TAU), d = rand(1, r), px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d, gy = groundY(px, pz); bolt(new THREE.Vector3(px + rand(-1, 1), gy + 9, pz), new THREE.Vector3(px, gy + 0.2, pz), 0xbfe4ff, 0.3); }, i * 70);
    } else if (e === 'vida') {
      heal(s, true);
    } else {
      puff(new THREE.Vector3(x, groundY(x, z) + 0.3, z), 0xb8a890, 14, { map: T.smoke, size: 1.4, grow: 1.6, speed: 5, drag: 3, op: 0.45 });
      for (let i = 0; i < 2; i++) setTimeout(() => arc(c, true, rand(-0.3, 0.3), i ? -1 : 1), i * 90);
    }
  }
  function dome(x, z, r, color) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12, 0, TAU, 0, Math.PI / 2), mat(T.swirl, color)); m.position.set(x, groundY(x, z), z);
    add(m, 0.7, (k, dt) => { const s = r * Math.sqrt(k); m.scale.set(s, s * 0.8, s); m.rotation.y += dt * 4; m.material.opacity = (1 - k) * 0.9; }, () => m.geometry.dispose());
    puff(new THREE.Vector3(x, groundY(x, z) + 0.5, z), 0x3a0a5a, 12, { map: T.smoke, size: 1.4, grow: 1.5, speed: 4, op: 0.5 });
  }
  function meteor(x, z, color, size = 1) {
    const gy = groundY(x, z), m = new THREE.Mesh(G.rock, PM('rocha_clara.jpg', [1, 1], color)); m.scale.setScalar(size);
    const sx = x + rand(-3, 3), sy = gy + 12, sz = z + rand(-3, 3); m.position.set(sx, sy, sz);
    add(m, 0.45, (k, dt) => { m.position.set(sx + (x - sx) * k, sy + (gy + 0.3 - sy) * k * k, sz + (z - sz) * k); m.rotation.x += dt * 8; m.rotation.z += dt * 6; if (Math.random() < 0.6) particle(m.position, 0xffa050, { size: 0.5, speed: 0.4, life: 0.3 }); },
      () => { m.material.dispose(); wave(x, z, 2.2 * size, 0xd0a070, 0.4); puff(new THREE.Vector3(x, gy + 0.3, z), 0x9a8a78, 8, { map: T.smoke, size: 1.2, grow: 1.5, speed: 4, op: 0.5 }); flash(new THREE.Vector3(x, gy + 0.5, z), 0xffb060, 2, 0.2); });
  }

  // =================================================================
  //  ✨ Efeitos próprios das magias de área dos heróis (pedido do Rone: várias só desenhavam
  //  um círculo de runas no chão). Cada uma ganha uma cena em 3D com a cara do herói.
  // =================================================================
  // esfera do Vazio: uma bola negra que cresce, puxa tudo para dentro e implode num clarão
  function orbeVazio(x, y, z, r, cor = 0x9a50ff, life = 0.9) {
    Golpes.luz('vazio', { x, y, z, h: r * 2.9, cor, life, frente: r * 0.6 });
    const g = new THREE.Object3D(); add(g, life, () => {
      if (Math.random() < 0.8) { const a = rand(0, TAU), d = r * 1.6, h = rand(-0.5, 1.5); particle(new THREE.Vector3(x + Math.cos(a) * d, y + h, z + Math.sin(a) * d), cor, { v: new THREE.Vector3(-Math.cos(a) * d * 2.2, -h * 2, -Math.sin(a) * d * 2.2), drag: 0, life: 0.45, size: 0.3, shrink: true }); }
    }, () => { const p = new THREE.Vector3(x, y, z); flash(p, 0xd8b0ff, r * 1.8, 0.35); wave(x, z, r * 1.3, cor, 0.5); puff(p, 0x2a0040, 10, { map: T.smoke, size: 1.4, grow: 1.6, speed: 5, op: 0.6 }); });
  }
  // correntes: elos de luz que saem do chão em volta e prendem o centro
  function correntes(x, z, r, cor, n = 7, deChao = true) {
    const gy = groundY(x, z), c0 = new THREE.Vector3(x, gy + 1.1, z);
    for (let i = 0; i < n; i++) setTimeout(() => {
      const a = i / n * TAU + rand(-0.2, 0.2), px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r, pe = new THREE.Vector3(px, groundY(px, pz) + 0.1, pz);
      Golpes.luz('corrente', { de: deChao ? pe : c0, para: deChao ? c0 : pe, h: 0.62, cor, life: 0.8, frente: 0.3 }); flash(pe, cor, 1.3, 0.25);
      for (let j = 1; j < 5; j++) particle(new THREE.Vector3().lerpVectors(pe, c0, j / 5), cor, { map: T.spark, size: 0.45, speed: 0.3, life: 0.5 });
    }, i * 45);
  }
  // espíritos que mergulham do céu sobre o alvo, um por "possibilidade"
  function mergulho(x, z, cor, n, r) {
    const gy = groundY(x, z);
    for (let i = 0; i < n; i++) setTimeout(() => {
      const a = i / n * TAU + rand(-0.3, 0.3), sx = x + Math.cos(a) * r * 1.6, sz = z + Math.sin(a) * r * 1.6, sy = gy + 7, alvo = new THREE.Vector3(x + rand(-0.6, 0.6), gy + 0.6, z + rand(-0.6, 0.6));
      const sp = new THREE.Sprite(smat(T.ghost, cor)); sp.scale.set(1.9, 2.8, 1); const h = new THREE.Sprite(smat(T.glow, cor, { opacity: 0.7 })); h.scale.setScalar(3.6);
      const g = new THREE.Group(); g.add(h); g.add(sp); g.position.set(sx, sy, sz); let tr = 0;
      add(g, 0.42, (k, dt) => { const e = k * k; g.position.set(sx + (alvo.x - sx) * e, sy + (alvo.y - sy) * e, sz + (alvo.z - sz) * e); sp.material.rotation = Math.atan2(alvo.x - sx, sy - alvo.y) * 0.6; if ((tr -= dt) <= 0) { tr = 0.03; particle(g.position, cor, { map: T.ghost, size: 0.8, speed: 0.1, life: 0.3, shrink: true, op: 0.5 }); } },
        () => { g.traverse(o => { if (o.material) o.material.dispose(); }); flash(alvo, cor, 3.2, 0.3); flash(alvo, 0xffffff, 1.8, 0.2); wave(x, z, r, cor, 0.45); pillar(alvo.x, alvo.z, 0.45, 6, cor, 0.5);
          for (let q = 0; q < 6; q++) { const b = q / 6 * TAU; particle(alvo, cor, { map: T.ghost, size: 0.5, v: new THREE.Vector3(Math.cos(b) * 5, 2.5, Math.sin(b) * 5), drag: 3, life: 0.6, shrink: true }); } });
    }, i * 170);
  }
  // redemoinho de espíritos em volta do alvo
  function ciclone(x, z, r, cor, life = 1.1) {
    const gy = groundY(x, z), m = new THREE.Mesh(G.tornado, mat(T.beam, cor)); m.position.set(x, gy, z);
    add(m, life, (k, dt) => { m.rotation.y += dt * 12; const w = r * 0.5 * Math.min(1, k * 4) * (k > 0.8 ? (1 - k) * 5 : 1); m.scale.set(w, 4 * Math.min(1, k * 3), w); m.material.opacity = (1 - k * 0.7) * 0.4; m.material.map.offset.y -= dt * 3; });
    for (let i = 0; i < 8; i++) { const sp = new THREE.Sprite(smat(T.ghost, cor)); sp.scale.set(0.8, 1.15, 1); const a0 = i / 8 * TAU, h0 = 0.6 + (i % 4) * 0.7;
      add(sp, life, k => { const a = a0 + k * 9, rr = r * (0.9 - k * 0.4); sp.position.set(x + Math.cos(a) * rr, gy + h0 + k * 1.5, z + Math.sin(a) * rr); sp.material.opacity = k < 0.1 ? k * 10 : 1 - Math.max(0, k - 0.75) * 4; }); }
    setTimeout(() => { flash(new THREE.Vector3(x, gy + 1.2, z), cor, 3.5, 0.35); wave(x, z, r * 1.2, cor, 0.5); }, life * 900);
  }
  // ondas de choque empilhadas (grito, rugido, pisada)
  function choque(x, z, r, cor, n = 3, poeira = 0x9a8a78) {
    for (let i = 0; i < n; i++) setTimeout(() => { wave(x, z, r * (0.5 + i * 0.3), cor, 0.5); wave(x, z, r * (0.35 + i * 0.3), 0xffffff, 0.3); }, i * 110);
    const gy = groundY(x, z); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; particle(new THREE.Vector3(x + Math.cos(a), gy + 0.3, z + Math.sin(a)), poeira, { map: T.smoke, size: 1.3, grow: 1.4, v: new THREE.Vector3(Math.cos(a) * r * 1.6, 1, Math.sin(a) * r * 1.6), drag: 2.5, life: 0.8, op: 0.45 }); }
    if (typeof TREMOR !== 'undefined') TREMOR = Math.max(TREMOR, CALMA ? CALMA.treme(0.3) : 0.3);
  }
  const ESP_NOVA = {
    // Mãe
    correntesBrancas: (s, x, z) => { correntes(x, z, s.r || 5, 0xf0f0ff, 8, false); wave(x, z, s.r || 5, 0xe8e8ff, 0.6); },
    voltem: (s, x, z) => { for (let i = 0; i < 2; i++) setTimeout(() => arc(0xf0f0ff, true, rand(-0.3, 0.3), i ? -1 : 1), i * 100); pillar(x, z, 1.1, 8, 0xe8e8ff, 0.8, true); heal(s, true); wave(x, z, s.r || 6, 0xffffff, 0.6); },
    voltemTodos: (s, x, z) => { for (let i = 0; i < 4; i++) setTimeout(() => arc(0xf0f0ff, true, rand(-0.4, 0.4), i % 2 ? -1 : 1), i * 90); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, r = (s.r || 9) * 0.65; setTimeout(() => pillar(x + Math.cos(a) * r, z + Math.sin(a) * r, 0.5, 7, 0xe8e8ff, 0.6), i * 40); } heal(s, true); },
    gritoGuardia: (s, x, z) => { choque(x, z, s.r || 7, 0xf0f0ff, 4, 0xc8c8d8); flash(me(1.6), 0xffffff, 4, 0.3); },
    passosTremem: (s, x, z) => { choque(x, z, s.r || 8, 0xc0a070, 3); spikes(x, z, 14, s.r || 8, 0xb0a090, 'rocha', 1.0, 1.8); for (let i = 0; i < 5; i++) setTimeout(() => meteor(x + rand(-1, 1) * (s.r || 8) * 0.6, z + rand(-1, 1) * (s.r || 8) * 0.6, 0x9a8a78, 0.5), 150 + i * 60); if (typeof TREMOR !== 'undefined') TREMOR = Math.max(TREMOR, 0.6); },
    // Kravenox
    rugido: (s, x, z) => { choque(x, z, s.r || 7, 0xd01a2a, 4, 0x3a0a14); flash(me(1.6), 0xff2030, 3.5, 0.3); },
    // Seraphyne
    silencioV: (s, x, z) => orbeVazio(x, P.y + 1.2, z, (s.r || 6) * 0.55, s.color || 0x9a50ff, 0.8),
    apagar: (s, x, z) => { orbeVazio(x, P.y + 1.5, z, (s.r || 10) * 0.6, 0x9a50ff, 1.1); correntes(x, z, s.r || 10, 0x7a30c0, 10, false); },
    buracoNegro: (s, x, z) => { orbeVazio(x, P.y + 2, z, (s.r || 8) * 0.6, 0x6a20b0, 1.3); const m = new THREE.Mesh(G.plane, mat(T.swirl, 0x9a50ff)); m.position.set(x, groundY(x, z) + 0.15, z); add(m, 1.3, (k, dt) => { m.rotation.y -= dt * 8; const q = (s.r || 8) * 2.4 * (1 - k * 0.7); m.scale.set(q, 1, q); m.material.opacity = 1 - k * 0.5; }); },
  };
  const ESP_BLAST = {
    // Erya: cada possibilidade é um espírito que mergulha
    possibilidades: (s, x, z) => mergulho(x, z, 0xfff6c0, 3, s.r || 4),
    todasEscolhas: (s, x, z) => { mergulho(x, z, 0xfff6c0, 3, s.r || 8); setTimeout(() => mergulho(x, z, 0xffffff, 3, (s.r || 8) * 0.6), 260); },
    destinoQuebrado: (s, x, z) => { mergulho(x, z, 0xfff6c0, 3, s.r || 7); setTimeout(() => { const gy = groundY(x, z); for (let i = 0; i < 20; i++) particle(new THREE.Vector3(x, gy + 1, z), 0xfff6c0, { map: T.spark, size: 0.5, speed: 9, g: 8, life: 0.8, spin: true }); flash(new THREE.Vector3(x, gy + 1, z), 0xffffff, 5, 0.35); }, 520); },
    tormenta: (s, x, z) => ciclone(x, z, s.r || 5, 0xfff6c0),
    // Seraphyne
    portal: (s, x, z) => { for (let i = 0; i < 3; i++) { const a = i / 3 * TAU, r = (s.r || 4) * 0.55; setTimeout(() => orbeVazio(x + Math.cos(a) * r, groundY(x, z) + 1, z + Math.sin(a) * r, 1.1, 0x9a50ff, 0.7), i * 90); } },
    esferaVazio: (s, x, z) => orbeVazio(x, groundY(x, z) + 1.4, z, (s.r || 4) * 0.6, 0x9a50ff, 0.9),
    correntesVazio: (s, x, z) => { correntes(x, z, s.r || 5, 0xb26bff, 8, true); setTimeout(() => orbeVazio(x, groundY(x, z) + 1.1, z, 1.2, 0x7a30c0, 0.6), 300); },
    fimDeTudo: (s, x, z) => { orbeVazio(x, groundY(x, z) + 2.5, z, (s.r || 8) * 0.6, 0x6a20b0, 1.3); pillar(x, z, (s.r || 8) * 0.4, 14, 0x9a50ff, 1.2); correntes(x, z, s.r || 8, 0xb26bff, 10, true); },
    // Kravenox: as quatro essências caem e se juntam
    quarta: (s, x, z) => { const cs = [0xffe8a0, 0x8ad8ff, 0x9a50ff, 0xd01a2a], r = (s.r || 8) * 0.5; cs.forEach((c, i) => { const a = i / 4 * TAU + 0.4; setTimeout(() => pillar(x + Math.cos(a) * r, z + Math.sin(a) * r, 0.7, 12, c, 0.7), i * 80); }); setTimeout(() => { const p = new THREE.Vector3(x, groundY(x, z) + 1, z); flash(p, 0xffffff, 6, 0.4); pillar(x, z, r * 0.8, 14, 0xffffff, 0.6); wave(x, z, s.r || 8, 0xe0e0ff, 0.6); }, 420); },
  };
  function blast(s, tgt) { if (cena(s, tgt)) return;
    const e = elem(s), c = s.color, r = s.r || 3, x = tgt.x, z = tgt.z, gy = groundY(x, z), p = new THREE.Vector3(x, gy + 0.6, z);
    rune(x, z, r, c, 0.9);
    if (ESP_BLAST[s.id]) { ESP_BLAST[s.id](s, x, z); return; }
    if (e === 'luz') { setTimeout(() => { pillar(x, z, r * 0.6, 14, 0xffe8a0, 0.8); pillar(x, z, r * 0.3, 14, 0xffffff, 0.6); wave(x, z, r * 1.2, 0xffd060, 0.6); flash(p, 0xffe8a0, 4, 0.35); }, 120); }
    else if (e === 'sombra') {
      const m = new THREE.Mesh(G.plane, mat(T.swirl, c)); m.position.set(x, gy + 0.2, z);
      add(m, 0.9, (k, dt) => { m.rotation.y -= dt * 9; const s2 = r * 2.2 * (k < 0.6 ? k / 0.6 : 1 - (k - 0.6) / 0.4 * 0.9); m.scale.set(s2, 1, s2); m.material.opacity = 1 - k * 0.6; });
      for (let i = 0; i < 18; i++) { const a = rand(0, TAU), d = r * 1.2; particle(new THREE.Vector3(x + Math.cos(a) * d, gy + rand(0.2, 2), z + Math.sin(a) * d), 0x9a50ff, { v: new THREE.Vector3(-Math.cos(a) * d * 1.6, 0, -Math.sin(a) * d * 1.6), drag: 0, life: 0.6, size: 0.3 }); }
      setTimeout(() => { flash(p, 0xb070ff, 3.5, 0.3); puff(p, 0x2a0040, 10, { map: T.smoke, size: 1.4, grow: 1.6, speed: 5, op: 0.6 }); }, 550);
    }
    else if (e === 'raio') for (let i = 0; i < 6; i++) setTimeout(() => { const px = x + rand(-r, r) * 0.6, pz = z + rand(-r, r) * 0.6, g2 = groundY(px, pz); bolt(new THREE.Vector3(px, g2 + 12, pz), new THREE.Vector3(px, g2 + 0.2, pz), 0xbfe4ff, 0.3, 1.3); }, i * 60);
    else if (e === 'terra') for (let i = 0; i < 5; i++) setTimeout(() => meteor(x + rand(-r, r) * 0.6, z + rand(-r, r) * 0.6, 0xa09080, rand(0.8, 1.4)), i * 90);
    else if (e === 'flecha') for (let i = 0; i < 18; i++) setTimeout(() => { const px = x + rand(-r, r), pz = z + rand(-r, r), g2 = groundY(px, pz); const a = new THREE.Mesh(G.arrow, new THREE.MeshBasicMaterial({ color: 0xe8dcc0 })); a.position.set(px - 2, g2 + 9, pz - 1); a.lookAt(px, g2, pz); const from = a.position.clone();
        add(a, 0.3, k => { a.position.lerpVectors(from, new THREE.Vector3(px, g2 + 0.3, pz), k); }, () => { a.material.dispose(); puff(new THREE.Vector3(px, g2 + 0.2, pz), 0xc8b090, 3, { map: T.smoke, size: 0.6, speed: 2, op: 0.4 }); }); }, i * 40);
    else if (e === 'veneno') { for (let i = 0; i < 16; i++) particle(new THREE.Vector3(x + rand(-r, r) * 0.6, gy + 0.5, z + rand(-r, r) * 0.6), 0x60e040, { map: T.smoke, size: 1.6, grow: 1.2, speed: 0.8, g: -0.6, life: rand(1.2, 1.8), op: 0.55 }); flash(p, 0x80ff60, 2.5, 0.3); }
    else if (e === 'cristal') { spikes(x, z, 9, r, 0x8ad8ff, 'cristal', 1.0, 2.2); flash(p, 0xbfe8ff, 3, 0.3); }
    else if (/^espinhos/.test(s.fx || '')) flash(p, c, 3, 0.3);
    else if (e === 'espinho' || e === 'sangue') spikes(x, z, 10, r, e === 'sangue' ? 0x8a0a14 : 0x1a0a1a, 'cristal', 0.9, 2.4);
    else { setTimeout(() => { flash(p, c, 3.5, 0.35); wave(x, z, r * 1.2, c, 0.5); puff(p, c, 16, { map: T.spark, size: 0.35, speed: 7, g: 6, life: 0.6, spin: true }); }, 100); }
    if (e !== 'luz' && e !== 'sombra') setTimeout(() => wave(x, z, r, 0xffffff, 0.35), 160);
  }
  const styleOf = s => { const e = elem(s); return e === 'flecha' ? 'flecha' : e === 'cristal' ? 'cristal' : e === 'sombra' ? 'sombra' : e; };
  // espíritos que descem e correm rente ao chão, ziguezagueando até o alvo
  function spirit(from, tgt, color, onHit, side = 0) {
    const g = new THREE.Group(); g.position.copy(from);
    const body = new THREE.Sprite(smat(T.ghost, color)); body.scale.set(0.95, 1.4, 1); g.add(body);
    const core = new THREE.Sprite(smat(T.glow, 0xffffff)); core.scale.setScalar(0.7); core.position.y = 0.15; g.add(core);
    const halo = new THREE.Sprite(smat(T.glow, color, { opacity: 0.6 })); halo.scale.setScalar(2.2); g.add(halo);
    let done = false, trailT = 0, t = 0; const tp = new THREE.Vector3(), dir = new THREE.Vector3(), base = new THREE.Vector3().copy(from);
    const sgn = side % 2 ? -1 : 1, amp = 1.2 + (side % 3) * 0.5;
    add(g, 3.5, (k, dt) => {
      if (done) return; t += dt;
      if (!tgt || tgt.dead) { done = true; return; }
      tp.set(tgt.x, groundY(tgt.x, tgt.z) + 0.8, tgt.z);
      dir.subVectors(tp, base); const d = dir.length();
      if (d < 0.7) { done = true; onHit && onHit(tgt); impact(tp, color, ''); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, sp = new THREE.Sprite(smat(T.ghost, color)); sp.scale.set(0.4, 0.6, 1); add(sp, 0.9, q => { sp.position.set(tp.x + Math.cos(a + q * 5) * (0.4 + q * 1.4), tp.y + q * 3, tp.z + Math.sin(a + q * 5) * (0.4 + q * 1.4)); sp.material.opacity = 1 - q; }); } return; }
      dir.multiplyScalar(1 / d); base.addScaledVector(dir, Math.min(d, (8 + t * 14) * dt));
      const gy = groundY(base.x, base.z) + 0.75; base.y += (gy - base.y) * Math.min(1, dt * 8);        // desce até o chão e corre
      const lat = Math.sin(t * 9) * amp * sgn * Math.min(1, d / 4);                                   // ziguezague que some perto do alvo
      g.position.set(base.x + dir.z * lat, base.y + Math.abs(Math.sin(t * 14)) * 0.25, base.z - dir.x * lat);
      body.material.rotation = -lat * 0.25; halo.material.opacity = 0.45 + Math.sin(t * 20) * 0.15;
      if ((trailT -= dt) <= 0) { trailT = 0.04; particle(g.position, color, { map: T.ghost, size: 0.7, speed: 0.1, life: 0.35, shrink: true, op: 0.45 }); particle(new THREE.Vector3(g.position.x, base.y - 0.7, g.position.z), color, { size: 0.5, speed: 0.6, life: 0.4, op: 0.6 }); }
    }, () => { g.traverse(o => { if (o.material) o.material.dispose(); }); });
    live[live.length - 1].alive = () => !done;
  }
  // lança de luz: comprida, reta e rápida, com rastro dourado
  function lance(from, tgt, color, onHit) {
    const g = new THREE.Group(); g.position.copy(from);
    const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.16, 2.4, 8).rotateX(Math.PI / 2), mat(null, 0xffffff)); g.add(sh);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.7, 8).rotateX(Math.PI / 2).translate(0, 0, 1.5), mat(null, color)); g.add(tip);
    const h = new THREE.Sprite(smat(T.glow, color)); h.scale.set(1.6, 1.6, 1); g.add(h);
    let done = false, trailT = 0; const tp = new THREE.Vector3(), dir = new THREE.Vector3(), cauda = cometa(from, color, 1.5, 5, 2); h.visible = false;
    add(g, 2, (k, dt) => {
      if (done) return; if (!tgt || tgt.dead) { done = true; return; }
      tp.set(tgt.x, groundY(tgt.x, tgt.z) + Math.min(tgt.model.h * 0.5, 3), tgt.z);
      dir.subVectors(tp, g.position); const d = dir.length(); cauda.segue(g.position, dir, d);
      if (d < 0.8) { done = true; onHit && onHit(tgt); impact(tp, color, ''); flash(tp, 0xffffff, 3, 0.3); return; }
      dir.multiplyScalar(1 / d); g.position.addScaledVector(dir, Math.min(d, 32 * dt)); g.lookAt(tp);
      if ((trailT -= dt) <= 0) { trailT = 0.02; particle(g.position, color, { map: T.spark, size: 0.5, speed: 0.4, life: 0.3, shrink: true }); }
    }, () => { cauda.acaba(); g.traverse(o => { if (o.material) o.material.dispose(); if (o.geometry) o.geometry.dispose(); }); });
    live[live.length - 1].alive = () => !done;
  }
  function shoot(s, from, tgt, onHit, j = 0) { if (typeof Cenas !== 'undefined' && Cenas.tiro(s, from, tgt, onHit, j)) return;
    const e = elem(s);
    if (s.fx === 'espiritos') { spirit(from, tgt, s.color, onHit, j); return; }
    if (s.fx === 'lanca') { lance(from, tgt, s.color, onHit); return; }
    if (e === 'raio') { bolt(from, at(tgt), 0xbfe4ff, 0.3); onHit && onHit(tgt); return; }
    projectile(from, tgt, s.color, styleOf(s), onHit, e === 'flecha' ? 34 : 22);
  }
  function drain(s, tgt) { if (typeof Cenas !== 'undefined' && Cenas.tem(s)) return;   /* a cena do tiro já mostrou a vida voltando */
    const from = at(tgt), col = elem(s) === 'sombra' && s.color !== 0xa01020 ? 0x9a50ff : 0xff2030;
    Golpes.luz('raio', { de: from, para: me(1.1), h: 1.5, cor: col, life: 0.75, p: [0.2, 0.9, 1], frente: 0.4 });
    for (let i = 0; i < 14; i++) setTimeout(() => {
      const st = from.clone().add(new THREE.Vector3(rand(-0.5, 0.5), rand(-0.3, 0.6), rand(-0.5, 0.5)));
      const sp = new THREE.Sprite(smat(T.glow, col)); sp.position.copy(st); sp.scale.setScalar(0.4);
      const ph = rand(0, TAU);
      add(sp, 0.55, k => { const to = me(1.1); sp.position.lerpVectors(st, to, k * k); sp.position.x += Math.sin(k * 9 + ph) * 0.4 * (1 - k); sp.position.y += Math.cos(k * 9 + ph) * 0.4 * (1 - k); sp.material.opacity = 1 - k * 0.5; });
    }, i * 30);
    setTimeout(() => flash(me(1.1), col, 2, 0.3), 450);
  }
  function dash(s, x0, z0, tgt) { if (cena(s, tgt, { x0, z0 })) return;
    const c = s.color, x1 = P.x, z1 = P.z, d = Math.hypot(x1 - x0, z1 - z0), steps = Math.max(2, Math.round(d / 0.8));
    for (let i = 0; i <= steps; i++) { const k = i / steps, px = x0 + (x1 - x0) * k, pz = z0 + (z1 - z0) * k; particle(new THREE.Vector3(px, groundY(px, pz) + 1, pz), c, { size: 1.2, speed: 0.2, life: 0.35 + k * 0.2, op: 0.5 }); puff(new THREE.Vector3(px, groundY(px, pz) + 0.2, pz), 0xb8a890, 1, { map: T.smoke, size: 0.8, speed: 1, op: 0.35 }); }
    arc(c, true, 0, 1); flash(me(1), c, 2.4, 0.25);
  }
  // ================= assinaturas: cada buff e cada cura com a sua FORMA (pedido do Rone: "as skills ainda estão todas iguais").
  // Os guias de efeitos de jogos (League of Legends, World of Warcraft) ensinam: reconhecer pela forma, não só pela cor.
  // Antes os 32 buffs e as 10 curas eram a mesma runa no chão com uma coluna de luz.
  T.coin = tex(64, 64, (g) => { g.fillStyle = '#fff'; g.beginPath(); g.arc(32, 32, 26, 0, 7); g.fill(); g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.arc(32, 32, 18, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = 'bold 26px serif'; g.textAlign = 'center'; g.fillText('¢', 32, 42); });
  T.heart = tex(64, 64, (g) => { g.fillStyle = '#fff'; g.shadowColor = '#fff'; g.shadowBlur = 6; g.beginPath(); g.moveTo(32, 54); g.bezierCurveTo(4, 34, 10, 8, 32, 22); g.bezierCurveTo(54, 8, 60, 34, 32, 54); g.fill(); });
  T.leaf = tex(48, 64, (g) => { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(24, 4); g.quadraticCurveTo(46, 30, 24, 60); g.quadraticCurveTo(2, 30, 24, 4); g.fill(); g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 2; g.beginPath(); g.moveTo(24, 8); g.lineTo(24, 58); g.stroke(); });
  T.eye = tex(128, 64, (g) => { g.strokeStyle = '#fff'; g.lineWidth = 6; g.beginPath(); g.moveTo(6, 32); g.quadraticCurveTo(64, -10, 122, 32); g.quadraticCurveTo(64, 74, 6, 32); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(64, 32, 15, 0, 7); g.fill(); g.fillStyle = 'rgba(0,0,0,.7)'; g.beginPath(); g.arc(64, 32, 6, 0, 7); g.fill(); });
  T.clock = tex(128, 128, (g) => { g.translate(64, 64); g.strokeStyle = '#fff'; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 58, 0, 7); g.stroke(); g.lineWidth = 3; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; g.beginPath(); g.moveTo(Math.cos(a) * 46, Math.sin(a) * 46); g.lineTo(Math.cos(a) * 56, Math.sin(a) * 56); g.stroke(); } g.lineWidth = 5; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -40); g.moveTo(0, 0); g.lineTo(28, 10); g.stroke(); });
  T.hex = tex(128, 128, (g) => { g.translate(64, 64); g.strokeStyle = '#fff'; g.lineWidth = 6; g.beginPath(); for (let i = 0; i <= 6; i++) { const a = i / 6 * 6.283; g.lineTo(Math.cos(a) * 56, Math.sin(a) * 56); } g.stroke(); g.globalAlpha = .25; g.fillStyle = '#fff'; g.fill(); });
  // um objeto que acompanha o personagem: f(k) devolve a posição relativa e a escala
  function segue(map, color, life, f, size = 0.6) {
    const s = new THREE.Sprite(smat(map, color)); s.scale.setScalar(size);
    add(s, life, (k, dt) => { const o = f(k, dt) || {}; s.position.set(P.x + (o.x || 0), P.y + (o.y || 0), P.z + (o.z || 0)); s.scale.setScalar(size * (o.s ?? 1)); s.material.opacity = (o.op ?? 1) * Math.min(1, (1 - k) * 4) * Math.min(1, k * 8); if (o.rot !== undefined) s.material.rotation = o.rot; });
  }
  const orbita = (map, color, n, r, y, life, vel = 3, size = 0.4, dy = 0) => { for (let i = 0; i < n; i++) segue(map, color, life, (k) => { const a = i / n * TAU + k * life * vel; return { x: Math.cos(a) * r, y: y + Math.sin(k * 10 + i) * dy, z: Math.sin(a) * r }; }, size); };
  const chuva = (map, color, n, life, size = 0.4) => { for (let i = 0; i < n; i++) setTimeout(() => particle(new THREE.Vector3(P.x + rand(-1.4, 1.4), P.y + 3.2 + rand(0, 1), P.z + rand(-1.4, 1.4)), color, { map, size, v: new THREE.Vector3(rand(-.3, .3), -1.6, rand(-.3, .3)), drag: 0, life, spin: true }), i * 60); };
  const sobe = (map, color, n, size = 0.35) => { for (let i = 0; i < n; i++) setTimeout(() => particle(new THREE.Vector3(P.x + rand(-.9, .9), P.y + rand(0, .5), P.z + rand(-.9, .9)), color, { map, size, v: new THREE.Vector3(0, rand(1.5, 3), 0), drag: .3, life: rand(.9, 1.4) }), i * 45); };
  function aneisSobe(color, n = 3) { for (let i = 0; i < n; i++) setTimeout(() => { const m = new THREE.Mesh(G.plane, mat(T.wave, color)); add(m, 0.7, k => { m.position.set(P.x, P.y + 0.2 + k * 2.4, P.z); const sc = 2.6 - k * 1.2; m.scale.set(sc, 1, sc); m.material.opacity = 1 - k; }); }, i * 140); }
  const ESTILO = [
    [/escudo|barreira|muralha|faith|barrier|barreira|muralha|prote/i, 'escudo'],
    [/pele de pedra|stoneskin/i, 'pedra'],
    [/brisa|asas|breeze|asas/i, 'asas'],
    [/falcão|olho|hawk/i, 'olho'],
    [/grito|fúria|furia|ira|rage|rugido|cry/i, 'furia'],
    [/veneno|envenen|venom/i, 'veneno'],
    [/bênção|bencao|bless|santuário|santuario/i, 'bencao'],
    [/pacto|manto do vazio|vazio|pact/i, 'vazio'],
    [/tesouro|treasure/i, 'tesouro'],
    [/sobrecarga|overload/i, 'raios'],
    [/canção|cancao/i, 'cancao'],
    [/espírito|espirito|eco da vida|eco/i, 'espiritos'],
    [/eternidade|antes de tudo|despertar/i, 'tempo'],
    [/promessa|mãe|mae|escolha/i, 'coracao'],
  ];
  function estiloDe(s) { const t = s.id + ' ' + s.name; for (const [rx, e] of ESTILO) if (rx.test(t)) return e; return null; }
  function assinaturaBuff(s) {
    const c = s.color, e = estiloDe(s);
    if (!e) return false;
    if (e === 'escudo') { for (let i = 0; i < 6; i++) segue(T.hex, c, 1.4, k => { const a = i / 6 * TAU + k * 2; const r = 1.4 - Math.min(1, k * 3) * 0.4; return { x: Math.cos(a) * r, y: 1 + Math.sin(i) * .3, z: Math.sin(a) * r }; }, 0.9); wave(P.x, P.z, 1.6, c, 0.6); }
    else if (e === 'pedra') { for (let i = 0; i < 8; i++) { const m = new THREE.Mesh(G.rock, new THREE.MeshLambertMaterial({ color: 0x9a8a78, flatShading: true })); const a0 = i / 8 * TAU; add(m, 1.1, k => { const r = 2.2 - Math.min(1, k * 2.2) * 1.5; m.position.set(P.x + Math.cos(a0 + k * 3) * r, P.y + 0.6 + (i % 3) * .4, P.z + Math.sin(a0 + k * 3) * r); m.scale.setScalar(.45 * (1 - Math.max(0, k - .7) * 3)); m.rotation.set(k * 5, k * 3, 0); }); } }
    else if (e === 'asas') { for (const sd of [-1, 1]) for (let j = 0; j < 4; j++) segue(T.feather, c, 1.3, k => { const ab = Math.sin(k * 18) * .25; return { x: sd * (.45 + j * .28) * Math.cos(P.face), y: 1.3 + j * .12 + ab * (j + 1) * .3, z: -sd * (.45 + j * .28) * Math.sin(P.face) - Math.cos(P.face) * .3, rot: sd * (0.9 + j * .25) }; }, 0.7 - j * .08); chuva(T.feather, 0xffffff, 6, 1.0, .3); }
    else if (e === 'olho') { segue(T.eye, c, 1.6, k => ({ y: 2.9, s: 1 + Math.sin(k * 20) * .05 }), 1.4); for (let i = 0; i < 10; i++) particle(new THREE.Vector3(P.x, P.y + 2.9, P.z), c, { map: T.spark, size: .25, speed: 3, life: .6 }); }
    else if (e === 'furia') { aneisSobe(0xff3020, 4); for (let i = 0; i < 26; i++) setTimeout(() => particle(new THREE.Vector3(P.x + rand(-.6, .6), P.y + rand(0, 1.8), P.z + rand(-.6, .6)), i % 2 ? 0xff4010 : 0xffa020, { map: T.smoke, size: .7, v: new THREE.Vector3(0, rand(2.5, 4), 0), grow: .8, op: .7, life: .7 }), i * 30); }
    else if (e === 'veneno') { for (let i = 0; i < 16; i++) setTimeout(() => particle(new THREE.Vector3(P.x + rand(-.5, .5), P.y + rand(1, 1.6), P.z + rand(-.5, .5)), 0x6aff3a, { map: T.glow, size: .28, v: new THREE.Vector3(0, -.5, 0), g: 6, life: .8 }), i * 50); orbita(T.spark, 0x6aff3a, 5, .9, 1, 1.2, 4, .3); }
    else if (e === 'bencao') { segue(T.wave, 0xffe8a0, 1.6, k => ({ y: 2.35, s: 1.2, rot: k * 3 }), 1.1); chuva(T.feather, 0xfff6d0, 12, 1.4, .32); pillar(P.x, P.z, .8, 6, 0xffe8a0, .8, true, .3); }
    else if (e === 'vazio') { orbita(T.glow, 0x8a40ff, 6, 1.1, 1, 1.4, 5, .45, .3); puff(me(1), 0x200030, 10, { map: T.smoke, size: 1.1, grow: 1.4, speed: 1.5, op: .6 }); }
    else if (e === 'tesouro') { orbita(T.coin, 0xffd040, 8, 1, 1.2, 1.3, 6, .35, .2); chuva(T.coin, 0xffd040, 10, 1.0, .3); }
    else if (e === 'raios') { for (let i = 0; i < 6; i++) setTimeout(() => { const a = rand(0, TAU); bolt(me(2.6), new THREE.Vector3(P.x + Math.cos(a) * 1.6, P.y + .2, P.z + Math.sin(a) * 1.6), 0xa0d8ff, .25, .6); }, i * 90); }
    else if (e === 'cancao') { orbita(T.note, c, 6, 1.2, 1.4, 1.6, 2.5, .45, .35); }
    else if (e === 'espiritos') { orbita(T.ghost, 0xd8f0ff, 4, 1.3, 1.2, 1.8, 2.2, .7, .25); }
    else if (e === 'tempo') { const m = new THREE.Mesh(G.plane, mat(T.clock, c)); add(m, 1.4, (k, dt) => { m.position.set(P.x, P.y + .1, P.z); m.rotation.y -= dt * 3; const sc = 3.6 * Math.min(1, k * 5); m.scale.set(sc, 1, sc); m.material.opacity = Math.min(1, (1 - k) * 3); }); sobe(T.spark, c, 10, .3); }
    else if (e === 'coracao') { orbita(T.heart, 0xff7aa8, 5, 1.1, 1.3, 1.5, 3, .45, .3); sobe(T.heart, 0xffa0c0, 6, .3); }
    return true;
  }
  const CURA = { cure: 'cruz', luz: 'sol', aurora: 'aurora', memoria: 'agua', aguasMem: 'agua', abraco: 'coracao', renovar: 'folha', renascer: 'fenix', quintaMarca: 'marca', escolhaVida: 'marca' };
  function assinaturaCura(s) {
    const e = CURA[s.id]; if (!e) return false;
    if (e === 'cruz') { segue(T.plus, 0x8affb8, 1.2, k => ({ y: 1 + k * 2, s: 1 + k }), 1); sobe(T.plus, 0x8affb8, 10); }
    else if (e === 'sol') { segue(T.glow, 0xffd860, 1.4, k => ({ y: 3.2, s: 2 + Math.sin(k * 12) * .2 }), 1.3); for (let i = 0; i < 8; i++) setTimeout(() => pillar(P.x + rand(-.6, .6), P.z + rand(-.6, .6), .25, 4, 0xffe8a0, .5, false, .6), i * 70); }
    else if (e === 'agua') { for (let i = 0; i < 18; i++) segue(T.glow, 0x6ad8ff, 1.3, k => { const a = i / 18 * TAU * 2 + k * 8; const r = 1.1 - k * .5; return { x: Math.cos(a) * r, y: (i / 18) * 2 + k, z: Math.sin(a) * r }; }, .3); }
    else if (e === 'coracao') { orbita(T.heart, 0xff7aa8, 6, 1.0, 1.2, 1.5, 3, .5, .3); sobe(T.heart, 0xffb0c8, 8, .35); }
    else if (e === 'aurora') { const cores = [0xff6a6a, 0xffd060, 0x6aff9a, 0x6ab0ff, 0xc08aff]; cores.forEach((cc, j) => { for (let i = 0; i < 6; i++) segue(T.glow, cc, 1.5, k => { const a = -1.3 + i / 5 * 2.6; return { x: Math.sin(a) * (1.4 + j * .15), y: 1.2 + Math.cos(a) * (1.2 + j * .15), z: 0 }; }, .4); }); }
    else if (e === 'folha') { for (let i = 0; i < 14; i++) setTimeout(() => { const a = i / 14 * TAU; particle(new THREE.Vector3(P.x + Math.cos(a) * .9, P.y + .1, P.z + Math.sin(a) * .9), i % 2 ? 0x6ad84a : 0x9aff6a, { map: T.leaf, size: .35, v: new THREE.Vector3(Math.cos(a) * .3, 2.2, Math.sin(a) * .3), drag: .5, life: 1.1, spin: true }); }, i * 40); }
    else if (e === 'fenix') { for (let i = 0; i < 20; i++) setTimeout(() => particle(new THREE.Vector3(P.x + rand(-.4, .4), P.y + .3, P.z + rand(-.4, .4)), i % 3 ? 0xff8a20 : 0xffe060, { map: T.feather, size: .45, v: new THREE.Vector3(rand(-1.5, 1.5), rand(3, 5), rand(-1.5, 1.5)), drag: 1, life: 1.2, spin: true }), i * 35); wave(P.x, P.z, 2.4, 0xff8a20, .6); }
    else if (e === 'marca') { segue(T.rune, 0xd8b0ff, 1.4, k => ({ y: 2.6, s: 1.4, rot: k * 4 }), 1.2); sobe(T.spark, 0xd8b0ff, 10); }
    return true;
  }
  function buff(s) { if (cena(s)) return;
    const e = elem(s), c = s.color;
    if (assinaturaBuff(s)) return;   // forma própria
    rune(P.x, P.z, 1.8, c, 1.2, true); pillar(P.x, P.z, 0.9, 3.5, c, 0.9, true, 0.35);
    const ic = e === 'vento' ? T.feather : e === 'danca' ? T.note : T.spark;
    for (let i = 0; i < 18; i++) { const a = rand(0, TAU); particle(new THREE.Vector3(P.x + Math.cos(a) * 1.1, P.y + rand(0, 0.6), P.z + Math.sin(a) * 1.1), c, { map: ic, size: e === 'vento' ? 0.35 : 0.3, v: new THREE.Vector3(0, rand(2, 4), 0), drag: 0.8, life: rand(0.7, 1.1), spin: true }); }
    if (e === 'sangue') puff(me(1), 0xa00010, 10, { map: T.smoke, size: 1.2, grow: 1.4, speed: 2, op: 0.5 });
    if (e === 'terra' || /pele de pedra|escudo|barreira|muralha|promessa/i.test(s.name)) { const sh = new THREE.Mesh(new THREE.SphereGeometry(1.3, 20, 14), mat(T.wave, c)); add(sh, 0.9, k => { sh.position.set(P.x, P.y + 1, P.z); const q = 0.6 + k * 0.6; sh.scale.set(q, q * 1.15, q); sh.material.opacity = 1 - k; }, () => sh.geometry.dispose()); }
  }
  function heal(s, area) { if (!area && cena(s)) return;
    if (!area && assinaturaCura(s)) { rune(P.x, P.z, 1.2, 0x7dffb0, 0.8, true); return; }
    const c = elem(s) === 'luz' ? 0xffe8a0 : 0x7dffb0;
    pillar(P.x, P.z, 0.9, 5, c, 1.0, true, 0.45); rune(P.x, P.z, area ? (s.r || 3) : 1.6, c, 1.1, true);
    for (let i = 0; i < 12; i++) particle(new THREE.Vector3(P.x + rand(-1, 1), P.y + rand(0, 1), P.z + rand(-1, 1)), c, { map: T.plus, size: 0.35, v: new THREE.Vector3(0, rand(1.5, 3), 0), drag: 0.5, life: rand(0.8, 1.2) });
  }
  function summon(s) { rune(P.x + Math.sin(P.face) * 1.5, P.z + Math.cos(P.face) * 1.5, 1.6, 0x7a30c0, 1.2); puff(me(0.5), 0x2a0a3a, 12, { map: T.smoke, size: 1.4, grow: 1.4, speed: 2, op: 0.55 }); }

  // ✨ habilidade "suprema" (as de nível 12 e as da 2ª e 3ª classe): runa grande, coluna de luz e ondas na cor da classe
  function supremo(s) { if (typeof Cenas !== 'undefined' && Cenas.tem(s)) return;
    const c = s.color || 0xffd860, x = P.x, z = P.z;
    rune(x, z, Math.min(7, (s.r || 4) + 1), c, 1.4); pillar(x, z, 1.25, 8, c, 0.95, true, 0.8);
    for (let k = 0; k < 2; k++) setTimeout(() => wave(P.x, P.z, (s.r || 4) + 1 + k * 2, c, 0.6), k * 160);
    flash(new THREE.Vector3(x, P.y + 1.2, z), c, 3.4, 0.35); puff(new THREE.Vector3(x, P.y + 1, z), c, 14, { map: T.spark, size: 0.28, speed: 4, life: 0.7 });
    if (typeof TREMOR !== 'undefined') TREMOR = Math.max(TREMOR, CALMA ? CALMA.treme(0.35) : 0.35);
  }
  function update(dt) {
    for (let i = live.length - 1; i >= 0; i--) {
      const f = live[i]; f.t += dt; const k = Math.min(1, f.t / f.life); if (CALMA) CALMA.cx = f.cx || null;
      f.upd && f.upd(k, dt);
      const over = f.alive ? !f.alive() || f.t >= f.life : f.t >= f.life;
      if (over) { scene.remove(f.obj); if (f.obj.material && f.obj.material.dispose && !f.keepMat) f.obj.material.dispose(); f.done && f.done(); live.splice(i, 1); }
    }
    if (CALMA) CALMA.cx = null;
  }
  // ataque básico à distância: flecha (arqueiros) ou orbe de magia com rastro
  function basic(c, from, tgt, onHit) { projectile(from, tgt, c.proj || 0xffffff, c.magic ? 'orbe' : 'flecha', onHit, c.magic ? 24 : 34); }
  // prepara todos os tipos de efeito uma vez (o iPhone engasga na 1ª vez que monta cada um)
  function warm() {
    const g = new THREE.Group(); g.position.set(P.x, P.y - 40, P.z);
    const parts2 = [
      new THREE.Sprite(smat(T.glow, 0xffffff)), new THREE.Sprite(smat(T.spark, 0xffffff)), new THREE.Sprite(smat(T.smoke, 0xffffff)), new THREE.Sprite(smat(T.plus, 0xffffff)), new THREE.Sprite(smat(T.note, 0xffffff)), new THREE.Sprite(smat(T.feather, 0xffffff)),
      new THREE.Mesh(G.plane, mat(T.wave, 0xffffff)), new THREE.Mesh(G.plane, mat(T.rune, 0xffffff)), new THREE.Mesh(G.plane, mat(T.swirl, 0xffffff)), new THREE.Mesh(G.pillar, mat(T.beam, 0xffffff)), new THREE.Mesh(G.tornado, mat(T.beam, 0xffffff)),
      new THREE.Mesh(ARC, mat(T.slash, 0xffffff)), new THREE.Mesh(G.seg, mat(null, 0xffffff)), new THREE.Mesh(G.cone, new THREE.MeshPhongMaterial({ color: 0xffffff, emissive: 0x333333, shininess: 80, transparent: true, opacity: 0.92 })),
      new THREE.Mesh(G.rock, PM('rocha_clara.jpg', [1, 1], 0xffffff)), new THREE.Mesh(G.arrow, new THREE.MeshBasicMaterial({ color: 0xe8dcc0 })), new THREE.Mesh(G.shard, new THREE.MeshPhongMaterial({ color: 0xffffff, emissive: 0x333333, shininess: 100 })),
    ];
    /* 25/12: uma peça de cada vez, com folga entre elas. Antes compilava a cena INTEIRA (todos os mapas, uns 120 programas a mais) no primeiro
       segundo de jogo, e o iPhone congelava (o Rone: "sofreu pra começar a jogar") */
    parts2.forEach((o, i) => setTimeout(() => compila([o]), i * 130));
  }
  /* prepara só estes objetos, com as luzes e a névoa que o jogo está usando agora */
  function compila(objs) { try { const S = new THREE.Scene(), L = []; S.fog = scene.fog; scene.traverseVisible(o => { if (o.isLight) L.push(o); }); S.children = [...L, ...objs]; renderer.compile(S, camera); S.children = []; } catch (e) { } }
  /* objeto avulso com vida própria: upd(k, dt); atraso em segundos */
  const peca = (obj, life, upd, atraso) => { if (atraso) setTimeout(() => add(obj, life, upd), atraso * 1000); else add(obj, life, upd); return obj; };
  return { compila, peca, supremo, pillar, rune, particle, T, spirit, lance, warm, basic, projectile, strike, nova, blast, shoot, drain, dash, buff, heal, summon, arc, flash, wave, update, elem };
})();
