// =====================================================================
//  ⚡ Eventos surpresa (ideia do Rone: o mundo não ficar sempre igual).
//  Toda hora cheia, dos 30 aos 50 minutos, acontece um evento sorteado pela
//  hora (todo mundo vê o mesmo ao mesmo tempo):
//   🌟 Hora Dourada   — +50% de XP e de drop em todo o Reino
//   ⚔️ Invasão        — monstros atacam uma cidade; quem defende ganha fragmentos
//   ✨ Chuva de Estrelas — estrelas caem perto de você; cada uma é um prêmio
//   🧳 Mercador Raro  — o Mercador Orlo vende o que é difícil de achar, numa cidade
// =====================================================================
'use strict';
const Eventos = (() => {
  const INI = 30, DUR = 20, DURT = { estrelas: 5 };                                               // minutos
  const hash = n => { let h = (n * 2654435761) >>> 0; h ^= h >>> 15; h = Math.imul(h, 2246822519) >>> 0; return (h ^ (h >>> 13)) >>> 0; };
  const TIPOS = ['dourada', 'invasao', 'estrelas', 'mercador'];
  const CIDADES = () => [{ c: VIL, z: 'solmira', n: 'Vila de Solmira' }, { c: OAS, z: 'kharum', n: 'Oásis de Kharum' }, { c: CIT, z: 'cidadela', n: 'Cidadela do Cisma' }];
  const hora = () => Math.floor(Date.now() / 3600e3);
  const de = h => { const tipo = TIPOS[hash(h) % TIPOS.length]; return { h, tipo, cid: CIDADES()[hash(h * 7 + 1) % 3], dur: DURT[tipo] || DUR }; };   // a chuva de estrelas é curta: 5 min (pedido do Rone: 20 era muito)
  function agora() {
    const e = de(hora()), min = (Date.now() % 3600e3) / 60e3;
    return { ...e, ativo: min >= INI && min < INI + e.dur, falta: (INI + e.dur - min) * 60, comecaEm: (INI - min) * 60 };
  }
  /* para a Agenda (agenda.js): os sorteios entre dois instantes */
  function ocasioes(a, b) { const L = []; for (let h = Math.floor(a / 3600e3); h * 3600e3 < b; h++) { const e = de(h), t0 = h * 3600e3 + INI * 60e3, t1 = t0 + e.dur * 60e3; if (t1 > a && t0 < b) L.push({ t0, t1, tipo: e.tipo, cid: e.cid }); } return L; }
  let ultimo = null, avisou = null, invT = 0, estT = 0, orlo = null, comprou = {};
  const mmss = s => `${Math.floor(s / 60)} min`;
  function mult(k) { const e = agora(); return e.ativo && e.tipo === 'dourada' && (k === 'xp' || k === 'drop') ? 1.5 : 1; }

  // ---------------- invasão: monstros do seu nível em volta da praça
  function invasao(e, dt) {
    if ((invT -= dt) > 0) return; invT = 15;
    if (zoneOf(P.x, P.z) !== e.cid.z || inTower(P.z)) return;
    const vivos = mobs.filter(m => m.invasor && !m.dead).length; if (vivos >= 10) return;
    const L = Math.max(5, Math.min(100, P.lv)), tipos = Object.keys(MOBDEF).filter(t => { const d = MOBDEF[t]; return !d.boss && !d.mini && !d.alfa && !d.field && !d.world && d.drops; }).sort((a, b) => Math.abs(MOBDEF[a].lv - L) - Math.abs(MOBDEF[b].lv - L)).slice(0, 3);
    for (let k = 0; k < 4; k++) {
      const a = Math.random() * TAU, x = e.cid.c.x + Math.sin(a) * 16, z = e.cid.c.z + Math.cos(a) * 16; if (blocked(x, z)) continue;
      const m = spawnMob(tipos[k % tipos.length], null, { x, z }), d0 = m.d, kf = L / d0.lv;
      m.d = { ...d0, lv: L, hp: Math.round(d0.hp * Math.pow(kf, 1.6) * 1.5), atk: Math.round(d0.atk * kf * 1.1), def: Math.round(d0.def * kf), xp: Math.round(d0.xp * kf * 2), aggro: 30, respawn: 1e9,
        drops: [...(d0.drops || []), ['frag_cisma', 0.12], ['frag_carta', 0.2], ['red', 0.3]] };
      m.d.name = 'Invasor: ' + d0.name; m.hp = m.maxHp = m.d.hp; m.noRespawn = true; m.invasor = true; m.aoMorrer = () => { if (typeof Reliquias !== 'undefined' && Math.random() < (Reliquias.tem('bandeira_invasor') ? .02 : .08)) Reliquias.ganha('bandeira_invasor'); }; m.state = 'chase';
      const sp = m.lab.querySelector('span'); if (sp) sp.innerHTML = `⚔️ ${d0.name} <small>Nv ${L}</small>`;
    }
  }
  // ---------------- chuva de estrelas: a cada pouco uma estrela cai perto de você
  const PREMIOS = [['zeny', 0], ['zeny', 0], ['frag_carta', 1], ['frag_cisma', 1], ['red', 3], ['blue', 2]];
  // só para quem está jogando: fora das cidades (lá ficava todo mundo parado ganhando prêmio), andando
  // no último meio minuto, e no máximo 15 estrelas por evento
  let mexeuT = -99, ux = 0, uz = 0, estH = null, estN = 0, golpeT = 0;
  const MAX_EST = 15;
  // estrela de 5 pontas desenhada (brilho por fora, miolo branco)
  const TEX_EST = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.translate(64, 64);
    const r = g.createRadialGradient(0, 0, 0, 0, 0, 64); r.addColorStop(0, 'rgba(255,255,255,.9)'); r.addColorStop(0.3, 'rgba(255,255,255,.25)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(-64, -64, 128, 128);
    g.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - Math.PI / 2, d = i % 2 ? 15 : 40; g.lineTo(Math.cos(a) * d, Math.sin(a) * d); } g.closePath(); g.shadowColor = '#fff'; g.shadowBlur = 12; g.fillStyle = '#fff'; g.fill();
    return new THREE.CanvasTexture(c); })();
  const RARA = { cor: 0x9ad8ff, premios: [['nucleo_abismo', 1, 40], ['frag_carta', 4, 30], ['selo_forja', 1, 22], ['lagrima_soberano', 1, 8]] };
  // uma estrela cai do céu (com rastro) até (x, z); ao bater no chão chama aoCair
  function cairEstrela(x, z, cor, tam, aoCair) {
    const gy = groundY(x, z), sx = x + rand(-9, 9), sy = gy + 26, sz = z + rand(-9, 9), dur = 1.1;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX_EST, color: cor, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false }));
    sp.scale.setScalar(1.6 * tam); sp.position.set(sx, sy, sz); scene.add(sp); let t = 0, tr = 0;
    // sombra/aviso no chão de onde vai cair
    const alvo = new THREE.Mesh(new THREE.RingGeometry(0.6 * tam, 0.9 * tam, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: cor, transparent: true, opacity: 0.5, toneMapped: false, depthWrite: false })); alvo.position.set(x, gy + 0.06, z); scene.add(alvo);
    const passo = () => {
      if (!running) return;
      t += 1 / 60; const k = Math.min(1, t / dur), e = k * k;
      sp.position.set(sx + (x - sx) * e, sy + (gy + 0.6 - sy) * e, sz + (z - sz) * e); sp.material.rotation += 0.15; alvo.material.opacity = 0.3 + k * 0.5; alvo.scale.setScalar(1.4 - k * 0.6);
      if ((tr -= 1) <= 0 && typeof VFX !== 'undefined') { tr = 1; VFX.particle(sp.position.clone(), cor, { map: VFX.T.spark, size: 0.7 * tam, speed: 0.4, life: 0.5, shrink: true }); if (Math.random() < 0.5) VFX.particle(sp.position.clone(), 0xffffff, { size: 0.35, speed: 1.2, life: 0.4 }); }
      if (k < 1) { requestAnimationFrame(passo); return; }
      scene.remove(sp); sp.material.dispose(); scene.remove(alvo); alvo.geometry.dispose(); alvo.material.dispose();
      const p = new THREE.Vector3(x, gy + 0.6, z);
      if (typeof VFX !== 'undefined') { VFX.flash(p, cor, 3.5 * tam, 0.35); VFX.wave(x, z, 2.2 * tam, cor, 0.6); for (let i = 0; i < 14; i++) VFX.particle(p, i % 2 ? cor : 0xffffff, { map: VFX.T.spark, size: 0.4, speed: 6, g: 9, life: 0.7, spin: true }); }
      else { burst(p, cor, 24, 3, 1); ring(x, z, 1.4, cor, 0.6); }
      Audio8.sfx('coin'); aoCair && aoCair(x, z);
    };
    requestAnimationFrame(passo);
  }
  function estrelas(dt, e) {
    if (Math.hypot(P.x - ux, P.z - uz) > 1.5) { ux = P.x; uz = P.z; mexeuT = time; }
    if (estH !== e.h) { estH = e.h; estN = 0; }
    if (inTower(P.z) || P.dead) return;
    const zn = zoneOf(P.x, P.z), caca = !((ZONES[zn] && ZONES[zn].town) || zn === 'sitio' || zn === 'casa') && time - mexeuT <= 30;
    // ☄️ estrela que cai em cima de um monstro perto de você (dano grande, conta como seu)
    if (caca && (golpeT -= dt) <= 0) {
      golpeT = 5;
      const m = mobs.filter(m => !m.dead && !m.isPeer && !m.d.world && Math.hypot(m.x - P.x, m.z - P.z) < 16).sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z))[0];
      if (m) cairEstrela(m.x, m.z, 0xffd860, 1.3, () => { if (m.dead || P.dead) return; const base = Math.max(stats.atk(), stats.matk()) * 4; for (const o of mobs.filter(o => !o.dead && !o.isPeer && !o.d.world && Math.hypot(o.x - m.x, o.z - m.z) < 3)) dmgMob(o, base, false, true, 0xffd860); });
    }
    if ((estT -= dt) > 0) return; estT = 7;
    if (!caca || estN >= MAX_EST) return;
    const a = Math.random() * TAU, r = 4 + Math.random() * 10, x = P.x + Math.sin(a) * r, z = P.z + Math.cos(a) * r; if (blocked(x, z)) return;
    estN++;
    // 🌠 1 em 8 é uma estrela rara: maior, azul, com prêmio bom
    if (Math.random() < 1 / 8) {
      let s = Math.random() * 100, pr = RARA.premios[0]; for (const q of RARA.premios) { if (s < q[2]) { pr = q; break; } s -= q[2]; }
      log('🌠 Uma <b>estrela rara</b> está caindo perto de você!', 'gold');
      cairEstrela(x, z, RARA.cor, 2, () => { drops.push(makeDrop(pr[0], pr[1], x, z)); if (typeof Reliquias !== 'undefined') Reliquias.tenta('estrela_cadente'); if (typeof VFX !== 'undefined') VFX.pillar(x, z, 0.8, 9, RARA.cor, 1.2); });
      return;
    }
    const [id, n] = PREMIOS[Math.floor(Math.random() * PREMIOS.length)];
    cairEstrela(x, z, 0xfff0a0, 1, () => drops.push(makeDrop(id, id === 'zeny' ? 100 * Math.max(1, P.lv) : n, x, z)));
  }
  // ---------------- mercador raro: o Mercador Orlo na praça de uma cidade
  const LOJA = [
    ['selo_forja', 1, 8000, 3], ['frag_cisma', 5, 15000, 4], ['nucleo_abismo', 2, 30000, 3], ['frag_carta', 10, 20000, 4], ['lagrima_soberano', 1, 250000, 1], ['essencia', 3, 12000, 3],
  ];
  function montarOrlo(e) {
    if (orlo && orlo.h === e.h) return;
    tirarOrlo();
    // procura um lugar livre na praça (antes nascia sempre a 7 m do centro, às vezes em cima de casa, banca ou outro NPC)
    let x = e.cid.c.x + 7, z = e.cid.c.z + 7;
    achar: for (const r of [7, 9, 5, 11, 13]) for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2 + 0.4, px = e.cid.c.x + Math.sin(a) * r, pz = e.cid.c.z + Math.cos(a) * r;
      if (blocked(px, pz, 2) || NPCS.some(n => !n.hidden && Math.hypot(n.x - px, n.z - pz) < 3.5)) continue; x = px; z = pz; break achar; }
    const g = new THREE.Group(); g.position.set(x, groundY(x, z), z); scene.add(g);
    if (typeof SpriteKit !== 'undefined' && SpriteKit.ready) { const a = SpriteKit.actor({ kind: 'dir', base: 's_mascate', nome: 'Mercador Orlo' }); g.add(a.root); g.userData.act = a; }
    tendaCaravana(g);
    const ic = iconeSprite('🧳'); ic.position.y = 3.9; g.add(ic);
    orlo = { h: e.h, g, x, z }; comprou = {};
  }
  // tenda de caravana do deserto (antes era um cone amarelo; o Rone achou horrível): pano listrado vermelho e creme,
  // franja na frente, tapete, baús e jarros. Criado para o jogo, não está no livro.
  let TENDA_M = null;
  function tendaCaravana(g) {
    if (!TENDA_M) {
      const cv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; return t; };
      const pano = cv(128, 64, x => { for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#efe2c4' : '#a8282a'; x.fillRect(i * 16, 0, 16, 64); } x.fillStyle = 'rgba(80,40,10,.18)'; for (let k = 0; k < 40; k++) x.fillRect(Math.random() * 128, Math.random() * 64, 2, 2); });
      const franja = cv(128, 32, x => { for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#efe2c4' : '#a8282a'; x.beginPath(); x.moveTo(i * 16, 0); x.lineTo(i * 16 + 16, 0); x.lineTo(i * 16 + 16, 14); x.quadraticCurveTo(i * 16 + 8, 30, i * 16, 14); x.fill(); } x.fillStyle = '#d4a040'; x.fillRect(0, 0, 128, 3); });
      const tapete = cv(128, 96, x => { x.fillStyle = '#7a1e24'; x.fillRect(0, 0, 128, 96); x.strokeStyle = '#d8a848'; x.lineWidth = 5; x.strokeRect(8, 8, 112, 80); x.fillStyle = '#1e3a5a'; x.beginPath(); x.moveTo(64, 22); x.lineTo(96, 48); x.lineTo(64, 74); x.lineTo(32, 48); x.fill(); x.fillStyle = '#d8a848'; x.beginPath(); x.arc(64, 48, 8, 0, 7); x.fill(); });
      TENDA_M = { pano: new THREE.MeshLambertMaterial({ map: pano, side: THREE.DoubleSide }), franja: new THREE.MeshLambertMaterial({ map: franja, transparent: true, alphaTest: 0.4, side: THREE.DoubleSide }),
        tapete: new THREE.MeshLambertMaterial({ map: tapete }), cena: new THREE.MeshLambertMaterial({ map: (() => { const t = new THREE.TextureLoader().load((window.GAME_BASE || '') + 'arte/cenario/banca_tenda.webp'); t.encoding = THREE.sRGBEncoding; return t; })() }), poste: new THREE.MeshLambertMaterial({ color: 0x5a3a22 }), bau: new THREE.MeshLambertMaterial({ color: 0x6a4020 }), ferro: new THREE.MeshLambertMaterial({ color: 0xc89a40 }), jarro: new THREE.MeshLambertMaterial({ color: 0xb8602a }) };
    }
    const M = TENDA_M, W = 3.4, D = 2.6, add = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o; };
    for (const sx of [-1, 1]) for (const [sz, h] of [[0.7, 2.7], [-D + 0.7, 3.2]]) add(new THREE.CylinderGeometry(0.06, 0.07, h, 6), M.poste, sx * W / 2, h / 2, sz);
    const teto = add(new THREE.PlaneGeometry(W + 0.4, Math.hypot(D, 0.5) + 0.3), M.pano, 0, 2.95, 0.7 - D / 2); teto.rotation.x = -Math.PI / 2 + 0.19;
    const fundo = add(new THREE.PlaneGeometry(W, 3.1), M.pano, 0, 1.6, -D + 0.66);
    const cena = add(new THREE.PlaneGeometry(W - 0.2, (W - 0.2) / 1.45), M.cena, 0, (W - 0.2) / 2.9 + 0.05, -D + 0.7); cena.castShadow = false;   // tapetes e baús pintados (Gemini)
    for (const sx of [-1, 1]) { const l = add(new THREE.PlaneGeometry(D * 0.6, 2.2), M.pano, sx * W / 2, 1.9, -D + 1.05); l.rotation.y = Math.PI / 2; }
    add(new THREE.PlaneGeometry(W + 0.4, 0.5), M.franja, 0, 2.5, 0.88);
    const tp = add(new THREE.PlaneGeometry(2.6, 1.9), M.tapete, 0, 0.03, -0.55); tp.rotation.x = -Math.PI / 2; tp.castShadow = false; tp.receiveShadow = true;
    for (const [x, z, r] of [[-1.15, -1.5, 0.2], [1.05, -1.55, -0.15]]) { const b = add(new THREE.BoxGeometry(0.8, 0.5, 0.5), M.bau, x, 0.25, z); b.rotation.y = r; const f = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.08, 0.52), M.ferro); f.position.y = 0.1; b.add(f); }
    const jg = new THREE.LatheGeometry([[0, 0], [0.18, 0], [0.26, 0.2], [0.24, 0.45], [0.12, 0.62], [0.14, 0.72], [0, 0.72]].map(([a, b]) => new THREE.Vector2(a, b)), 12);
    for (const [x, z] of [[1.5, 0.35], [1.75, 0.0], [-1.6, 0.3]]) add(jg, M.jarro, x, 0, z);
  }
  function tirarOrlo() { if (orlo) { scene.remove(orlo.g); orlo = null; } }
  function loja() {
    const opts = LOJA.map(([id, n, preco, lim]) => { const ja = comprou[id] || 0; return { label: `${icoTxt(id)} ${n}× ${ITEMS[id].name} — ${preco.toLocaleString('pt-BR')} cr${ja >= lim ? ' · esgotado' : ` · ${lim - ja} restam`}`, fn: () => {
      if (ja >= lim) { log('🧳 Esse acabou. Volte no próximo Mercador Raro.', 'bad'); return true; }
      if (P.zeny < preco) { log('Coroas insuficientes!', 'bad'); Audio8.sfx('miss'); return true; }
      P.zeny -= preco; P.inv[id] = (P.inv[id] || 0) + n; comprou[id] = ja + 1; Audio8.sfx('coin'); log(`🧳 Você comprou <b>${n}× ${ITEMS[id].ic} ${ITEMS[id].name}</b> do Mercador Orlo.`, 'gold'); try { save(); } catch (er) { } loja(); return true; } }; });
    if (typeof Reliquias !== 'undefined') { const n = Reliquias.tem('bussola_orlo'), pc = n ? 90000 : 150000; if (Reliquias.estrelas('bussola_orlo') < 5) opts.push({ label: `Relíquia: Bússola do Orlo — ${pc.toLocaleString('pt-BR')} cr${n ? ` · você tem ${n}` : ''}`, html: `<img class="ico-in" src="${Reliquias.url('bussola_orlo')}" alt=""> Relíquia: <b>Bússola do Orlo</b> — ${pc.toLocaleString('pt-BR')} cr${n ? ` · você tem ${n}` : ''}`, fn: () => { if (P.zeny < pc) { log('Coroas insuficientes!', 'bad'); Audio8.sfx('miss'); return true; } P.zeny -= pc; Audio8.sfx('coin'); Reliquias.ganha('bussola_orlo'); loja(); return true; } }); }
    opts.push({ label: 'Até mais' });
    dialog('🧳 Mercador Orlo', `Eu só passo por aqui de vez em quando, e não fico muito... Tenho coisas que não se acham por aí. <small>Coroas: <b>${P.zeny.toLocaleString('pt-BR')} cr</b></small>`, opts);
  }
  function nearest() { return orlo && running && !inTower(P.z) && Math.hypot(P.x - orlo.x, P.z - orlo.z) < 3 ? { label: '🧳 Falar com o Mercador Orlo', fn: loja } : null; }

  const NOMES = { dourada: '🌟 Hora Dourada', invasao: '⚔️ Invasão', estrelas: '✨ Chuva de Estrelas', mercador: '🧳 Mercador Raro' };
  const DESC = e => ({ dourada: '+50% de XP e de drop em todo o Reino!', invasao: `monstros atacam a <b>${e.cid.n}</b>! Defenda a praça: eles soltam fragmentos.`, estrelas: 'estrelas caem perto de quem está caçando fora das cidades (até 15 por pessoa), algumas raras 🌠, e outras caem nos monstros: pegue-as!', mercador: `o <b>Mercador Orlo</b> está na praça de <b>${e.cid.n}</b> vendendo raridades.` })[e.tipo];
  // 🥁 música de batalha na cidade invadida (pedido do Rone: a música calma da vila não combinava com o caos)
  let musInv = '';
  function musicaInvasao(e) {
    const zn = zoneOf(P.x, P.z), quer = e.ativo && e.tipo === 'invasao' && zn === e.cid.z && !inTower(P.z), k = (quer ? 'guerra' : 'zona') + zn;
    if (k === musInv) return; const antes = musInv; musInv = k;
    Musica.invasao = quer;   /* o tema de guerra entra por cima e a música da cidade volta de onde parou */
  }
  function update(dt) { if (orlo && orlo.g.userData.act) orlo.g.userData.act.update(dt, { face: Math.hypot(P.x - orlo.x, P.z - orlo.z) < 7 ? Math.atan2(P.x - orlo.x, P.z - orlo.z) : 0, moving: false });
    if (!running) return;
    const e = agora();
    try { musicaInvasao(e); } catch (er) { }
    if (!e.ativo && e.comecaEm > 0 && e.comecaEm < 120 && avisou !== e.h) { avisou = e.h; typeof Anuncio !== 'undefined' && Anuncio.mostrar({ ic: '⚡', tag: 'EM 2 MINUTOS', cor: { mercador: 'verde', invasao: 'sangue', estrelas: 'azul' }[e.tipo] || 'ouro', titulo: NOMES[e.tipo].replace(/^\S+ /, ''), sub: DESC(e).replace(/<[^>]+>/g, '') }); log(`⚡ Em <b>2 minutos</b>: ${NOMES[e.tipo]} — ${DESC(e)}`, 'gold'); }
    if (e.ativo && ultimo !== e.h) { ultimo = e.h; typeof Anuncio !== 'undefined' && Anuncio.mostrar({ ic: '⚡', tag: `EVENTO SURPRESA · ${e.dur} MIN`, cor: { mercador: 'verde', invasao: 'sangue', estrelas: 'azul' }[e.tipo] || 'ouro', titulo: NOMES[e.tipo].replace(/^\S+ /, ''), sub: DESC(e).replace(/<[^>]+>/g, '') }); Audio8.sfx('level'); log(`⚡ <b>Evento:</b> ${NOMES[e.tipo]} por ${e.dur} minutos — ${DESC(e)}`, 'gold'); }
    if (!e.ativo) { if (orlo) tirarOrlo(); if (ultimo === e.h && e.falta < 0) { ultimo = -e.h; log(`⚡ ${NOMES[e.tipo]} acabou. O próximo evento é às :${INI} da próxima hora.`, 'sys'); for (const m of mobs.filter(m => m.invasor)) { m.dead = true; scene.remove(m.model.g); m.lab.remove(); } mobs = mobs.filter(m => !m.invasor); } return; }
    if (e.tipo === 'invasao') invasao(e, dt);
    else if (e.tipo === 'estrelas') estrelas(dt, e);
    else if (e.tipo === 'mercador') montarOrlo(e);
  }
  // para o 🏰 e o ❓: o que está acontecendo e o próximo
  function resumo() { const e = agora(); return e.ativo ? `${NOMES[e.tipo]} agora (faltam ${mmss(e.falta)})` : `próximo evento às :${INI}${e.comecaEm > 0 ? ` (em ${mmss(e.comecaEm)})` : ' da próxima hora'}`; }
  return { update, mult, nearest, resumo, agora, ocasioes, NOMES, DESC, _estrelas: estrelas, _cair: cairEstrela, _tenda: tendaCaravana };
})();
