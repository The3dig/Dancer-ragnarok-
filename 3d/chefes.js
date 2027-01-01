// =====================================================================
//  Chefes de campo (raid do Lineage 2): o MESMO chefe aparece para todos
//  os jogadores, no mesmo lugar e hora (a cada 20 min, fica 15 min), e a
//  vida dele é compartilhada: cada um publica o dano que causou e a vida
//  é o total menos a soma de todos. Com a vida enorme, sozinho não dá
//  tempo: é preciso juntar um grupo. Quem causou dano leva o saque.
//  Os chefes são criaturas do RPG do Kravenox.
// =====================================================================
'use strict';
const Chefes = (() => {
  const BOSSES = {
    larvaMae:    { name: 'Larva-Mãe', img: 'e_larvaMae', h: 3.4, lv: 10, hp: 60000, atk: 30, def: 8, xp: 1400, zeny: [400, 700], speed: 1.8, aggro: 14,
                   where: 'nos Campos Dourados', spots: [[-40, -28], [-20, 40], [0, -20]], gear: ['gibao_couro', 'capuz_couro', 'luvas_couro', 'botas_couro', 'anel_raiz'] },
    raizPetra:   { name: 'Raiz Petrificada', img: 'e_raizPetra', h: 3.6, lv: 13, hp: 90000, atk: 40, def: 14, xp: 2200, zeny: [600, 1000], speed: 1.4, aggro: 14,
                   where: 'na floresta a oeste do rio', spots: [[-35, 65], [-45, -70], [-15, 70]], gear: ['gibao_couro', 'anel_raiz', 'arma_cristal', 'manto'] },
    cristalizado: { name: 'Guerreiro Cristalizado', img: 'e_cristalizado', h: 3.8, lv: 16, hp: 130000, atk: 52, def: 18, xp: 3400, zeny: [900, 1500], speed: 2.2, aggro: 16,
                   where: 'nas Areias Rubras', spots: [[80, -20], [100, 70], [140, 10]], gear: ['turbante', 'manto_areias', 'luvas_areias', 'sandalias', 'arma_cristal', 'anel_cristal'] },
    larvaFogo:   { name: 'Larva Incendiária', img: 'e_larvaFogo', h: 3.6, lv: 20, hp: 200000, atk: 68, def: 22, xp: 5200, zeny: [1500, 2500], speed: 2.4, aggro: 18,
                   where: 'perto das ruínas, ao sudeste', spots: [[110, -70], [150, -40], [95, -55]], gear: ['manto_areias', 'colar_sombra', 'anel_vazio', 'arm_negra', 'arma_essencia'] },
  };
  // registra os chefes como monstros comuns do jogo (sprite, atributos e o que soltam)
  for (const [k, B] of Object.entries(BOSSES)) {
    MOBDEF[k] = { name: B.name, lv: B.lv, hp: B.hp, atk: B.atk, def: B.def, xp: B.xp, zeny: B.zeny, speed: B.speed, aggro: B.aggro, rad: 1.6, respawn: 1e9, boss: true, field: true,
      drops: [['red', 1], ['red', 1], ['blue', 1], ['blue', 0.6], ...B.gear.map(g => [g, Math.min(1, 1.3 / B.gear.length)])] };
    SPR_MOBS[k] = { img: B.img, h: B.h };
  }

  // ⏰ pedido do Wesley e do Rone (01/12): horário fixo como no Ragnarok. Janela de 30 min e os 4 chefes em rodízio,
  // sempre na mesma ordem: cada MVP aparece de 2 em 2 horas (antes era sorteio a cada 20 min e às vezes passava de 4 h).
  const SLOT = 30 * 60e3, START = 1 * 60e3, LIFE = 17 * 60e3;   // (era 3 + 15 min: o Balhuk tirou metade da Larva-Mãe e ela foi embora no meio da luta)   // ms: a cada 20 min, aparece aos 3 min e fica 15
  const KEYS = Object.keys(BOSSES);
  const hash = n => { let h = (n * 2654435761) >>> 0; h ^= h >>> 15; h = Math.imul(h, 2246822519) >>> 0; return (h ^ (h >>> 13)) >>> 0; };
  let cur = null, curSlot = -1, warned = -1, preWarned = -1;
  const slotNow = () => Math.floor(Date.now() / SLOT);
  const plan = s => { const k = KEYS[((s % KEYS.length) + KEYS.length) % KEYS.length], B = BOSSES[k]; return { k, B, spot: B.spots[hash(s * 7 + 3) % B.spots.length] }; };
  const tIn = () => Date.now() % SLOT;                                  // ms desde o começo da janela
  /* 01/01/2027: a vida ia de 60 a 200 mil, feita para o nível 10 a 20. Quem é forte derrubava num golpe, e o iniciante que já estava batendo ficava sem nada. Agora a vida é TEMPO DE LUTA, do
     nível de cada um (forca.js, coletivo): TEMPO = segundos de um herói comum sozinho. Os dois batem juntos, os dois ganham, e com mais gente ele cai mais depressa. MINIMO: quanto lutar para ganhar */
  const TEMPO = 120, MINIMO = 8, luta = Forca.coletivo({ campo: 'fbL', rede: 'fb', cheia: () => TEMPO, gente: .6 }); let redeT = 0, aqui = 1, aquiT = 0;
  function addDmg(d) { if (cur && !cur.dead) luta.bate(cur, d); }
  function veste(m) {
    const B = BOSSES[m.type], L = Math.max(B.lv, P.lv), f = m.vestL ? m.hp / m.maxHp : 1; Forca.veste(m, L, { nome: B.name, seg: TEMPO, fere: .042, xp: 12, cr: 0 }); m.vestL = L; m.hp = f * m.maxHp; m.evento = true; m.chama = dP => dP < 36 && time - (m.lastHit || m.chamei || -99) < 30;   /* o automático só vai nele se a pessoa começou (auto.js) */
    Object.assign(m.d, { boss: true, field: true, aggro: B.aggro, speed: B.speed, rad: 1.6, zeny: [0, 0], drops: MOBDEF[m.type].drops.filter(([i]) => !/^(red|blue)(_|$)/.test(i)) });
  }
  const brinca = () => cur && !cur.dead && Math.hypot(P.x - cur.x, P.z - cur.z) < 30 ? { nome: cur.d.name, img: 'chefes_mvp' } : null;
  const txtLuta = () => { const f = Math.ceil(MINIMO - luta.lutou()), g = aqui > 1 ? ` · ${aqui} lutando aqui` : ''; return f > 0 ? `Lute mais <b>${f} s</b> para ganhar o prêmio${g}` : `Seu prêmio está garantido quando ele cair${g}`; };
  /* o que todo mundo que lutou recebe, além do que ele solta no chão */
  const doFim = L => { const [r, b] = Premios.pot(L); return { cr: 400 * L, frag_carta: L >= 100 ? 2 : 1, frag_cisma: L >= 60 ? 1 : 0, [r]: 2, [b]: 2 }; };

  function spawn(k, s, spot) {
    const B = BOSSES[k]; let [x, z] = spot;
    // pedido do Rone: o Guerreiro Cristalizado nasceu dentro de uma casa do Oásis. Ponto ocupado ou dentro de vila: procura um lugar livre perto
    const ruim = (a, b) => blocked(a, b, 2.2) || (typeof naCidadeXZ === 'function' && naCidadeXZ(a, b)) || (typeof isWater === 'function' && isWater(a, b));
    if (ruim(x, z)) { busca: for (let r = 6; r <= 60; r += 6) for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + r, nx = x + Math.cos(a) * r, nz = z + Math.sin(a) * r; if (!ruim(nx, nz)) { x = nx; z = nz; break busca; } } }
    const m = spawnMob(k, null, { x, z });
    m.noRespawn = true; m.fbSlot = s; cur = m; curSlot = s; luta.abre('s' + s); veste(m);
    const left = Math.max(1, Math.round((START + LIFE - tIn()) / 60e3));
    banner(`CHEFE DE CAMPO: ${B.name.toUpperCase()}`);
    log(`<b style="color:#ff6a40">${B.name}</b> apareceu ${B.where}! <b>Ele fica do seu nível</b>: todo mundo pode bater, e com mais gente cai mais depressa. Vai embora em ${left} min. É o ponto vermelho grande no mapa.`, 'gold');
    Audio8.sfx('boom');
  }
  function remove(m, msg) {
    if (!m || m.dead) return;
    m.dead = true; mobs = mobs.filter(o => o !== m); scene.remove(m.model.g); m.lab.remove();
    if (msg) log(msg, 'sys');
  }
  // morreu: quem causou dano leva o saque (o killMob normal solta coroas, poções e equipamento)
  function onKill(m) {
    const B = BOSSES[m.type]; if (!B) return;
    P.fbDone = m.fbSlot;
    if (typeof Net !== 'undefined' && Net.send) Net.send({ t: 'mvpmorte', id: 'fb:' + m.type, s: m.fbSlot, mvp: true, nome: B.name, lugar: B.where, x: Math.round(m.x), z: Math.round(m.z) });   // 👑 painel de MVP: quem derrubou este chefe de campo
    if (Math.random() < 0.04) { const pool = Object.keys(ITEMS).filter(id => ITEMS[id].kind === 'carta' && id !== 'carta_kravenox' && !ITEMS[id].tier && !ITEMS[id].mestre && !ITEMS[id].fusao && !ITEMS[id].arcana), c1 = pool[Math.floor(Math.random() * pool.length)];   /* 25/12: sorteava entre TODOS os níveis (uma em cada quatro saía Suprema) */ drops.push(makeDrop(Vida.tierCarta(c1), 1, m.x, m.z + 1.5)); }
    const o = doFim(P.lv); banner(`${B.name.toUpperCase()} CAIU`); log(`Do chefe de campo <b>${B.name}</b>: ${Premios.da(o)}.`, 'gold'); Premios.aviso({ img: 'chefes_mvp', tag: 'CHEFE DE CAMPO', titulo: `${B.name} caiu!`, seg: 7 }, o);
    P.fieldKills = (P.fieldKills || 0) + 1;
    if (cur === m) cur = null;
  }
  function update(dt) {
    if (!running) return;
    corre(dt);
    const s = slotNow(), t = tIn(), { k, B, spot } = plan(s);
    const lutando = cur && !cur.dead && curSlot === s && cur.lastHit && time - cur.lastHit < 30 && t < SLOT - 20e3;   // no meio da luta ele não vai embora (até o fim da janela de 20 min)
    const alive = ((t >= START && t < START + LIFE) || lutando) && P.fbDone !== s;
    if (!alive) {
      if (cur && !cur.dead) { const nm = cur.d.name; remove(cur, `<b>${nm}</b> foi embora: o tempo dele acabou. Outro chefe aparece em poucos minutos (botão MVP).`); if (typeof Anuncio !== 'undefined') Anuncio.mostrar({ img: `${window.GAME_BASE || ''}arte/ui/chefes_mvp.webp`, cor: 'azul', tag: 'CHEFE DE CAMPO', titulo: `${nm} foi embora`, sub: 'O tempo dele acabou. O próximo aparece em poucos minutos: veja no botão MVP.', seg: 7 }); }
      cur = null;
      if (t < START && t > START - 30e3 && preWarned !== s) { preWarned = s; log(`A terra treme ${B.where}... um chefe de campo vai aparecer.`, 'sys'); }
      return;
    }
    if (!cur || cur.dead || curSlot !== s) spawn(k, s, spot);
    /* a vida é uma só para todos: cada um publica quanto já lutou, e ela é o que falta */
    if (cur.vestL !== Math.max(B.lv, P.lv)) veste(cur); if ((aquiT -= dt) < 0) { aquiT = 1; aqui = 1 + (typeof Net !== 'undefined' && Net.perto ? Net.perto(cur.x, cur.z, 32) : 0); }
    luta.passo(dt, 'x', aqui); if ((redeT -= dt) < 0) { redeT = .5; luta.abre('s' + s); luta.junta(); }
    if (luta.falta.x <= 0) {
      if (luta.lutou() >= MINIMO) { cur.hp = 0; killMob(cur); }
      else { P.fbDone = s; remove(cur, `Outros caçadores derrotaram <b>${cur.d.name}</b>.${luta.lutou() > 0 ? ` O prêmio é de quem lutou pelo menos ${MINIMO} segundos.` : ''}`); cur = null; }
      return;
    }
    cur.hp = Math.max(1, cur.maxHp * luta.falta.x);   /* o golpe não derruba: quem decide são os segundos de luta (senão a barra do herói forte zerava e ficava esperando) */
    if (t > START + LIFE - 180e3 && warned !== s) { warned = s; log(`<b>${cur.d.name}</b> vai embora em 3 minutos (se estiverem lutando com ele, ele fica até o fim da luta).`, 'bad'); if (typeof banner === 'function') banner(`${cur.d.name.toUpperCase()}: 3 MINUTOS`); }
    { const resta = Math.max(0, Math.ceil(((lutando && t >= START + LIFE ? SLOT - 20e3 : START + LIFE) - t) / 60e3)), sp = cur.lab && cur.lab.querySelector('span'), txt = `${cur.d.name} <small>do seu nível · fica ${resta} min</small>`;
      if (sp && sp.dataset.t !== txt) { sp.dataset.t = txt; sp.innerHTML = txt; } }   // o nome mostra quanto tempo ele ainda fica
  }
  // para a ajuda
  function status() {
    const s = slotNow(), t = tIn(), { B } = plan(s);
    if (t >= START && t < START + LIFE && P.fbDone !== s) return `${B.name} está ${B.where} (vai embora em ${Math.ceil((START + LIFE - t) / 60e3)} min)`;
    const next = t < START ? START - t : SLOT - t + START;
    return `próximo em ${Math.max(1, Math.ceil(next / 60e3))} min`;
  }
  // ---------------- visual da Larva-Mãe: larva alongada recolorida (a original tinha ovos espalhados)
  (function recolor() {
    if (typeof SPR === 'undefined' || !SPR.e_larvaLonga) return;
    const im = new Image();
    im.onload = () => {
      const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d'); x.drawImage(im, 0, 0);
      const d = x.getImageData(0, 0, c.width, c.height), p = d.data;
      for (let i = 0; i < p.length; i += 4) { if (!p[i + 3]) continue; const r = p[i], g = p[i + 1], b = p[i + 2];
        if (r > 150 && g < 90) continue;                                            // boca vermelha fica
        p[i] = Math.min(255, g * 0.95 + 20); p[i + 1] = r * 0.55; p[i + 2] = Math.min(255, g * 1.05 + 25); }
      x.putImageData(d, 0, 0);
      if (typeof SpriteKit !== 'undefined' && SpriteKit.addCanvas) SpriteKit.addCanvas('e_larvaMaeX', c);
      SPR.e_larvaMaeX = c.toDataURL('image/png').split(',')[1];
      SPR_MOBS.larvaMae.img = 'e_larvaMaeX';
    };
    im.src = 'data:image/png;base64,' + SPR.e_larvaLonga;
  })();
  // ---------------- ataques especiais com aviso no chão (círculo vermelho) para dar tempo de fugir
  const warnTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,40,30,.15)'); r.addColorStop(0.85, 'rgba(255,40,30,.45)'); r.addColorStop(0.93, 'rgba(255,90,60,1)'); r.addColorStop(1, 'rgba(255,40,30,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
  const warnGeo = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  function warn(x, z, rad, t) {
    const m = new THREE.Mesh(warnGeo, new THREE.MeshBasicMaterial({ map: warnTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
    m.position.set(x, groundY(x, z) + 0.1, z); m.scale.setScalar(rad * 2); scene.add(m);
    const fill = new THREE.Mesh(warnGeo, new THREE.MeshBasicMaterial({ color: 0xff3020, transparent: true, opacity: 0.35, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); fill.position.copy(m.position); fill.position.y += 0.01; scene.add(fill);
    return { m, fill, x, z, rad, t, max: t };
  }
  /* 28/12: todo círculo anda aqui, uma vez por passo do jogo, em qualquer aparelho. Antes andava dentro do ai(), que roda uma vez para CADA
     mini-chefe que o aparelho controla: quem controlava os 8 do mapa (quem joga sozinho) tinha 0,17 s para sair de um círculo de 1,2 s,
     e para quem não controlava nenhum o círculo sumia sem acertar */
  const warns = [];
  function corre(dt) {
    for (let i = warns.length - 1; i >= 0; i--) {                    // avisos em andamento
      const w = warns[i]; w.t -= dt; const k = Math.min(1, 1 - w.t / w.max);
      w.fill.scale.setScalar(Math.max(0.01, w.rad * 2 * k)); w.m.material.opacity = 0.6 + Math.sin(time * 18) * 0.4;
      const caiu = w.de && w.de.dead;                                // o chefe caiu no meio do golpe: tira o círculo do chão
      if (w.t <= 0 || caiu) { scene.remove(w.m); scene.remove(w.fill); w.m.material.dispose(); w.fill.material.dispose(); warns.splice(i, 1); if (!caiu) w.boom(); }
    }
  }
  const aviso = (x, z, rad, t, boom, de) => { const w = warn(x, z, rad, t); w.boom = boom; w.de = de || null; warns.push(w); return w; };   /* de = o bicho que deu o golpe */
  if (typeof Desvio !== 'undefined') Desvio.fontes.push(() => warns.map(w => ({ x: w.x, z: w.z, falta: w.t, idade: w.max - w.t, tem: (x, z) => Math.hypot(x - w.x, z - w.z) < w.rad + .35 })));   /* o automático sai do círculo (desvio.js) */
  function ai(m, dt) {
    if (m.dead || m.state !== 'chase' || P.dead) return false;
    m.spT = (m.spT ?? 4) - dt;
    if (m.busy > 0) { m.busy -= dt; m.moving = false; return true; }   // parado preparando o golpe
    if (m.spT > 0) return false;
    m.spT = rand(4.5, 7); const grita = () => { if (typeof Som !== 'undefined' && Som.MVP && Som.MVP[m.type]) Som.urra(m, 'golpe'); };   /* 27/12: a voz dele avisa o golpe junto com o círculo */
    const dP = Math.hypot(P.x - m.x, P.z - m.z);
    const fP = inTower(P.z) ? floorAt(P.x, P.z) : null, pRampa = fP && !fP.casa && rampa(fP, P.x, P.z);
    if (dP > 7 && dP < 26 && !pRampa) {                                             // salto: cai em cima de onde você estava
      const tx = P.x, tz = P.z, w = warn(tx, tz, 4, 1.2); w.de = m; m.busy = 1.25; m.face = Math.atan2(tx - m.x, tz - m.z); grita();
      w.boom = () => { if (m.dead) return;
        // não cai em cima das escadarias da Torre (ficava preso lá em cima, fora do alcance)
        const fT = inTower(tz) ? floorAt(tx, tz) : null, naRampa = fT && !fT.casa && typeof rampa === 'function' && rampa(fT, tx, tz);
        if (!naRampa && !blocked(tx, tz, 0.45) && (!m.nid || typeof Partilha === 'undefined' || Partilha.meu(m))) { m.x = tx; m.z = tz; } Audio8.sfx('boom'); ring(tx, tz, 4, 0xff6a30, 0.5);
        if (typeof VFX !== 'undefined') { VFX.wave(tx, tz, 4.5, 0xff8a40, 0.5); VFX.flash(new THREE.Vector3(tx, groundY(tx, tz) + 1, tz), 0xff8a40, 4); }
        if (Math.hypot(P.x - tx, P.z - tz) < 4) hurtPlayer(m, 1.8); };
      warns.push(w); log(`⚠️ <b>${m.d.name}</b> vai saltar! Saia do círculo vermelho!`, 'bad'); falaMagia(m.x, groundY(m.x, m.z) + (m.model.h || 2) + 0.8, m.z, '💥 Salto Esmagador!');
    } else {                                                             // pancada em volta
      const w = warn(m.x, m.z, 6.5, 1.1); w.de = m; m.busy = 1.15; grita(); falaMagia(m.x, groundY(m.x, m.z) + (m.model.h || 2) + 0.8, m.z, '🌋 Tremor da Terra!');
      w.boom = () => { if (m.dead) return; Audio8.sfx('boom'); ring(m.x, m.z, 6.5, 0xe0a050, 0.6);
        if (typeof VFX !== 'undefined') { VFX.wave(m.x, m.z, 7, 0xffa040, 0.55); VFX.flash(new THREE.Vector3(m.x, groundY(m.x, m.z) + 1, m.z), 0xffa040, 4); }
        if (Math.hypot(P.x - m.x, P.z - m.z) < 6.5) hurtPlayer(m, 2.2); };
      warns.push(w);
    }
    return true;
  }
  // agenda de cada chefe para o painel 👑 (é a mesma para todos os jogadores): vivo agora? quando aparece de novo? onde?
  function agenda() {
    const s0 = slotNow(), t = tIn(), agora = Date.now();
    return KEYS.map(k => {
      const B = BOSSES[k], p0 = plan(s0), vivo = p0.k === k && t >= START && t < START + LIFE && P.fbDone !== s0;
      let prox = null; for (let s = s0 + (p0.k === k && t >= START ? 1 : 0); s < s0 + 400; s++) { const q = plan(s); if (q.k === k) { prox = { em: s * SLOT + START - agora, spot: q.spot }; break; } }
      return { k, B, vivo, fim: vivo ? s0 * SLOT + START + LIFE - agora : 0, spot: vivo ? p0.spot : prox ? prox.spot : B.spots[0], prox, hp: vivo && cur && !cur.dead && cur.type === k ? Math.max(1, Math.round(luta.falta.x * 100)) : 0 };
    });
  }
  /* para a Agenda de eventos (agenda.js): as aparições entre dois instantes */
  function ocasioes(a, b) { const L = []; for (let s = Math.floor(a / SLOT); s * SLOT < b; s++) { const t0 = s * SLOT + START, t1 = t0 + LIFE; if (t1 > a && t0 < b) L.push({ t0, t1, ...plan(s) }); } return L; }
  return { ai, aviso, update, onKill, status, addDmg, BOSSES, agenda, ocasioes, brinca, txtLuta, doFim, luta, chama() { if (cur) cur.chamei = time; }, get cur() { return cur; }, _forca(k) { const s = slotNow(); P.fbDone = -1; if (cur) remove(cur); P.fbL = null; spawn(k, s, BOSSES[k].spots[0]); return cur; } };
})();
// Os Monstros Alfa moram no alfas.js (01/01/2027).
