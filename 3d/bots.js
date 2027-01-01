// =====================================================================
//  🤖 Bots: só para completar o grupo numa masmorra (31/12). O Rone: "Tira os bots do jogo só deixa bot assim no grup tipo não tem bot
//  jogando mas quando vc vai entrar em uma dg que tem que ter grupo vc pode adicionar bots pra ir com vc".
//   - No mundo não existe mais bot: nem no mapa, nem no chat, nem no contador de on-line, nem nos recordes, nem no PvP.
//   - Na janela do grupo (grupo.js) dá para chamar até completar 6. Fora da masmorra eles só esperam na lista.
//   - Entrou em grupo na Mina da Forja, na Cripta das Cartas, no Templo do Eco Selado ou numa Fenda: eles entram junto, lutam, apanham no
//     lugar da pessoa, ajudam nos enigmas de grupo do Templo (postos(), templo.js) e saem com ela.
//   - Cada um conta como uma pessoa na força dos monstros e na divisão do XP. O saque continua sendo só o das pessoas de verdade: a masmorra
//     multiplica os itens por gente, não por bot (minas.js, multDrops), senão ir com cinco bots daria seis partes para um só.
//   - Batem perto do que a própria pessoa bate (mede()): quem está forte tem bots fortes, quem está parado não limpa a masmorra só com eles.
//   - São de quem começou a corrida, que manda o lugar deles na presença (bt): os amigos veem e contam os mesmos.
//  Nomes inventados pelo jogo (não são do livro). Os heróis são os seis de sempre.
// =====================================================================
'use strict';
const Bots = (() => {
  // ---------------- a lista (a mesma em todos os aparelhos: na presença só vai o número)
  const hash = (...a) => { let h = 2166136261; for (const c of a.join('|')) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); return (h ^ (h >>> 15)) >>> 0; };
  const pega = (l, ...a) => l[hash(...a) % l.length];
  const A = ['Kai', 'Lumi', 'Draven', 'Nyx', 'Thal', 'Mira', 'Zeph', 'Rui', 'Bia', 'Tora', 'Vex', 'Lyx', 'Aru', 'Sol', 'Iza', 'Kael', 'Rin', 'Duda', 'Gabs', 'Juh',
    'Naty', 'Leo', 'Theo', 'Malu', 'Caio', 'Rafa', 'Pedrão', 'Lucca', 'Yuki', 'Akira', 'Selene', 'Ravena', 'Tita', 'Zara', 'Nico', 'Vini', 'Lari', 'Mel', 'Dante',
    'Hana', 'Ayla', 'Brisa', 'Faísca', 'Ícaro', 'Jade', 'Kira', 'Orion', 'Pipoca', 'Rúbia', 'Tainá', 'Ursa', 'Valk', 'Yago', 'Zoe', 'Aurora', 'Benny', 'Cora'];
  const RAROS = ['Tiozão do Pão', 'Senhor das Larvas', 'Vovó Pancadaria', 'Princesa Faísca', 'Lady Moranga', 'Sir Boletinho', 'Zé da Forja', 'Dona Encrenca', 'Capitão Bigode'];
  const N = 36, MAXG = 6, ROL = [];
  (() => { const usados = new Set(); for (let i = 0; i < N; i++) { let nome = i % 7 === 3 ? RAROS[(i / 7 | 0) % RAROS.length] : pega(A, i, 'n'), k = 0; while (usados.has(nome)) nome = pega(A, i, 'n', ++k); usados.add(nome);
    ROL.push({ i, nome, cls: HEROES[i % HEROES.length], gender: ['kravenox', 'thornox'].includes(HEROES[i % HEROES.length]) ? 'm' : 'f', off: -4 + hash(i, 'nv') % 8 }); } })();
  const nivel = b => Math.max(1, Math.min(300, (P.lv || 1) + b.off));
  const faseDe = lv => typeof Degraus !== 'undefined' ? Degraus.NV.filter(n => n <= lv).length - 1 : 0;   /* a forma do herói nesse nível */
  function chapeuDe(i, lv) { if (typeof Chapeus === 'undefined' || typeof Vida === 'undefined' || hash(i, 'chp') % 10 > 5) return null; const L = Chapeus.lista().filter(id => Chapeus.tem3d(id) && !ITEMS[id].cls && !ITEMS[id].desafio && Vida.nivelItem(id) <= lv); return L.length ? L[hash(i, 'ch2') % L.length] : null; }
  const esc = t => String(t || '').replace(/[<>&"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c]));

  // ---------------- quem está no grupo (guardado no personagem)
  const ids = () => (P.botsGrupo = Array.isArray(P.botsGrupo) ? [...new Set(P.botsGrupo.filter(i => ROL[i]))].slice(0, MAXG - 1) : []);
  const info = i => { const b = ROL[i]; if (!b) return null; const v = vis.get('eu' + i), lv = v ? v.lv : nivel(b); return { i, nome: b.nome, lv, cls: b.cls, gender: b.gender, fase: faseDe(lv), gorro: chapeuDe(i, lv), hp: v ? Math.max(0, Math.round(v.hp / hpMax() * 100)) : 100, dentro: !!S.zona }; };
  /* os candidatos: um de cada herói primeiro, trocando a cada dia */
  function candidatos(n = 6) { const ja = new Set(ids()), dia = Math.floor(Date.now() / 864e5), L = ROL.filter(b => !ja.has(b.i)).sort((a, b) => hash(a.i, dia) - hash(b.i, dia)), out = [], cl = new Set(); for (const b of L) if (!cl.has(b.cls)) { cl.add(b.cls); out.push(b); } for (const b of L) if (!out.includes(b)) out.push(b); return out.slice(0, n).map(b => info(b.i)); }
  const grava = () => { try { save(); } catch (e) { } };
  function chamar(i, ocupadas) {
    if (!ROL[i] || ids().includes(i)) return false;
    if (S.zona) { log('🤖 Dentro da masmorra não dá para chamar bot: chame antes de entrar.', 'bad'); return false; }
    if (ocupadas >= MAXG) { log(`👥 O grupo já tem ${MAXG} vagas ocupadas.`, 'bad'); return false; }
    ids().push(i); P.botsGrupo = [...P.botsGrupo]; grava(); return true;
  }
  function dispensar(i) { P.botsGrupo = ids().filter(x => x !== i); const v = vis.get('eu' + i); if (v) tirar(v); grava(); }

  // ---------------- dentro da masmorra
  const S = { zona: null, sumiu: 0 }, vis = new Map();   /* vis: 'eu3' = meu bot 3; '<peer>:3' = o bot 3 de um amigo */
  const ondeEstou = () => { if (!inTower(P.z)) return null; const f = floorAt(P.x, P.z); return !f ? null : f.templo ? 'eco' : f.zona || null; };
  const hpMax = () => Math.max(60, stats.maxHp());
  const lugarPerto = (x, z) => { for (let k = 0; k < 14; k++) { const a = Math.random() * TAU, r = 1.6 + Math.random() * 1.8, X = x + Math.sin(a) * r, Z = z + Math.cos(a) * r; if (!blocked(X, Z, .5)) return { x: X, z: Z }; } return { x, z }; };
  function criar(k, b, lv, x, z, dono) {
    const g = new THREE.Group(); scene.add(g); const fase = faseDe(lv), look = { race: 'humano', cls: b.cls, gender: b.gender, hair: 0, skin: 0, fase }, L = buildAvatar(g, look);
    const lab = document.createElement('div'); lab.className = 'alabel plabel bot'; $('labels').appendChild(lab);
    const r = { k, b, i: b.i, lv, fase, dono, g, L, lab, x, z, f: 0, seq: 0, atkT: 0, golpe: .4 + Math.random() * .6, hp: hpMax(), caiu: 0, alvo: null, cd: 0, preso: 0, chapeu: chapeuDe(b.i, lv) }; vis.set(k, r); return r;
  }
  function tirar(r) { vis.delete(r.k); if (r.L && r.L.sprite && r.L.sprite.dispose) r.L.sprite.dispose(); scene.remove(r.g); r.lab.remove(); }
  /* chamado pela masmorra quando a corrida em grupo começa */
  function entra(zona, max = MAXG - 1) { sai(); const E = ids().slice(0, Math.max(0, max)); if (!E.length) return; S.zona = zona; S.sumiu = 0; M.dps = 0; M.v = 0; for (const i of E) { const q = lugarPerto(P.x, P.z); criar('eu' + i, ROL[i], nivel(ROL[i]), q.x, q.z, null).f = P.face; } const n = E.length; log(`🤖 ${n > 1 ? `Os <b>${n} bots</b> do grupo entraram` : `<b>${esc(ROL[E[0]].nome)}</b> entrou`} com você.`, 'gold'); }
  function sai() { S.zona = null; for (const r of [...vis.values()]) if (!r.dono) tirar(r); }

  // ---------------- a força deles: perto do que a pessoa bate, com um mínimo pelo tamanho do monstro
  const M = { v: 0, dps: 0, t: 0, ult: -99 };
  const mede = d => { if (!S.zona) return; M.v += d; M.ult = time; };
  function conta(dt) { if ((M.t += dt) < 1) return; if (time - M.ult < 4) M.dps += (M.v / M.t - M.dps) * (M.dps ? .12 : 1); M.v = 0; M.t = 0; }
  const nRun = m => { const p = String(m.nid || '').split(':'), n = p[1] === 'cata' ? +p[4] : +p[5]; return n > 1 ? (1 + .8 * (n - 1)) * 1.3 : 1; };
  const porSegundo = m => Math.max(m.maxHp / nRun(m) / (m.d.mini || m.d.boss ? 110 : 11), M.dps * .8);
  function golpeia(r) {
    const m = r.alvo, C = CLASSES[r.b.cls] || {}, d = porSegundo(m) * r.ritmo * rand(.85, 1.15), cor = C.colors ? C.colors.accent : 0xffffff; r.seq++; r.atkT = .3;
    const bate = () => { if (!m.dead && !m.invul && typeof dmgAjudante === 'function') dmgAjudante(m, d, cor); };
    if (C.ranged && typeof VFX !== 'undefined') VFX.basic(C, new THREE.Vector3(r.x + Math.sin(r.f) * .4, r.g.position.y + 1.1, r.z + Math.cos(r.f) * .4), m, bate); else { bate(); if (C.hitFx === 'garra' && typeof clawFx === 'function') clawFx(m); }
  }
  /* o monstro comum divide a atenção entre a pessoa e os bots, como faria com um grupo de gente (updateMob, game3d.js) */
  function alvoDe(m) {
    if (!S.zona || m.d.mini || m.d.boss || !(m.masm || m.templo)) return null;
    if (!(m.ajT > time) || m.aj && (m.aj.caiu || !vis.has(m.aj.k))) { m.ajT = time + 3 + Math.random() * 3; let q = null, d0 = Math.hypot(P.x - m.x, P.z - m.z) * (.7 + Math.random() * .6) - (P.dead ? -99 : 1); for (const r of vis.values()) { if (r.dono || r.caiu) continue; const d = Math.hypot(r.x - m.x, r.z - m.z) * (.7 + Math.random() * .6); if (d < d0) { d0 = d; q = r; } } m.aj = q; }
    return m.aj || null;
  }
  function apanha(r, m) {   /* apanha menos da metade e se recupera 3% por segundo: gente bebe poção, eles não */
    if (r.caiu) return; const b = m.d.atk * rand(.85, 1.15), d = Math.min(hpMax() * .12, Math.max(1, Math.max(b - stats.def(), b * .4) * stats.casca() * .45)); r.hp -= d; r.dor = .15; floater(r.x, r.g.position.y + 1.9, r.z, Math.round(d), 'hurt');
    if (r.hp <= 0) { r.hp = 0; r.caiu = time + 12; r.alvo = null; log(`🤖 <b>${esc(r.b.nome)}</b> caiu. Levanta em 12 segundos.`, 'sys'); }
  }
  // ---------------- o que cada um faz
  const serve = m => !m.dead && !m.isPeer && !m.invul && !m.morrendo && !m.d.objeto && (m.masm === S.zona || m.templo && S.zona === 'eco');
  function pensa(r, n, dt, posto) {
    const C = CLASSES[r.b.cls] || {}; r.ritmo = r.ritmo || .85 + (hash(r.i, 'rt') % 40) / 100; let tx, tz, para = .5;
    if (r.caiu) { if (time < r.caiu) return false; r.caiu = 0; r.hp = Math.round(hpMax() * .6); }
    if (time - (r.dorT || 0) > 1) { r.dorT = time; if (r.hp < hpMax()) r.hp = Math.min(hpMax(), r.hp + hpMax() * .03); }
    if (posto) { r.alvo = null; tx = posto.x; tz = posto.z; para = .35; }
    else {
      if (r.alvo && !serve(r.alvo)) r.alvo = null;
      if ((r.cd -= dt) <= 0) { r.cd = 1.2 + Math.random(); let q = null, d0 = 45; for (const m of mobs) { if (!serve(m)) continue; let d = Math.hypot(m.x - r.x, m.z - r.z) + (m === r.alvo ? -4 : 0); for (const o of vis.values()) if (o !== r && o.alvo === m) d += 3; if (d < d0) { d0 = d; q = m; } } r.alvo = q; }
      if (r.alvo) { tx = r.alvo.x; tz = r.alvo.z; para = (C.ranged ? 7 : 1.7) + (r.alvo.d.rad || 0); }
      else { const a = P.face + Math.PI + (n - (ids().length - 1) / 2) * .75; tx = P.x + Math.sin(a) * 2.8; tz = P.z + Math.cos(a) * 2.8; }
    }
    if (Math.hypot(P.x - r.x, P.z - r.z) > 48) { const q = lugarPerto(P.x, P.z); r.x = q.x; r.z = q.z; r.preso = 0; return false; }   /* mudou de sala */
    const dx = tx - r.x, dz = tz - r.z, d = Math.hypot(dx, dz), anda = d > para + (r.mv ? 0 : .35);
    if (anda) {
      r.f = Math.atan2(dx, dz); const v = Math.min(d - para + .05, 6.4 * dt); let andou = false;
      for (const k of [0, .7, -.7, 1.4, -1.4]) { const a = r.f + k, X = r.x + Math.sin(a) * v, Z = r.z + Math.cos(a) * v; if (!blocked(X, Z, .4)) { r.x = X; r.z = Z; andou = k === 0; break; } }
      if (andou) r.preso = 0; else if ((r.preso += dt) > 1.6) { r.preso = 0; const q = lugarPerto(tx - dx / d * para, tz - dz / d * para); r.x = q.x; r.z = q.z; }
    } else if (r.alvo) { r.f = Math.atan2(dx, dz); if ((r.golpe -= dt) <= 0) { r.golpe = r.ritmo; golpeia(r); } }
    { const px = r.x - P.x, pz = r.z - P.z, pd = Math.hypot(px, pz) || .01; if (pd < 1.1 && !posto) { const X = P.x + px / pd * 1.1, Z = P.z + pz / pd * 1.1; if (!blocked(X, Z, .4)) { r.x = X; r.z = Z; } } }
    return anda;
  }
  function desenha(r, mv, dt) {
    r.mv = mv; r.atkT = Math.max(0, r.atkT - dt); r.dor = Math.max(0, (r.dor || 0) - dt); r.g.position.set(r.x, typeof pisoY === 'function' ? pisoY(r.x, r.z) : groundY(r.x, r.z), r.z); r.g.rotation.y = r.f;
    if (r.L.sprite) { r.L.sprite.amigo = true; r.L.sprite.update(dt, { face: r.f, moving: mv, jump: 0, atk: r.atkT / .3, dead: !!r.caiu, sit: false, flash: r.dor > 0, gorro: r.chapeu }); }
    const sp = toScreen(r.x, r.g.position.y + 2.15, r.z); r.lab.style.display = sp.vis ? 'block' : 'none'; if (!sp.vis) return; r.lab.style.transform = `translate(${sp.x | 0}px,${sp.y | 0}px) translate(-50%,-100%)`;
    const pct = r.dono ? r.hp : Math.max(0, Math.round(r.hp / hpMax() * 100)), h = `<span>${esc(r.b.nome)}</span> <span class="lv">Nv ${r.lv}</span><small>Bot · ${esc(className(r.b.cls, r.b.gender))}</small><i><b style="width:${pct}%"></b></i>`; if (r.lab._h !== h) r.lab.innerHTML = r.lab._h = h;
  }
  let foraT = 0;
  function update(dt) {
    if (typeof running !== 'undefined' && !running) return; const z = ondeEstou();
    if (S.zona) {
      if (z !== S.zona) { if ((S.sumiu += dt) > 1.2) sai(); } else {
        S.sumiu = 0; conta(dt); const L = [...vis.values()].filter(r => !r.dono), po = S.zona === 'eco' && typeof Templo !== 'undefined' && Templo.postos ? Templo.postos(L) : null;
        L.forEach((r, n) => desenha(r, pensa(r, n, dt, po ? po[n] : null), dt));
      }
    }
    /* os bots dos amigos que estão na mesma masmorra */
    if ((foraT -= dt) <= 0) { foraT = .15; const vivos = new Set(); if (z && P.grupo) for (const q of Net.peers()) { const bt = q.s && q.s.bt; if (!Array.isArray(bt) || q.s.gp !== P.grupo || Math.hypot(q.x - P.x, q.z - P.z) > 120) continue; for (const [i, lv, x, zz, f, k, hp] of bt.slice(0, 5)) { if (!ROL[i] || typeof x !== 'number' || Math.hypot(x - P.x, zz - P.z) > 60) continue; const c = q.peer + ':' + i; vivos.add(c); const r = vis.get(c) || criar(c, ROL[i], Math.max(1, Math.min(300, lv | 0)), x, zz, q.peer); r.tx = x; r.tz = zz; r.tf = f; if (k !== r.seq) { r.seq = k; r.atkT = .3; } r.hp = hp | 0; r.caiu = hp > 0 ? 0 : 1; } } for (const [c, r] of vis) if (r.dono && !vivos.has(c)) tirar(r); }
    for (const r of vis.values()) if (r.dono) { const d = segueSuave(r, r.tx, r.tz, dt); r.f = r.tf; desenha(r, d > .06, dt); }
  }
  // ---------------- o que os outros perguntam
  const pos = () => [...vis.values()].filter(r => !r.caiu).map(r => ({ x: r.x, z: r.z, s: {}, bot: true }));
  /* quantos bots dividem o XP deste monstro (os meus e os do amigo que começou a corrida) */
  const pertoDe = m => vis.size && (m.masm || m.templo) ? vis.size : 0;
  const pres = () => { if (!S.zona) return {}; return { bt: [...vis.values()].filter(r => !r.dono).map(r => [r.i, r.lv, +r.x.toFixed(1), +r.z.toFixed(1), +r.f.toFixed(1), r.seq, Math.max(0, Math.round(r.hp / hpMax() * 100))]) }; };

  if (typeof Net !== 'undefined' && !Net._bots) { Net._bots = 1; const u = Net.update; Net.update = dt => { u(dt); try { update(dt); } catch (e) { console.warn('bots', e); } }; }
  return { MAX: MAXG, ids, info, candidatos, chamar, dispensar, entra, sai, mede, alvoDe, apanha, pos, perto: pertoDe, pres, get dentro() { return !!S.zona; }, vivos: () => S.zona ? [...vis.values()].filter(r => !r.dono && r.hp > 0).length : 0, _vis: vis, _S: S, _M: M };
})();
