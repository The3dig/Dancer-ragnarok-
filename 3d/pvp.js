// =====================================================================
//  PvP no estilo Lineage 2 (só com multiplayer: link do Claude ou servidor do MMO).
//  - Bater em outro jogador deixa o seu nome ROSA (combate) por 60 s.
//  - Matar quem estava com nome BRANCO deixa você VERMELHO (PK) por 5 min;
//    o vermelho vai clareando até sumir. Todo mundo recebe o aviso na tela.
//  - Matar quem está rosa ou vermelho não tem penalidade.
//  - PK que morre ainda vermelho DERRUBA TODOS OS ITENS (mochila e
//    equipamento) numa sacola que qualquer jogador pode pegar.
//  - Cidades, Sítio e casa são zonas seguras: ninguém ataca ninguém.
//  - Quem é da mesma guilda nunca se ataca (guilda.js).
//  - Torre do Cisma é ZONA DE GUERRA: PvP livre com todos (menos a própria
//    guilda), sem precisar ligar o modo PvP, e matar lá não deixa vermelho.
//  Como a sala só tem presença (cada um publica o próprio estado), o golpe
//  vai como "hit" no estado de quem bate e quem apanha aplica o dano.
// =====================================================================
'use strict';
const PvP = (() => {
  const PINK = 60e3, RED = 5 * 60e3;
  const now = () => Date.now();
  const F = () => (P.flag = P.flag || { pink: 0, red: 0 });
  const duelo = () => typeof Castelo !== 'undefined' && Castelo.pvpAtivo && Castelo.pvpAtivo();      // 🗡️ Duelo da Guilda (quinta às 20h, no castelo)
  const dentroMuralha = (x, z) => typeof CAPITAL !== 'undefined' && !inTower(z) && x > CAPITAL.x0 && x < CAPITAL.x1 && z > CAPITAL.z0 && z < CAPITAL.z1;   // 🏰 tudo dentro da muralha de Solmira é cidade (protegido)
  const facArena = (x, z) => typeof ArenaFac !== 'undefined' && ArenaFac && ArenaFac.batalhaEm(x, z);   /* ⚔️ Arena das Facções na hora da batalha: Luz x Escuridão livre */
  const safe = (x, z) => { if (facArena(x, z)) return false; const zn = zoneOf(x, z); if (zn === 'castelo' && duelo()) return false; return dentroMuralha(x, z) || (ZONES[zn] && ZONES[zn].town) || ['sitio', 'casa', 'minas', 'cripta', 'eco', 'castelo', 'fsinos', 'fcinzas', 'ftrono'].includes(zn); };   // masmorras também são seguras
  const guerra = (x, z) => facArena(x, z) || inTower(z) && (['torre', 'topo', 'abismo', 'abfundo', 'arena', 'forte'].includes(zoneOf(x, z)) || (zoneOf(x, z) === 'castelo' && duelo()));   // Torre, Abismo e Arena: PvP livre (nas masmorras, não)
  const state = () => F().red > now() ? 'r' : F().pink > now() ? 'p' : 'w';
  // cor do nome: vermelho forte no começo, clareando com o tempo; rosa no combate
  function color(fl, left) {
    if (fl === 'r') { const k = Math.max(0, Math.min(1, left / RED)); const g = Math.round(60 + (1 - k) * 110); return `rgb(255,${g},${g})`; }
    if (fl === 'p') return '#ff8ad8';
    return null;
  }
  let hits = [], seq = 0, killedBy = null, bags = [], given = null, take = null; Pecas.LUGARES.push(() => bags);   /* a própria sacola, recuperada, volta com o refino */
  const seen = new Map();                       // último hit aplicado de cada atacante
  const proxies = new Map();

  // ---------------- alvos: jogadores remotos viram "monstros falsos" para mirar
  function proxy(r) {
    let p = proxies.get(r.peer);
    if (!p) { p = { isPeer: true, peer: r.peer, model: { h: 1.8 }, d: { name: '', lv: 1, def: 0, rad: 0 }, dead: false, hp: 1, maxHp: 1, stun: 0 }; proxies.set(r.peer, p); }
    p.x = r.x; p.z = r.z; p.d.name = r.n; p.d.lv = r.s.lv || 1; p.dead = r.s.st === 'd'; p.fl = r.s.fl || 'w';
    return p;
  }
  const outroCastelo = r => inTower(P.z) && zoneOf(P.x, P.z) === 'castelo' && !(typeof Guilda !== 'undefined' && Guilda.aliado(r.s));
  function targets(range) {
    if (typeof Net === 'undefined' || !Net.peers || safe(P.x, P.z) || P.dead) return [];
    const out = [];
    for (const r of Net.peers()) {
      if (!r.s || r.s.st === 'd' || typeof r.x !== 'number' || safe(r.x, r.z)) continue;
      if (typeof Guilda !== 'undefined' && Guilda.aliado(r.s) && !duelo()) continue;    // a própria guilda nunca (só no Duelo da Guilda)
      if (outroCastelo(r)) continue;   /* 01/01: o castelo fica no mesmo lugar para todas as guildas, e no Duelo dava para acertar (e levar golpe de) gente de outra guilda que nem aparece na tela */
      if (facArena(P.x, P.z) && (!facArena(r.x, r.z) || (typeof Faccoes !== 'undefined' && r.s.look && Faccoes.lado(r.s.look.cls) === Faccoes.lado()))) continue;   /* na Arena das Facções só se bate no outro lado */
      const fl = r.s.fl || 'w';
      if (fl === 'w' && !P.pvpOn && !guerra(P.x, P.z)) continue;           // branco só com o modo PvP ligado (na Torre, sempre)
      if (Math.hypot(r.x - P.x, r.z - P.z) > range) continue;
      out.push(proxy(r));
    }
    return out;
  }
  /* 26/12: ninguém cai num golpe só: em um segundo, o jogador perde no máximo um terço da vida (dá tempo de reagir, curar e fugir) */
  let jaT = -9, jaD = 0; function segura(d) { if (time - jaT > 1) { jaT = time; jaD = 0; } const v = Math.max(1, Math.min(d, Math.round(stats.maxHp() / 3) - jaD)); jaD += v; return v; }
  // golpe num jogador: manda o dano bruto; quem apanha desconta a própria defesa
  function hit(t, dmg, crit) {
    if (safe(P.x, P.z) || safe(t.x, t.z)) return 0;
    dmg = Math.max(1, Math.round(dmg * (crit ? 1.8 : 1) * rand(0.9, 1.1)));
    { hits.push({ to: t.peer, d: dmg, n: ++seq }); if (hits.length > 8) hits.shift(); }
    if (!guerra(P.x, P.z)) F().pink = Math.max(F().pink, now() + PINK);   // na Torre bater não deixa rosa
    floater(t.x, P.y + 2.2, t.z, dmg, crit ? 'crit' : '');
    Audio8.sfx(crit ? 'crit' : 'hit');
    return dmg;
  }
  // venci alguém: se a vítima estava branca e não é zona de guerra, viro PK
  function venceu(nome, flVitima) {
    if (flVitima === 'w' && !guerra(P.x, P.z)) {
      F().red = now() + RED; F().pink = 0; P.pkCount = (P.pkCount || 0) + 1;
      banner('☠️ VOCÊ VIROU PK!'); Audio8.sfx('boom');
      log(`☠️ Você matou <b>${nome}</b>, que não estava em combate. Seu nome ficou <b style="color:#ff4040">vermelho por 5 minutos</b>. Se morrer assim, derruba <b>todos os itens</b>.`, 'bad');
      return true;
    }
    log(`⚔️ Você derrotou <b>${nome}</b>${guerra(P.x, P.z) ? ' na Torre (zona de guerra, sem penalidade)' : ' em combate (sem penalidade)'}.`, 'gold');
    return false;
  }
  // ---------------- o que chega dos outros
  const announced = new Map();
  function update(dt) {
    if (typeof Net === 'undefined' || !Net.peers) return;
    const bt = $('btn-pvp'); if (bt) bt.style.display = Net.connected ? '' : 'none';   // sozinho (link do GitHub) não há PvP
    const me = Net.me;
    for (const r of Net.peers()) {
      const s = r.s || {};
      // golpes em mim
      for (const h of (s.hits || [])) {
        if (h.to !== me || (seen.get(r.peer) || 0) >= h.n) continue;
        seen.set(r.peer, h.n);
        if (P.dead || safe(P.x, P.z) || outroCastelo(r)) continue;
        const dmg = segura(Math.max(1, Math.round((h.d - stats.def() * 0.6) * stats.casca())));
        P.hp -= dmg; P.hurtT = 0.2; P.sit = false;
        floater(P.x, P.y + 2, P.z, dmg, 'hurt'); Audio8.sfx('ouch'); hurtFlash(dmg / stats.maxHp()); breakCast();
        if (P.hp <= 0) { P.hp = 0; P.dead = true; P.deadT = 3; P.combo = 0; diedTo(r, s); }
      }
      // alguém me matou? então eu venci: se a vítima era branca, viro PK
      const kb = s.kb;
      if (kb && kb.by === me && (seen.get('kb:' + r.peer) || 0) < kb.n) {
        seen.set('kb:' + r.peer, kb.n);
        if (kb.fl === 'w' && !guerra(P.x, P.z)) venceu(r.n, 'w');
        else if (zoneOf(P.x, P.z) === 'arena' && typeof Arena !== 'undefined') Arena.vitoria(r.n);
        else if (zoneOf(P.x, P.z) === 'castelo' && duelo()) Castelo.pvpKill(r.n);
        else if (zoneOf(P.x, P.z) === 'forte' && typeof Guerra !== 'undefined') Guerra.pvpKill(r.n); else if (facArena(P.x, P.z)) ArenaFac.pvpKill(r.n);
        else venceu(r.n, kb.fl);
      }
      // aviso de PK no território
      const pkUntil = s.fl === 'r' ? (s.pk || 0) : 0;
      if (pkUntil && announced.get(r.peer) !== pkUntil) {
        announced.set(r.peer, pkUntil);
        const zn = ZONES[zoneOf(r.x, r.z)]; const where = zn ? zn.name : 'no Reino';
        banner(`☠️ Temos um PK em ${where}!`);
        log(`☠️ <b style="color:#ff4040">${r.n}</b> virou PK em <b>${where}</b>. Matar um PK não dá penalidade.`, 'bad');
        Audio8.sfx('boom');
      }
      // sacolas de PK que outros derrubaram
      if (take && take.peer === r.peer && s.given && s.given.id === take.id && s.given.to === me) {
        for (const [id, n] of Object.entries(take.items)) if (ITEMS[id]) P.inv[id] = (P.inv[id] || 0) + n;
        log(`🎒 Você pegou a sacola de <b>${r.n}</b>!`, 'gold'); Audio8.sfx('level'); buildHotbar(); take = null;
      }
      // alguém quer pegar a minha sacola: a primeira pedida leva
      if (s.take && bags.some(b => b.id === s.take.id) && (!given || given.id !== s.take.id)) {
        given = { id: s.take.id, to: r.peer }; bags = bags.filter(b => b.id !== s.take.id); drawBags();
      }
    }
    // pegar sacola de PK no chão (minha ou de outro)
    if (!P.dead) {
      for (const b of bags) if (Math.hypot(b.x - P.x, b.z - P.z) < 2) {
        for (const [id, n] of Object.entries(b.items)) if (ITEMS[id]) P.inv[id] = (P.inv[id] || 0) + n;
        bags = bags.filter(o => o !== b); drawBags(); buildHotbar(); log('🎒 Você recuperou a sua sacola.', 'gold'); break;
      }
      if (!take) for (const r of Net.peers()) for (const b of ((r.s && r.s.bags) || [])) if (Math.hypot(b.x - P.x, b.z - P.z) < 2) { take = { peer: r.peer, id: b.id, items: b.items }; break; }
    }
    drawRemoteBags();
    // meu nome
    const fl = state(), c = color(fl, F().red - now());
    const pn = $('pname').querySelector('span');
    if (pn) pn.style.color = c || pn.dataset.c || '';
    // etiqueta ☠ PK ao lado do meu nome enquanto eu for PK (a cor sozinha confundia)
    let tg = $('pname').querySelector('.pktag');
    if (fl === 'r' && !tg) { tg = document.createElement('b'); tg.className = 'pktag'; tg.textContent = '☠ PK'; $('pname').insertBefore(tg, $('pname').firstChild); }
    else if (fl !== 'r' && tg) tg.remove();
  }
  function diedTo(r, s) {
    killedBy = { by: r.peer, n: ++seq, fl: state() };
    log(`💀 Você foi derrotado por <b>${r.n}</b>.`, 'bad');
    if (typeof Arena !== 'undefined' && inTower(P.z) && zoneOf(P.x, P.z) === 'arena') { Arena.morreu(); P.pvpDeath = true; return; }
    if (inTower(P.z) && zoneOf(P.x, P.z) === 'forte') { P.pvpDeath = true; Guerra.morreu(); return; }
    if (facArena(P.x, P.z)) { P.pvpDeath = true; ArenaFac.morreu(); return; }   /* 01/01: caía a mochila (e, para quem estava vermelho, tudo) numa batalha com hora marcada */
    if (inTower(P.z) && zoneOf(P.x, P.z) === 'castelo') { P.pvpDeath = true; P.voltaCastelo = true; P.deadT = 2; log('🗡️ Você caiu no Duelo da Guilda. Volta no saguão em 2 segundos, sem perder nada.', 'sys'); return; }   // 🏰 na guerra também não se perde nada   // ⚔️ na arena ninguém perde nada (nem o PK)
    if (state() === 'r') {                                         // PK morto: derruba tudo
      const items = {};
      for (const id of Object.keys(P.inv)) if (P.inv[id] > 0 && ITEMS[id]) { items[id] = P.inv[id]; P.inv[id] = 0; }
      for (const sl of Object.keys(P.equip || {})) { const id = P.equip[sl]; if (id) { items[id] = (items[id] || 0) + 1; P.equip[sl] = null; } }
      F().red = 0; F().pink = 0;
      if (Object.keys(items).length) { bags.push({ id: 'b' + now(), x: +P.x.toFixed(1), z: +P.z.toFixed(1), items }); while (bags.length > 2) bags.shift(); drawBags(); }
      banner('☠️ Você morreu como PK e derrubou tudo!'); log('☠️ Morreu ainda vermelho: <b>todos os seus itens</b> caíram numa sacola que qualquer um pode pegar!', 'bad');
      buildHotbar(); P.pvpDeath = true;
    } else P.pvpDeath = true;
  }
  // ---------------- sacolas de PK (visíveis para todos)
  let bagObjs = [], remoteBagObjs = new Map();
  const sackM = () => PM('palha.jpg', [2, 2], new THREE.Color(1.1, 0.5, 0.5));
  function sackAt(x, z) {
    const g = new THREE.Group(); g.position.set(x, groundY(x, z), z);
    const s = new THREE.Mesh(new THREE.SphereGeometry(0.6, 14, 10), sackM()); s.scale.set(1, 0.85, 1); s.position.y = 0.5; g.add(s);
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.4, 7, 12, 1, true), new THREE.MeshBasicMaterial({ color: 0xff3030, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, fog: false })); beam.position.y = 3.5; g.add(beam);
    scene.add(g); return g;
  }
  function drawBags() { bagObjs.forEach(o => scene.remove(o)); bagObjs = bags.map(b => sackAt(b.x, b.z)); }
  function drawRemoteBags() {
    if (typeof Net === 'undefined') return;
    const want = new Set();
    for (const r of Net.peers()) for (const b of ((r.s && r.s.bags) || [])) { const k = r.peer + b.id; want.add(k); if (!remoteBagObjs.has(k)) remoteBagObjs.set(k, sackAt(b.x, b.z)); }
    for (const [k, o] of remoteBagObjs) if (!want.has(k)) { scene.remove(o); remoteBagObjs.delete(k); }
  }
  // ---------------- o que eu publico
  function pres() {
    const fl = state();
    return { fl, pk: fl === 'r' ? F().red : 0, hits: hits.length ? hits : null, kb: killedBy, bags: bags.length ? bags.map(b => ({ ...b, items: Pecas.paraFora(b.items) })) : null, given, take: take ? { id: take.id } : null };
  }
  // ---------------- botão do modo PvP
  function init() {
    if ($('btn-pvp')) return;
    const b = document.createElement('button'); b.id = 'btn-pvp'; b.title = 'Modo PVP'; b.textContent = '🗡️';
    b.onclick = () => {
      P.pvpOn = !P.pvpOn; b.classList.toggle('on', P.pvpOn); Audio8.sfx('click');
      log(P.pvpOn ? '⚔️ <b>Modo PVP ligado</b>: seus ataques podem acertar jogadores fora das cidades. Matar quem não está em combate deixa você <b style="color:#ff4040">vermelho (PK)</b>.' : '⚔️ <b>Modo PVP desligado</b>: você só ataca jogadores rosa ou vermelhos.', P.pvpOn ? 'bad' : 'sys');
      /* o Rone, 31/12: "E assim, avisa, você está entrando em modo PVP" */
      if (typeof Anuncio !== 'undefined') Anuncio.mostrar({ agora: true, img: `${window.GAME_BASE || ''}arte/ui/btn_pvp.webp`, ...(P.pvpOn
        ? { cor: 'sangue', tag: 'CUIDADO', titulo: 'Você está entrando em modo PVP', sub: 'Fora das cidades, seus ataques acertam outros jogadores. Matar quem não está lutando deixa o seu nome vermelho.', som: 'boom', seg: 7 }
        : { cor: 'azul', tag: 'MODO PVP DESLIGADO', titulo: 'Você saiu do modo PVP', sub: 'Agora você só ataca quem está com o nome rosa ou vermelho.', som: 'click', seg: 4 }) });
    };
    $('menu').insertBefore(b, $('btn-help')); b.classList.toggle('on', !!P.pvpOn);
  }
  return { init, update, targets, hit, pres, state, color, guerra, safe, get connected() { return typeof Net !== 'undefined' && Net.connected; } };
})();
