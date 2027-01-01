// =====================================================================
//  Multiplayer: o jogo é todo on-line. Conecta ao servidor do MMO na
//  Cloudflare (servidor/ → kravenox-mmo.kravenox.workers.dev) com a conta
//  do jogador. Cada um publica o próprio estado e todos veem todos; os
//  monstros compartilhados chegam pelas mesmas mensagens (partilha.js).
//  Sem conexão, o jogo pausa e mostra "Reconectando…".
// =====================================================================
'use strict';
const SERVIDOR_MMO = (typeof Nuvem !== 'undefined' ? Nuvem.WS : 'wss://kravenox-mmo.kravenox.workers.dev') + '/mundo/reino';
// sala por WebSocket com a mesma cara da sala do Claude: presence() e onPeers()
function salaServidor(url, aoMsg) {
  let ws = null, me = null, cb = null, pend = null, espera = 1000, aberta = false, falhas = 0, parado = false, ouvi = 0, vez = 0;   /* ouvi: a última vez que o servidor falou */
  const uso = { in: 0, out: 0, t0: Date.now() };           // dados de internet desta sessão (bytes)
  const mandar = t => { try { ws.send(t); uso.out += t.length + 6; return true; } catch (e) { return false; } };
  const peers = new Map();
  const emit = (joined = [], left = []) => {
    if (!cb) return;
    const list = [...peers.entries()].map(([peer, s]) => ({ peer, isMe: false, sameTab: false, presence: s }));
    if (me) list.push({ peer: me, isMe: true, sameTab: true, presence: null });
    cb({ peers: list, joined, left });
  };
  function conectar() {
    clearTimeout(vez); if (parado) return;
    const tk = typeof Nuvem !== 'undefined' && Nuvem.token ? (url.includes('?') ? '&' : '?') + 'token=' + Nuvem.token : '';
    let este; try { este = ws = new WebSocket(url + tk); } catch (e) { vez = setTimeout(conectar, espera = Math.min(espera * 2, 30000)); return; }
    const velha = () => ws !== este;                                   // uma conexão antiga minha (a internet caiu e o jogo já abriu outra): os avisos dela não valem
    ws.onopen = () => { if (velha()) return; ouvi = Date.now(); aberta = true; espera = 1000; falhas = 0; if (pend) mandar(JSON.stringify({ t: 'p', s: pend })); };
    // os nomes de personagem são únicos: alguém com o meu nome é uma conexão velha minha (o fantasma de mim mesmo)
    const souEu = s => !!(s && typeof P !== 'undefined' && P.name && s.n === P.name);
    ws.onmessage = e => {
      if (velha()) return; ouvi = Date.now();
      if (typeof tickFundo === 'function') try { tickFundo(); } catch (er) { }   // janela em segundo plano: cada mensagem do servidor também move o jogo
      uso.in += (e.data.length || 0) + 4;
      if (e.data === 'pong') return;
      let m; try { m = JSON.parse(e.data); } catch (_) { return; }
      if (m.t === 'eu') { me = m.peer; emit(); }
      else if (m.t === 'todos') { const velhos = [...peers.keys()]; peers.clear(); for (const p of m.peers || []) if (!souEu(p.s)) peers.set(p.peer, p.s); emit([], velhos.filter(k => !peers.has(k)).map(peer => ({ peer }))); }
      else if (m.t === 'p') { if (souEu(m.s)) return; const novo = !peers.has(m.peer); peers.set(m.peer, m.s); emit(novo ? [{ peer: m.peer, presence: m.s, sameTab: false }] : []); }
      else if (m.t === 'saiu') { if (peers.delete(m.peer)) emit([], [{ peer: m.peer }]); }
      else if (m.t === 'erro' && typeof log === 'function') log('🌐 ' + String(m.msg).slice(0, 120), 'sys');
      if (aoMsg) aoMsg(m);                                                      // monstros compartilhados e o resto
    };
    ws.onclose = async ev => {
      if (velha()) return;
      const eraAberta = aberta; caiu();
      if (ev && ev.code === 4001) { parado = true; if (typeof Net !== 'undefined') Net.fora('Sua conta entrou em outro aparelho.'); return; }
      if (!eraAberta && ++falhas >= 3 && typeof Nuvem !== 'undefined') { const ok = await Nuvem.valida(); if (ok === false) { parado = true; Nuvem.avisoLogin(); return; } }
      if (velha()) return; clearTimeout(vez); vez = setTimeout(conectar, espera); espera = Math.min(espera * 2, 15000);        // cai a internet: tenta de novo, cada vez esperando mais
    };
    ws.onerror = () => { };
  }
  function caiu() { aberta = false; const left = [...peers.keys()].map(peer => ({ peer })); peers.clear(); me = null; emit([], left); if (aoMsg) aoMsg({ t: 'caiu' }); }
  /* 31/12: a conexão que morreu calada (ligação, celular dormindo, Wi-Fi que virou 4G) parece aberta, mas ninguém responde. Larga e abre outra na hora */
  function troca() { if (parado) return; const v = ws; if (aberta) caiu(); espera = 1000; falhas = 0; conectar(); try { if (v && v !== ws) v.close(); } catch (e) { } }
  function acorda(fora) {
    if (parado) return; if (!aberta) return troca(); if (fora < 4000) return;
    const t = Date.now(), w = ws; mandar('ping'); setTimeout(() => { if (ws === w && ouvi < t && !document.hidden) troca(); }, 2500);
  }
  conectar();
  setInterval(() => { if (!aberta) return; mandar('{"t":"hb"}'); if (document.hidden) return; const q = Date.now() - ouvi; if (q > 26000) troca(); else if (q > 12000) mandar('ping'); }, 5000);   // "ainda estou aqui" (mantém o mundo acordado)
  return {
    servidor: true, acorda, get aberta() { return aberta; },
    presence(s) { pend = s; if (aberta) mandar(JSON.stringify({ t: 'p', s })); return Promise.resolve(); },
    send(o) { return aberta ? mandar(JSON.stringify(o)) : false; }, uso,
    onPeers(f) { cb = f; emit(); },
  };
}
const Net = (() => {
  let room = null, sendT = 0, lastSent = '', online = 1, myPeer = null;
  const remotes = new Map();   // peer -> jogador remoto
  const economia = () => { try { return localStorage.getItem('reino-economia') === '1'; } catch (e) { return false; } };
  const handlers = {};          // tipo de mensagem -> função (partilha.js)
  let semNet = 0, foraMsg = '';
  const seenSay = new Map();

  async function init() {
    room = salaServidor(SERVIDOR_MMO, m => { const f = handlers[m.t]; if (f) try { f(m); } catch (e) { console.error(e); } });
    room.onPeers(ch => {
      for (const p of ch.left) drop(p.peer);
      online = ch.peers.length || 1;
      for (const p of ch.peers) if (p.isMe && p.sameTab) myPeer = p.peer;
      for (const p of ch.peers) if (!p.isMe || !p.sameTab) upsert(p);
      updateBadge();
      for (const p of ch.joined) if (!p.sameTab && p.presence && p.presence.n) log(`👋 <b>${esc(p.presence.n)}</b> entrou no mundo.`, 'item');
    }, () => { room = null; updateBadge(); });
    updateBadge();
  }
  const esc = t => String(t || '').replace(/[<>&"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c])).slice(0, 80);

  // ---------------- jogadores remotos
  const solto = r => { try { if (r.L && r.L.sprite && r.L.sprite.dispose) r.L.sprite.dispose(); } catch (e) { } };   /* 31/12: quem saía ou mudava de forma deixava a pintura do boneco presa na memória */
  function upsert(p) {
    if (p.sameTab) return;
    const s = p.presence || {};
    if (!s.n || typeof s.x !== 'number') return;
    let r = remotes.get(p.peer);
    const lookKey = JSON.stringify(s.look || {});
    if (!r || r.lookKey !== lookKey) {
      if (r) { solto(r); scene.remove(r.g); if (r._dour) scene.remove(r._dour.m); r.lab.remove(); r.bub.remove(); }
      const g = new THREE.Group(); scene.add(g);
      const look = { race: 'humano', cls: 'dancarina', gender: 'f', hair: 0, skin: 0, ...(s.look || {}) };
      if (!RACES[look.race]) look.race = 'humano';
      if (!CLASSES[look.cls]) look.cls = OLD_TO_HERO[look.cls] || 'kravenox';
      const L2 = buildAvatar(g, look);
      const lab = document.createElement('div'); lab.className = 'alabel plabel'; lab.dataset.peer = p.peer; $('labels').appendChild(lab);   // tocar no nome abre o menu do jogador (jogadores.js)
      const bub = document.createElement('div'); bub.className = 'bubble hidden'; $('labels').appendChild(bub);
      r = { g, L: L2, look, lookKey, lab, bub, x: s.x, z: s.z, y: s.y || 0, f: s.f || 0, k: s.k || 0 };
      remotes.set(p.peer, r);
    }
    r.s = s; r.tx = s.x; r.tz = s.z; r.ty = s.y || 0; r.tf = s.f || 0;
    if (s.say && s.say.at && seenSay.get(p.peer) !== s.say.at) {
      seenSay.set(p.peer, s.say.at);
      const daGuilda = !!s.say.g;                                            // mensagem só para a guilda (ou só para o grupo): os outros não veem
      if (Date.now() - s.say.at < 15000 && (!daGuilda || (typeof Guilda !== 'undefined' && Guilda.minha() === s.say.g))) {
        if (daGuilda) chatMsg(`🛡️ <b>[Guilda] ${esc(s.n)}</b>: ${esc(s.say.t)}`, 'guild');
        else if (s.say.gp) { if (s.say.gp === P.grupo) chatMsg(`👥 <b>[Grupo] ${esc(s.n)}</b>: ${esc(s.say.t)}`, 'grupo'); }
        else { chatMsg(`🌍 <b>${esc(s.n)}</b>: ${esc(s.say.t)}`, 'chat'); r.bub.textContent = semTokens(s.say.t).slice(0, 80); r.bubT = 6; }
      }
    }
  }
  function drop(peer) {
    const r = remotes.get(peer); if (!r) return;
    if (r.s && r.s.n) log(`<b>${esc(r.s.n)}</b> saiu do mundo.`, 'sys');
    solto(r); scene.remove(r.g); if (r._dour) scene.remove(r._dour.m); r.lab.remove(); r.bub.remove(); remotes.delete(peer);
  }
  function updateBadge() {
    const el = $('online'); if (!el) return;
    if (!room) { el.textContent = '👤 Solo'; el.title = 'Jogando sozinho'; return; }
    if (room.servidor && !room.aberta) { el.textContent = '🌐 Conectando…'; el.title = 'Ligando ao servidor do Reino'; return; }
    el.textContent = `👥 ${Math.max(1, remotes.size + 1)} online`;   /* 31/12: só gente de verdade */
  }

  // ---------------- sem conexão: pausa o jogo com um aviso
  function pausaTela(on, msg) {
    let el = $('netpausa');
    if (!on) { if (el) el.remove(); return; }
    if (!el) { el = document.createElement('div'); el.id = 'netpausa'; document.body.appendChild(el); }
    const h = msg || '🌐 Sem conexão com o Reino. Reconectando…<small>O jogo continua de onde parou assim que a internet voltar.</small>';
    if (el.dataset.h !== h) { el.innerHTML = h; el.dataset.h = h; }
  }
  function fora(msg) {
    foraMsg = msg; if (window.Volta) { Volta.marca(); var volto = localStorage.getItem('reino-volta'); Volta.esquece(); } if (typeof Nuvem !== 'undefined') Nuvem.parar();
    pausaTela(true, `🔌 ${esc(msg)}<small>Pode ser outra aba, o atalho da Tela de Início ou outro celular com o seu usuário.</small><button id="volta-aqui" class="volta-aqui">▶️ Continuar jogando aqui</button>`);
    setTimeout(() => { const b = document.getElementById('volta-aqui'); if (b) b.addEventListener('pointerdown', e => { e.stopPropagation(); try { save(); if (volto) localStorage.setItem('reino-volta', volto); } catch (er) { } (window.recarregar || (() => location.reload()))(); }); }, 50);
  }
  // ---------------- laço
  function update(dt) {
    if (!room) return;
    if (room.servidor) {                                         // pausa depois de 2,5 s sem conexão (ou até a 1ª conexão)
      semNet = room.aberta ? 0 : semNet + dt;
      if (!foraMsg) pausaTela(!room.aberta && (semNet > 2.5 || !Net.jaConectou));
      if (room.aberta) Net.jaConectou = true;
    }
    // publica o próprio estado ~10x/s
    sendT -= dt;
    if (sendT <= 0) {
      sendT = economia() ? 0.3 : room.servidor ? 0.15 : 0.1;   // ~7x/s (no modo Economia de dados, ~3x/s)
      const st = P.dead ? 'd' : P.dashT > 0 ? 'r' : P.moving ? 'm' : P.sit ? 's' : 'i';
      const pres = {
        n: P.name, lv: P.lv, x: +P.x.toFixed(2), z: +P.z.toFixed(2), y: +P.y.toFixed(2), f: +P.face.toFixed(2), st, k: P.atkSeq || 0,
        hp: Math.round(P.hp / stats.maxHp() * 100), look: { race: P.race, cls: P.cls, gender: P.gender, hair: P.hair, skin: P.skin, ...(typeof Degraus !== 'undefined' ? { fase: Degraus.fase() } : {}) },
        kd: P.kvxDmg || null, fd: P.facDmg || null, fb: P.fb || null, ...(typeof Cos !== 'undefined' ? Cos.pres() : {}), ...(typeof Chapeus !== 'undefined' ? Chapeus.pres() : {}), ...(typeof Livro !== 'undefined' && Livro ? Livro.pres() : {}), ...(typeof Loja !== 'undefined' ? Loja.pres() : {}), ...(typeof Vestido !== 'undefined' ? Vestido.pres() : {}), ...(typeof Entradas !== 'undefined' ? Entradas.pres() : {}), ...(typeof Gestos !== 'undefined' ? Gestos.pres() : {}), ...(typeof ArmasRaras !== 'undefined' ? ArmasRaras.pres() : {}), ...(typeof NomesRaros !== 'undefined' ? NomesRaros.pres() : {}), ...(typeof Bots !== 'undefined' ? Bots.pres() : {}), ...(typeof PvP !== 'undefined' ? PvP.pres() : {}), title: P.title || null, say: P.say || null, tj: typeof Trajes !== 'undefined' ? Trajes.cor() || null : null, ...(typeof Jogadores !== 'undefined' ? Jogadores.pres() : {}), ...(typeof Montaria !== 'undefined' ? Montaria.pres() : {}), ...(typeof Anuncio !== 'undefined' && Anuncio.pres ? Anuncio.pres() : {}), ...(typeof Tower !== 'undefined' && Tower.pres ? Tower.pres() : {}),
        ...(typeof Vida !== 'undefined' ? Vida.pres() : {}), ...(typeof Res !== 'undefined' ? Res.pres() : {}), ...(typeof Guilda !== 'undefined' ? Guilda.pres() : {}), ...(typeof Castelo !== 'undefined' ? Castelo.pres() : {}), ...(typeof Guerra !== 'undefined' ? Guerra.presenca() : {}), ...(typeof Grupo !== 'undefined' ? Grupo.pres() : {}), ...(typeof Verme !== 'undefined' ? Verme.pres() : {}), ...(typeof dgPres === 'function' ? dgPres() : {}),
      };
      const j = JSON.stringify(pres);
      if (j !== lastSent) { lastSent = j; room.presence(pres).catch(() => { }); }
      if (typeof Vida !== 'undefined') Vida.onPeers(peers());
    }
    for (const r of remotes.values()) {
      const s = r.s || {};
      const k = Math.min(1, dt * 10);
      const moving = Math.hypot(r.tx - r.x, r.tz - r.z) > 0.05;
      segueSuave(r, r.tx, r.tz, dt); r.y += (r.ty - r.y) * k;
      let df = ((r.tf - r.f + Math.PI) % TAU + TAU) % TAU - Math.PI; r.f += df * k;
      r.g.position.set(r.x, Math.max(r.y, typeof pisoY === 'function' ? pisoY(r.x, r.z) : groundY(r.x, r.z)), r.z); r.g.rotation.y = r.f;
      if (r.L.sprite) {
        if ((s.k || 0) !== r.k) { r.k = s.k || 0; r.atkT = 0.3; }
        r.atkT = Math.max(0, (r.atkT || 0) - dt);
        r.L.sprite.amigo = !!P.grupo && s.gp === P.grupo; r.L.sprite.longe = !r.g.visible;   /* formas.js: o grupo vira o modelo 3D primeiro */
        const mt = typeof Montaria !== 'undefined' && Montaria.remoto(r, s, moving || s.st === 'm', dt);
        r.L.sprite.update(dt, { face: r.f, moving: !mt && (moving || s.st === 'm' || s.st === 'r'), jump: mt ? Montaria.altura(r.mont) : r.fx && r.fx.flut || 0, atk: r.atkT / 0.3, dead: s.st === 'd', sit: s.st === 's' || mt, gesto: !mt && typeof Gestos !== 'undefined' ? Gestos.de(s) : null, ...Vestido.st(Vestido.de(s)) });
      } else if (r.L.model) {
        const C = CLASSES[r.look.cls] || CLASSES.dancarina;
        let anim = s.st === 'd' ? 'Death' : s.st === 'r' ? 'Roll' : (moving || s.st === 'm') ? 'Run' : s.st === 's' ? 'Interact' : (C.ranged || C.weapon === 'ribbon' ? 'Idle' : 'Idle_Sword');
        let once = anim === 'Death' || anim === 'Roll', restart = false;
        if ((s.k || 0) !== r.k) { r.k = s.k || 0; r.atkT = 0.45; restart = true; }
        if (r.atkT > 0) { r.atkT -= dt; anim = C.ranged ? 'Gun_Shoot' : (C.weapon === 'club' ? 'Punch_Right' : 'Sword_Slash'); once = true; }
        r.L.inst.play(anim, { once, restart, speed: anim === 'Run' ? 1 : 1.5 });
        r.L.inst.update(dt); updateFollow(r.L);
      }
      if (typeof Cos !== 'undefined' && Cos.brilho && typeof VFX !== 'undefined') Cos.brilho(r, s.ir | 0, r.x, r.g.position.y, r.z, dt, r.g.visible && s.st !== 'd');
      // nome, classe e vida
      const sp = toScreen(r.x, r.g.position.y + 2.15, r.z);
      const near = Math.hypot(r.x - P.x, r.z - P.z) < 45;
      // o Sítio e a casa são só seus: ninguém aparece lá, e você não vê quem está no Sítio dele
      const priv = typeof zoneOf === 'function' && (['sitio', 'casa'].includes(zoneOf(P.x, P.z)) || ['sitio', 'casa'].includes(zoneOf(r.x, r.z)) || ((zoneOf(P.x, P.z) === 'castelo' || zoneOf(r.x, r.z) === 'castelo') && !(typeof Guilda !== 'undefined' && Guilda.aliado(s))));   // no castelo, só a sua guilda
      const longe = Math.hypot(r.x - P.x, r.z - P.z) > (TOUCH ? 60 : 120);   /* 05/12: quem está longe não é desenhado (Solmira cheia travava o celular) */
      r.g.visible = !priv && !longe; if (priv || longe) { r.lab.style.display = 'none'; continue; }
      r.lab.style.display = sp.vis && near ? 'block' : 'none';
      r.lab.style.transform = `translate(${sp.x | 0}px,${sp.y | 0}px) translate(-50%,-100%)`;
      const pvc = typeof PvP !== 'undefined' && (s.fl === 'r' || s.fl === 'p') ? PvP.color(s.fl, (s.pk || 0) - Date.now()) : null;
      const html = `<span style="${pvc ? 'color:' + pvc + ';font-weight:900' : ''}">${s.fl === 'r' ? '<b class="pktag">☠ PK</b> ' : ''}${s.gt ? `<em class="gtag${typeof Guilda !== 'undefined' && Guilda.aliado(s) ? ' aliada' : ''}">[${esc(s.gt)}]</em> ` : ''}${typeof Livro !== 'undefined' && Livro ? Livro.selo(s.rk) : ''}<span class="nr-n">${esc(s.n)}</span></span> <span class="lv">Nv ${s.lv | 0}</span><small>${esc(className(r.look.cls, r.look.gender))}${s.ct ? ' · ' + esc(s.ct) : s.title ? ' · « ' + esc(s.title) + ' »' : ''}</small>${s.bk ? `<em class="bk">🏪 ${esc(s.bk.t)}</em>` : ''}<i><b style="width:${Math.max(0, Math.min(100, s.hp | 0))}%"></b></i>`;
      if (r.lab.dataset.h !== html) { r.lab.innerHTML = html; r.lab.dataset.h = html; }
      if (typeof NomesRaros !== 'undefined') NomesRaros.noOutro(r, s);   /* 31/12: moldura do nome e balão da loja */
      if (r.bubT > 0) {
        r.bubT -= dt; r.bub.classList.remove('hidden');
        const bp = toScreen(r.x, r.g.position.y + 2.7, r.z);
        r.bub.style.display = bp.vis && near ? 'block' : 'none';
        r.bub.style.transform = `translate(${bp.x | 0}px,${bp.y | 0}px) translate(-50%,-100%)`;
      } else r.bub.classList.add('hidden');
    }
    updateBadge();
  }
  // dano que os outros jogadores já causaram no Kravenox nesta semana
  function kvxOthers(week) {
    let t = 0;
    for (const r of remotes.values()) { const kd = r.s && r.s.kd; if (kd && kd.w === week && typeof kd.d === 'number') t += Math.max(0, Math.min(2e7, kd.d)); }
    return t;
  }
  // ⚔️ dano que os outros já causaram no protetor de um lado, neste ciclo (Arena das Facções)
  function facOthers(ciclo, lado) {
    let t = 0;
    for (const r of remotes.values()) { const fd = r.s && r.s.fd; if (fd && fd.c === ciclo && typeof fd[lado] === 'number') t += Math.max(0, Math.min(3e7, fd[lado])); }
    return t;
  }
  // quantos outros jogadores estão perto de um ponto (ex.: na arena do Kravenox)
  function perto(x, z, r) { let n = 0; for (const rm of remotes.values()) if (Math.hypot(rm.tx - x, rm.tz - z) < r) n++; return n; }
  // dano que os outros jogadores já causaram no chefe de campo desta janela
  function fbOthers(slot) {
    let t = 0;
    for (const r of remotes.values()) { const fb = r.s && r.s.fb; if (fb && fb.s === slot && typeof fb.d === 'number') t += Math.max(0, Math.min(1e7, fb.d)); }
    return t;
  }
  function say(text, canal = 'mundo') {
    text = String(text || '').trim().slice(0, 80); if (!text) return;
    if (canal === 'grupo' && P.grupo) { P.say = { t: text, at: Date.now(), gp: P.grupo }; chatMsg(`👥 <b>[Grupo] ${esc(P.name)}</b>: ${esc(text)}`, 'grupo', true); return; }
    if (canal === 'guilda' && typeof Guilda !== 'undefined' && Guilda.minha()) { P.say = { t: text, at: Date.now(), g: Guilda.minha() }; chatMsg(`🛡️ <b>[Guilda] ${esc(P.name)}</b>: ${esc(text)}`, 'guild', true); return; }
    P.say = { t: text, at: Date.now() };
    chatMsg(`🌍 <b>${esc(P.name)}</b>: ${esc(text)}`, 'chat', true);
    const b = $('mybubble'); b.textContent = semTokens(text); b.classList.remove('hidden'); myBubT = 6;
    if (!room) log('Você está jogando sozinho agora (sem internet). O chat aparece para os amigos online.', 'sys');
  }
  let myBubT = 0;
  function tickMyBubble(dt) {
    const b = $('mybubble'); if (!b) return;
    if (myBubT > 0) { myBubT -= dt; const sp = toScreen(P.x, P.y + 2.7, P.z); b.style.transform = `translate(${sp.x | 0}px,${sp.y | 0}px) translate(-50%,-100%)`; }
    else b.classList.add('hidden');
  }
  // jogadores remotos para o Sítio/troca/banca: { peer, n, x, z, s }
  function peers() { return [...remotes.entries()].map(([peer, r]) => ({ peer, n: r.s && r.s.n, x: r.x, z: r.z, s: r.s || {}, g: r.g, fx: r.fx || (r.fx = {}), a: r.L && r.L.sprite })); }   /* fx: guarda o relógio das partículas dele (o objeto daqui é novo a cada chamada) */
  return { peers, get me() { return myPeer; },
    init, update, kvxOthers, facOthers, fbOthers, perto, say, tickMyBubble, fora, jaConectou: false,
    on(t, f) { handlers[t] = f; }, economia, get uso() { return room && room.uso ? room.uso : { in: 0, out: 0, t0: Date.now() }; }, send(o) { return !!(room && room.send && room.send(o)); },
    acorda(fora) { if (room && room.acorda) room.acorda(fora || 0); },
    get pausa() { return !!(window.Volta && Volta.parado) || !!room && room.servidor && (!room.aberta || !!foraMsg); },
    get connected() { return !!room && (!room.servidor || room.aberta); }, get count() { return remotes.size + 1; } };
})();
