/* As tomadas dos vídeos (rodam dentro do jogo; ver filma.js). Cada uma: dur (s), P (onde o jogo pensa que você está: manda no que
   aparece), hora ('dia', 'tarde', 'noite'), prep (prepara), cam(u, t) → [px,py,pz, tx,ty,tz, campo de visão, inclinação], cada(t, dt) */
window.TOMADA = (() => {
  const Y = (x, z) => groundY(x, z), li = (a, b, k) => a + (b - a) * k, sv = k => k * k * (3 - 2 * k), mix = (A, B, k) => A.map((v, i) => li(v, B[i], k)), F = FILMA, sin = Math.sin, cos = Math.cos;
  const vai = (A, B, f = k => k) => u => mix(A, B, f(u)), gira = (cx, cz, r, y, a0, a1, ty, fov) => u => { const a = li(a0, a1, u); return [cx + sin(a) * r, y, cz + cos(a) * r, cx, ty, cz, fov || 45]; };
  /* medidas na Arena das Facções (centro em 0,0) */ const arf = (fx, y, fz, tx, ty, tz, fov) => { const L = Catacumba.LIM, k = (a, b) => { const [x, z] = ArenaFac.doQuadro(ArenaFac.AC.x + a, ArenaFac.AC.z + b); return [L.x + x, L.z + z]; }, [a, b] = k(fx, fz), [c, d] = k(tx, tz); return [a, y, b, c, ty, d, fov]; };
  /* na luta */ const volta = (u, r, y, a0, a1, ty, fov) => { const a = li(a0, a1, sv(u)); return [P.x + sin(a) * r, P.y + y, P.z + cos(a) * r, P.x, P.y + ty, P.z, fov]; }, uma = (o, t, q, f) => { o.f = o.f || {}; if (t >= q && !o.f[q]) { o.f[q] = 1; f(); } };
  async function heroi(c, f) { P.lv = 300; P.cls = c; P.gender = CLASSES[c].gender; P.tier = f >= 4 ? 3 : Math.min(2, f); P.renasceu = f >= 3 ? 1 : 0; P.degrau = Math.max(0, f - 4); refreshSkills(); SKILLS.forEach(s => { P.skillLv[s.id] = 5; P.cds[s.id] = 0; }); rebuildAvatar(); for (let i = 0; i < 80 && !(L.sprite && (!L.sprite.forma3d || L.sprite.B)); i++) { F.passo(40, false); await F.espera(80); } }
  function golpe(id) { const i = SKILLS.findIndex(s => s.id === id); P.cds[id] = 0; P.sp = stats.maxSp(); P.sit = false; if (i >= 0) useSkill(i); else console.warn('sem golpe', id); }
  /* bichos em meia-lua atrás do herói (am: ângulo da câmera), parados no lugar para não tapar ninguém */
  function bichos(tipo, n, r, am = 0) { for (const m of mobs.slice()) if (Math.hypot(m.x - P.x, m.z - P.z) < 40) { m.dead = true; scene.remove(m.model.g); if (m.lab) m.lab.remove(); mobs.splice(mobs.indexOf(m), 1); } const t0 = MOBDEF[tipo] ? tipo : 'larva'; return Array.from({ length: n }, (_, i) => { const a = am + Math.PI + ((i + .5) / n - .5) * 3.7, d = r * (.86 + (i % 3) * .20), m = spawnMob(t0, null, { x: P.x + sin(a) * d, z: P.z + cos(a) * d }); m.hp = m.maxHp = 1e9; m.face = a + Math.PI; m.stun = 1e9; return m; }); }
  async function assenta(n) { for (let i = 0; i < n; i++) { F.passo(40, i % 20 === 19); if (i % 10 === 9) await F.espera(250); } }
  function chefe(tipo, dx, dz) { for (const m of mobs.slice()) if (Math.hypot(m.x - P.x, m.z - P.z) < 60) { m.dead = true; scene.remove(m.model.g); if (m.lab) m.lab.remove(); mobs.splice(mobs.indexOf(m), 1); } const m = spawnMob(tipo, null, { x: P.x + dx, z: P.z + dz }); m.hp = m.maxHp = 1e9; m.face = 0; m.stun = 1e9; P.face = Math.atan2(dx, dz); return m; }
  /* câmera baixa atrás do herói, olhando para o chefe */
  const entre = (b, u, r0, r1, y0, y1, fov) => { const a = Math.atan2(P.x - b.x, P.z - b.z) + li(.42, .28, sv(u)), r = li(r0, r1, sv(u)); return [P.x + sin(a) * r * .62, P.y + li(y0, y1, u), P.z + cos(a) * r * .62, li(P.x, b.x, .62), P.y + b.model.h * .56, li(P.z, b.z, .62), fov]; };
  /* no palco */ const PX = -1500, PZ = 1200, pc = (x, y, z, tx, ty, tz, fov, inc) => [PX + x, y, PZ + z, PX + tx, ty, PZ + tz, fov, inc];
  async function fila(l, a) { const K = Palco._; K.roda(null); K.limpa(); K.fica(null); K.lado(a); const gs = l.map(([c, f, x, z, face]) => { const q = K.poe(c, f, x, z); q.face = q.faceA = face; return q; }); for (let i = 0; i < 80 && (Palco.obra || gs.some(q => q.d3 && !q.at.B) || Object.values(K.gig()).some(g => !g.at.B)); i++) { F.passo(40, false); await F.espera(80); } }
  const T = {
    solmira: { dur: 4.2, hora: 'tarde', P: [VIL.x, VIL.z + 26], cam: vai([VIL.x + 9, 15, VIL.z + 66, VIL.x, 7, VIL.z - 20, 44], [VIL.x + 3, 8, VIL.z + 38, VIL.x, 7, VIL.z - 30, 48]) },
    praca: { dur: 3, P: [VIL.x, VIL.z + 10], cam: vai([VIL.x - 5.2, 1.5, VIL.z + 16.5, VIL.x + 2, 2.2, VIL.z - 4, 42], [VIL.x - 3.2, 1.7, VIL.z + 17, VIL.x + 4, 2.4, VIL.z - 4, 42]) },
    cratera: { dur: 4, P: [LAIR.x + 14, LAIR.z + 20], cam: gira(LAIR.x, LAIR.z, 46, 30, .5, .95, -4, 46) },
    cidadela: { dur: 3, P: [CIT.x - 6, CIT.z + 12], cam: vai([CIT.x - 30, 5, CIT.z + 26, TOWER.x, 24, TOWER.z, 46], [CIT.x - 24, 9, CIT.z + 20, TOWER.x, 34, TOWER.z, 46]) },
    kharum: { dur: 3, P: [OAS.x, OAS.z], cam: gira(OAS.x, OAS.z, 34, 11, -2.6, -2.2, 2, 44) },
    torre: { dur: 3, P: [TOWER.x - 6, TOWER.z + 22], cam: vai([TOWER.x - 14, 3, TOWER.z + 32, TOWER.x, 30, TOWER.z, 52], [TOWER.x - 10, 4, TOWER.z + 26, TOWER.x, 46, TOWER.z, 52]) },
    praia: { dur: 3, P: [PVILA.x, PVILA.z], cam: gira(PVILA.x, PVILA.z, 34, 9, .4, .8, 2, 46) },
    farol: { dur: 3, P: [PFAROL.x + 14, PFAROL.z + 14], cam: gira(PFAROL.x, PFAROL.z, 40, 7, .9, 1.3, 13, 48) },
    clareira: { dur: 3, P: [FCLAR.x, FCLAR.z], cam: gira(FCLAR.x, FCLAR.z, 24, 7, .2, .6, 3, 48) },
    valdora: { dur: 3, P: [VCITY.x, VCITY.z + 30], cam: vai([VCITY.x - 10, 12, VCITY.z + 74, VCITY.x, 10, VCITY.z - 10, 48], [VCITY.x - 4, 8, VCITY.z + 56, VCITY.x, 12, VCITY.z - 10, 48]) },
    vigilia: { dur: 3, P: [VIGIL.x, VIGIL.z], cam: gira(VIGIL.x, VIGIL.z, 26, 8, .3, .7, 3, 48) },
    refugio: { dur: 3, P: [CREF.x, CREF.z], cam: gira(CREF.x, CREF.z, 34, 12, .3, .7, 2, 50) },
    margem: { dur: 3, P: [MREF.x, MREF.z], cam: gira(MREF.x, MREF.z, 30, 7, .3, .7, 2, 50) },
    /* por dentro */
    limiar: { dur: 4, prep: async () => { Catacumba.irLimiar('central'); }, get P() { const L = Catacumba.LIM; return [L.x, L.z + 20]; }, cam: u => { const L = Catacumba.LIM; return mix([L.x + 14, 16, L.z + 96, L.x, 12, L.z - 30, 50], [L.x + 4, 11, L.z + 72, L.x, 13, L.z - 30, 50], u); } },
    arena: { dur: 4, get P() { const L = Catacumba.LIM, [x, z] = ArenaFac.doQuadro(ArenaFac.AC.x, ArenaFac.AC.z); return [L.x + x, L.z + z]; }, passos: 90, cam: u => arf(li(-58, -46, u), li(7, 5, u), 0, 20, 12, 0, 62) },
    catacumba: { dur: 3, prep: async () => { Catacumba.irPara(3); }, fica: true, passos: 80, cam: function (u) { const x = P.x, z = P.z; return [x + .5, P.y + 4.3, z + li(9, 3, u), x, P.y + 3.8, z - 30, 58]; } },
    ala: { dur: 3, prep: async () => { Tower.enter(26); }, fica: true, passos: 80, cam: function (u) { const f = floorAt(P.x, P.z) || { x: P.x, z: P.z }; return gira(f.x, f.z, 24, P.y + 7, .3, .7, P.y + 3, 56)(u); } },
    sinos: { dur: 3, prep: async () => { MASMORRAS.fsinos.entrar('solo', 5); }, fica: true, passos: 90, cam: function (u) { const f = floorAt(P.x, P.z) || { x: P.x, z: P.z }; return gira(f.x, f.z, 26, P.y + 5, .3, .7, P.y + 9, 60)(u); } },
    cinzas: { dur: 3, prep: async () => { MASMORRAS.fcinzas.entrar('solo', 5); }, fica: true, passos: 90, cam: function (u) { const f = floorAt(P.x, P.z) || { x: P.x, z: P.z }; return gira(f.x, f.z, 26, P.y + 6, .3, .7, P.y + 7, 60)(u); } },
    trono: { dur: 3, prep: async () => { MASMORRAS.ftrono.entrar('solo', 5); }, fica: true, passos: 90, cam: function (u) { const f = floorAt(P.x, P.z) || { x: P.x, z: P.z }; return [f.x + li(3, 0, u), P.y + 4, f.z + li(24, 17, u), f.x, P.y + 8, f.z - 20, 58]; } },
    cap4: { dur: 3, prep: async () => { P.zeny = 1e6; Capitulos.entrar(3); }, fica: true, passos: 90, cam: function (u) { return gira(P.x, P.z, 22, P.y + 7, .3, .7, P.y + 4, 58)(u); } },
    /* ===== no palco (tela de escolha): os dois lados. Medidas relativas ao centro: escuro em -z, luz em +z */
    irmaos: { dur: 4, prep: () => fila([['kravenox', 2, 0, -1.45, -.95], ['thornox', 2, 0, 1.45, -2.2]], -Math.PI / 2, 'meio'), cam: u => pc(li(-6.4, -5.0, u), li(.9, 1.1, u), 0, 3, li(2.6, 2.2, u), 0, 46) },
    final: { dur: 6.6, prep: () => fila([['kravenox', 10, 0, -2.35, -1.15], ['thornox', 10, 0, 2.35, -2.0]], -Math.PI / 2, 'meio'), cam: u => pc(li(-8.6, -7.7, u), li(.55, .7, u), 0, 3, li(3.0, 2.8, u), 0, 52) },
    k_olho: { dur: 2, prep: () => fila([['kravenox', 10, 0, 0, .25]], -.3), cam: u => pc(li(.9, .55, u), li(1.95, 2.1, u), li(2.9, 4.6, u), .05, li(2.0, 1.75, u), 0, li(30, 44, u)) },
    seraphyne: { dur: 2, prep: () => fila([['seraphyne', 10, 0, 0, .2]], -.3), cam: u => pc(li(-1.6, -.7, u), li(.7, 1.0, u), li(3.6, 4.3, u), 0, 1.35, 0, 46) },
    mae: { dur: 2, prep: () => fila([['mae', 10, 0, 0, .1]], -.3), cam: u => pc(li(1.5, .5, u), li(2.2, 1.6, u), li(3.4, 4.3, u), 0, 1.4, 0, 46) },
    escuridao: { dur: 3, prep: () => fila([['seraphyne', 8, -2.5, .2, .22], ['kravenox', 10, 0, -.6, .1], ['mae', 8, 2.5, .2, -.1]], -.02), cam: u => pc(li(-.9, .4, u), li(.5, .75, u), li(5.4, 6.4, u), 0, li(1.5, 2.3, u), -2, 52) },
    thornox: { dur: 2, prep: () => fila([['thornox', 10, 0, 0, Math.PI - .25]], Math.PI), cam: u => pc(li(-.9, -.55, u), li(1.9, 2.0, u), li(-3.0, -4.7, u), 0, li(1.9, 1.75, u), 0, li(30, 44, u)) },
    lyra: { dur: 2, prep: () => fila([['lyra', 10, 0, 0, Math.PI + .2]], Math.PI), cam: u => pc(li(1.6, .7, u), li(.7, 1.0, u), li(-3.5, -4.1, u), 0, 1.25, 0, 46) },
    erya: { dur: 2, prep: () => fila([['erya', 10, 0, 0, Math.PI - .1]], Math.PI), cam: u => pc(li(-1.5, -.5, u), li(2.1, 1.5, u), li(-3.3, -4.1, u), 0, 1.3, 0, 46) },
    evolui: { dur: 2.4, prep: async () => { await fila([['kravenox', 1, 0, 0, .15]], -.3); await Formas.peca('kravenox', 10, true).pronto; }, cada: function (t) { uma(this, t, .15, () => { const K = Palco._; K.fica(Palco.gente[0]); K.roda(K.troca('kravenox', 10)); }); }, cam: u => pc(li(-1.3, .5, u), li(.6, .9, u), li(4.6, 5.6, sv(u)), 0, li(1.0, 1.7, sv(u)), 0, 50) },
    luz: { dur: 3, prep: () => fila([['lyra', 8, 2.4, -.2, Math.PI + .22], ['thornox', 10, 0, .6, Math.PI + .1], ['erya', 8, -2.4, -.2, Math.PI - .1]], Math.PI), cam: u => pc(li(.9, -.4, u), li(.5, .75, u), li(-5.4, -6.4, u), 0, li(1.5, 2.3, u), 2, 52) },
    /* ===== luta: o herói na forma dele, os golpes de verdade */
    luta_k: { dur: 2.4, P: [CIT.x - 12, CIT.z + 27], heroi: 1, prep: async function () { await heroi('kravenox', 9); this.m = bichos('sentinela', 7, 5.4, 0.75); P.face = 0.85; }, cada: function (t) { uma(this, t, .15, () => golpe('soberano_kravenox')); }, cam: function (u) { return volta(u, 7.6, 2.3, 0.92, 1.16, 1.5, 50); } },
    luta_t: { dur: 2.4, P: [VIGIL.x + 50, VIGIL.z - 30], heroi: 1, prep: async function () { await heroi('thornox', 10); this.m = bichos('guardaOssos', 7, 5.4, -0.35); P.face = -0.25; }, cada: function (t) { uma(this, t, .15, () => golpe('juizoFinal')); }, cam: function (u) { return volta(u, 8, 2, -0.6, -0.1, 2.1, 50); } },
    luta_l: { dur: 2.4, P: [42, 72], heroi: 1, prep: async function () { await heroi('lyra', 10); this.m = bichos('besouro', 7, 5.0, 0.45); P.face = 0.55; }, cada: function (t) { uma(this, t, .15, () => golpe('soberano_lyra')); }, cam: function (u) { return volta(u, 6.8, 1.8, 0.2, 0.7, 1.4, 50); } },
    luta_s: { dur: 2.4, P: [CREF.x - 8, CREF.z + 9], heroi: 1, prep: async function () { await heroi('seraphyne', 10); this.m = bichos('sentinelaSubmersa', 7, 5.4, 3.7); P.face = 3.8; }, cada: function (t) { uma(this, t, .15, () => golpe('fimDeTudo')); }, cam: function (u) { return volta(u, 7.4, 1.7, 3.5, 3.9, 2.4, 50); } },
    luta_e: { dur: 2.4, P: [FCLAR.x + 34, FCLAR.z - 6], heroi: 1, prep: async function () { await heroi('erya', 10); this.m = bichos('raizOssuda', 7, 5.4, -0.25); P.face = -0.15; }, cada: function (t) { uma(this, t, .15, () => golpe('soberano_erya')); }, cam: function (u) { return volta(u, 6.8, 1.7, -0.5, 0, 1.6, 50); } },
    luta_m: { dur: 2.4, P: [VCITY.x - 6, VCITY.z + 44], heroi: 1, prep: async function () { await heroi('mae', 10); this.m = bichos('sentinelaMuralha', 7, 5.4, 0.45); P.face = 0.55; }, cada: function (t) { uma(this, t, .15, () => golpe('soberano_mae')); }, cam: function (u) { return volta(u, 7.2, 1.8, 0.2, 0.7, 1.8, 50); } },
    /* chefes, com o herói pequeno na frente */
    b_rei: { dur: 2.4, heroi: 1, fica: true, passos: 90, prep: async function () { MASMORRAS.ftrono.entrar('solo', 5); await assenta(60); await heroi('thornox', 8); this.b = chefe('fd_rei', 0, -11); }, cam: function (u) { const b = this.b; return entre(b, u, 7.5, 6.2, 1.3, 1.0, 58); } },
    b_gig: { dur: 2.4, heroi: 1, fica: true, passos: 90, prep: async function () { MASMORRAS.fcinzas.entrar('solo', 5); await assenta(60); await heroi('kravenox', 8); this.b = chefe('fd_gigante', 0, -11); }, cam: function (u) { return entre(this.b, u, 7.5, 6.4, 1.1, .8, 60); } },
    b_sino: { dur: 2.4, heroi: 1, fica: true, passos: 90, prep: async function () { MASMORRAS.fsinos.entrar('solo', 5); await assenta(60); await heroi('mae', 8); this.b = chefe('fd_guardiao_sino', 0, -10); }, cam: function (u) { return entre(this.b, u, 7.5, 6.4, 1.1, .8, 58); } },
    b_cata: { dur: 2.4, heroi: 1, fica: true, passos: 90, prep: async function () { Catacumba.irPara(3); await assenta(40); await heroi('lyra', 8); this.b = chefe('cataRei', 0, -9); }, cam: function (u) { return entre(this.b, u, 7, 6, 1.2, .9, 56); } },
  };
  let q = null, t = 0, id = '', empe = false;
  /* tira da frente os sinais de missão, feixes e anéis */
  function sinais() { const L = [], mapas = new Set(Object.values(MARKS)); scene.traverse(o => { if (o.isSprite && o.material && mapas.has(o.material.map)) L.push(o); else if (o.isMesh && (o.geometry === BEAM_G || o.geometry === RING_G || o.geometry.type === 'RingGeometry' && o.geometry.parameters.innerRadius === .75)) L.push(o); }); if (typeof Palco !== 'undefined' && Palco.on) L.push(Palco._.boneco()); F.some = L; }
  async function abre(k, pe, dur) {
    if (T[k] && dur) T[k].dur = dur;
    if (T[k] && !running && !Palco.on) throw new Error('esta página não é a do palco');
    id = k; q = T[k]; if (q && q.fica) q.P = null; if (!q) throw new Error('não há tomada ' + k); empe = !!pe; t = 0; F.heroi = !!q.heroi; location.hash = '#' + (q.hora || 'dia'); F.cam = null; if (q.P && running) { P.x = q.P[0]; P.z = q.P[1]; P.y = Y(P.x, P.z); P.hurtT = 0; camS.x = P.x; camS.z = P.z; P.qGo = null; } q.f = {}; if (running) P.lv = 300; if (q.prep) await q.prep.call(q, F); if (q.fica) q.P = [P.x, P.z];
    for (let i = 0; i < (q.passos || 50); i++) { if (q.P && running && !q.livre) { P.x = q.P[0]; P.z = q.P[1]; } F.cam = q.cam ? cams(0, 0) : null; F.passo(40, i % 20 === 19); if (i % 10 === 9) { sinais(); await F.espera(q.espera || 350); } } sinais(); if (q.comeca) q.comeca();
  }
  const cams = (u, tt) => { const c = q.cam.call(q, u, tt).slice(); if (empe) c[6] = q.pe || Math.atan(Math.tan((c[6] || 45) * Math.PI / 360) * 1.55) * 360 / Math.PI; return c; };
  function anda(dt, des) { t += dt; const u = Math.min(1, t / q.dur); if (q.P && running && !q.livre) { P.x = q.P[0]; P.z = q.P[1]; } if (q.cada) q.cada(t, dt, u); F.cam = q.cam ? cams(u, t) : null; F.passo(dt * 1000, des); }
  async function ate(u) { const alvo = u * q.dur; let i = 0; while (t < alvo - .045) { anda(.04, false); if (++i % 4 === 0) await F.espera(4); } anda(Math.max(.001, alvo - t), true); }
  function segue(i, fps) { anda(1 / fps, true); }
  return { T, abre, ate, segue, info: () => (typeof running !== 'undefined' && running ? zoneOf(P.x, P.z) + ' ' : '') + renderer.info.render.calls, get dur() { return q.dur; }, li, sv, mix, vai, gira };
})();
