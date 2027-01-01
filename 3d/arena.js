// =====================================================================
//  ⚔️ Arena de Solmira (ideia do Rone): PvP livre num coliseu de areia,
//  sem penalidade nenhuma (morrer não tira XP nem itens). Cada vitória conta
//  para o 🏆 ranking da TEMPORADA (um mês). O Mestre Brakus fica em Solmira.
//  Quem é da mesma guilda não se ataca (como em todo o jogo).
// =====================================================================
'use strict';
const Arena = (() => {
  const A = ARENA, R = A.r;
  const SAIDA = { x: VIL.x + 12, z: VIL.z - 9 };                            // em Solmira, uns passos ao lado do Mestre Brakus (em cima dele, o jogador ficava preso)
  const temporada = () => { const d = new Date(); return 'arena' + d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0'); };
  const nomeTemporada = () => new Date().toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
  const S = () => { const t = temporada(); if (!P.arena || P.arena.t !== t) P.arena = { t, v: 0, d: 0 }; return P.arena; };

  // ---------------- o coliseu (só aparece com você dentro)
  const g = new THREE.Group(); g.position.set(A.x, 0, A.z); g.visible = false; scene.add(g);
  /* 24/12: refeita no ateliê (arena_pecas.js), no molde da Arena das Facções: gomos de pedra, galeria de arcos, gente na arquibancada e os
     panos pintados do Rone. Montada na primeira visita (antes era feita junto com o jogo, mesmo para quem nunca entra). */
  /* brasão no centro: anel com as espadas cruzadas */
  const brasao = (() => { const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d');
    x.translate(256, 256); x.strokeStyle = '#c8962e'; x.fillStyle = '#c8962e'; x.lineWidth = 10; x.beginPath(); x.arc(0, 0, 240, 0, TAU); x.stroke(); x.lineWidth = 4; x.beginPath(); x.arc(0, 0, 214, 0, TAU); x.stroke();
    for (let k = 0; k < 24; k++) { x.save(); x.rotate(k / 24 * TAU); x.fillRect(-4, -236, 8, 18); x.restore(); }
    for (const s of [-1, 1]) { x.save(); x.rotate(s * Math.PI / 4); x.fillRect(-9, -150, 18, 230); x.fillRect(-42, 52, 84, 16); x.fillRect(-10, 68, 20, 52); x.beginPath(); x.moveTo(-9, -150); x.lineTo(0, -185); x.lineTo(9, -150); x.fill(); x.beginPath(); x.arc(0, 128, 14, 0, TAU); x.fill(); x.restore(); }
    const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; return t; })();
  let feito = false, plate = null, centro = null, portao = null, animo = .3;
  function monta() {
    if (feito) return; feito = true; const A3 = Arena3D, M3 = Pintura3D.M, S = [M3(0xc2a074, { tx: 'bloco' }), M3(0xcfae80, { tx: 'pedra' }), M3(0xe8cfa0, { tx: 'pedra' }), M3(0x8a6c48, { tx: 'pedra' })], base = { R: R - .3, MURO: 4.6, TD: 2.4, TH: 1.5, NT: 4, N: 16, porta: 0, k0: .5, vao: 2.15 }, add = m => { g.add(m); return m; };
    add(LimiarIlha.outroCeu()); add(A3.piso({ R, k0: .46, dentro: 6.6, laje: [.25, .205, .155], areia: [.40, .30, .185], ouro: [.46, .31, .10] })).position.y = 0;
    add(A3.malha(o => { A3.coliseu(o, { ...base, de: 0, ate: 15, S, V: M3(0xffb050, { tx: 'gelo', emissive: 0x8a4a10 }), gal: 3.0, arcos: 2 });
      /* o portão: pilares, arco de aduelas, escudo com espadas e a grade levantada */ const { GEO } = Pintura3D, z = R - .1; for (const s of [-1, 1]) { o.p(GEO.box, S[0], s * 2.9, 3.4, z, 1.5, 6.8, 1.9); o.p(GEO.box, S[3], s * 2.9, .35, z, 1.8, .7, 2.2); o.p(GEO.box, S[2], s * 2.9, 5.0, z, 1.75, .3, 2.1); o.p(GEO.box, S[2], s * 2.9, 6.95, z, 1.9, .4, 2.3); o.em(s * 2.9, 7.15, z, Math.PI, 1.5, () => Limiar3D.elmo(o, s > 0 ? Limiar3D.BRONZE : Limiar3D.ACO, M3(0xa02026, { tx: 'pano' }))); } for (let i = 0; i < 9; i++) { const a = (i + .5) / 9 * Math.PI; o.p(GEO.box, i % 2 ? S[2] : S[1], Math.cos(a) * 2.35, 3.9 + Math.sin(a) * 1.9, z, .74, .86, 1.8, 0, 0, a); } o.p(GEO.box, S[0], 0, 6.5, z + .1, 4.6, 1.3, 1.4); o.p(GEO.box, S[2], 0, 7.25, z + .1, 4.9, .3, 1.8);
      for (let k = -3; k <= 3; k++) { o.p(GEO.cyl, Casas3D.mat.FERRO, k * .5, 5.0 - Math.abs(k) * .10, z - .5, .05, 1.2, .05); o.p(GEO.cone, Casas3D.mat.FERRO, k * .5, 4.3 - Math.abs(k) * .10, z - .5, .09, .3, .09, Math.PI); } }, 1.5));
    add(new THREE.Mesh(new THREE.CircleGeometry(6, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: brasao, transparent: true, opacity: 0.8, depthWrite: false, toneMapped: false }))).position.y = .03; centro = add(new THREE.Mesh(new THREE.RingGeometry(6.2, 6.5, 64).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xd8a840, toneMapped: false }))); centro.position.y = .035;
    const da = Math.PI / 8; ['espadas', 'lua', 'sol', 'torre'].forEach((n, i) => { const m = new THREE.MeshLambertMaterial({ transparent: true, alphaTest: .5, side: THREE.DoubleSide, opacity: 0 }); new THREE.TextureLoader().load((window.GAME_BASE || '') + 'arte/arena/estandarte_' + n + '.webp', t => { t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; m.map = m.emissiveMap = t; m.emissive.setHex(0x484038); m.opacity = 1; m.needsUpdate = true; }); const L = []; for (let k = 1; k < 16; k++) if (k % 4 === i) L.push([k * da, R - .42, .55, 1.85, 3.7]); add(A3.panos(L, m)); });
    const F = []; for (let k = 1; k <= 16; k++) { const a = (k - .5) * da; F.push([Math.sin(a) * (R + .1), 5.55, Math.cos(a) * (R + .1)]); } const fg = Cata3D.fogos(F.length * 2); fg.poe([...F.map(f => [...f, 1.0, 1.5, 0xffa040, 0]), ...F.map(f => [f[0], f[1] + .1, f[2], 2.4, 2.4, 0x7a4008, 3])]); add(fg.m);
    plate = A3.plateia({ R: R - .3, MURO: 4.6, TD: 2.4, TH: 1.5, NT: 4, N: 16, porta: 0, k0: .5, passo: 2.0, cheio: .80, tam: 2.5, alma: false, max: TOUCH ? 220 : 430, cores: () => [0xb83a34, 0x2f6fb0, 0xe0a838, 0x3f8a4a, 0x8a4aa8, 0xe8dcc0, 0xc86a30, 0x4a5a78] }); add(plate.m);
    const luz = new LuzP(0xffd8a0, 1.5, 80); luz.position.set(0, 13, 0); add(luz); portao = Portais.veu(0xffd890, 'dg_limiar'); portao.scale.set(.86, .60, 1); portao.position.set(0, 0, R - .55); portao.rotation.y = Math.PI; add(portao); portao.material.uniforms.tJ.value = Portais.janela('dg_limiar');
  }
  const SAIDA_IN = { x: A.x, z: A.z + R - 1.2 };
  let armada = false, dentroAntes = false, ultimaLuta = -99;   /* a plateia se anima quando alguém vence */

  function entrar() {
    if (P.lv < 15) { log('⚔️ A Arena é para o nível 15 em diante.', 'bad'); Audio8.sfx('miss'); return; }
    if (typeof autoStop === 'function') autoStop('');
    const a = Math.random() * TAU; P.x = A.x + Math.sin(a) * (R - 6); P.z = A.z + Math.cos(a) * (R - 6); P.y = 0; P.face = Math.atan2(A.x - P.x, A.z - P.z);
    camS.x = P.x; camS.z = P.z; P.protT = time + 3; armada = false; Audio8.sfx('warp');
    banner('⚔️ ARENA DE DUELOS'); log(`⚔️ <b>Arena:</b> PvP livre e <b>sem penalidade</b> (morrer não tira XP nem itens). Cada vitória conta para o 🏆 ranking de <b>${nomeTemporada()}</b>. Saia pelo portão de luz.`, 'gold');
  }
  function sair(msg) { const q = pontoLivre(SAIDA.x, SAIDA.z); P.x = q.x; P.z = q.z; P.y = groundY(P.x, P.z); P.face = 0; Audio8.sfx('warp'); if (msg) log(msg, 'sys'); }
  // venceu alguém na arena: +1 vitória na temporada (e vai para o servidor)
  async function vitoria(nome) {
    ultimaLuta = time + 4; const s = S(); s.v++; Audio8.sfx('level'); log(`🏆 Vitória na Arena sobre <b>${nome}</b>! Temporada: <b>${s.v}</b> vitória${s.v === 1 ? '' : 's'}.`, 'gold');
    try { save(); } catch (e) { }
    if (typeof Nuvem !== 'undefined' && Nuvem.logado) try { await Nuvem.api('POST', '/conta/ranking/' + s.t, { nome: P.name, vaga: typeof Contas !== 'undefined' ? Contas.slot : 0, tempo: 999999, dano: s.v }); } catch (e) { }
  }
  // morreu na arena: sem perder nada, volta na porta com a vida cheia
  function morreu() { const s = S(); s.d++; P.voltaArena = true; log('⚔️ Você caiu na Arena. Sem penalidade: volta na porta, com a vida cheia.', 'sys'); Audio8.sfx('die'); }
  function volta() { P.voltaArena = false; P.hp = stats.maxHp(); P.sp = stats.maxSp(); return pontoLivre(SAIDA.x, SAIDA.z); }
  async function ranking(voltar, veste) {
    let r = null; try { r = await Nuvem.api('GET', '/conta/ranking/' + temporada()); } catch (e) { }
    const l = r && r.dano && r.dano.length ? r.dano.map((o, i) => `${['🥇', '🥈', '🥉'][i] || `<b>${i + 1}º</b>`} ${o.nome} — <b>${o.dano}</b> vitória${o.dano === 1 ? '' : 's'}`).join('<br>') : '<small>Ninguém venceu ainda nesta temporada. Seja o primeiro!</small>';
    const s = S();
    dialog(`🏆 Arena: temporada de ${nomeTemporada()}`, `${l}<br><br><small>Você: <b>${s.v}</b> vitórias e ${s.d} quedas nesta temporada. A temporada vira no dia 1º de cada mês.</small>`, [...(voltar ? [{ label: '← Voltar', fn: () => { voltar(); return true; } }] : []), { label: 'Fechar' }]); if (veste) veste();
  }
  function npc(eu) {
    const s = S();
    dialog('💬 Mestre Brakus', `${eu ? `<b>${eu}</b>! ` : ''}A minha arena agora fica na <b>Central das Masmorras</b>, no Limiar. Quem chama a luta lá é o <b>Pregoeiro Gaspar</b>: ele explica as regras e mostra o placar da temporada.<br><small>Quer ir? Eu te mando para lá.</small>`, [
      { label: '🌀 Me leve à Central das Masmorras (Limiar)', fn: () => { closeDialog(); if (typeof Central !== 'undefined' && Central) Central.ir(); } },
      { label: 'Até mais' }]);
  }
  function update(dt) {
    const dentro = inTower(P.z) && zoneOf(P.x, P.z) === 'arena'; g.visible = dentro;
    if (!dentro) { if (dentroAntes) sky.visible = true; dentroAntes = false; return; }
    if (!dentroAntes) { dentroAntes = true; armada = false; }
    monta(); sky.visible = false; LimiarIlha.tempo(); centro.rotation.y += dt * 0.2; Cata3D.U.uT.value = time % 1000; animo += ((mobs.length || time - ultimaLuta < 6 ? 1 : .3) - animo) * Math.min(1, dt); plate.anima(performance.now() / 1000, animo);
    const d = Math.hypot(P.x - SAIDA_IN.x, P.z - SAIDA_IN.z); if (d > 4) armada = true;
    if (armada && d < 1.6 && !P.dead) sair('⚔️ Você saiu da Arena.');
  }
  function minimap(mg) {
    const W = mg.canvas.width, H = mg.canvas.height; mg.fillStyle = '#2a2014'; mg.fillRect(0, 0, W, H); mg.textAlign = 'center';
    mg.fillStyle = '#ffd860'; mg.font = 'bold 13px Georgia'; mg.fillText('⚔️ Arena', W / 2, H / 2 - 10);
    mg.fillStyle = '#f0e2c0'; mg.font = 'bold 11px sans-serif'; mg.fillText(`🏆 ${S().v} vitórias`, W / 2, H / 2 + 10); mg.textAlign = 'left';
  }
  // o portão da arena em Solmira (atrás do Mestre Brakus): portal de coliseu com colunas, arco,
  // espadas cruzadas, braseiros acesos, estandartes e uma luz dourada dentro do arco
  // o portão da Arena saiu de Solmira (04/12): agora é um portal na Central das Masmorras, no Limiar (central.js).
  // O Mestre Brakus continua na praça e também deixa entrar por lá.
  const fogos = [], portalLuz = null;
  // o fogo dos braseiros e a luz do portal se mexem (só quando alguém está perto de Solmira)
  setInterval(() => { if (!running || Math.hypot(P.x - (VIL.x + 18.5), P.z - (VIL.z - 9)) > 70) return; const t = performance.now() / 1000;
    for (const o of fogos) { const k = 1 + Math.sin(t * 9 + o.s + o.k) * 0.12; o.f.scale.set((0.9 - o.k * 0.2) * k, (1.2 - o.k * 0.25) * (2 - k), 1); o.f.material.opacity = 0.75 + Math.sin(t * 13 + o.s) * 0.2; }
    if (portalLuz) portalLuz.material.opacity = 0.18 + Math.sin(t * 2) * 0.08; }, 60);
  const api = { update, minimap, pres: () => null, saida: SAIDA, entrar, sair, vitoria, morreu, volta, npc, ranking, temporada };
  MASMORRAS.arena = api;
  return api;
})();
