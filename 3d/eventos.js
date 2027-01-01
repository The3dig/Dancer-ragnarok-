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
  let ultimo = null, avisou = null, invT = 0, estT = 0, orlo = null;
  const mmss = s => `${Math.floor(s / 60)} min`;
  function mult(k) { const e = agora(); return e.ativo && e.tipo === 'dourada' && (k === 'xp' || k === 'drop') ? 1.5 : 1; }

  // ---------------- invasão: monstros do seu nível em volta da praça
  /* 01/01/2027: os invasores paravam no nível 100 (acima disso caíam num sopro), não havia placar nem prêmio, e o automático não os via. Agora são do nível de cada um (forca.js), a
     cada 12 derrubados vem um Capitão, e a defesa paga em três metas. O que já foi pago fica em P.invas (sair e voltar na mesma hora não paga de novo). */
  const METAS = [15, 40, 75], PAGA = [(L, r, b) => ({ cr: 250 * L, frag_carta: 2, [r]: 3, [b]: 3 }), (L, r, b) => ({ cr: 400 * L, frag_cisma: 3, frag_carta: 3, [r]: 4, [b]: 4 }), (L, r, b) => ({ cr: 700 * L, frag_carta: 5, frag_cisma: 4, nucleo_abismo: L >= 100 ? 2 : 1, ...(L >= 100 ? { frag_fenda: L >= 200 ? 2 : 1 } : { tempera: 2 }), selo_forja: 1 })];
  const naPraca = e => e.ativo && e.tipo === 'invasao' && zoneOf(P.x, P.z) === e.cid.z && !inTower(P.z);
  const conta = e => { if (!P.invas || P.invas.h !== e.h) P.invas = { h: e.h, n: 0, m: 0 }; return P.invas; };
  const brinca = () => naPraca(agora()) ? { nome: 'Invasão', img: 'ic_espadas', cidade: 1 } : null;   /* o automático luta com os invasores (auto.js) */
  function caiuInvasor(cap) {
    const e = agora(); if (!e.ativo || e.tipo !== 'invasao') return; const c = conta(e); c.n += cap ? 3 : 1;
    if (typeof Reliquias !== 'undefined' && Math.random() < (Reliquias.tem('bandeira_invasor') ? .02 : .08)) Reliquias.ganha('bandeira_invasor');
    while (c.m < METAS.length && c.n >= METAS[c.m]) { const k = c.m++, [r, b] = Premios.pot(P.lv), o = PAGA[k](P.lv, r, b), fim = c.m === METAS.length; log(`<b>Defesa da ${e.cid.n}</b> (${c.m} de ${METAS.length}): ${Premios.da(o)}.`, 'gold'); Audio8.sfx('level'); Premios.aviso({ img: 'ic_espadas', tag: 'INVASÃO', titulo: fim ? 'A praça está salva!' : `Meta ${c.m} de ${METAS.length}` }, o); }
  }
  /* lugar livre a uns 13 m de quem joga e dentro da cidade, com o caminho aberto até ele */
  function ondeNasce(e) { for (let i = 0; i < 40; i++) { const a = Math.random() * TAU, r = 9 + Math.random() * 7, x = P.x + Math.sin(a) * r, z = P.z + Math.cos(a) * r; if (blocked(x, z, 1) || zoneOf(x, z) !== e.cid.z || (i < 30 && !linhaLivre(x, z, P.x, P.z))) continue; return { x, z }; } return null; }
  /* bicho largo ou muito alto enchia a praça e tapava a tela inteira: estes ficam de fora (medidas de 01/01) */
  const LARGOS = /^(larvaPernalta|larvaCristal|larvaAntiga|larvaCinza|larvaAbismo|serpenteOnda|sentinela(Submersa|Muralha)|guarda(Ossos|Espinhos)|raiz(Rio|Suspensa)|cristalVivo|tartaruga|soldadoMemoria|cata(Verme|Sacerdote|Carrasco|Cavaleiro)|cap_(cespinhos_(guardatemplo|estatua|espinho)|cbiblio_corredor|cestrada_vigia|csemnome_possib|cprisao_sentinela))$/;
  let invCap = 0, invH = null, olhaT = 0;
  function invasao(e, dt) {
    if (!naPraca(e)) { if (placar) { Placar.some(); placar = false; } return; }
    const c = conta(e), vivos = mobs.filter(m => m.invasor && !m.dead), meta = METAS[c.m], de = c.m ? METAS[c.m - 1] : 0, [r, b] = Premios.pot(P.lv); if (invH !== e.h) { invH = e.h; invCap = Math.floor(c.n / 15); }
    Placar.mostra({ img: 'ic_espadas', titulo: 'Invasão', valor: `${c.n} derrubado${c.n === 1 ? '' : 's'}`, p: meta ? c.n - de : 1, n: meta ? meta - de : 1, linha: meta ? Premios.curto(PAGA[c.m](P.lv, r, b)) : 'Praça salva! Os invasores seguem dando XP.' }); placar = true;
    if ((olhaT -= dt) <= 0) { olhaT = 4; for (const m of vivos) if (Math.hypot(m.x - P.x, m.z - P.z) > 24) { const q = ondeNasce(e); if (q) { m.x = q.x; m.z = q.z; m.y = groundY(m.x, m.z); m.state = 'chase'; } } }   /* quem ficou preso atrás de uma casa volta para a briga */
    if ((invT -= dt) > 0 && vivos.length) return; invT = 9; if (vivos.length >= 8 || P.dead) return;
    const L = Math.max(5, P.lv), tipos = Forca.tipos(L).filter(t => !LARGOS.test(t)).slice(0, 5), poe = (cap, i) => {
      const q = ondeNasce(e); if (!q) return; const m = spawnMob(tipos[Math.floor(Math.random() * tipos.length)], null, q), n0 = m.d.name, dr = m.d.drops;
      Forca.veste(m, L, { nome: cap ? 'Capitão invasor' : 'Invasor: ' + n0, seg: cap ? 14 : 2.5, fere: cap ? .07 : .03, xp: cap ? 7 : 1.5, escala: cap ? 1.3 : 1, mini: cap }); m.d.drops = [...(dr || []), ['frag_cisma', cap ? .6 : .08], ['frag_carta', cap ? 1 : .12]]; m.d.aggro = 40; m.evento = m.invocado = true;   /* invocado: o Capitão não chama crias (elas não contavam e o automático não as via) */
      m.invasor = true; m.aoMorrer = () => caiuInvasor(cap); m.state = 'chase'; if (typeof VFX !== 'undefined') VFX.wave(m.x, m.z, cap ? 4 : 2, 0xff5a3a, .5);
    };
    for (let k = 0; k < 4; k++) poe(false, k);
    const cap = Math.floor(c.n / 15); if (cap > invCap) { invCap = cap; poe(true, 0); log('Um <b>Capitão invasor</b> entrou na praça!', 'bad'); Audio8.sfx('boom'); }
  }
  let placar = false;
  /* fim da hora: os que sobraram vão embora, o placar some e o automático que só lutava na praça para (na cidade não há o que caçar) */
  function acabaInvasao() {
    if (placar) { Placar.some(); placar = false; } const L = mobs.filter(m => m.invasor && !m.dead); if (!L.length) return;
    for (const m of L) { m.dead = true; scene.remove(m.model.g); m.lab.remove(); } mobs = mobs.filter(m => !m.invasor);
    if (typeof AutoCaca !== 'undefined' && AutoCaca.on && !AutoCaca.sessao().bichos.length && typeof naCidadeXZ === 'function' && naCidadeXZ(P.x, P.z)) AutoCaca.parar('A praça está em paz. Caça automática desligada.');
  }
  // ---------------- chuva de estrelas: a cada pouco uma estrela cai perto de você
  /* 01/01/2027: o prêmio acompanha o nível (as poções pequenas não serviam a quem passou do 40 e as coroas valiam menos que um bicho) */
  const PREMIOS = L => { const [r, b] = Premios.pot(L), c = L >= 100 ? 2 : 1; return [['zeny', 250 * Math.max(4, L)], ['zeny', 250 * Math.max(4, L)], ['frag_carta', c], ['frag_cisma', c], [r, 2], L >= 200 ? ['frag_fenda', 1] : [b, 2]]; };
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
      log('Uma <b>estrela rara</b> está caindo perto de você!', 'gold');
      cairEstrela(x, z, RARA.cor, 2, () => { drops.push(makeDrop(pr[0], pr[1], x, z)); if (typeof Reliquias !== 'undefined') Reliquias.tenta('estrela_cadente'); if (typeof VFX !== 'undefined') VFX.pillar(x, z, 0.8, 9, RARA.cor, 1.2); });
      return;
    }
    const PR = PREMIOS(P.lv), [id, n] = PR[Math.floor(Math.random() * PR.length)];
    cairEstrela(x, z, 0xfff0a0, 1, () => drops.push(makeDrop(id, n, x, z)));
  }
  // ---------------- mercador raro: o Mercador Orlo na praça de uma cidade
  const LOJA = [
    ['selo_forja', 1, 8000, 3], ['frag_cisma', 5, 15000, 4], ['nucleo_abismo', 2, 30000, 3], ['frag_carta', 10, 20000, 4], ['lagrima_soberano', 1, 250000, 1], ['essencia', 3, 12000, 3],
  ];
  /* lugar livre na praça e fora do caminho dos moradores (eles andam de ponto em ponto e passavam por dentro da tenda). Igual para todo mundo: tudo aqui é fixo */
  function lugarOrlo(cid) {
    const c = cid.c, ruas = [], visto = new Set(), fila = []; for (const L of [typeof Solmira !== 'undefined' && Solmira.moradores ? Solmira.moradores() : [], typeof Cidades !== 'undefined' ? Cidades.moradores() : []]) for (const m of L) if (m.no && !visto.has(m.no) && Math.hypot(m.x - c.x, m.z - c.z) < 60) { visto.add(m.no); fila.push(m.no); }
    if (!fila.length) return null; while (fila.length) { const n = fila.pop(); for (const v of n.viz || []) { if (Math.hypot(n.x - c.x, n.z - c.z) < 32) ruas.push([n, v]); if (!visto.has(v)) { visto.add(v); fila.push(v); } } }
    const folga = (x, z) => { let d = 9; for (const [a, b] of ruas) { const dx = b.x - a.x, dz = b.z - a.z, t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz || 1))); d = Math.min(d, Math.hypot(x - a.x - dx * t, z - a.z - dz * t)); } return d; };
    /* espaço para a tenda, para o tapete da frente e para chegar andando: [lado, frente, raio] */
    const cabe = (x, z, L) => { const ry = Math.atan2(c.x - x, c.z - z), sn = Math.sin(ry), cs = Math.cos(ry); return L.every(([a, b, r]) => !blocked(x + a * cs + b * sn, z - a * sn + b * cs, r)); }, AMPLO = [[0, 0, 2.3], [0, 2.7, 1.8], [0, 5, 1.5], [-2.7, .9, 1], [2.7, .9, 1], [-2.6, 3, .8], [2.6, 3, .8], [0, -1.9, .5]], JUSTO = AMPLO.slice(0, 2);
    let bom = null, bd = -1; for (const L of [AMPLO, JUSTO]) { for (const r of [8, 10, 12, 14, 16, 18, 20, 22]) for (let k = 0; k < 28; k++) { const a = k / 28 * TAU + .4, x = c.x + Math.sin(a) * r, z = c.z + Math.cos(a) * r; if (!cabe(x, z, L) || zoneOf(x, z) !== cid.z || NPCS.some(n => !n.hidden && Math.hypot(n.x - x, n.z - z) < 5.2)) continue; const d = folga(x, z); if (d >= 2.4) return { x, z }; if (d > bd) { bd = d; bom = { x, z }; } } if (bom && bd > 1.2) return bom; }
    return bom || { x: c.x + 7, z: c.z + 7 };
  }
  let esperaT = 0;
  function montarOrlo(e, dt) {
    if (orlo && orlo.h === e.h) return; tirarOrlo(); if (inTower(P.z) || Math.hypot(P.x - e.cid.c.x, P.z - e.cid.c.z) > 95) { esperaT = 0; return; }   /* de longe não há o que ver */
    const q = lugarOrlo(e.cid); if (!q && (esperaT += dt) < 4) return;   /* os moradores ainda estão chegando */
    const { x, z } = q || { x: e.cid.c.x + 7, z: e.cid.c.z + 7 }, ry = Math.atan2(e.cid.c.x - x, e.cid.c.z - z), g = new THREE.Group(); g.position.set(x, groundY(x, z), z); g.rotation.y = ry; scene.add(g);   /* de frente para o meio da praça */
    if (typeof SpriteKit !== 'undefined' && SpriteKit.ready) { const a = SpriteKit.actor({ kind: 'dir', base: 's_mascate', nome: 'Mercador Orlo' }); a.root.position.z = -.05; g.add(a.root); g.userData.act = a; }
    tendaCaravana(g); const ic = iconeSprite('🧳'); ic.position.y = 4.3; g.add(ic);
    const ob = [[-1.25, .85], [0, .85], [1.25, .85], [-1.5, -.7], [1.5, -.7], [0, -1.5]].map(([a, b]) => ({ x: x + a * Math.cos(ry) + b * Math.sin(ry), z: z - a * Math.sin(ry) + b * Math.cos(ry), r: .62 })); for (const o of ob) addOb(o.x, o.z, o.r);
    orlo = { h: e.h, g, x, z, ry, ob }; esperaT = 0;
  }
  // tenda de caravana. 01/01/2027: refeita com as peças das barracas da cidade (casas3d.js) e coisas de viajante do ateliê; antes eram caixas e jarros lisos. Criado para o jogo, não está no livro.
  let TENDA = null;
  function tendaCaravana(g) {
    if (!TENDA) {
      const P3 = Pintura3D, { M, GEO, torno, afila, aro, domo, placa, molda } = P3, o = P3.obra(), PI = Math.PI, sn = Math.sin, cs = Math.cos;
      const MAD = M(0x6a4526, { tx: 'tabua' }), FER = M(0x6e6a66, { tx: 'metal', metalness: .7 }), OURO = M(0xc49238, { tx: 'metal', metalness: .7 }), CO = [0x8a2a3a, 0x2a5a7a, 0xb8862e, 0x5a3a7a, 0x2f6a4a].map(c => M(c, { tx: 'pano' })), BAR = M(0xb0662e, { tx: 'reboco' }), CREME = M(0xe0d0ac, { tx: 'pano' });
      /* tapete grande na frente, com barra e losangos */
      o.p(GEO.box, CO[0], 0, .022, 1.95, 2.9, .03, 1.5); o.p(GEO.box, CO[2], 0, .03, 1.95, 2.7, .03, 1.3); o.p(GEO.box, CO[0], 0, .038, 1.95, 2.58, .03, 1.18); for (const x of [-.8, 0, .8]) { o.p(GEO.box, CO[2], x, .046, 1.95, .52, .03, .52, 0, PI / 4); o.p(GEO.box, CO[1], x, .054, 1.95, .38, .03, .38, 0, PI / 4); o.p(GEO.box, CREME, x, .062, 1.95, .14, .03, .14, 0, PI / 4); } for (let k = 0; k < 24; k++) for (const s of [-1, 1]) o.p(GEO.box, CREME, s * 1.5, .02, 1.25 + k * .061, .1, .012, .018);
      /* baú aberto, cheio, do lado direito da frente */
      o.em(2.15, 0, 1.25, -.5, 1, () => { o.p(GEO.box, MAD, 0, .22, 0, .84, .42, .52); for (const x of [-.34, 0, .34]) o.p(GEO.box, FER, x, .22, 0, .06, .45, .55); for (const y of [.03, .41]) o.p(GEO.box, FER, 0, y, 0, .87, .05, .55); o.p(GEO.box, OURO, 0, .32, .28, .12, .13, .03);
        o.em(0, .44, -.26, 0, 1, () => { o.p(new THREE.CylinderGeometry(.27, .27, .84, 14, 1, false, 0, PI), MAD, 0, 0, .27, 1, 1, 1, 0, 0, PI / 2); for (const x of [-.34, 0, .34]) o.p(new THREE.CylinderGeometry(.285, .285, .06, 14, 1, true, 0, PI), FER, x, 0, .27, 1, 1, 1, 0, 0, PI / 2); }, -1.25);
        for (let k = 0; k < 26; k++) { const a = k * 2.4, r = Math.sqrt(k / 26) * .34; o.p(GEO.cyl, OURO, sn(a) * r, .43 + (1 - r * 2.4) * .09, cs(a) * r * .6, .05, .012, .05, .5 * sn(k * 3), a, .5 * cs(k * 5)); } for (const [x, z, c] of [[-.16, .05, 0xa82a4a], [.12, -.04, 0x2a7aa8], [.02, .13, 0x3a9a5a]]) o.p(GEO.crystal, M(c, { tx: 'gelo', emissive: c, emissiveIntensity: .25 }), x, .55, z, .34, .42, .34, .4, x * 9, .5); });
      /* ânforas e sacos do lado esquerdo */
      const anf = torno([[0, 0], [.13, 0], [.11, .05], [.24, .27], [.25, .40], [.15, .56], [.09, .62], [.09, .70], [.13, .74], [.10, .74], [.06, .68]], 18), saco = torno([[0, 0], [.20, 0], [.26, .1], [.25, .28], [.19, .37], [.23, .42], [.19, .43], [.16, .38], [0, .36]], 12);
      for (const [x, z, k, c] of [[-2.2, 1.15, 1.15, 0], [-1.95, 1.55, .8, 1]]) { o.p(anf, c ? CO[1] : BAR, x, 0, z, k, k, k); for (const y of [.30, .50]) o.p(aro(.06, 18), OURO, x, y * k, z, (y < .4 ? .25 : .19) * k, .22, (y < .4 ? .25 : .19) * k); for (const s of [-1, 1]) o.p(afila([[s * .08, .68, 0], [s * .22, .70, 0], [s * .26, .56, 0], [s * .22, .44, 0]], .02, .022, 9, 5), c ? OURO : BAR, x, 0, z, k, k, k, 0, .5); }
      for (const [x, z, k, c] of [[-2.55, .55, 1.1, 0xb8482a], [-2.4, .05, .95, 0xd8a02a]]) { o.p(saco, CREME, x, 0, z, k, k, k); o.p(GEO.cone, M(c, { tx: 'pedra' }), x, .46 * k, z, .18 * k, .17 * k, .18 * k); }
      /* rolos de tapete em pé atrás e lampiões pendurados na frente */
      for (let k = 0; k < 5; k++) { const x = 2.0 + (k % 2) * .24, z = -.9 + k * .26, h = 1.35 + (k * 7 % 4) * .16; o.p(new THREE.CylinderGeometry(.095, .095, 1, 12), CO[k], x, h / 2, z, 1, h, 1, 0, 0, -.06); for (const y of [.25, .75]) o.p(aro(.12, 12), OURO, x + .06 * y * h, y * h, z, .1, .1, .1, 0, 0, -.06); }
      for (const [x, y, c] of [[-.95, 2.02, 0xffb050], [.0, 1.96, 0xff7a4a], [.95, 2.02, 0x7ad0ff]]) { o.p(GEO.cyl, FER, x, y + .22, 1.3, .006, .26, .006); o.p(P3.domo(10, 4), OURO, x, y + .06, 1.3, .09, .07, .09); o.p(GEO.sph, P3.B(c), x, y, 1.3, .07, .085, .07); for (let k = 0; k < 6; k++) { const a = k / 6 * PI * 2; o.p(afila([[sn(a) * .085, .06, cs(a) * .085], [sn(a) * .098, 0, cs(a) * .098], [sn(a) * .05, -.085, cs(a) * .05]], .008, .008, 4, 4), OURO, x, y, 1.3); } o.p(GEO.sph, OURO, x, y - .1, 1.3, .03, .035, .03); }
      const t = new THREE.TextureLoader().load((window.GAME_BASE || '') + 'arte/cenario/banca_tenda.webp'); t.encoding = THREE.sRGBEncoding; TENDA = { tralha: o.fim(.9, { luz: .2, fiel: 1.25, semSombra: false }), cena: new THREE.MeshLambertMaterial({ map: t }) };
    }
    const b = Casas3D.barraca(3.7, 2.9, 'joias', 0x7a2a5a), cena = new THREE.Mesh(new THREE.PlaneGeometry(3.3, 2.0), TENDA.cena), tr = TENDA.tralha.clone(); cena.position.set(0, 1.2, -1.28); tr.frustumCulled = true; tr.geometry.computeBoundingSphere(); g.add(b, cena, tr);
  }
  function tirarOrlo() { if (orlo) { scene.remove(orlo.g); for (const o of orlo.ob || []) tiraOb(o.x, o.z, o.r); orlo = null; } if (lj) lj.classList.add('hidden'); }
  /* 01/01/2027: janela própria (era uma lista de botões). O que a pessoa já levou fica em P.orlo: antes o limite zerava ao sair e entrar de novo */
  const PRA = { selo_forja: 'Protege a peça na forja', frag_cisma: 'Troca nas lojas do Cisma', nucleo_abismo: 'Refino alto e armas do Abismo', frag_carta: 'Sobe o nível das cartas', lagrima_soberano: 'Refino máximo, raríssima', essencia: 'Receitas da forja' };
  const levou = () => { const h = orlo ? orlo.h : 0; if (!P.orlo || P.orlo.h !== h) P.orlo = { h, c: {} }; return P.orlo.c; }, num = n => Math.round(n).toLocaleString('pt-BR');
  let lj = null, ljT = 0;
  const OI = 'Eu só passo por aqui de vez em quando, e não fico muito... Tenho coisas que não se acham por aí.';
  function ofertas() {
    const c = levou(), L = LOJA.filter(([id]) => ITEMS[id]).map(([id, n, pc, lim]) => ({ id, n, pc, lim, ja: c[id] || 0, nome: ITEMS[id].name, img: icoTxt(id), pra: PRA[id] || '' }));
    if (typeof Reliquias !== 'undefined' && Reliquias.estrelas('bussola_orlo') < 5) { const n = Reliquias.tem('bussola_orlo'); L.push({ id: 'bussola_orlo', rel: 1, n: 1, pc: n ? 90000 : 150000, lim: 99, ja: 0, nome: 'Bússola do Orlo', img: `<img src="${Reliquias.url('bussola_orlo')}" alt="">`, pra: n ? `Relíquia. Você tem ${n}` : 'Relíquia: só ele vende' }); }
    return L;
  }
  function desenhaLoja() {
    if (!lj || !orlo) return; const e = agora(), foto = typeof Retratos !== 'undefined' && Retratos.de('Mercador Orlo');
    Padrao.janela(lj, { icone: 'btn_shop', titulo: 'Mercador Orlo', classe: 'or-m', topo: `<span class="pd-t">${Padrao.ic('ic_relogio')}vai embora em ${Math.max(1, Math.ceil(e.falta / 60))} min</span><span class="pd-t">${Padrao.ic('ic_moedas')}${num(P.zeny)}</span>`,
      corpo: [['or-e', `${foto ? `<img src="${foto}" alt="">` : ''}<p>${OI}</p>`], ['or-g pd-r', ofertas().map(o => { const fim = o.ja >= o.lim, caro = P.zeny < o.pc; return `<div class="pd-c or-c${fim ? ' fim' : ''}"><span class="or-i">${o.img}${o.n > 1 ? `<u>x${o.n}</u>` : ''}</span><b>${o.nome}</b><small>${o.pra}</small><small class="or-r">${o.rel ? '&nbsp;' : fim ? 'esgotado' : `restam ${o.lim - o.ja}`}</small><button class="pd-b${caro || fim ? ' nao' : ''}" data-leva="${o.id}"${fim ? ' disabled' : ''}>${Padrao.ic('ic_moedas')}${num(o.pc)}</button></div>`; }).join('')]] });
  }
  function leva(id) {
    const o = ofertas().find(q => q.id === id); if (!o || o.ja >= o.lim) return; if (P.zeny < o.pc) { log(`Faltam <b>${num(o.pc - P.zeny)} coroas</b>.`, 'bad'); Audio8.sfx('miss'); return; }
    P.zeny -= o.pc; Audio8.sfx('coin'); if (o.rel) Reliquias.ganha(id); else { P.inv[id] = (P.inv[id] || 0) + o.n; levou()[id] = o.ja + 1; log(`Você comprou ${Premios.html({ [id]: o.n })} do Mercador Orlo.`, 'gold'); } try { buildHotbar(); save(); } catch (er) { } desenhaLoja();
  }
  function loja() {
    if (!lj) {
      lj = document.createElement('div'); lj.id = 'orlowin'; lj.className = 'win hidden'; document.body.appendChild(lj); if (typeof JANELAS !== 'undefined' && !JANELAS.includes('orlowin')) JANELAS.push('orlowin');
      const st = document.createElement('style'); st.textContent = `.or-m{display:flex;min-height:0}.or-e{flex:none;width:clamp(150px,24%,270px);display:flex;flex-direction:column;justify-content:flex-end;padding:8px 6px 12px 12px;background:radial-gradient(90% 60% at 50% 62%,rgba(200,110,50,.34),transparent)}.or-e img{width:100%;min-height:0;flex:1;object-fit:contain;object-position:50% 100%}.or-e p{font-size:13px;line-height:1.35;color:#f0dcc0;padding:8px 10px;border-radius:11px;background:rgba(0,0,0,.36);border:1px solid rgba(217,170,72,.35)}
        .or-g{flex:1;display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;padding:12px;align-content:start}.or-c{display:flex;flex-direction:column;align-items:center;gap:2px;padding:10px 9px;text-align:center}.or-c b{font-size:14px;color:#ffe6b0;line-height:1.15}.or-c small{line-height:1.25}.or-c .or-r{color:#9fd6a8;margin-top:auto}.or-c.fim{opacity:.55}.or-c.fim .or-r{color:#d8a0a0}.or-i{position:relative;width:62px;height:62px;display:flex;align-items:center;justify-content:center}.or-i img{width:58px!important;height:58px!important;object-fit:contain;margin:0!important}.or-i u{position:absolute;right:-6px;bottom:-1px;text-decoration:none;font-weight:800;font-size:12.5px;padding:0 6px;border-radius:9px;background:#1a1020;border:1px solid rgba(217,170,72,.6);color:#ffe0a0}.or-c .pd-b{width:100%;margin-top:4px;min-height:36px;padding:4px 6px;font-size:13.5px}.or-c .nao{filter:grayscale(.75) brightness(.72)}
        @media (min-height:620px) and (min-width:1000px){#orlowin .pd-w{width:min(1240px,100%);height:min(690px,100%)}.or-g{grid-template-columns:repeat(4,1fr);gap:14px;padding:16px;align-content:stretch}.or-i{width:112px;height:112px;margin:6px 0 4px}.or-i img{width:104px!important;height:104px!important}.or-i u{font-size:16px;padding:1px 9px}.or-c{padding:14px 12px 12px}.or-c b{font-size:17.5px}.or-c small{font-size:13.5px}.or-c .pd-b{min-height:44px;font-size:16.5px}.or-e p{font-size:15px}}
        @media (max-height:520px){.or-e{padding:4px 3px 7px 8px;width:clamp(120px,21%,180px)}.or-e p{font-size:11.5px;padding:5px 7px}.or-g{grid-template-columns:repeat(auto-fill,minmax(128px,1fr));gap:7px;padding:7px}.or-c{padding:5px 6px 6px}.or-i{width:42px;height:42px}.or-i img{width:40px!important;height:40px!important}.or-c b{font-size:12.5px}.or-c .pd-b{min-height:32px;font-size:12.5px;margin-top:2px}}`; document.head.appendChild(st);
      lj.addEventListener('pointerdown', ev => ev.stopPropagation()); lj.addEventListener('click', ev => { if (ev.target === lj || ev.target.closest('[data-fechar]')) { Audio8.sfx('click'); lj.classList.add('hidden'); if (typeof VozNpc !== 'undefined') VozNpc.fecha(); return; } const b = ev.target.closest('[data-leva]'); if (b) leva(b.dataset.leva); });
    }
    if (dialogOpen) closeDialog(); if (typeof fecharJanelas === 'function') fecharJanelas('orlowin'); lj._voz = typeof VozNpc !== 'undefined' ? VozNpc.conversa('Mercador Orlo', OI) : ''; desenhaLoja(); lj.classList.remove('hidden');
  }
  function nearest() { return orlo && running && !inTower(P.z) && Math.hypot(P.x - orlo.x, P.z - orlo.z) < 3 ? { label: 'Falar com o Mercador Orlo', fn: loja } : null; }

  const NOMES = { dourada: 'Hora Dourada', invasao: 'Invasão', estrelas: 'Chuva de Estrelas', mercador: 'Mercador Raro' };
  const DESC = e => ({ dourada: '+50% de XP e de drop em todo o Reino!', invasao: `monstros do seu nível atacam a <b>${e.cid.n}</b>! Defenda a praça e ganhe um prêmio em cada uma das três metas.`, estrelas: 'estrelas caem perto de quem está caçando fora das cidades (até 15 por pessoa), algumas raras, e outras caem nos monstros: pegue-as!', mercador: `o <b>Mercador Orlo</b> está na praça de <b>${e.cid.n}</b> vendendo raridades.` })[e.tipo];
  // 🥁 música de batalha na cidade invadida (pedido do Rone: a música calma da vila não combinava com o caos)
  let musInv = '';
  function musicaInvasao(e) {
    const zn = zoneOf(P.x, P.z), quer = e.ativo && e.tipo === 'invasao' && zn === e.cid.z && !inTower(P.z), k = (quer ? 'guerra' : 'zona') + zn;
    if (k === musInv) return; const antes = musInv; musInv = k;
    Musica.invasao = quer;   /* o tema de guerra entra por cima e a música da cidade volta de onde parou */
  }
  function update(dt) { if (orlo && orlo.g.userData.act) orlo.g.userData.act.update(dt, { face: Math.hypot(P.x - orlo.x, P.z - orlo.z) < 7 ? Math.atan2(P.x - orlo.x, P.z - orlo.z) - orlo.ry : 0, moving: false });
    if (!running) return;
    const e = agora(); if (!e.ativo || e.tipo !== 'invasao') acabaInvasao();
    try { musicaInvasao(e); } catch (er) { }
    if (!e.ativo && e.comecaEm > 0 && e.comecaEm < 120 && avisou !== e.h) { avisou = e.h; typeof Anuncio !== 'undefined' && Anuncio.mostrar({ ic: '⚡', tag: 'EM 2 MINUTOS', cor: { mercador: 'verde', invasao: 'sangue', estrelas: 'azul' }[e.tipo] || 'ouro', titulo: NOMES[e.tipo], sub: DESC(e).replace(/<[^>]+>/g, '') }); log(`Em <b>2 minutos</b>, <b>${NOMES[e.tipo]}</b>: ${DESC(e)}`, 'gold'); }
    if (e.ativo && ultimo !== e.h) { ultimo = e.h; typeof Anuncio !== 'undefined' && Anuncio.mostrar({ ic: '⚡', tag: `EVENTO SURPRESA · ${e.dur} MIN`, cor: { mercador: 'verde', invasao: 'sangue', estrelas: 'azul' }[e.tipo] || 'ouro', titulo: NOMES[e.tipo], sub: DESC(e).replace(/<[^>]+>/g, '') }); Audio8.sfx('level'); log(`<b>${NOMES[e.tipo]}</b> por ${e.dur} minutos: ${DESC(e)}`, 'gold'); }
    if (!e.ativo) { if (orlo) tirarOrlo(); if (ultimo === e.h && e.falta < 0) { ultimo = -e.h; log(`<b>${NOMES[e.tipo]}</b> acabou. O próximo evento começa meia hora depois da próxima hora cheia.`, 'sys'); } return; }
    if (e.tipo === 'invasao') invasao(e, dt);
    else if (e.tipo === 'estrelas') estrelas(dt, e);
    else if (e.tipo === 'mercador') { montarOrlo(e, dt); if (lj && !lj.classList.contains('hidden') && (ljT -= dt) < 0) { ljT = 5; desenhaLoja(); } }
  }
  // para o 🏰 e o ❓: o que está acontecendo e o próximo
  function resumo() { const e = agora(); return e.ativo ? `${NOMES[e.tipo]} agora (faltam ${mmss(e.falta)})` : `próximo evento às :${INI}${e.comecaEm > 0 ? ` (em ${mmss(e.comecaEm)})` : ' da próxima hora'}`; }
  return { brinca, update, mult, nearest, loja, resumo, agora, ocasioes, NOMES, DESC, _estrelas: estrelas, _cair: cairEstrela, get _orlo() { return orlo; } };
})();
