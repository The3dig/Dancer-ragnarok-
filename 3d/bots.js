// =====================================================================
//  🤖 Jogadores simulados (pedido do Rone, só para o período de testes).
//  Uns 120 aventureiros inventados pelo jogo (NÃO são do livro): nome, nível,
//  classe e guilda. Eles entram e saem conforme a hora, caçam nos mapas do
//  nível deles, conversam no chat e aparecem nos recordes.
//  Tudo é calculado pelo relógio, então todo mundo vê os mesmos bots, sem
//  custo no servidor. Não tem botão de desligar: o Claude tira antes do lançamento.
//  Eles não entram em Net.peers(): troca, partilha e chefes não os veem.
//  Caçando sozinhos, o golpe deles é só visual (não tira vida nem rouba monstro de ninguém).
//  👥 Grupo com bots (pedido do Ludi, como no Ragnarok Eternal Love): no painel do
//    grupo dá para chamar bots de nível parecido (até 10 de diferença). Eles seguem
//    você, batem de verdade nos monstros perto e contam no grupo (XP dividido com
//    +10% por companheiro; os itens ficam com você). Na Torre, masmorras, Catacumbas
//    e no Sítio/casa eles esperam do lado de fora. Só você vê o seu bot junto de você.
//  🗡️ PvP com bots (Rone 10/12), nas regras do pvp.js: bot branco só com o modo PvP
//    ligado; quem apanha revida e fica rosa; matar bot branco deixa você PK; metade
//    dos bots caça PK por perto. Bot derrotado some por 90 s.
// =====================================================================
'use strict';
const Bots = (() => {
  // ---------------- sorteio fixo (mesma conta em todos os aparelhos)
  const hash = (...a) => { let h = 2166136261; for (const c of a.join('|')) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); return (h ^ (h >>> 15)) >>> 0; };
  const fr = (...a) => hash(...a) / 4294967296;
  const pega = (l, ...a) => l[hash(...a) % l.length];

  // ---------------- guildas inventadas pelo jogo (não são do livro)
  const GUILDAS = [
    { n: 'Lâminas do Sol', t: 'LDS' }, { n: 'Corvos de Valdora', t: 'CDV' }, { n: 'Brasa Eterna', t: 'BRS' },
    { n: 'Filhos da Névoa', t: 'FDN' }, { n: 'Ordem do Eco', t: 'ECO' }, { n: 'Os Sem Medo', t: 'OSM' }, { n: 'Coração de Ferro', t: 'CDF' },
  ];
  // ---------------- nomes (inventados)
  const A = ['Kai', 'Lumi', 'Draven', 'Nyx', 'Thal', 'Mira', 'Zeph', 'Rui', 'Bia', 'Tora', 'Vex', 'Lyx', 'Aru', 'Sol', 'Iza', 'Kael', 'Rin', 'Duda', 'Gabs', 'Juh',
    'Naty', 'Leo', 'Theo', 'Malu', 'Caio', 'Rafa', 'Pedrão', 'Lucca', 'Yuki', 'Akira', 'Selene', 'Ravena', 'Bruxo', 'Tita', 'Zara', 'Nico', 'Vini', 'Lari', 'Mel', 'Dante',
    'Hana', 'Ayla', 'Brisa', 'Faísca', 'Lobo', 'Ícaro', 'Jade', 'Kira', 'Orion', 'Pipoca', 'Rúbia', 'Tainá', 'Ursa', 'Valk', 'Wolf', 'Yago', 'Zoe', 'Aurora', 'Benny', 'Cora'];
  const B = ['', '', '', '', 'BR', 'zinha', 'zão', 'Dark', '007', 'Sama', 'RJ', 'SP', 'PvP', 'Gamer', '_X', 'Luz', 'Rox', '99', 'Mage', 'Sombra'];
  const RAROS = ['Tiozão do Pão', 'xXMortalXx', 'Senhor das Larvas', 'Vovó Pancadaria', 'Princesa Faísca', 'Lady Moranga', 'Sir Boletinho', 'Zé da Forja', 'Matador de Pompom', 'Dona Encrenca', 'Capitão Bigode', 'Noob Supremo'];
  const N = 120;
  const CEL = matchMedia('(pointer:coarse)').matches;   /* no celular desenha menos bots de uma vez (21/12: fechava) */
  const DIA0 = Date.UTC(2026, 11, 1);
  const ROL = [];
  (() => {
    const usados = new Set();
    for (let i = 0; i < N; i++) {
      let nome = i % 10 === 3 ? RAROS[(i / 10 | 0) % RAROS.length] : pega(A, i, 'a') + pega(B, i, 'b'), k = 0;
      while (usados.has(nome.toLowerCase())) nome = pega(A, i, 'a', ++k) + pega(B, i, 'b', k);
      usados.add(nome.toLowerCase());
      const u = fr(i, 'lv'), lv0 = Math.round(5 + Math.pow(u, 1.25) * 118);
      const g = fr(i, 'g') < 0.72 ? GUILDAS[hash(i, 'gi') % GUILDAS.length] : null;
      ROL.push({ i, nome, lv0, g, cls: pega(HEROES, i, 'c'), gender: hash(i, 'x') % 2 ? 'f' : 'm', hair: hash(i, 'h') % 8, skin: hash(i, 's') % 3,
        fase: fr(i, 'f'), per: (2 + fr(i, 'p') * 3) * 3600e3, cid: fr(i, 'cid') < 0.22, falante: 0.3 + fr(i, 'fal') });
    }
  })();
  const nivel = b => Math.min(130, b.lv0 + Math.floor((Date.now() - DIA0) / 864e5 * (b.lv0 < 60 ? 2.2 : b.lv0 < 100 ? 0.9 : 0.35)));

  // ---------------- quantos estão on-line (hora de Brasília)
  const PESO = [0.28, 0.2, 0.15, 0.12, 0.1, 0.12, 0.18, 0.25, 0.32, 0.36, 0.4, 0.45, 0.5, 0.48, 0.46, 0.48, 0.52, 0.6, 0.72, 0.82, 0.9, 0.88, 0.72, 0.5];
  function fracao(t) { const h = ((t / 3600e3 - 3) % 24 + 24) % 24, a = PESO[h | 0], b = PESO[(h + 1 | 0) % 24]; return a + (b - a) * (h % 1); }
  const online = (b, t) => ((t / b.per + b.fase) % 1) < fracao(t);
  let cacheT = 0, cacheL = [];
  function lista() { const t = Date.now(); if (t - cacheT > 5000) { cacheT = t; cacheL = ROL.filter(b => online(b, t)); } return cacheL; }

  // ---------------- onde cada um caça (muda a cada 15 min)
  let AREAS = null;
  function areas() {
    if (AREAS) return AREAS;
    AREAS = (typeof SPAWNS !== 'undefined' ? SPAWNS : []).filter(s => s.area && s.n > 3 && MOBDEF[s.type] && !MOBDEF[s.type].boss && s.area[3] < 300 && s.area[2] > -2000)
      .map(s => ({ a: s.area, lv: MOBDEF[s.type].lv, type: s.type }));
    return AREAS;
  }
  const LUG = 15 * 60e3;
  function base(b, t) {
    const slot = Math.floor(t / LUG + b.fase * 7), lv = nivel(b);
    if (b.cid || hash(b.i, slot, 'v') % 6 === 0) {                         // descansando na praça de Solmira
      const a = fr(b.i, slot, 'ca') * TAU, r = 6 + fr(b.i, slot, 'cr') * 18;
      return { x: VIL.x + Math.cos(a) * r, z: VIL.z + Math.sin(a) * r, cid: true, sit: hash(b.i, slot, 'st') % 3 === 0 };
    }
    let boas = areas().filter(o => o.lv <= lv + 3 && o.lv >= lv - 25); if (!boas.length) boas = areas().filter(o => o.lv <= lv + 3);
    if (!boas.length) return { x: VIL.x, z: VIL.z, cid: true };
    const o = boas[hash(b.i, slot, 'ar') % boas.length], A2 = o.a;
    return { x: A2[0] + (A2[1] - A2[0]) * (0.15 + 0.7 * fr(b.i, slot, 'bx')), z: A2[2] + (A2[3] - A2[2]) * (0.15 + 0.7 * fr(b.i, slot, 'bz')), mapa: o };
  }
  function alvoXZ(b, t) {
    const p = base(b, t), s = t / 1000, w = p.cid ? 3 : 9;
    return { ...p, x: p.x + Math.sin(s * 0.05 + b.fase * 40) * w, z: p.z + Math.cos(s * 0.037 + b.fase * 25) * w };
  }

  // ---------------- desenho (só os que estão perto de você)
  const vis = new Map();
  const esc = t => String(t || '').replace(/[<>&"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c]));
  function criar(b, p) {
    const g = new THREE.Group(); scene.add(g);
    const nb = nivel(b), look = { race: 'humano', cls: b.cls, gender: b.gender, hair: b.hair, skin: b.skin, ...(typeof Degraus !== 'undefined' ? { fase: Degraus.NV.filter(n => n <= nb).length - 1 } : {}) };   /* forma do herói pelo nível (os degraus 3 e 4 são os dois do 110) */
    const L = buildAvatar(g, look);
    const lab = document.createElement('div'); lab.className = 'alabel plabel bot'; $('labels').appendChild(lab);
    const bub = document.createElement('div'); bub.className = 'bubble hidden'; $('labels').appendChild(bub);
    const r = { b, g, L, look, lab, bub, x: p.x, z: p.z, f: 0, k: 0, atkT: 0, alvo: null, cd: 0, golpe: 0, bubT: 0 };
    vis.set(b.i, r); return r;
  }
  // em vez de apagar e criar de novo (gastava memória do iPhone e a tela ficava preta), esconde e guarda os últimos
  const guardados = new Map();
  function tirar(i) {
    const r = vis.get(i); if (!r) return; vis.delete(i);
    r.g.visible = false; scene.remove(r.g); r.lab.style.display = 'none'; r.bub.classList.add('hidden'); r.alvo = null; guardados.set(i, r);
    if (guardados.size > 24) { const [k, o] = guardados.entries().next().value; guardados.delete(k); o.lab.remove(); o.bub.remove(); }
  }
  function voltar(b, p) { const r = guardados.get(b.i); if (!r) return criar(b, p); guardados.delete(b.i); r.x = p.x; r.z = p.z; r.g.visible = true; scene.add(r.g); vis.set(b.i, r); return r; }
  const privado = (x, z) => typeof zoneOf === 'function' && ['sitio', 'casa', 'castelo'].includes(zoneOf(x, z));

  // ---------------- 👥 bots no grupo e 🗡️ bots no PvP: vida, cor do nome e raiva de cada um (só no seu jogo)
  const MAXG = 6, EU = { eu: true, x: 0, z: 0 };
  const grp = () => (P.botsGrupo = Array.isArray(P.botsGrupo) ? P.botsGrupo.filter(i => ROL[i]) : []);
  const noGrupo = i => grp().includes(i);
  /* 26/12: uns seis em cada dez usam chapéu, escolhido entre os que o nível deles alcança */
  function chapeuDe(r) { if (typeof Chapeus === 'undefined' || typeof Vida === 'undefined' || hash(r.b.i, 'chp') % 10 > 5) return null; const lv = nivel(r.b), L = Chapeus.lista().filter(id => Chapeus.tem3d(id) && !ITEMS[id].cls && !ITEMS[id].desafio && Vida.nivelItem(id) <= lv); return L.length ? L[hash(r.b.i, 'ch2') % L.length] : null; }
  const lvEf = b => Math.min(nivel(b), (P.lv || 1) + 10);              // no grupo bate no máximo como 10 níveis acima de você
  const fora = () => inTower(P.z) || privado(P.x, P.z);                  // Torre, masmorras, Catacumbas, Sítio e casa: espera lá fora
  const hpMax = b => Math.round((80 + nivel(b) * 17) * ((CLASSES[b.cls] || {}).hp || 1) * 1.3);
  const atkB = (b, lv = nivel(b)) => 6 + lv * 3, defB = b => Math.round(nivel(b) * 0.5);
  const EST = new Map();
  function est(b) { let e = EST.get(b.i); if (!e) { e = { hp: hpMax(b), pink: 0, raiva: 0, morto: 0, px: null }; EST.set(b.i, e); } if (e.morto && Date.now() > e.morto + 90e3) { e.morto = 0; e.hp = hpMax(b); e.raiva = 0; e.pink = 0; } return e; }
  const flB = e => e.pink > Date.now() ? 'p' : 'w';
  const caçaPK = b => fr(b.i, 'pk') < 0.5;
  // o PvP pergunta quais bots dá para atacar (as regras de zona vêm do pvp.js)
  function alvosPvP(range, safe, guerra) {
    if (typeof Net === 'undefined' || !Net.connected) return [];
    const out = [];
    for (const r of vis.values()) {
      const b = r.b, e = est(b); if (noGrupo(b.i) || e.morto || !r.g.visible || safe(r.x, r.z)) continue;
      if (flB(e) === 'w' && !P.pvpOn && !guerra(P.x, P.z)) continue;   // branco só com o modo PvP ligado
      if (Math.hypot(r.x - P.x, r.z - P.z) > range) continue;
      const px = e.px || (e.px = { isPeer: true, isBot: true, bot: b.i, peer: 'bot' + b.i, model: { h: 1.8 }, d: { name: b.nome, lv: 1, def: 0, rad: 0 }, dead: false, hp: 1, maxHp: 1, stun: 0 });
      px.x = r.x; px.z = r.z; px.d.lv = nivel(b); px.fl = flB(e); px.dead = false; out.push(px);
    }
    return out;
  }
  // golpe que eu dei num bot: desconta a defesa, ele fica com raiva de você; morreu: diz a cor que ele tinha
  function levar(i, bruto) {
    const b = ROL[i], e = est(b), dano = Math.max(1, Math.round(bruto - defB(b) * 0.6));
    if (e.morto) return { dano: 0 };
    e.hp -= dano; e.raiva = Date.now() + 60e3;
    if (e.hp > 0) return { dano };
    const fl = flB(e); e.hp = 0; e.morto = Date.now(); e.raiva = 0; if (e.px) e.px.dead = true;
    const r = vis.get(i); if (r) r.alvo = null;
    return { dano, morreu: true, fl };
  }
  // chamar e dispensar do grupo
  function candidatos() {
    const ocup = new Set(grp());
    return lista().filter(b => !ocup.has(b.i) && !est(b).morto && Math.abs(nivel(b) - (P.lv || 1)) <= 10)
      .map(b => { const p = alvoXZ(b, Date.now()); return { b, d: Math.hypot(p.x - P.x, p.z - P.z) }; }).sort((a, c) => a.d - c.d).slice(0, 8).map(o => o.b);
  }
  function chamar(i, ocupadas) {
    const b = ROL[i]; if (!b || noGrupo(i)) return;
    if (ocupadas >= MAXG) { log(`👥 O grupo já tem ${MAXG} vagas ocupadas.`, 'bad'); return; }
    grp().push(i); Audio8.sfx('buff'); log(`🤖 <b>${esc(b.nome)}</b> entrou no seu grupo e vai caçar junto com você.`, 'gold');
    setTimeout(() => falar(b, ['bora!', 'partiu caçar 💪', 'tô contigo', 'opa, valeu pelo convite!'][hash(i, Date.now() >> 16) % 4]), 900);
    if (typeof save === 'function') save();
  }
  function dispensar(i) {
    const b = ROL[i]; P.botsGrupo = grp().filter(x => x !== i);
    if (b) log(`🤖 <b>${esc(b.nome)}</b> saiu do grupo.`, 'sys'); if (typeof save === 'function') save();
  }
  // quantos bots do grupo estão juntos para dividir o XP deste monstro
  const pertoDe = m => fora() || P.dead || Math.hypot(m.x - P.x, m.z - P.z) > 45 ? 0 : grp().length;
  const info = i => { const b = ROL[i]; return b && { i, nome: b.nome, lv: nivel(b), cls: b.cls, gender: b.gender, g: b.g, ausente: fora() }; };
  // golpe de verdade do bot do grupo (no monstro) ou do bot com raiva (em você)
  function bater(r) {
    const b = r.b, a = r.alvo; if (!a) return;
    if (a === EU) { if (typeof PvP !== 'undefined' && PvP.golpeDeBot(b.nome, b.i, atkB(b) * rand(0.85, 1.15))) est(b).pink = Date.now() + 60e3; return; }
    if (a.bot !== undefined) { const o = ROL[a.bot]; if (o) { const e = est(o); e.hp -= Math.max(1, Math.round(atkB(b, lvEf(b)) * 0.7 - defB(o) * 0.6)); if (e.hp <= 0) { e.hp = 0; e.morto = Date.now(); log(`🤖 <b>${esc(b.nome)}</b> derrotou <b>${esc(o.nome)}</b>, que atacou você.`, 'gold'); } } return; }
    if (!a.dead && typeof dmgMob === 'function') dmgMob(a, atkB(b, lvEf(b)) * 0.7, Math.random() < 0.1, !!(CLASSES[b.cls] || {}).magic, 0x9fd8ff);
  }
  let acc = 0;
  function update(dt) {
    if (typeof running !== 'undefined' && !running) return;
    const t = Date.now(), perto = [];
    acc += dt;
    if (acc > 0.5) {                                                       // quem deve aparecer
      acc = 0;
      const longe = inTower(P.z) || privado(P.x, P.z);
      if (!longe) for (const b of lista()) { if (noGrupo(b.i)) continue; const e = est(b); if (e.morto && t - e.morto > 3000) continue; const p = alvoXZ(b, t); const d = Math.hypot(p.x - P.x, p.z - P.z); if (d < 60) perto.push([d, b, p]); }
      /* 23/12 (o Rone autorizou decidir): os bots ficam, mas dão lugar a gente de verdade. Cada jogador real perto tira um bot da
         tela, e no modo leve aparece menos ainda */
      const reais = typeof Net !== 'undefined' && Net.peers ? Net.peers().filter(q => Math.hypot(q.x - P.x, q.z - P.z) < 60).length : 0, cabe = Math.max(0, (QUAL.level === 0 ? 4 : CEL ? 6 : 12) - reais);
      perto.sort((a, c) => a[0] - c[0]); const quer = new Set(perto.slice(0, Math.ceil(cabe * 1.4)).map(o => o[1].i));   /* sai só bem depois de entrar: não fica criando e tirando */
      if (!fora()) for (const i of grp()) { quer.add(i); if (!vis.has(i)) voltar(ROL[i], { x: P.x - Math.sin(P.face) * 3, z: P.z - Math.cos(P.face) * 3 }); }   // 👥 o grupo vem junto
      for (const i of [...vis.keys()]) if (!quer.has(i)) tirar(i);
      for (const [, b, p] of perto.slice(0, cabe)) if (!vis.has(b.i)) voltar(b, p);
    }
    EU.x = P.x; EU.z = P.z;
    const safe = typeof PvP !== 'undefined' && PvP.safe ? PvP.safe : () => true;
    const brigando = [...vis.values()].filter(o => o.alvo === EU);         // bots que estão batendo em você
    let gk = 0;
    for (const r of vis.values()) {
      const b = r.b, e = est(b), sou = noGrupo(b.i);
      let p = alvoXZ(b, t);
      if (e.morto) {                                                       // 🗡️ caiu no PvP: fica no chão até sumir
        r.alvo = null; r.g.position.set(r.x, groundY(r.x, r.z), r.z); r.lab.style.display = 'none';
        if (r.L.sprite) r.L.sprite.update(dt, { dead: true, face: r.f }); else if (r.L.model) { r.L.inst.play('Death', { once: true }); r.L.inst.update(dt); }
        continue;
      }
      if (sou) { const a = P.face + Math.PI + (gk++ - (grp().length - 1) / 2) * 0.7; p = { x: P.x + Math.sin(a) * 3.4, z: P.z + Math.cos(a) * 3.4 }; }   // 👥 anda atrás de você
      let tx = p.x, tz = p.z, sit = !!p.sit && !r.alvo;
      // 🗡️ com raiva (você bateu nele) ou caçando PK: vai em você e bate de verdade
      if (!sou && !P.dead && Net.connected && !safe(P.x, P.z) && !safe(r.x, r.z) && Math.hypot(r.x - P.x, r.z - P.z) < 18 && typeof PvP !== 'undefined' && PvP.state() === 'r' && caçaPK(b) && e.raiva < t) { e.raiva = t + 60e3; if (r.alvo !== EU) falar(b, ['PK na área! 🗡️', 'pega o PK!!', 'vermelho aqui, bora'][b.i % 3]); }
      if (!sou && e.raiva > t && !P.dead && Math.hypot(r.x - P.x, r.z - P.z) < 40 && !safe(P.x, P.z)) { r.alvo = EU; tx = P.x; tz = P.z; sit = false; }
      else if (r.alvo === EU) { r.alvo = null; e.raiva = 0; }
      else if (sou) {                                                      // 👥 caça junto: primeiro quem está batendo em você, depois o bicho mais perto de você
        r.cd -= dt;
        const valido = a => a && (a.bot !== undefined ? vis.has(a.bot) && !est(ROL[a.bot]).morto && vis.get(a.bot).alvo === EU : !a.dead && mobs.includes(a) && Math.hypot(a.x - P.x, a.z - P.z) < 14);
        if (!valido(r.alvo)) r.alvo = null;
        if (!r.alvo && r.cd <= 0) {
          r.cd = 0.6; const inim = brigando.find(o => flB(est(o.b)) !== 'w');
          if (inim) r.alvo = { bot: inim.b.i, get x() { return inim.x; }, get z() { return inim.z; } };
          else { let m0 = null, d0 = 12; for (const m of mobs) { if (m.dead || m.isPeer || m.invul || (m.d.facLado && typeof Faccoes !== 'undefined' && Faccoes.lado() === m.d.facLado)) continue; const d = Math.hypot(m.x - P.x, m.z - P.z); if (d < d0) { d0 = d; m0 = m; } } r.alvo = m0; }
        }
        if (r.alvo) { tx = r.alvo.x; tz = r.alvo.z; sit = false; }
      }
      // caça de mentira: chega perto de um bicho e bate (não tira vida)
      else if (!p.cid) {
        r.cd -= dt;
        if (r.alvo && (r.alvo.dead || r.alvo.hp <= 0 || !mobs.includes(r.alvo) || r.cd < -9)) { r.alvo = null; r.cd = 2 + fr(b.i, t >> 12) * 4; }
        if (!r.alvo && r.cd <= 0) {
          let m0 = null, d0 = 16;
          for (const m of mobs) { if (m.dead || m.d.boss || m.d.alfa) continue; const d = Math.hypot(m.x - r.x, m.z - r.z); if (d < d0) { d0 = d; m0 = m; } }
          if (m0) { r.alvo = m0; r.cd = 0; } else r.cd = 3;
        }
        if (r.alvo) { tx = r.alvo.x; tz = r.alvo.z; }
      }
      const dx = tx - r.x, dz = tz - r.z, d = Math.hypot(dx, dz), parar = r.alvo === EU ? 3.1 : r.alvo ? 1.7 : 0.4;
      const moving = d > parar;
      if (d > 40) { r.x = tx; r.z = tz; }                                  // trocou de mapa: aparece lá
      else if (moving) { const v = Math.min(d - parar, (d > 8 ? 6.5 : 4.2) * dt); r.x += dx / d * v; r.z += dz / d * v; r.f = Math.atan2(dx, dz); }
      if (r.alvo && !moving) { r.golpe -= dt; r.f = Math.atan2(dx, dz); if (r.golpe <= 0) { r.golpe = 0.8 + fr(b.i, 'gp') * 0.6; r.k++; r.atkT = 0.3; if (sou || r.alvo === EU) bater(r); } }
      r.atkT = Math.max(0, r.atkT - dt);
      { const px = r.x - P.x, pz = r.z - P.z, pd = Math.hypot(px, pz) || 0.01; if (pd < 3) { r.x = P.x + px / pd * 3; r.z = P.z + pz / pd * 3; } }   /* não fica em cima de você (tampava a câmera) */
      r.g.position.set(r.x, typeof pisoY === 'function' ? pisoY(r.x, r.z) : groundY(r.x, r.z), r.z); r.g.rotation.y = r.f;
      if (r.L.sprite) r.L.sprite.update(dt, { face: r.f, moving, jump: 0, atk: r.atkT / 0.3, dead: false, sit: sit && !moving, gorro: r.chapeu === undefined ? r.chapeu = chapeuDe(r) : r.chapeu });
      else if (r.L.model) {
        const C = CLASSES[r.look.cls] || CLASSES.dancarina;
        let anim = moving ? 'Run' : sit ? 'Interact' : (C.ranged || C.weapon === 'ribbon' ? 'Idle' : 'Idle_Sword'), once = false;
        if (r.atkT > 0) { anim = C.ranged ? 'Gun_Shoot' : (C.weapon === 'club' ? 'Punch_Right' : 'Sword_Slash'); once = true; }
        r.L.inst.play(anim, { once, speed: anim === 'Run' ? 1 : 1.5 }); r.L.inst.update(dt); updateFollow(r.L);
      }
      const sp = toScreen(r.x, r.g.position.y + 2.15, r.z), near = Math.hypot(r.x - P.x, r.z - P.z) < 45;
      r.g.visible = !privado(r.x, r.z) && Math.hypot(r.x - P.x, r.z - P.z) < (TOUCH ? 60 : 120);   /* longe: não desenha (05/12) */
      r.lab.style.display = sp.vis && near && r.g.visible ? 'block' : 'none';
      r.lab.style.transform = `translate(${sp.x | 0}px,${sp.y | 0}px) translate(-50%,-100%)`;
      const ferido = e.hp < hpMax(b), cor = flB(e) === 'p' ? ' style="color:#ff8ad8"' : '';
      const html = `<span${cor}>${sou ? '👥 ' : ''}${b.g ? `<em class="gtag">[${b.g.t}]</em> ` : ''}${esc(b.nome)}</span> <span class="lv">Nv ${nivel(b)}</span><small>${esc(className(b.cls, b.gender))}</small><i><b style="width:${ferido ? Math.max(0, Math.round(e.hp / hpMax(b) * 100)) : r.alvo && !sou ? 70 + (hash(b.i, t >> 13) % 31) : 100}%"></b></i>`;
      if (r.lab.dataset.h !== html) { r.lab.innerHTML = html; r.lab.dataset.h = html; }
      if (r.bubT > 0) {
        r.bubT -= dt; r.bub.classList.remove('hidden');
        const bp = toScreen(r.x, r.g.position.y + 2.7, r.z);
        r.bub.style.display = bp.vis && near ? 'block' : 'none';
        r.bub.style.transform = `translate(${bp.x | 0}px,${bp.y | 0}px) translate(-50%,-100%)`;
      } else r.bub.classList.add('hidden');
    }
    conversa(t);
  }

  // ---------------- chat
  const FRASES = [
    'alguém pra fazer grupo em {mapa}?', 'upei pro {lv}!! 🎉', 'que drop ruim hoje kkkk', 'vendo poção, chama pv', 'boa noite reino', 'alguém sabe onde fica a Mina da Forja?',
    'esse {bicho} tá me matando', 'finalmente consegui o set 😎', 'quem vai no Primeiro Silêncio?', 'bora Templo N3?', 'lag aqui ou só eu?', 'tá cheio de gente em {mapa} hoje',
    'refinei pra +7 e quebrou 😭', 'compro carta, paga bem', 'kkkkkkk', 'alguém da {guilda} on?', 'tô farmando {bicho} faz 1h', 'que música boa dessa região',
    'GG pessoal', 'primeira vez aqui, jogo top', 'como faz pra pegar montaria?', 'saiu o passe novo?', 'quem tá no auto levanta a mão 🙋', 'vou dormir, flw',
    'cheguei!!', 'alguém viu o Verme acordar?', 'a Torre tá difícil no andar 20', 'tô sem poção, socorro', 'o MVP nasceu?', 'quem quer entrar na {guilda}? recrutando',
    'vendo {bicho}… brincadeira kkk', 'que horas é a guerra de guilda?', 'meu pet é o mais bonito', 'alguém troca minério?', 'boa sorte no refino a todos', 'esse jogo vicia demais',
    'peguei carta!!! 🃏', 'morri pro {bicho} de novo', 'bora Catacumbas?', 'tem evento hoje?', 'oi gente', 'até mais tarde galera',
  ];
  const PARABENS = ['PARABÉNS LADY INGRID!!! 🎂🎂', 'feliz aniversário Lady Ingrid 🎉', 'que festa linda na praça de Solmira', 'alguém já pegou o presente do bolo?', '50 anos de lenda!! 👑',
    'parabéns pra você nessa data querida 🎶', 'os fogos tão lindos na praça', 'vida longa à Lady Ingrid!', 'bora todo mundo pra festa em Solmira', 'parabéns Rone, obrigado pelo jogo ❤️'];
  const OI = ['oi {nome}!', 'eae {nome} 👋', 'salve {nome}', 'olá! bem-vinda(o)', 'oi oi', 'opa {nome}, bora caçar?', 'fala {nome}!', 'boa! tudo certo?'];
  function preencher(f, b) {
    const p = base(b, Date.now()), bicho = p.mapa && MOBDEF[p.mapa.type] ? MOBDEF[p.mapa.type].name : 'Larva da Essência';
    const zona = p.mapa && typeof zoneOf === 'function' && ZONES[zoneOf((p.mapa.a[0] + p.mapa.a[1]) / 2, (p.mapa.a[2] + p.mapa.a[3]) / 2)];
    return f.replace('{mapa}', zona ? zona.name : 'Campos Dourados').replace('{lv}', nivel(b) + 1).replace('{bicho}', bicho)
      .replace('{guilda}', b.g ? b.g.n : pega(GUILDAS, b.i).n).replace('{nome}', typeof P !== 'undefined' ? P.name : '');
  }
  function falar(b, txt) {
    if (typeof chatMsg !== 'function') return;
    chatMsg(`🌍 <b>${b.g ? `[${b.g.t}] ` : ''}${esc(b.nome)}</b>: ${esc(txt)}`, 'chat');
    const r = vis.get(b.i); if (r) { r.bub.textContent = txt; r.bubT = 6; }
  }
  let ultSlot = 0;
  function conversa(t) {
    const slot = Math.floor(t / 11000); if (slot === ultSlot) return;
    const novo = ultSlot !== 0; ultSlot = slot; if (!novo) return;          // ao entrar não despeja mensagens antigas
    const L = lista(); if (!L.length || hash(slot, 'fala') % 100 > 25 + L.length * 0.5) return;
    const b = L[hash(slot, 'quem') % L.length];
    const festa = typeof Aniversario !== 'undefined' && Aniversario.hoje() && hash(slot, 'an') % 3 !== 0;   /* dia 14/12: parabéns para a Lady Ingrid */
    falar(b, festa ? PARABENS[hash(slot, 'pb') % PARABENS.length] : preencher(FRASES[hash(slot, 'fr') % FRASES.length], b));
  }
  // responde quando você cumprimenta no chat do mundo
  function ouviu(txt, canal) {
    if (canal && canal !== 'mundo') return;
    if (!/\b(oi+|ol[áa]|eae|eai|salve|bom dia|boa tarde|boa noite|opa|hey)\b/i.test(String(txt))) return;
    const L = lista().slice().sort(() => Math.random() - 0.5), q = 1 + (Math.random() < 0.5);
    L.slice(0, q).forEach((b, k) => setTimeout(() => falar(b, preencher(OI[(Math.random() * OI.length) | 0], b)), 1800 + k * 2200 + Math.random() * 1500));
  }

  // ---------------- recordes: entram depois dos jogadores de verdade
  const BASE_T = { minas: 330, cripta: 360, templo: 780, torre: 2100, abismo: 3600 }, BASE_D = { minas: 90000, cripta: 120000, templo: 260000, torre: 900000, abismo: 2400000 };
  function ranking(cat, r) {
    if (!BASE_T[cat]) return r;
    r = r ? { ...r, tempo: [...(r.tempo || [])], dano: [...(r.dano || [])] } : { tempo: [], dano: [] };
    const sem = Math.floor((Date.now() - DIA0) / (7 * 864e5)), pool = ROL.filter(b => nivel(b) >= 25);
    const nomes = new Set([...r.tempo, ...r.dano].map(o => String(o.nome || '').toLowerCase()));
    let t = r.tempo.length ? r.tempo[r.tempo.length - 1].tempo : BASE_T[cat], d = r.dano.length ? r.dano[r.dano.length - 1].dano : BASE_D[cat];
    for (let k = 0; r.tempo.length < 10 && k < 40; k++) { const b = pool[hash(cat, sem, k, 't') % pool.length]; if (nomes.has(b.nome.toLowerCase())) continue; nomes.add(b.nome.toLowerCase()); t = t * (1.04 + fr(cat, k, 'tt') * 0.12); r.tempo.push({ nome: b.nome, tempo: Math.round(t) }); }
    for (let k = 0; r.dano.length < 10 && k < 40; k++) { const b = pool[hash(cat, sem, k, 'd') % pool.length]; if (r.dano.some(o => o.nome === b.nome)) continue; d = d * (0.8 + fr(cat, k, 'dd') * 0.15); r.dano.push({ nome: b.nome, dano: Math.round(d) }); }
    return r;
  }

  // liga no jogo sem mexer no resto: o laço do Net e o chat chamam os bots
  function ligar() {
    if (typeof Net === 'undefined' || Net._bots) return; Net._bots = 1;
    const u = Net.update; Net.update = dt => { u(dt); try { update(dt); } catch (e) { console.warn('bots', e); } };
    const s = Net.say; Net.say = (txt, canal) => { s(txt, canal); try { ouviu(txt, canal); } catch (e) { } };
  }
  ligar();
  return { get n() { return lista().length; }, lista, ranking, ouviu, GUILDAS, _vis: vis, alvosPvP, levar,
    grupo: { ids: grp, info, candidatos, chamar, dispensar, perto: pertoDe, MAX: MAXG } };
})();
