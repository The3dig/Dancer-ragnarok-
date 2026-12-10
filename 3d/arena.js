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
  /* coliseu refeito (Rone 07/12: "pedras e estandartes decentes e bonitos"): piso de arena com borda de pedra, colunas, arquibancada
     em degraus, braseiros, portão em arco e estandartes pintados com brasão */
  const pedraT = PM('pedra_templo.jpg', [1, 1], 0xe8dcc8, { emissive: 0x3a3028 }), add = (geo, m, x, y, z, pai = g) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); pai.add(o); return o; };
  const chao = add(new THREE.CircleGeometry(R - 2.2, 64).rotateX(-Math.PI / 2), PM('piso_arena.jpg', [5, 5], 0xf0e0c8), 0, 0, 0); chao.receiveShadow = true;
  add(new THREE.RingGeometry(R - 2.2, R + 1, 64, 1).rotateX(-Math.PI / 2), PM('piso_templo.jpg', [24, 1], 0xc8b8a8), 0, 0.005, 0).receiveShadow = true;
  add(new THREE.RingGeometry(R - 2.45, R - 2.2, 64).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x8a6a30, toneMapped: false }), 0, 0.012, 0);
  /* brasão no centro: anel com as espadas cruzadas */
  const brasao = (() => { const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d');
    x.translate(256, 256); x.strokeStyle = '#c8962e'; x.fillStyle = '#c8962e'; x.lineWidth = 10; x.beginPath(); x.arc(0, 0, 240, 0, TAU); x.stroke(); x.lineWidth = 4; x.beginPath(); x.arc(0, 0, 214, 0, TAU); x.stroke();
    for (let k = 0; k < 24; k++) { x.save(); x.rotate(k / 24 * TAU); x.fillRect(-4, -236, 8, 18); x.restore(); }
    for (const s of [-1, 1]) { x.save(); x.rotate(s * Math.PI / 4); x.fillRect(-9, -150, 18, 230); x.fillRect(-42, 52, 84, 16); x.fillRect(-10, 68, 20, 52); x.beginPath(); x.moveTo(-9, -150); x.lineTo(0, -185); x.lineTo(9, -150); x.fill(); x.beginPath(); x.arc(0, 128, 14, 0, TAU); x.fill(); x.restore(); }
    const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; return t; })();
  add(new THREE.CircleGeometry(6, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: brasao, transparent: true, opacity: 0.7, depthWrite: false, toneMapped: false }), 0, 0.02, 0);
  const centro = add(new THREE.RingGeometry(6.2, 6.5, 64).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xd8a840, toneMapped: false }), 0, 0.025, 0);
  /* muro de dentro com rodapé e friso dourado */
  add(new THREE.CylinderGeometry(R + 0.5, R + 0.5, 5, 64, 1, true), PM('parede_templo.jpg', [16, 1.4], 0xd8c8b4, { side: THREE.BackSide }), 0, 2.5, 0);
  add(new THREE.CylinderGeometry(R + 0.2, R + 0.2, 0.7, 64, 1, true), PM('pedra_templo.jpg', [30, 0.4], 0xb8a898, { side: THREE.BackSide }), 0, 0.35, 0);
  add(new THREE.CylinderGeometry(R + 0.25, R + 0.25, 0.6, 64, 1, true), PM('friso_templo.jpg', [24, 1], 0xffffff, { side: THREE.BackSide }), 0, 4.75, 0);
  /* arquibancada em 4 degraus de pedra e o muro de fora */
  const TD = 2.4, TH = 1.5, NT = 4, assento = PM('piso_templo.jpg', [3, 24], 0xb0a090, { side: THREE.DoubleSide }), espelho = PM('pedra_templo.jpg', [24, 0.5], 0x9a8a7a, { side: THREE.BackSide });
  for (let i = 0; i < NT; i++) { const ri = R + 0.5 + i * TD, hi = 5 + i * TH;
    add(new THREE.RingGeometry(ri, ri + TD, 64, 1).rotateX(-Math.PI / 2), assento, 0, hi, 0);
    if (i < NT - 1) add(new THREE.CylinderGeometry(ri + TD, ri + TD, TH, 64, 1, true), espelho, 0, hi + TH / 2, 0); }
  const RO = R + 0.5 + NT * TD, HO = 5 + (NT - 1) * TH;
  add(new THREE.CylinderGeometry(RO, RO, HO + 2.4, 64, 1, true), PM('parede_templo.jpg', [22, 2], 0xa89888, { side: THREE.BackSide }), 0, (HO + 2.4) / 2, 0);
  for (let k = 0; k < 48; k++) { const a = (k + 0.5) / 48 * TAU, m = add(new THREE.BoxGeometry(1.2, 0.9, 0.7), pedraT, Math.sin(a) * (RO - 0.3), HO + 2.85, Math.cos(a) * (RO - 0.3)); m.rotation.y = a; }   /* ameias */
  /* colunas no muro de dentro, com braseiro em cima */
  const fogoTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), r = x.createRadialGradient(32, 40, 2, 32, 36, 30);
    r.addColorStop(0, 'rgba(255,250,220,1)'); r.addColorStop(0.35, 'rgba(255,170,60,0.9)'); r.addColorStop(1, 'rgba(255,60,0,0)'); x.fillStyle = r; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  const chamas = [], NC = 16, bronze = new THREE.MeshLambertMaterial({ color: 0x6a4a28, emissive: 0x1a0c04 });
  for (let k = 0; k < NC; k++) { const a = k / NC * TAU; if (Math.abs(Math.cos(a) - 1) < 0.01) continue;   /* o portão fica ao sul */
    const cx = Math.sin(a) * (R - 0.1), cz = Math.cos(a) * (R - 0.1);
    add(new THREE.BoxGeometry(1.3, 0.8, 1.3), pedraT, cx, 0.4, cz).rotation.y = a;
    add(new THREE.CylinderGeometry(0.42, 0.5, 4.4, 14), pedraT, cx, 3.0, cz);
    add(new THREE.BoxGeometry(1.2, 0.5, 1.2), pedraT, cx, 5.45, cz).rotation.y = a;
    add(new THREE.CylinderGeometry(0.55, 0.25, 0.5, 12), bronze, cx, 5.95, cz);
    const f = new THREE.Sprite(new THREE.SpriteMaterial({ map: fogoTex, color: 0xffb060, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
    f.position.set(cx, 6.8, cz); f.scale.set(1.3, 1.8, 1); f.userData.f = k; g.add(f); chamas.push(f); }
  /* estandartes pintados entre as colunas: pano com borda dourada, brasão e ponta de rabo de andorinha */
  const PANOS = [['#8e1c1c', '#5a0e0e', 'espadas'], ['#1c3c8e', '#0e2258', 'lua'], ['#a87a1a', '#6a4a0a', 'sol'], ['#1c6a3a', '#0e4222', 'torre']];
  const panoTex = ([c1, c2, sim]) => { const c = document.createElement('canvas'); c.width = 256; c.height = 512; const x = c.getContext('2d');
    x.beginPath(); x.moveTo(0, 0); x.lineTo(256, 0); x.lineTo(256, 512); x.lineTo(128, 430); x.lineTo(0, 512); x.closePath(); x.save(); x.clip();
    const gr = x.createLinearGradient(0, 0, 256, 0); gr.addColorStop(0, c2); gr.addColorStop(0.5, c1); gr.addColorStop(1, c2); x.fillStyle = gr; x.fillRect(0, 0, 256, 512);
    x.globalAlpha = 0.12; for (let y = 0; y < 512; y += 4) { x.fillStyle = y % 8 ? '#000' : '#fff'; x.fillRect(0, y, 256, 1); } x.globalAlpha = 1; x.restore();
    x.strokeStyle = '#d8aa48'; x.lineWidth = 12; x.beginPath(); x.moveTo(14, 8); x.lineTo(242, 8); x.lineTo(242, 486); x.lineTo(128, 412); x.lineTo(14, 486); x.closePath(); x.stroke();
    x.lineWidth = 3; x.strokeStyle = '#f0d088'; x.strokeRect(30, 30, 196, 40);
    x.fillStyle = '#e8c060'; x.strokeStyle = '#e8c060'; x.translate(128, 220);
    if (sim === 'espadas') for (const s of [-1, 1]) { x.save(); x.rotate(s * 0.7); x.fillRect(-7, -95, 14, 150); x.fillRect(-30, 40, 60, 12); x.fillRect(-7, 52, 14, 34); x.beginPath(); x.moveTo(-7, -95); x.lineTo(0, -118); x.lineTo(7, -95); x.fill(); x.restore(); }
    if (sim === 'lua') { x.beginPath(); x.arc(0, 0, 80, 0, TAU); x.fill(); x.globalCompositeOperation = 'destination-out'; x.beginPath(); x.arc(32, -18, 72, 0, TAU); x.fill(); x.globalCompositeOperation = 'source-over'; for (const [sx, sy] of [[40, 50], [62, 10], [20, 78]]) { x.beginPath(); x.arc(sx, sy, 6, 0, TAU); x.fill(); } }
    if (sim === 'sol') { x.beginPath(); x.arc(0, 0, 46, 0, TAU); x.fill(); for (let k = 0; k < 12; k++) { x.save(); x.rotate(k / 12 * TAU); x.beginPath(); x.moveTo(-10, -54); x.lineTo(0, -92); x.lineTo(10, -54); x.fill(); x.restore(); } x.fillStyle = '#6a4a0a'; x.beginPath(); x.arc(0, 0, 30, 0, TAU); x.fill(); }
    if (sim === 'torre') { x.fillRect(-36, -40, 72, 120); for (const k of [-36, -12, 12]) x.fillRect(k, -66, 24 - 6, 30); x.fillStyle = '#0e4222'; x.beginPath(); x.moveTo(-14, 80); x.lineTo(-14, 36); x.arc(0, 36, 14, Math.PI, 0); x.lineTo(14, 80); x.fill(); x.fillRect(-6, -16, 12, 22); }
    const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; return t; };
  const panoM = PANOS.map(p => new THREE.MeshLambertMaterial({ map: panoTex(p), transparent: true, alphaTest: 0.5, side: THREE.DoubleSide, emissive: 0x201810 }));
  /* os panos pintados no Gemini (08/12) entram no lugar do desenho assim que carregam; o desenho fica de reserva */
  PANOS.forEach((p, i) => new THREE.TextureLoader().load((window.GAME_BASE || '') + 'arte/arena/estandarte_' + p[2] + '.webp', t => { t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; panoM[i].map = t; panoM[i].emissive.setHex(0x181410); panoM[i].needsUpdate = true; }));
  const panos = [], haste = new THREE.MeshLambertMaterial({ color: 0x8a6a30, emissive: 0x2a1a08 });
  for (let k = 0; k < NC; k++) { const a = (k + 0.5) / NC * TAU, sx = Math.sin(a), sz = Math.cos(a);
    const pg = new THREE.Group(); pg.position.set(sx * (R + 0.05), 4.3, sz * (R + 0.05)); pg.rotation.y = a + Math.PI; g.add(pg);
    const h = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.3, 8), haste); h.rotation.z = Math.PI / 2; pg.add(h);
    for (const s of [-1, 1]) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), haste); b.position.x = s * 1.18; pg.add(b); }
    const pn = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 3.8).translate(0, -1.9, 0), panoM[k % 4]); pn.position.z = 0.12; pg.add(pn); pn.userData.f = k * 0.7; panos.push(pn); }
  /* portão ao sul: torres, arco e grade levantada sobre a luz da saída */
  for (const s of [-1, 1]) { add(new THREE.BoxGeometry(2.2, 8, 2.4), pedraT, s * 2.9, 4, R - 0.2); add(new THREE.BoxGeometry(2.6, 0.6, 2.8), pedraT, s * 2.9, 8.3, R - 0.2); }
  add(new THREE.BoxGeometry(8, 1.6, 2.4), pedraT, 0, 7.0, R - 0.2);
  add(new THREE.BoxGeometry(3.8, 0.5, 0.2), PM('friso_templo.jpg', [2, 1], 0xffffff), 0, 6.0, R - 1.45);
  const grade = new THREE.MeshLambertMaterial({ color: 0x3a3028, emissive: 0x0a0806 });
  for (let k = -3; k <= 3; k++) add(new THREE.BoxGeometry(0.1, 1.2, 0.1), grade, k * 0.5, 5.6, R - 0.9);
  add(new THREE.BoxGeometry(3.6, 0.12, 0.12), grade, 0, 5.05, R - 0.9);
  const luz = new THREE.PointLight(0xffd8a0, 1.4, 70); luz.position.set(0, 12, 0); g.add(luz);
  const portao = add(new THREE.PlaneGeometry(3.6, 4.6), new THREE.MeshBasicMaterial({ color: 0xfff0c0, transparent: true, opacity: 0.6, toneMapped: false, side: THREE.DoubleSide }), 0, 2.3, R - 0.6);
  const SAIDA_IN = { x: A.x, z: A.z + R - 1.2 };
  let armada = false, dentroAntes = false;

  function entrar() {
    if (P.lv < 15) { log('⚔️ A Arena é para o nível 15 em diante.', 'bad'); Audio8.sfx('miss'); return; }
    if (typeof autoStop === 'function') autoStop('');
    const a = Math.random() * TAU; P.x = A.x + Math.sin(a) * (R - 6); P.z = A.z + Math.cos(a) * (R - 6); P.y = 0; P.face = Math.atan2(A.x - P.x, A.z - P.z);
    camS.x = P.x; camS.z = P.z; P.protT = time + 3; armada = false; Audio8.sfx('warp');
    banner('⚔️ ARENA DE SOLMIRA'); log(`⚔️ <b>Arena:</b> PvP livre e <b>sem penalidade</b> (morrer não tira XP nem itens). Cada vitória conta para o 🏆 ranking de <b>${nomeTemporada()}</b>. Saia pelo portão de luz.`, 'gold');
  }
  function sair(msg) { const q = pontoLivre(SAIDA.x, SAIDA.z); P.x = q.x; P.z = q.z; P.y = groundY(P.x, P.z); P.face = 0; Audio8.sfx('warp'); if (msg) log(msg, 'sys'); }
  // venceu alguém na arena: +1 vitória na temporada (e vai para o servidor)
  async function vitoria(nome) {
    const s = S(); s.v++; Audio8.sfx('level'); log(`🏆 Vitória na Arena sobre <b>${nome}</b>! Temporada: <b>${s.v}</b> vitória${s.v === 1 ? '' : 's'}.`, 'gold');
    try { save(); } catch (e) { }
    if (typeof Nuvem !== 'undefined' && Nuvem.logado) try { await Nuvem.api('POST', '/conta/ranking/' + s.t, { nome: P.name, vaga: typeof Contas !== 'undefined' ? Contas.slot : 0, tempo: 999999, dano: s.v }); } catch (e) { }
  }
  // morreu na arena: sem perder nada, volta na porta com a vida cheia
  function morreu() { const s = S(); s.d++; P.voltaArena = true; log('⚔️ Você caiu na Arena. Sem penalidade: volta na porta, com a vida cheia.', 'sys'); Audio8.sfx('die'); }
  function volta() { P.voltaArena = false; P.hp = stats.maxHp(); P.sp = stats.maxSp(); return pontoLivre(SAIDA.x, SAIDA.z); }
  async function ranking(voltar) {
    let r = null; try { r = await Nuvem.api('GET', '/conta/ranking/' + temporada()); } catch (e) { }
    const l = r && r.dano && r.dano.length ? r.dano.map((o, i) => `${['🥇', '🥈', '🥉'][i] || `<b>${i + 1}º</b>`} ${o.nome} — <b>${o.dano}</b> vitória${o.dano === 1 ? '' : 's'}`).join('<br>') : '<small>Ninguém venceu ainda nesta temporada. Seja o primeiro!</small>';
    const s = S();
    dialog(`🏆 Arena: temporada de ${nomeTemporada()}`, `${l}<br><br><small>Você: <b>${s.v}</b> vitórias e ${s.d} quedas nesta temporada. A temporada vira no dia 1º de cada mês.</small>`, [...(voltar ? [{ label: '← Voltar', fn: () => { voltar(); return true; } }] : []), { label: 'Fechar' }]);
  }
  function npc(eu) {
    const s = S();
    dialog('💬 Mestre Brakus', `${eu ? `<b>${eu}</b>! ` : ''}A minha arena agora fica na <b>Central das Masmorras</b>, no Limiar. Quem chama a luta lá é o <b>Pregoeiro Gaspar</b>: ele explica as regras e mostra o placar da temporada.<br><small>Quer ir? Eu te mando para lá.</small>`, [
      { label: '🌀 Me leve à Central das Masmorras (Limiar)', fn: () => { closeDialog(); if (typeof Central !== 'undefined' && Central) Central.ir(); } },
      { label: 'Até mais' }]);
  }
  function update(dt) {
    const dentro = inTower(P.z) && zoneOf(P.x, P.z) === 'arena'; g.visible = dentro;
    if (!dentro) { dentroAntes = false; return; }
    if (!dentroAntes) { dentroAntes = true; armada = false; }
    centro.rotation.y += dt * 0.2; for (const f of chamas) f.scale.y = 1.8 + Math.sin(time * 9 + f.userData.f) * 0.25; for (const pn of panos) pn.rotation.x = Math.sin(time * 1.3 + pn.userData.f) * 0.06; portao.material.opacity = 0.45 + Math.sin(time * 2) * 0.15;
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
