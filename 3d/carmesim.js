// =====================================================================
//  🔴 A FORTALEZA DO ABISMO CARMESIM (27/12, pedido do Rone): "onde fica o cristal carmesim deveria ser fechado por uns
//  200 guardas", "é uma grande corporação", "pra que no final todos possam invadir", "de um jeito meio que intransponível".
//
//  Lugar: portal no Limiar (96, 4). Fora do mapa, numa área redonda. Do lado de fora qualquer um anda e olha à vontade; só a
//  ponte leva para dentro, e ela acaba numa parede de escudos. Quem pisa na ponte dispara o alarme: flechas da muralha,
//  lanças dos lados e da frente. O dano é uma PARTE da vida de quem leva (o nível 5 e o 300 caem do mesmo jeito) e, depois
//  de alguns segundos, a chuva de flechas cobre a ponte inteira. Guarda que cai é trocado na hora por outro da reserva.
//  Cair aqui não custa nada: volta para o lado de fora com a vida cheia, sem perder XP nem item.
//
//  Fechada: tudo acontece só neste aparelho (não passa pelo servidor); cada um vê os outros jogadores e as flechas deles.
//  O cenário e a tropa estão em carmesim_cena.js. A invasão de todos fica em carmesim_invasao.js.
//  Do livro I: o cristal negro do fundo do Abismo Carmesim, com a linha vermelha. Criado para o jogo, não está no livro:
//  a Corporação (nome provisório, falta o Rone escolher), a fortaleza e os guardas.
//  Atenção: não é o Abismo par da Torre (zonas 'abismo' e 'abfundo'). Aqui tudo se chama 'carmesim'.
// =====================================================================
'use strict';
const Carmesim = (() => {
  if (typeof MASMORRAS === 'undefined' || typeof ZONAS_EXTRA === 'undefined' || typeof CenaCarmesim === 'undefined' || !CenaCarmesim) return null;
  const LIM = typeof Catacumba !== 'undefined' && Catacumba && Catacumba.LIM ? Catacumba.LIM : { x: 2080, z: 1700 }, PORTAL = { x: 96, z: 4 };
  const ZN = 'carmesim', X0 = 3800, Z0 = 800, { D, giro } = CenaCarmesim, CORP = 'a Corporação';
  const LINHA = 62.7, CHEGA = 93, LADO = 4.9;   /* até onde a ponte deixa ir · onde se chega · meia largura livre da ponte */
  const mult = (a, b, t) => a + (b - a) * t, mim = () => ({ x: P.x - X0, z: P.z - Z0 });

  // ---------------- o lugar e o que barra a passagem
  const S = { aberta: false, livre: null, alarme: 0, desde: 0, calmo: 0, naPonte: 0, bateu: -99, feito: false, leaveT: 0, armada: false };
  /* fechada: do lado de fora anda livre; da beira do abismo para dentro, só o vão da ponte até os escudos. Pulo e sumiço
     de habilidade também perguntam aqui, então ninguém aparece do outro lado */
  function bloq(x, z, r = .45) {
    if (S.livre) return S.livre(x, z, r);
    if (Math.hypot(x, z) > D.FORA + .3 + r) return false;
    return !(Math.abs(x) < LADO - r + .45 && z > LINHA + r - .45 && z < D.FORA + 3);
  }
  const M = { i: ZN, mina: true, zona: ZN, x: X0, z: Z0, y: 0, r: D.BORDA, bloq };
  ZONAS_EXTRA.push(M);
  if (typeof ZONES !== 'undefined') ZONES[ZN] = { name: 'Abismo Carmesim', music: 'm_fundo' };
  const g = new THREE.Group(); g.position.set(X0, 0, Z0); g.visible = false; S.g = g; S.M = M;
  S.saida = { x: LIM.x + PORTAL.x - 18, z: LIM.z + PORTAL.z };
  const dentro = () => P.z > 640 && P.z < 960 && Math.hypot(P.x - X0, P.z - Z0) < D.BORDA + 8;

  // ---------------- os 200 postos. Cada um: lugar, para onde olha, tipo e grupo
  const POSTOS = (() => {
    const L = [], sul = 0, p = (x, z, r, t, gr, o = {}) => L.push({ x, y: 0, z, r, r0: r, t, p: t === 'cr_arqueiro' ? 'vigia' : 'descanso', gr, k: 1, ...o });
    for (let f = 0; f < 4; f++) for (let c = 0; c < 16; c++) { const x = (c - 7.5) * 1.45, z = Math.min(61.2, Math.sqrt(60.4 * 60.4 - x * x)) - f * 1.6; p(x, z, sul, 'cr_guarda', 'falange', { f, c }); }   /* 64: a parede de escudos */
    for (const s of [-1, 1]) for (let k = 0; k < 6; k++) p(s * 5.85, 64.6 + k * 2.35, -s * Math.PI / 2, 'cr_guarda', 'ponte', { s });   /* 12: os dois lados da ponte */
    for (let k = 0; k < 70; k++) { const a = (13.5 + k / 69 * 333) * Math.PI / 180, [x, z] = giro(59.4, a); p(x, z, a, 'cr_guarda', 'beira'); }   /* 70: a volta toda, na beira do abismo */
    for (const s of [-1, 1]) for (const [a0, a1] of [[31, 59], [76, 104]]) for (let k = 0; k < 10; k++) { const a = s * (a0 + (a1 - a0) * k / 9) * Math.PI / 180, [x, z] = giro(D.MURO + .35, a); p(x, z, a, 'cr_arqueiro', 'muralha', { y: D.ALTO, k: 1.12 }); }   /* 40: arqueiros em cima da muralha */
    for (const s of [-1, 1]) { for (let k = 0; k < 6; k++) p(s * 4.6, 41.4 + k * 2.05, -s * Math.PI / 2, 'cr_guarda', 'portao', { s }); p(s * 2.9, 54.2, sul, 'cr_capitao', 'capitao'); }   /* 14: o caminho do portão e os dois capitães */
    for (const a of L) a.pb = a.p; return L;
  })();

  // ---------------- a frente da falange é de verdade: dá para bater, cai, e vem outro no lugar
  const GUARDA = 'carmesim_guarda', FRENTE = POSTOS.filter(a => a.gr === 'falange' && a.f === 0 && Math.abs(a.x) < 5.3);
  /* fora da lista de bichos do jogo (enumerable: false): não entra em missão, sorteio, bestiário, carta nem mascote */
  Object.defineProperty(MOBDEF, GUARDA, { enumerable: false, configurable: true, value: { name: 'Guarda da Corporação', lv: 100, hp: 1e6, atk: 1, def: 100, xp: 0, zeny: [0, 0], speed: 0, aggro: 0, respawn: 1e9, objeto: true, guarda: true, rad: .7, drops: [], modelo: r => Modelos3D.mob('cr_guarda', r, 'cr_guarda') } });
  const RESERVA = 2.6, vivos = [];
  const forca = () => { const L = Math.max(1, P.lv || 1), c = typeof Devorador !== 'undefined' && Devorador.conta ? Devorador.conta : null; return { lv: L, hp: Math.round((c ? c(L, 1) : 60 * L * L) * 34), def: Math.round((c ? c(L, 3) : L * 2) * 1.6) }; };
  function sobe(a) {
    const m = spawnMob(GUARDA, null, { x: X0 + a.x, z: Z0 + a.z }), F = forca(); m.noRespawn = true; m.carmesim = a; m.d = { ...MOBDEF[GUARDA], lv: F.lv, hp: F.hp, def: F.def }; m.hp = m.maxHp = F.hp; m.face = a.r; m.pose = a.p; a.some = true; a.m = m; vivos.push(m);
    const sp = m.lab && m.lab.querySelector('span'); if (sp) sp.innerHTML = 'Guarda da Corporação';
    m.aoMorrer = () => { const i = vivos.indexOf(m); if (i >= 0) vivos.splice(i, 1); a.m = null; a.volta = time + RESERVA; S.caidos = (S.caidos || 0) + 1; if (S.caidos === 1) log(`🛡️ Um guarda caiu, e outro da reserva <b>já está tomando o lugar dele</b>. São duzentos: sozinho não dá.`, 'sys'); };
    return m;
  }
  function recolhe() { for (const m of vivos) { m.dead = true; if (m.model) scene.remove(m.model.g); if (m.lab) m.lab.remove(); if (m.carmesim) m.carmesim.m = null; } mobs = mobs.filter(m => !m.carmesim); vivos.length = 0; for (const a of FRENTE) { a.some = false; a.volta = 0; } }

  // ---------------- dano: uma parte da vida de quem leva
  function fere(frac, x, z) {
    if (P.dead || P.dashT > 0 || (P.protT && time < P.protT)) return false;
    const d = Math.max(1, Math.round(stats.maxHp() * frac * rand(.92, 1.08))); P.hp -= d; P.hurtT = .2; P.sit = false; floater(P.x, P.y + 2, P.z, d, 'hurt'); Audio8.sfx('ouch'); hurtFlash(frac); breakCast();
    if (P.hp <= 0 && !(typeof Degraus !== 'undefined' && Degraus.segura()) && !(typeof Poderes !== 'undefined' && Poderes.segura())) { P.hp = 0; P.dead = true; P.combo = 0; onDeath(); }
    return true;
  }
  /* empurrão para trás, sem atravessar nada */
  function empurra(m) { for (let k = 0; k < 8; k++) { const z = P.z + m / 8; if (blocked(P.x, z, .45)) break; P.z = z; } }
  /* chamado pelo onDeath do jogo: aqui não se perde nada */
  function morreu() { P.deadT = 2.4; S.quedas = (S.quedas || 0) + 1; Audio8.sfx('die'); log(S.quedas === 1 ? '🔴 A guarda te derrubou. <b>Você não perdeu nada</b>: volta para o lado de fora do abismo com a vida cheia.' : '🔴 A guarda te derrubou. Você volta para o lado de fora, sem perder nada.', 'sys'); }
  function volta() { P.hp = stats.maxHp(); P.sp = stats.maxSp(); P.protT = time + 2; calma(true); return { x: X0 + rand(-2.5, 2.5), z: Z0 + CHEGA - 4 }; }

  // ---------------- flechas: um desenho só para todas
  const NF = 72, fl = { im: null, L: [] };
  function flechas() {
    const { B, M, GEO, placa, juntar, LITM } = Pintura3D, m4 = (x, y, z, sx, sy, sz, rx = 0) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, 0, 0)), new THREE.Vector3(sx, sy, sz));
    const geo = juntar([{ g: GEO.cyl, mat: M(0x5a4438), m: m4(0, 0, 0, .022, 1.2, .022, Math.PI / 2) }, { g: GEO.cone, mat: B(0xff5040), m: m4(0, 0, .68, .06, .26, .06, Math.PI / 2) }, { g: GEO.box, mat: B(0xc01828), m: m4(0, 0, -.5, .16, .012, .26) }, { g: GEO.box, mat: B(0xc01828), m: m4(0, 0, -.5, .012, .16, .26) }], { semSombra: true });
    fl.im = new THREE.InstancedMesh(geo, LITM, NF); fl.im.count = 0; fl.im.frustumCulled = false; fl.im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); g.add(fl.im);
  }
  function atira(x, z, dur) {   /* um arqueiro qualquer da muralha solta uma flecha que cai em (x, z) daqui a 'dur' segundos */
    if (fl.L.length >= NF) return; const q = ARQ[Math.floor(Math.random() * ARQ.length)]; fl.L.push({ x0: q.x, y0: q.y + 1.9, z0: q.z, x, z, t: 0, d: dur, a: 7 + Math.random() * 4, fica: .9 }); q.tiro = time;
  }
  const ARQ = POSTOS.filter(a => a.gr === 'muralha' && a.z > -4), _o = new THREE.Object3D(), _v = new THREE.Vector3();
  function voa(dt) {
    const L = fl.L; let n = 0;
    for (let i = L.length - 1; i >= 0; i--) {
      const f = L[i]; f.t += dt; if (f.t > f.d + f.fica) { L.splice(i, 1); continue; }
      if (!f.parou) { const u = Math.min(1, f.t / f.d), pos = (v, o) => o.set(f.x0 + (f.x - f.x0) * v, mult(f.y0, .35, v) + Math.sin(v * Math.PI) * f.a, f.z0 + (f.z - f.z0) * v); pos(Math.min(.98, u), _o.position); pos(Math.min(.98, u) + .02, _v); _o.lookAt(_v); if (u >= 1) { pos(1, _o.position); f.parou = true; } _o.updateMatrix(); (f.m || (f.m = new THREE.Matrix4())).copy(_o.matrix); }
      fl.im.setMatrixAt(n++, f.m);
    }
    fl.im.count = n; fl.im.visible = n > 0; if (n) fl.im.instanceMatrix.needsUpdate = true;
  }
  /* rajada: círculos no chão avisam; quem fica dentro leva */
  function rajada(x, z, rad, dur, frac, n) {
    if (z > D.BORDA - 4) return; for (let k = 0; k < n; k++) { const a = Math.random() * TAU, r = Math.sqrt(Math.random()) * rad * .85; atira(x + Math.sin(a) * r, z + Math.cos(a) * r, dur - Math.random() * .1); }
    if (typeof Chefes !== 'undefined' && Chefes.aviso) Chefes.aviso(X0 + x, Z0 + z, rad, dur, () => { if (typeof Som !== 'undefined') Som.toca('flecha', { x: X0 + x, z: Z0 + z, vol: .7, tom: .9 }); const p = mim(); if (Math.hypot(p.x - x, p.z - z) < rad + .2) fere(frac); }, true);
  }

  // ---------------- alarme: a ordem corre pela tropa como uma onda
  const FALAS = ['ALTO! Daqui ninguém passa!', 'Este cristal tem dono!', 'Escudos à frente!', 'Voltem por onde vieram!', 'Arqueiros, à vontade!'];
  function grita(txt, x = 0, z = 61) { if (typeof falaMagia === 'function') falaMagia(X0 + x, 3.4, Z0 + z, txt); }
  function alarma() {
    if (S.alarme) return; S.alarme = 1; S.desde = time; S.proxTiro = time + 1.5; S.proxLanca = time + .6; S.proxFala = time + 5; S.fala = 1;
    if (typeof Som !== 'undefined') { Som.toca('trombeta', { vol: 1, tom: .62 }); setTimeout(() => Som.toca('m_passos', { vol: .8, tom: .8 }), 260); } grita(FALAS[0]);
    if (!S.avisou) { S.avisou = true; banner('ALTO! NINGUÉM PASSA'); log(`🔴 <b>O alarme tocou.</b> Duzentos guardas baixaram as lanças. As flechas caem onde o chão acende; a parede de escudos não abre.`, 'bad'); }
    ordem('alerta'); if (Audio8.batalha) Audio8.batalha('b_bandeiras');
  }
  function calma(ja) { if (!S.alarme) return; S.alarme = 0; S.naPonte = 0; ordem('descanso', ja); if (Audio8.batalha) Audio8.batalha(null); }
  function ordem(pose) { for (const a of POSTOS) { const d = Math.hypot(a.x, a.z - 70), longe = a.gr === 'beira' && d > 62; if (longe && pose === 'alerta') continue; a.muda = time + d / 34 + Math.random() * .22; a.pq = a.t === 'cr_arqueiro' ? (pose === 'alerta' ? 'mira' : 'vigia') : pose; } }

  /* quem está em perigo: você e os outros jogadores que pisaram na ponte (para eles, só o desenho das flechas) */
  const naArea = (x, z) => Math.abs(x) < LADO + 2 && z < D.FORA + 1.6 && z > LINHA - 4;
  function outros() { if (typeof Net === 'undefined' || !Net.peers) return []; const L = []; for (const r of Net.peers()) { if (r.x == null || r.z == null) continue; const x = r.x - X0, z = r.z - Z0; if (naArea(x, z)) L.push({ x, z }); } return L; }

  function guarda(dt) {
    const p = mim(), eu = !P.dead && naArea(p.x, p.z), O = outros(), longe = !P.dead && time - S.bateu < 5;   /* longe: bateu num guarda de cima da beira */
    for (const m of vivos) { if (m.hp < (m.hpV === undefined ? m.maxHp : m.hpV)) S.bateu = time; m.hpV = m.hp; }
    if (eu || O.length || longe) { S.calmo = 0; if (!S.alarme) alarma(); } else if (S.alarme && (S.calmo += dt) > 3.5) calma();
    S.naPonte = eu ? S.naPonte + dt : Math.max(0, S.naPonte - dt * 2);
    /* cada guarda troca de pose quando a ordem chega nele */
    for (const a of POSTOS) if (a.muda && time >= a.muda) { a.muda = 0; a.p = a.pq; if (a.gr === 'ponte' && S.alarme === 0) a.r = a.r0; }
    if (!S.alarme) return;
    if (time > S.proxFala) { S.proxFala = time + 6 + Math.random() * 3; grita(FALAS[S.fala++ % FALAS.length], rand(-4, 4)); }
    /* os da ponte viram para quem está mais perto */
    const alvo = eu ? p : O[0]; if (alvo) for (const a of POSTOS) if (a.gr === 'ponte') a.r = Math.atan2(alvo.x - a.x, alvo.z - a.z);
    /* arqueiros: rajadas; quanto mais tempo na ponte, mais flechas. Depois de 11 s, a ponte inteira */
    if (time > S.proxTiro) {
      const chuva = S.naPonte > 11; S.proxTiro = time + (chuva ? 2.1 : Math.max(1.5, 2.5 - S.naPonte * .09)); if (typeof Som !== 'undefined') Som.toca('arco', { vol: .6, tom: .8 });
      if (eu && chuva) { if (!S.chuva) { S.chuva = true; grita('CHUVA DE FLECHAS!'); } for (let z = 65.5; z < D.FORA + 2; z += 3.6) for (const x of [-2.4, 2.4]) rajada(x, z, 2.7, 1.35, .46, 3); }
      else if (eu || longe) { S.chuva = false; const vx = (P.x - (S.px === undefined ? P.x : S.px)) / Math.max(.016, S.pdt || .016), vz = (P.z - (S.pz === undefined ? P.z : S.pz)) / Math.max(.016, S.pdt || .016), l = Math.hypot(vx, vz) > 14 ? 0 : .55; rajada(p.x + vx * l, p.z + vz * l, 2.5, 1.15, .27, 6); for (let k = 0; k < Math.min(3, 1 + Math.floor(S.naPonte / 4)); k++) { const a = Math.random() * TAU, r = 2.8 + Math.random() * 2; rajada(p.x + Math.sin(a) * r, p.z + Math.cos(a) * r, 2.1, 1.25 + k * .12, .2, 3); } }
      for (const q of O.slice(0, 3)) for (let k = 0; k < 6; k++) atira(q.x + rand(-2, 2), q.z + rand(-2, 2), 1.1);
    }
    S.px = P.x; S.pz = P.z; S.pdt = dt;
    /* lanças: a frente recua um passo, e estoca. Os da ponte furam quem passa perto */
    if (S.estoca) { const E = S.estoca; E.t += dt; const q = E.t; for (const a of E.L) { const k = q < .42 ? -.42 * (q / .42) : q < .56 ? -.42 + 1.35 * ((q - .42) / .14) : q < .85 ? .93 : .93 * Math.max(0, 1 - (q - .85) / .35); a.dx = Math.sin(a.r) * k; a.dz = Math.cos(a.r) * k; a.p = q > .42 && q < .92 ? 'estoca' : 'alerta'; } if (!E.bateu && q > .52) { E.bateu = true; if (typeof Som !== 'undefined') Som.toca('t_lanca', { vol: .8, tom: .8 }); const u = mim(); if (eu && E.pega(u) && fere(E.frac)) { empurra(E.joga); TREMOR = Math.max(TREMOR, .3); } } if (q > 1.2) { for (const a of E.L) { a.dx = a.dz = 0; a.p = S.alarme ? 'alerta' : 'descanso'; } S.estoca = null; } }
    else if (eu && time > S.proxLanca) {
      const perto = z => z < LINHA + 4.2;
      if (perto(p.z)) { S.proxLanca = time + 1.7; S.estoca = { t: 0, L: POSTOS.filter(a => a.gr === 'falange' && a.f < 2 && Math.abs(a.x - p.x) < 5), frac: .42, joga: 3.2, pega: u => u.z < LINHA + 4.4 }; }
      else { const L = POSTOS.filter(a => a.gr === 'ponte' && Math.hypot(a.x - p.x, a.z - p.z) < 4.6); if (L.length) { S.proxLanca = time + 1.9; S.estoca = { t: 0, L, frac: .2, joga: .8, pega: u => L.some(a => Math.hypot(a.x - u.x, a.z - u.z) < 4.4) }; } }
    }
  }
  /* os de verdade copiam a pose, o lugar e o olhar do posto deles */
  function frente() {
    for (const a of FRENTE) { if (!a.m) { if (S.livre) continue; if (!a.volta || time >= a.volta) { a.volta = 0; sobe(a); } continue; } const m = a.m; m.pose = a.p; m.x = m.tx = m.sx = X0 + a.x + (a.dx || 0); m.z = m.tz = m.sz = Z0 + a.z + (a.dz || 0); m.face = a.r; m.stun = 0; m.moving = false; if (time - (m.lastHit || -99) > 6 && m.hp < m.maxHp) m.hp = Math.min(m.maxHp, m.hp + m.maxHp * .02); }
  }

  // ---------------- entrar, sair e o relógio
  const NEVOA0 = [scene.fog.near, scene.fog.far]; let estava = false, tropa = null, foto = null, arrT = 0, anima = null, cx = 1e9, cz = 1e9, pintou = 0;
  function monta() {
    S.feito = true; const Cap = typeof Capitulos !== 'undefined' && Capitulos; S.ob = [];
    anima = CenaCarmesim.monta(S, { ob: (x, z, r) => { if (typeof addOb === 'function') addOb(X0 + x, Z0 + z, r); }, pedra: Cap.pedraTex, brilho: Cap.brilhoTex }); tropa = CenaCarmesim.tropa(g, POSTOS); flechas(); S.saidaIn = { x: X0, z: Z0 + D.ARCO + .4 }; S.tropa = tropa;
  }
  function mostra(v) { if (v && !g.parent) scene.add(g); else if (!v && g.parent) scene.remove(g); g.visible = v; }
  function update(dt) {
    const ali = dentro(); if (!ali) { if (estava) { estava = false; recolhe(); calma(true); for (const a of POSTOS) { a.p = a.pb; a.r = a.r0; a.muda = 0; a.dx = a.dz = 0; } S.estoca = null; fl.L.length = 0; scene.fog.near = NEVOA0[0]; scene.fog.far = NEVOA0[1]; mostra(false); if (S.fora) S.fora(); } return; }
    if (!S.feito) monta(); mostra(true); const novo = !estava; estava = true;
    scene.fog.color.setHex(0x2a1119); scene.fog.near = TOUCH ? 58 : 70; scene.fog.far = TOUCH ? 210 : 250; S.fk = mult(S.fk || 0, S.alarme ? 1 : 0, Math.min(1, dt * 2));
    if (!foto && !novo && ++pintou > 1) { foto = CenaCarmesim.fotografa(renderer, { x: X0, z: Z0 + 100, g }); tropa.foto(foto); arrT = 0; }
    anima(time, S.fk);
    if (S.manda) S.manda(dt); else guarda(dt);
    frente(); voa(dt);
    /* quem está perto da câmera é inteiro; quem está longe é foto. Refaz a lista dez vezes por segundo (a cada quadro, durante um golpe) */
    const c = camera.position, mexeu = Math.hypot(c.x - cx, c.z - cz) > .6; if (S.estoca || (arrT -= dt) <= 0 && (mexeu || S.alarme || arrT < -.5)) { arrT = .1; cx = c.x; cz = c.z; tropa.arruma(c.x - X0, c.z - Z0, foto); }
    /* se algo pôs alguém onde não podia (travou, pulou, voltou de outro mapa), devolve para fora */
    const p = mim(); if (!P.dead && !S.livre && Math.hypot(p.x, p.z) < D.FORA - .4 && !(Math.abs(p.x) < LADO + .6 && p.z > LINHA - .8)) { P.x = X0 + rand(-2, 2); P.z = Z0 + CHEGA - 4; P.y = 0; P.vy = 0; }
    /* saída */
    S.leaveT -= dt; if (S.luz) brilhoArco(S.luz); const d = Math.hypot(P.x - S.saidaIn.x, P.z - S.saidaIn.z); if (d > 4) S.armada = true; if (S.leaveT <= 0 && S.armada && !P.dead && d < 1.7) sair('🔴 Você deixou o Abismo Carmesim.');
  }
  /* o aparelho pode perder a placa de vídeo com o jogo no fundo: na volta, tira as fotos de novo */
  if (typeof renderer !== 'undefined') renderer.domElement.addEventListener('webglcontextrestored', () => { foto = null; pintou = 0; });
  let mapa = null;
  function minimap(mg) {
    const W = mg.canvas.width, H = mg.canvas.height, s = Math.min(W, H) / (2 * D.R + 4), a = W / 2, b = H / 2 + 4;
    if (!mapa || mapa.width !== W || mapa.height !== H) { mapa = document.createElement('canvas'); mapa.width = W; mapa.height = H; const x = mapa.getContext('2d'), roda = (r, c) => { x.fillStyle = c; x.beginPath(); x.arc(a, b, r * s, 0, TAU); x.fill(); }; x.fillStyle = '#12060a'; x.fillRect(0, 0, W, H); roda(D.BORDA, '#4a3038'); roda(D.FORA, '#c81e2c'); roda(D.FORA - 3, '#7a0c18'); roda(D.DENTRO, '#3a323c'); roda(D.MURO + 2, '#8a8494'); roda(D.MURO - 1.5, '#2a222a'); x.fillStyle = '#8a8494'; x.fillRect(a - D.PONTE * s, b + 61 * s, 2 * D.PONTE * s, 18 * s); x.fillStyle = '#ff3040'; x.beginPath(); x.moveTo(a, b - 9 * s); x.lineTo(a + 5 * s, b); x.lineTo(a, b + 9 * s); x.lineTo(a - 5 * s, b); x.fill(); }
    mg.drawImage(mapa, 0, 0); mg.fillStyle = S.alarme ? '#ff5a5a' : '#ffb0a0'; const q = Math.max(1.2, 1.5 * s); for (const o of POSTOS) if (!o.fora) mg.fillRect(a + o.x * s - q / 2, b + o.z * s - q / 2, q, q);
    if (S.mapa) S.mapa(mg, a, b, s); mg.fillStyle = '#7ad8ff'; mg.fillRect(a - 3, b + D.ARCO * s - 3, 6, 6);
    if (typeof Net !== 'undefined' && Net.peers) { mg.fillStyle = '#ffe070'; for (const r of Net.peers()) if (r.x != null && Math.hypot(r.x - X0, r.z - Z0) < D.R) { mg.beginPath(); mg.arc(a + (r.x - X0) * s, b + (r.z - Z0) * s, 2.6, 0, TAU); mg.fill(); } }
    const p = mim(); mg.fillStyle = '#fff'; mg.beginPath(); mg.arc(a + p.x * s, b + p.z * s, 3.5, 0, TAU); mg.fill();
  }
  function entrar() {
    if (typeof closeDialog === 'function') closeDialog(); if (typeof autoStop === 'function') autoStop('');
    P.x = X0; P.z = Z0 + CHEGA; P.y = 0; P.vy = 0; P.face = Math.PI; camS.yaw = 0; camS.pitch = .03; camS.dist = Math.max(camS.dist, TOUCH ? 12 : 13); camS.x = P.x; camS.z = P.z; camS.y = 1.3; P.protT = time + 2; camS.sobe = 0; S.leaveT = 1.5; S.armada = false; Audio8.sfx('warp');
    if (S.chegou) { if (S.chegou()) return; }
    banner('🔴 ABISMO CARMESIM');
    log(`🔴 <b>Abismo Carmesim</b><br>O cristal negro voltou a pulsar, e ${CORP} fechou tudo em volta dele: um abismo, uma muralha e <b>200 guardas</b>. Só a ponte leva até lá, e <b>sozinho ninguém passa</b>.<br><small>Do lado de fora ninguém te ataca: pode andar e olhar. Cair na ponte não tira XP nem item.</small>${S.recado ? S.recado() : ''}`, 'gold');
  }
  function sair(msg) {
    recolhe(); const q = (typeof pontoLivre === 'function' && pontoLivre(S.saida.x, S.saida.z)) || S.saida; P.x = q.x; P.z = q.z; P.y = groundY(P.x, P.z); P.vy = 0; P.face = -Math.PI / 2; camS.yaw = 0; camS.pitch = .42; Audio8.sfx('warp'); S.leaveT = 1.5; if (msg) log(msg, 'sys');
  }
  const api = { update, minimap, entrar, saida: S.saida, morreu, nome: 'o Abismo Carmesim', aviso: 'Você volta para o portal, no Limiar.' }; MASMORRAS[ZN] = api;

  // ---------------- o portal no Limiar e quem cuida dele: um guarda da própria Corporação
  const DG = [{ id: 'carmesim', nome: 'Abismo Carmesim', sub: 'A fortaleza do cristal', lv: 'Todos os níveis', titulo: 'FORTALEZA', lugar: '200 guardas · ninguém passa', x: PORTAL.x, z: PORTAL.z, cor: 0xff3a48, css: '#ff8a8a' }];
  const PREG = { carmesim: { nome: 'Guarda do Portal',
    fala: eu => (S.convite && S.convite(eu)) || `🔴 <b>Pode olhar, ${eu}. Passar, não.</b><br><br>Lá embaixo está o <b>Cristal Carmesim</b>. Ele se partiu, e ${CORP} juntou os pedaços. Agora ele é nosso.<br><br>Tem um abismo em volta, uma ponte só, uma muralha e <b>200 guardas</b>. Já vieram muitos. Sozinho, ninguém chegou nem no portão.<br><br><small>O lado de fora é livre e ninguém te ataca lá. Quem cai na ponte volta para fora com a vida cheia, sem perder nada.</small>`,
    ops: () => [{ label: '🔴 Descer até o Abismo Carmesim', fn: () => entrar() }] } };
  return { DG, PREG, S, M, POSTOS, FRENTE, X0, Z0, D, LINHA, LADO, CHEGA, entrar, sair, dentro, morreu, volta, alarma, calma, ordem, grita, rajada, atira, fere, empurra, recolhe, mim, GUARDA };
})();
