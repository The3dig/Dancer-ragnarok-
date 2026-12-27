// =====================================================================
//  🐾 MASCOTES (refeito em 27/12, o Rone: "Pode ter repetidos, pode fazer o álbum de Pet também, muda o símbolo dos Pet pra cada Pet,
//  melhora esse sistema todo pq hoje tá muito bagunçado")
//
//   · 52 bichos do Reino viram mascote. Cada um deixa cair a sua própria ISCA, rara, com o desenho dele (3d/arte/mascotes).
//   · BOLSA: cada mascote está num de três lugares: andando com você (um só, e só ele dá o bônus), no Quintal do Sítio (até 14) ou
//     descansando na bolsa. Troca-se de lugar de onde a pessoa estiver. Pode ter repetidos.
//   · ÁLBUM: os 52, por lugar do Reino: os que já tem, os que faltam, onde vivem, a chance de verdade e o botão que leva até lá.
//   · CAPTURA: usar a isca liga o "modo captura" daquele bicho. Com ele ligado, NADA seu mata esse bicho (golpe, habilidade, espinhos,
//     veneno, companheiros): a vida para em 5%. Quem é forte não precisa mais tirar o equipamento.
//
//  Como fica guardado: P.pets[bicho] = { at, n, q }. n = quantos você tem, q = quantos destes estão no quintal. P.petAtivo = quem anda com você.
//  O que era { at } vira n: 1 sozinho (arruma), e a versão antiga do jogo continua lendo o novo sem perder ninguém.
//  Os desenhos saem de scripts/mascotes (LEIAME lá). Criado para o jogo, não está no livro.
// =====================================================================
'use strict';
const Mascotes = (() => {
  const G0 = () => window.GAME_BASE || '', ui = (n, c = '') => `<img class="${c}" src="${G0()}arte/ui/${n}.webp" alt="">`, num = n => Math.round(n).toLocaleString('pt-BR'), $c = id => document.getElementById(id), PI = Math.PI;
  const FORA = ['kravenox', 'vermeColosso'];                                     // os chefes do mundo não viram mascote
  /* a lista fecha aqui: o que nasce em MOBDEF depois deste arquivo (blocos, Catacumbas, Capítulos, protetores) não deixa isca nem vira mascote */
  const TIPOS = Object.keys(MOBDEF).filter(t => !t.startsWith('alfa_') && !t.startsWith('fd_') && !FORA.includes(t)), ehTipo = t => TIPOS.includes(t);
  const KEYS = ['pow', 'def', 'hp', 'sp', 'crit', 'spd'];
  const NOME = { pow: 'Dano', def: 'Defesa', hp: 'HP', sp: 'SP', crit: 'Crítico', spd: 'Velocidade' };
  const hash = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
  // o atributo de cada mascote (sempre o mesmo para o mesmo monstro) e o tamanho do bônus pelo nível dele
  function bonusDe(t) {
    const D = MOBDEF[t]; if (!D) return null;
    const k = KEYS[hash(t) % KEYS.length], lv = D.lv || 1, f = D.boss ? 2 : 1;
    const v = { pow: 1 + lv * 0.15, def: 1 + lv * 0.12, hp: 10 + lv * 4, sp: 5 + lv * 2, crit: 0.005 + lv * 0.0003, spd: 0.01 + lv * 0.0004 }[k] * f;
    return { k, v: ['crit', 'spd'].includes(k) ? Math.round(v * 1000) / 1000 : Math.round(v) };
  }
  const txtBonus = b => b ? `${NOME[b.k]} +${['crit', 'spd'].includes(b.k) ? (b.v * 100).toFixed(1).replace('.0', '') + '%' : b.v}` : '';
  const simbolo = t => `${G0()}arte/mascotes/${t}.webp`, chefao = t => !!(MOBDEF[t].boss || MOBDEF[t].mini), nome = t => MOBDEF[t].name;

  // ---------------- quem é seu e onde cada um está
  const MAXQ = 14, MAXN = 999; let visto = null;
  function S() { const s = P.pets = P.pets || {}; if (visto !== s) { visto = s; arruma(s); } return s; }
  /* o save antigo tinha um de cada, sem contar: quem não andava com a pessoa estava no quintal. Ninguém some */
  function arruma(s) {
    let vaga = MAXQ; for (const t of Object.keys(s)) {
      if (!s[t] || typeof s[t] !== 'object') s[t] = { at: Date.now() }; const m = s[t], a = P.petAtivo === t ? 1 : 0;
      m.n = Math.max(1, Math.min(MAXN, Math.floor(+m.n) || 1)); const q = m.q === undefined ? m.n - a : Math.floor(+m.q) || 0; m.q = MOBDEF[t] ? Math.max(0, Math.min(q, m.n - a, vaga)) : 0; vaga -= m.q;
    }
  }
  const meus = () => Object.keys(S()).filter(t => MOBDEF[t]), junto = () => P.petAtivo && S()[P.petAtivo] && MOBDEF[P.petAtivo] ? P.petAtivo : null, noQ = t => S()[t] ? S()[t].q : 0, dorme = t => S()[t] ? S()[t].n - S()[t].q - (junto() === t ? 1 : 0) : 0;
  const totQ = () => meus().reduce((v, t) => v + S()[t].q, 0), total = () => meus().reduce((v, t) => v + S()[t].n, 0), iscas = t => P.inv['isca_' + t] || 0;
  function mudou() { if (typeof updateHUD === 'function') try { updateHUD(); } catch (e) { } if (typeof save === 'function') try { save(); } catch (e) { } }
  /* de: 'com' (anda com você), 'quintal' ou 'bolsa'. Quem sai de perto de você fica no lugar de onde o outro veio */
  function leva(t, de) {
    if (!S()[t] || junto() === t) return false; const s = S(), antes = junto(); if (de === 'quintal' ? s[t].q < 1 : dorme(t) < 1) return false;
    if (de === 'quintal') s[t].q--; P.petAtivo = t; if (antes && de === 'quintal') s[antes].q++; montarSeg(); mudou(); log(`🐾 <b>${nome(t)}</b> agora anda com você: <b>${txtBonus(bonusDe(t))}</b>.`, 'gold'); return true;
  }
  function poeQuintal(t, de) { if (!S()[t]) return false; if (totQ() >= MAXQ) { log(`🏡 O quintal está cheio (${MAXQ}). Guarde um na bolsa antes.`, 'bad'); return false; } if (de === 'com' ? junto() !== t : dorme(t) < 1) return false; if (de === 'com') { P.petAtivo = null; montarSeg(); } S()[t].q++; mudou(); return true; }
  function guarda(t, de) { if (!S()[t]) return false; if (de === 'com') { if (junto() !== t) return false; P.petAtivo = null; montarSeg(); } else { if (S()[t].q < 1) return false; S()[t].q--; } mudou(); return true; }
  /* mais um: anda com você se não há ninguém; senão vai para o quintal; com o quintal cheio, descansa na bolsa */
  function ganha(t) { const s = S(); if (s[t]) s[t].n = Math.min(MAXN, s[t].n + 1); else s[t] = { at: Date.now(), n: 1, q: 0 }; if (!junto()) { P.petAtivo = t; montarSeg(); return 'com'; } if (totQ() < MAXQ && dorme(t) > 0) { s[t].q++; return 'quintal'; } return 'bolsa'; }

  // ---------------- 🪤 as iscas: uma por bicho, que cai dele mesmo. No leilão elas vão de 5 em 5 (uma captura cheia)
  const CHEIA = 5, ALC = 9, PISO = .05;
  for (const t of TIPOS) {
    const D = MOBDEF[t], id = 'isca_' + t, img = `${G0()}arte/mascotes/isca_${t}.webp`;
    ITEMS[id] = { name: `Isca de ${D.name}`, ic: '🪤', img, kind: 'isca', use: 'isca', price: 0, sell: 50 + (D.lv || 1) * 20, desc: `Use perto de ${D.name} para capturar. Cada tentativa usa até ${CHEIA} iscas (com menos, a chance cai), e quanto menos vida ele tiver, maior a chance.` };
    /* o pacote só existe dentro do leilão: na mochila vira 5 iscas. Fica fora das listas do jogo (não enumerável) */
    Object.defineProperty(ITEMS, `${id}_x${CHEIA}`, { value: { name: `${CHEIA} Iscas de ${D.name}`, ic: '🪤', img, kind: 'isca', pacote: CHEIA, isca: id, sell: ITEMS[id].sell * CHEIA, price: 0 }, enumerable: false });
    D.drops.push([id, chefao(t) ? 0.15 : D.field ? 0.08 : 0.025]);   // precisa de 5: cai mais que antes (era 1%)
  }

  // ---------------- 🎯 captura
  const chance = (t, vida) => Math.min(.95, (chefao(t) ? .12 : .35) + (chefao(t) ? .35 : .6) * (1 - vida)), pct = v => Math.round(v * 100) + '%';
  let cap = null, capturando = null, tira = null, tiraT = 0, tiraH = '';
  /* a menor vida que este jogo viu nos últimos instantes: a do servidor pode chegar atrasada (e maior) */
  const vidaDe = m => m.capT && time - m.capT < 2.5 ? Math.min(m.capH, m.hp) : m.hp, fracao = m => Math.max(0, Math.min(1, vidaDe(m) / m.maxHp));
  /* chamado por TODO dano seu (dmgMob e veneno, game3d.js): devolve quanto dele pode entrar. Só mexe no bicho que você quer capturar */
  function segura(m, dmg) {
    if (!cap || m.type !== cap.t || m.isPeer) return dmg; const v = vidaDe(m), piso = Math.max(1, Math.ceil(m.maxHp * PISO)), d = Math.max(0, Math.min(dmg, Math.floor(v - piso))); m.capH = v - d; m.capT = time;
    if (m.capH <= piso + .5) fraco(m); return d;
  }
  function fraco(m) {
    if (P.caca === m) P.caca = null; if (typeof AutoCaca !== 'undefined' && AutoCaca.on) AutoCaca.parar(`🪤 <b>${m.d.name}</b> está fraco: jogue a isca.`);
    if (!m.capV) { m.capV = 1; P.alvo = m; Audio8.sfx('buff'); floater(m.x, groundY(m.x, m.z) + m.model.h + .4, m.z, 'Fraco!', 'heal'); tiraT = 0; } else if (time - (m.capF || 0) > 1.2) { m.capF = time; floater(m.x, groundY(m.x, m.z) + m.model.h, m.z, 'Fraco', 'miss'); }
  }
  /* o alvo: o que você tocou, se está perto; senão o mais fraco por perto; senão o mais próximo */
  function alvo() {
    let r = null, n = 1e9; for (const m of mobs) { if (m.type !== cap.t || m.dead || m.invul || m.isPeer) continue; const d = Math.hypot(m.x - P.x, m.z - P.z), k = d > ALC ? 50 + d : m === P.alvo ? -1 : fracao(m) * 20 + d * .1; if (k < n) { n = k; r = { m, d, perto: d <= ALC }; } } return r;
  }
  function capturar(id) {
    const t = String(id).replace(/^isca_/, ''); if (!ehTipo(t) || !(iscas(t) > 0) || P.dead) return false;
    if (cap && cap.t === t && !capturando) { const a = alvo(); if (a && a.perto) { joga(); return true; } }
    if (!cap || cap.t !== t) { cap = { t, visto: time, arm: 0 }; log(`🪤 <b>Capturar ${nome(t)}</b>: pode bater à vontade. Os seus golpes param quando ele está quase caindo, e aí é só jogar a isca.`, 'gold'); } tiraT = 0; pintaTira(); return true;
  }
  /* do Álbum: liga a captura e já leva até onde ele vive */
  function irCapturar(t) { if (!capturar('isca_' + t)) return; const a = alvo(), l = lugar(t); if (!(a && a.d < 30) && l.ir) l.ir(); }
  function fim(msg) { if (!cap) return; cap = null; if (tira) tira.classList.add('hidden'); tiraH = ''; if (msg) log(msg, 'sys'); }
  function joga() {
    if (!cap || capturando) return; const t = cap.t, a = alvo(); if (!a || !a.perto) { log(`🪤 Chegue mais perto de <b>${nome(t)}</b>.`, 'bad'); return; }
    const m = a.m, v = fracao(m), n = Math.min(CHEIA, iscas(t)), c = chance(t, v) * n / CHEIA; if (n < 1) return;
    if (v > .5 && time > cap.arm) { cap.arm = time + 4; tiraT = 0; return pintaTira(); }   /* ainda forte: pede um segundo toque para não gastar à toa */
    cap.arm = 0; P.inv['isca_' + t] -= n; Audio8.sfx('skill'); capturando = { m, t, c, n, at: time }; log(`🪤 Você jogou <b>${n} isca${n > 1 ? 's' : ''}</b>: ${pct(c)} de chance.`, 'sys'); if (typeof buildHotbar === 'function') try { buildHotbar(); } catch (e) { }
    for (let i = 0; i < 3; i++) setTimeout(() => ring(m.x, m.z, 1.5 + i, 0xffd060, 0.5), i * 250); tiraT = 0; pintaTira();
  }
  function termina() {
    const { m, t, c, n } = capturando; capturando = null; tiraT = 0; const D = MOBDEF[t];
    if (m.dead) { P.inv['isca_' + t] = iscas(t) + n; log(`🪤 ${D.name} caiu antes da isca. As <b>${n}</b> voltaram para a mochila.`, 'sys'); return; }
    if (Math.random() >= c) { Audio8.sfx('miss'); m.state = 'chase'; floater(m.x, groundY(m.x, m.z) + m.model.h, m.z, 'Escapou', 'miss'); log(`🪤 <b>${D.name}</b> escapou da isca.${iscas(t) ? ` Você ainda tem <b>${iscas(t)}</b>.` : ''}`, 'bad'); if (!iscas(t)) fim(`🪤 Acabaram as iscas de ${D.name}. Elas caem dele mesmo, ou procure no leilão.`); return; }
    const novo = !S()[t], onde = ganha(t); m.capturado = true;
    if (m.nid && typeof Net !== 'undefined' && Net.connected) Net.send({ t: 'd', id: m.nid, v: 1e6 });   // some do mundo para todos (sem prêmio)
    killMob(m, { semPremio: true }); fim(); mudou(); burst(new THREE.Vector3(m.x, groundY(m.x, m.z) + 1, m.z), 0xffd060, 40, 4, 1);
    const q = S()[t].n, ond = onde === 'com' ? 'já anda com você' : onde === 'quintal' ? 'foi para o quintal do Sítio' : 'descansa na bolsa (o quintal está cheio)';
    log(`🐾 Você capturou <b>${D.name}</b>${novo ? '' : ` (agora são <b>${q}</b>)`}: ele ${ond}.`, 'gold');
    if (typeof Anuncio !== 'undefined') Anuncio.mostrar({ cor: 'verde', tag: novo ? `ÁLBUM: ${completos()} DE ${TIPOS.length}` : `REPETIDO: AGORA SÃO ${q}`, img: simbolo(t), titulo: `${D.name} é seu!`, sub: `${txtBonus(bonusDe(t))} quando anda com você. Ele ${ond}.`, seg: 9, som: 'level', botao: 'Ver na bolsa', acao: () => abre({ aba: 'bolsa', t, de: onde }) }); else Audio8.sfx('level');
  }
  /* a tira da captura: vida, chance e o botão, embaixo no meio da tela */
  function pintaTira() {
    if (!cap) return; if (!tira) { tira = document.createElement('div'); tira.id = 'petcap'; tira.className = 'hidden'; document.body.appendChild(tira); tira.addEventListener('pointerdown', e => { e.stopPropagation(); const b = e.target.closest('[data-c]'); if (!b) return; e.preventDefault(); Audio8.sfx('click'); if (b.dataset.c === 'x') fim('🪤 Captura cancelada.'); else if (b.dataset.c === 'joga') joga(); else { const l = lugar(cap.t); if (typeof AutoCaca !== 'undefined' && alvo() && alvo().d < 45) AutoCaca.cacar(cap.t); else if (l.ir) l.ir(); } }); }
    const t = cap.t, a = alvo(), n = Math.min(CHEIA, iscas(t)), v = a ? fracao(a.m) : 1, pr = a && v <= PISO + .012, c = chance(t, v) * n / CHEIA, B = (k, s, cl = '') => `<button data-c="${k}" class="${cl}">${s}</button>`;
    const txt = capturando ? 'Jogando a isca...' : !a ? 'Nenhum por perto' : !a.perto ? `A ${Math.round(a.d)} metros` : pr ? 'Fraco: é agora!' : v > .5 ? 'Bata nele para enfraquecer' : 'Quase: mais fraco, mais chance', bt = capturando ? '' : !a ? (lugar(t).ir ? B('vai', 'Ir até lá') : '') : !a.perto ? B('vai', typeof AutoCaca !== 'undefined' && AutoCaca.on ? 'Indo...' : 'Ir até ele') : B('joga', cap.arm > time ? `Só ${pct(c)}. Jogar?` : `Jogar ${n} isca${n > 1 ? 's' : ''}<b>${pct(c)}</b>`, pr ? 'pronto' : cap.arm > time ? 'arm' : '');
    const h = `<img src="${simbolo(t)}" alt=""><span><b>${nome(t)}</b><i><u style="width:${a ? Math.max(2, v * 100).toFixed(0) : 0}%" class="${pr ? 'ok' : v > .5 ? 'al' : ''}"></u></i><small>${txt}${a && a.perto && !capturando && n < CHEIA ? ` · com ${CHEIA} iscas, ${pct(chance(t, v))}` : ''}</small></span>${bt}<button data-c="x" class="x" aria-label="Cancelar">✕</button>`;
    if (h !== tiraH) { tiraH = h; tira.innerHTML = h; } tira.classList.remove('hidden');
  }

  // ---------------- bônus do mascote que está junto
  function bonus(k) { const b = junto() ? bonusDe(P.petAtivo) : null; return b && b.k === k ? b.v : 0; }

  // ---------------- o mascote que anda com você (o próprio monstro, pequeno)
  let seg = null;
  function montarSeg() {
    if (seg) { scene.remove(seg.g); seg = null; }
    const t = junto(); if (!t) return;
    try {
      const r = mobModel(t), esc = Math.min(0.55, 1.1 / Math.max(1, (r.h || 1.5))), g = new THREE.Group(); g.add(r.g); r.g.scale.multiplyScalar(MOBDEF[t].boss ? esc * 0.6 : esc); scene.add(g);
      seg = { g, r, t, x: P.x - 1.5, z: P.z - 1.5, face: 0, fake: { type: t, d: MOBDEF[t], seed: 1, swing: 0, moving: false, face: 0, hp: 1, maxHp: 1, model: r, state: 'idle', x: 0, z: 0 } };
    } catch (e) { seg = null; }
  }

  // ---------------- o Quintal dos Mascotes (no Sítio: só você vê)
  const Q = { x0: FARM.x + 8, x1: FARM.x + 19, z0: FARM.z + 5, z1: FARM.z + 15 };
  const PLACA = { x: Q.x0 - 0.6, z: Q.z0 - 1.2 };
  let quintal = null, moradores = [];
  function montarQuintal() {
    const g = new THREE.Group(); scene.add(g); quintal = g;
    /* 25/12: cerca, casinhas e placa do ateliê do Sítio (sitio3d.js); a cerca segura o herói, menos na porteira */
    const L = [], y = (x, z) => groundY(x, z), lado = (x0, z0, x1, z1, porteira) => { Sitio3D.cerca(L, x0, z0, x1, z1, porteira ? 0.12 : 0); const D = Math.hypot(x1 - x0, z1 - z0); for (let d = 0; d <= D; d += 0.6) { const k = d / D; if (!porteira || Math.abs(k - 0.5) > 0.11) addOb(x0 + (x1 - x0) * k, z0 + (z1 - z0) * k, 0.3); } };
    lado(Q.x0, Q.z0, Q.x1, Q.z0, true); lado(Q.x1, Q.z0, Q.x1, Q.z1); lado(Q.x1, Q.z1, Q.x0, Q.z1); lado(Q.x0, Q.z1, Q.x0, Q.z0);
    [[Q.x1 - 1.8, Q.z1 - 1.8], [Q.x0 + 1.8, Q.z1 - 1.8]].forEach(([hx, hz], i) => { L.push(['casinha', i, hx, y(hx, hz), hz, Math.PI + (i ? -0.5 : 0.5), 1.05]); addOb(hx, hz, 0.8); }); L.push(['placa', 0, PLACA.x, y(PLACA.x, PLACA.z), PLACA.z, 0]); Sitio3D.pecas(L);
    /* o nome, entalhado na tábua dos dois lados */
    const c = document.createElement('canvas'); c.width = 512; c.height = 200; const x = c.getContext('2d'); x.textAlign = 'center'; x.lineJoin = 'round'; for (const [t, fy, fs] of [['Quintal dos', 82, 58], ['Mascotes', 156, 74]]) { x.font = `800 ${fs}px Cinzel, Georgia, serif`; x.lineWidth = 9; x.strokeStyle = '#2a160a'; x.strokeText(t, 256, fy); x.fillStyle = '#ffe6a8'; x.fillText(t, 256, fy); }
    for (const s of [-1, 1]) { x.fillStyle = '#ffe6a8'; const px = 256 + s * 218, py = 62; x.beginPath(); x.ellipse(px, py + 14, 15, 12, 0, 0, 7); x.fill(); for (const [a, b] of [[-17, -2], [-6, -13], [7, -13], [18, -2]]) { x.beginPath(); x.ellipse(px + a, py + b, 5.5, 7.5, 0, 0, 7); x.fill(); } }
    const tx = new THREE.CanvasTexture(c); tx.encoding = THREE.sRGBEncoding; const mt = new THREE.MeshLambertMaterial({ map: tx, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }); for (const s of [0, 1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.94, 0.76), mt); m.position.set(PLACA.x, y(PLACA.x, PLACA.z) + 1.12, PLACA.z + (s ? -0.055 : 0.055)); m.rotation.y = s * Math.PI; g.add(m); }
  }
  /* só com a pessoa no Sítio, e um por quadro: entrar lá com 14 mascotes não trava */
  const ruim = new Set();
  function moradoresDe() {
    const L = []; for (const t of meus()) for (let i = 0; i < S()[t].q && L.length < MAXQ; i++) L.push(t + '#' + i); const quer = new Set(L);
    if (moradores.some(o => !quer.has(o.k))) moradores = moradores.filter(o => quer.has(o.k) || (scene.remove(o.g), false)); if (moradores.length >= L.length) return;
    const k = L.find(k => !ruim.has(k) && !moradores.some(o => o.k === k)); if (!k) return; const t = k.split('#')[0];
    try {
      const r = mobModel(t), esc = Math.min(0.6, 1.2 / Math.max(1, (r.h || 1.5))) * (k.endsWith('#0') ? 1 : rand(.8, 1.05)); r.g.scale.multiplyScalar(MOBDEF[t].boss ? esc * 0.6 : esc);
      const g = new THREE.Group(); g.add(r.g); scene.add(g);
      const o = { k, g, r, t, x: rand(Q.x0 + 1.5, Q.x1 - 1.5), z: rand(Q.z0 + 1.5, Q.z1 - 1.5), tx: 0, tz: 0, wait: rand(0, 3), face: rand(0, TAU), fake: { type: t, d: MOBDEF[t], seed: rand(0, 9), swing: 0, moving: false, face: 0, hp: 1, maxHp: 1, model: r, state: 'idle' } };
      o.tx = o.x; o.tz = o.z; moradores.push(o);
    } catch (e) { ruim.add(k); }
  }
  function mexer(o, dt, alvoX, alvoZ, longe, segue) {
    const dx = alvoX - o.x, dz = alvoZ - o.z, d = Math.hypot(dx, dz), anda = d > (longe || 0.4);
    // o que segue o herói anda no passo dele (antes ia a 3,2 e depois corria a 9: parecia arrastado)
    const vel = segue ? Math.max(3.2, stats.speed() * (d > 3 ? 1.25 : 1)) : d > 6 ? 9 : 3.2;
    if (anda) { const v = Math.min(d, dt * vel); o.x += dx / d * v; o.z += dz / d * v; o.face = Math.atan2(dx, dz); }
    o.g.position.set(o.x, groundY(o.x, o.z), o.z); o.g.rotation.y = o.face;
    o.fake.moving = anda; o.fake.face = o.face; o.fake.x = o.x; o.fake.z = o.z;
    try { if (o.r.anim) o.r.anim(o.fake, time); if (o.r.spr) o.r.spr.update(dt, { face: o.face, moving: anda }); if (o.r.inst) o.r.inst.update(dt); } catch (e) { }
  }

  // ---------------- 🧭 onde cada um vive
  const TORRE = ['larva', 'verme', 'esfera', 'sentinela'];
  function ondeVive(t) {
    const D = MOBDEF[t], sp = SPAWNS.find(q => q.type === t);
    if (sp) { const x = sp.at ? sp.at.x : (sp.area[0] + sp.area[1]) / 2, z = sp.at ? sp.at.z : (sp.area[2] + sp.area[3]) / 2; let nome = ''; try { nome = ZONES[zoneOf(x, z)].name; } catch (e) { } return { txt: nome || 'no mapa', x, z }; }
    if (TORRE.includes(t)) return { txt: 'Torre do Cisma (andares)' };
    if (D.field) return { txt: 'Chefe de campo (aparece de tempos em tempos para todos)' };
    return { txt: 'aparece em lugares especiais (Torre, Abismo ou eventos)' };
  }
  function irPara(x, z, nome) {
    let G = { x, z, name: nome };
    if (typeof BigMap !== 'undefined' && BigMap.rota && !inTower(P.z)) { const aqui = mapaDe(P.x, P.z), la = mapaDe(x, z); if (aqui !== la) { const w = BigMap.rota(aqui, la); G = { x: w.x, z: w.z, name: w.name, reg: la, regN: nome, fim: { x, z } }; } }
    P.qGo = G; log(`🧭 Indo até onde vive <b>${nome}</b>. Mexa o joystick para parar.`, 'sys'); if (typeof autoStart === 'function') autoStart();
  }
  /* onde cai um item: os monstros que deixam cair, com o lugar (os que dá para ir andando primeiro, do mais fraco ao mais forte) */
  function ondeAchar(id) {
    const r = [];
    for (const t of Object.keys(MOBDEF)) { const D = MOBDEF[t]; if (!D.drops || !D.drops.some(d => d[0] === id)) continue; const o = ondeVive(t); r.push({ t, nome: D.name, lv: D.lv || 0, txt: o.txt, x: o.x, z: o.z }); }
    return r.sort((a, b) => (a.x == null) - (b.x == null) || a.lv - b.lv);
  }
  const LUG = {}; function lugar(t) { return LUG[t] || (LUG[t] = typeof Manual !== 'undefined' ? Manual.lugar(t) : { n: ondeVive(t).txt, ir: null }); }
  const maiusc = s => s[0].toUpperCase() + s.slice(1), curto = t => TORRE.includes(t) ? 'Torre do Cisma' : maiusc(lugar(t).n.split(',')[0].replace(/^(nos|nas|na|no) /, ''));
  /* o Álbum junta os lugares vizinhos: senão eram 17 grupos, quase todos com um bicho só */
  const REGIAO = { 'Cratera do Cisma': 'Areias Rubras e a Cratera', 'Areias Rubras': 'Areias Rubras e a Cratera', 'Estrada de Valdora': 'Valdora', 'Ruínas de Valdora': 'Valdora', 'Templo da Primeira Raiz': 'Floresta Morta', 'Ponte dos Mortos': 'Vale dos Mortos', 'O Fundo da Cidade': 'Cidade Submersa', 'Galerias Afogadas': 'Rio das Memórias', 'Porta dos Três Espinhos': 'Rio das Memórias' };
  let GRU = null; function grupos() { if (GRU) return GRU; const m = new Map(); for (const t of [...TIPOS].sort((a, b) => (MOBDEF[a].lv || 0) - (MOBDEF[b].lv || 0))) { const k = MOBDEF[t].field || t === 'devorador1' ? 'Chefes com hora marcada' : REGIAO[curto(t)] || curto(t); if (!m.has(k)) m.set(k, []); m.get(k).push(t); } GRU = [...m].sort((a, b) => /hora marcada/.test(a[0]) - /hora marcada/.test(b[0])); return GRU; }
  const completos = () => TIPOS.filter(t => S()[t]).length;
  /* a chance de verdade de a isca cair, já com os seus bônus de queda */
  const abates = t => { try { const f = Manual.fontes('isca_' + t).find(f => f.t === t); return Math.max(1, Math.round(f.vezes)); } catch (e) { return Math.round(1 / (chefao(t) ? .15 : .025)); } };

  // ---------------- 🎪 o palquinho: o bicho ao vivo na janela
  let vs = null;
  function palco() {
    if (vs) return vs; const cena = new THREE.Scene(), cam = new THREE.PerspectiveCamera(24, 1, .1, 60), c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), q = g.createRadialGradient(128, 112, 6, 128, 128, 172); q.addColorStop(0, '#8fa86a'); q.addColorStop(.42, '#3c5a40'); q.addColorStop(1, '#101c18'); g.fillStyle = q; g.fillRect(0, 0, 256, 256);
    const fundo = new THREE.Mesh(new THREE.PlaneGeometry(26, 26), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), depthWrite: false, fog: false, toneMapped: false })); fundo.material.map.encoding = THREE.sRGBEncoding; fundo.renderOrder = -9; cena.add(fundo);
    const { M, obra, torno } = Pintura3D, o = obra(); o.p(torno([[0, 0], [.98, 0], [1.05, -.04], [1.05, -.12], [1.18, -.17], [1.2, -.34], [1.32, -.4], [1.32, -.64]], 40), M(0x5a6a48, { tx: 'pedra' })); o.p(new THREE.TorusGeometry(1.03, .026, 6, 48).rotateX(PI / 2), M(0xc89a48, { tx: 'metal', metalness: .8, roughness: .4 }), 0, -.03, 0); const pe = o.fim(.8); pe.castShadow = pe.receiveShadow = false; cena.add(pe);
    cena.add(new THREE.HemisphereLight(0xfff6e6, 0x4a5a48, 1)); const s1 = new THREE.DirectionalLight(0xfff4e0, 1.35); s1.position.set(-3, 5, 5); cena.add(s1); const s2 = new THREE.DirectionalLight(0xbfd8ff, .9); s2.position.set(5, 3, -4); cena.add(s2);
    const roda = new THREE.Group(); cena.add(roda); return vs = { cena, cam, fundo, roda, t: '', r: null, giro: .5, solto: 0, k: 1, t0: 0, n: 0, guard: {}, med: [] };
  }
  function bicho(t) { const v = palco(); if (v.t === t && v.r) return; if (v.r) v.roda.remove(v.r.g); v.t = t; v.giro = .5; v.solto = 1; try { const r = v.guard[t] = v.guard[t] || mobModel(t); v.r = r; v.roda.add(r.g); v.fake = { type: t, d: MOBDEF[t], seed: 1, swing: 0, flash: 0, moving: false, face: 0, hp: 1, maxHp: 1, model: r, state: 'idle', x: 0, z: 0 }; v.fit = 0; v.med = [0, .5, 1.6, 4, 9, 18]; v.t1 = performance.now(); } catch (e) { v.r = null; } }
  const largaBicho = () => { if (vs) { if (vs.r) vs.roda.remove(vs.r.g); vs.r = null; vs.t = ''; vs.guard = {}; } };
  /* mede o bicho pela silhueta (a caixa do esqueleto mente): fotos de 72 px, de quatro lados, sem o fundo. O maior deles cabe no mesmo palco do menor */
  function mede() {
    const v = vs, N = 72, rt = v.rt || (v.rt = new THREE.WebGLRenderTarget(N, N)), cam = v.cm || (v.cm = new THREE.OrthographicCamera(-1, 1, 1, -1, -60, 60)), px = v.px || (v.px = new Uint8Array(N * N * 4)), cn = v.cn || (v.cn = new THREE.Scene()); if (!cn.children.length) cn.add(new THREE.AmbientLight(0xffffff, 1));
    const r0 = renderer.getRenderTarget(), c0 = renderer.getClearColor(new THREE.Color()), a0 = renderer.getClearAlpha(), e0 = v.roda.scale.x, ry = v.roda.rotation.y; v.roda.scale.setScalar(1); v.roda.position.set(0, 0, 0); cn.add(v.roda); renderer.setRenderTarget(rt); renderer.setClearColor(0, 0);
    let half = Math.max(1, v.r.h || 1.5) * 1.4, L = null; for (let vez = 0; vez < 4; vez++) {
      cam.left = -half; cam.right = half; cam.bottom = -half * .4; cam.top = half * 1.6; cam.updateProjectionMatrix(); L = { w: 0, a: 1e9, b: -1e9 }; let toca = false; for (const an of [0, PI / 4, PI / 2, PI * .75]) { v.roda.rotation.y = an; renderer.clear(); renderer.render(cn, cam); renderer.readRenderTargetPixels(rt, 0, 0, N, N, px); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (px[(y * N + x) * 4 + 3] > 40) { L.w = Math.max(L.w, Math.abs((x + .5) / N * 2 - 1) * half); const h = ((y + .5) / N * 2 - .4) * half; if (h < L.a) L.a = h; if (h > L.b) L.b = h; if (!x || x === N - 1 || y === N - 1) toca = true; } }
      if (L.b < -1e8) break; if (toca && vez < 3) { half *= 1.9; continue; } if (vez < 3 && Math.max(L.w, L.b * .6) < half * .34) { half = Math.max(L.w * 1.5, L.b * .85, .2); continue; } break; }
    renderer.setRenderTarget(r0); renderer.setClearColor(c0, a0); v.cena.add(v.roda); v.roda.rotation.y = ry; v.roda.scale.setScalar(e0);
    if (L.b > -1e8 && L.b > L.a) { const e = Math.min(1.75 / Math.max(.1, L.b - Math.min(0, L.a)), 1.22 / Math.max(.05, L.w)); if (!v.fit || Math.abs(v.fit - e) > e * .06) { v.fit = e; } v.pisoY = Math.min(0, L.a); v.alto = (L.b - v.pisoY) * v.fit; }
  }
  function mira(asp, H0) {
    const v = vs, fi = win.querySelector('.pt-f'), f0 = 10 / H0, f1 = fi ? Math.max(f0 + .25, (fi.offsetTop + 24) / H0) : 1, a = -.34, b = Math.max(1.05, (v.alto || 1.5) + .2), H = Math.max((b - a) / (f1 - f0), 2.75 / asp), y = (a + b) / 2 - (.5 - (f0 + f1) / 2) * H, tg = Math.tan(v.cam.fov * PI / 360), d = H / (2 * tg);
    v.cam.aspect = asp; v.cam.position.set(0, y + H * .1, d); v.cam.lookAt(0, y, 0); v.cam.updateProjectionMatrix(); v.fundo.position.set(0, y - H * .1, -6); v.fundo.quaternion.copy(v.cam.quaternion); v.fundo.scale.setScalar(Math.max(1, asp) * (d + 6) * tg * 2 / 26 * 1.5);
  }
  /* chamado no começo de cada desenho do jogo (draw, game3d.js), como o do Livro de Chapéus: no celular a janela cobre tudo e o mundo atrás nem é desenhado */
  function quadro() {
    if (!aberto()) return; const v = palco(), cv = $c('pt-cv'); if (!cv || !v.r) return; const ag = performance.now(), dt = Math.min(.06, (ag - (v.t0 || ag)) / 1000 || .016); if (TOUCH && (v.n = (v.n || 0) + 1) % 2) return true; v.t0 = ag;
    const r = cv.getBoundingClientRect(); if (!r.width) return; const gl = renderer.domElement, q = Math.min(devicePixelRatio || 1, 2), w = Math.min(gl.width, Math.round(r.width * q)), h = Math.min(gl.height, Math.round(r.height * q)), pr = renderer.getPixelRatio(); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    v.r.g.position.set(0, 0, 0); v.r.g.rotation.y = 0; try { if (v.r.anim) v.r.anim(v.fake, time); if (v.r.spr) v.r.spr.update(dt, { face: 0, moving: false }); if (v.r.inst) v.r.inst.update(dt); } catch (e) { }
    if (v.med.length && (ag - v.t1) / 1000 >= v.med[0]) { v.med.shift(); mede(); } v.esc = v.esc && v.fit && v.te === v.t ? v.esc + (v.fit - v.esc) * Math.min(1, dt * 9) : v.fit || .5; v.te = v.t; v.roda.scale.setScalar(v.esc); v.roda.position.y = -(v.pisoY || 0) * v.esc;
    v.solto += dt; if (v.solto > 2.2 && !v.pega) v.giro += (.42 + Math.sin(ag / 2600) * .5 - Math.atan2(Math.sin(v.giro), Math.cos(v.giro))) * Math.min(1, dt * 1.6); v.roda.rotation.y = v.giro; mira(w / h, r.height);
    const r0 = renderer.getRenderTarget(); renderer.setRenderTarget(null); renderer.setViewport(0, 0, w / pr, h / pr); renderer.setScissor(0, 0, w / pr, h / pr); renderer.setScissorTest(true); renderer.render(v.cena, v.cam); renderer.setScissorTest(false); renderer.setViewport(0, 0, VW, VH); renderer.setScissor(0, 0, VW, VH); renderer.setRenderTarget(r0); cv.getContext('2d').drawImage(gl, 0, gl.height - h, w, h, 0, 0, w, h);
    if (!TOUCH) return false; const c0 = renderer.getClearColor(new THREE.Color()), a0 = renderer.getClearAlpha(); renderer.setClearColor(0x060a08, 1); renderer.clear(); renderer.setClearColor(c0, a0); return true;
  }

  // ---------------- 🎒 a janela: Bolsa e Álbum
  let win = null, aba = 'bolsa', sel = null, de = 'bolsa', rola = {}; const aberto = () => !!win && !win.classList.contains('hidden'), IK = { pow: 'st_atk', def: 'st_def', hp: 'st_hp', sp: 'st_sp', crit: 'st_crit', spd: 'st_speed' };
  const selo = t => `<li class="b">${ui(IK[bonusDe(t).k])}${txtBonus(bonusDe(t))}</li>`, bt = (a, t, k = '', v = '') => `<button class="pt-b ${k}" data-a="${a}" data-v="${v}"${k === 'nao' ? ' disabled' : ''}>${t}</button>`;
  const carta = (t, onde, n) => `<button class="pt-c${sel === t && (aba === 'album' || de === onde) ? ' sel' : ''}${onde === 'com' ? ' com' : onde === 'falta' ? ' falta' : ''}" data-a="sel" data-v="${t}" data-de="${onde}"><img src="${simbolo(t)}" alt="" loading="lazy"><b>${nome(t)}</b>${n > 1 ? `<u>×${n}</u>` : ''}${aba === 'album' && iscas(t) ? `<em><img src="${ITEMS['isca_' + t].img}" alt="">${iscas(t)}</em>` : ''}</button>`;
  function fichaBolsa() {
    const t = sel; if (!t || !S()[t]) return '<p>O seu primeiro mascote aparece aqui.</p>'; const n = S()[t].n, cheio = totQ() >= MAXQ, L = [];
    if (de !== 'com') L.push(junto() === t ? bt('', 'Um igual já anda com você', 'nao') : bt('leva', 'Levar comigo', 'ouro')); if (de !== 'quintal') L.push(cheio ? bt('', `Quintal cheio (${MAXQ})`, 'nao') : bt('quintal', 'Pôr no quintal')); if (de !== 'bolsa') L.push(bt('guarda', 'Guardar na bolsa'));
    return `<h3>${nome(t)}</h3><small>Nv ${MOBDEF[t].lv} · ${curto(t)}${n > 1 ? ` · você tem ${n}` : ''}</small><ul>${selo(t)}<li class="${de === 'com' ? 'ok' : ''}">${de === 'com' ? 'Valendo agora' : de === 'quintal' ? 'No quintal do Sítio' : 'Descansando'}</li></ul><div class="pt-ac">${L.join('')}</div>`;
  }
  function fichaAlbum() {
    const t = sel, D = MOBDEF[t], tem = S()[t], i = iscas(t), l = lugar(t), a = abates(t), L = []; if (i) L.push(bt('captura', `Ir capturar<small>${Math.min(CHEIA, i)} isca${i > 1 ? 's' : ''}: até ${pct(chance(t, PISO) * Math.min(CHEIA, i) / CHEIA)}</small>`, 'ouro')); else if (l.ir) L.push(bt('cacar', D.field || t === 'devorador1' ? 'Ver o horário' : 'Ir caçar a isca', tem ? '' : 'ouro')); if (tem && junto() !== t) L.push(bt('levaq', 'Levar comigo'));
    return `<h3>${nome(t)}</h3><small>Nv ${D.lv}${chefao(t) ? ' · chefe' : ''} · ${curto(t)}${tem ? ` · você tem ${tem.n}` : ''}</small><ul>${selo(t)}<li>Isca: 1 em cada ${num(a)} ${chefao(t) ? 'lutas' : 'abates'}</li>${i ? '' : `<li>Captura: até ${pct(chance(t, PISO))}</li>`}</ul><div class="pt-ac">${L.join('')}</div>`;
  }
  function bolsa() {
    const c = junto(), qs = meus().filter(t => noQ(t) > 0), ds = meus().filter(t => dorme(t) > 0), ord = L => L.sort((a, b) => (MOBDEF[b].lv || 0) - (MOBDEF[a].lv || 0)), sec = (h, s, corpo) => `<div class="pt-t"><h3>${h}</h3><small>${s}</small></div>${corpo}`;
    if (!meus().length) return `<div class="pt-vz">${ui('ic_pegada')}<p><b>Você ainda não tem mascotes.</b><br>Cada bicho do Álbum deixa cair a própria isca. Junte ${CHEIA}, toque em Capturar e bata à vontade: os seus golpes param antes de ele morrer.</p>${bt('aba', 'Abrir o Álbum', 'ouro', 'album')}</div>`;
    return sec('Com você', 'só ele dá o bônus', `<div class="pt-g">${c ? carta(c, 'com', 1) : '<div class="pt-nada">Ninguém. Escolha um abaixo.</div>'}</div>`) + sec('No quintal do Sítio', `${totQ()} de ${MAXQ}`, qs.length ? `<div class="pt-g">${ord(qs).map(t => carta(t, 'quintal', noQ(t))).join('')}</div>` : '<div class="pt-nada">O quintal está vazio.</div>') + sec('Descansando na bolsa', 'sem limite', ds.length ? `<div class="pt-g">${ord(ds).map(t => carta(t, 'bolsa', dorme(t))).join('')}</div>` : '<div class="pt-nada">Ninguém descansando.</div>');
  }
  const album = () => grupos().map(([k, L]) => `<div class="pt-t"><h3>${k}</h3><small>${L.filter(t => S()[t]).length} de ${L.length}</small></div><div class="pt-g">${L.map(t => carta(t, S()[t] ? 'tem' : 'falta', S()[t] ? S()[t].n : 0)).join('')}</div>`).join('');
  function desenha() {
    const pg = win.querySelector('.pt-ls'); if (pg && win.dataset.aba) rola[win.dataset.aba] = pg.scrollTop; win.dataset.aba = aba; const q = completos(), b = junto(), aa = (v, t) => `<button data-a="aba" data-v="${v}" class="${aba === v ? 'on' : ''}">${t}</button>`;
    if (!win.firstChild) { win.innerHTML = '<div class="pt-w"><header></header><div class="pt-m"><section class="pt-v"><canvas id="pt-cv"></canvas><div class="pt-f"></div></section><section class="pt-pg"><div class="pt-ls"></div></section></div></div>'; pegar($c('pt-cv')); }
    win.querySelector('header').innerHTML = `${ui('ic_pegada')}<h2>Mascotes</h2><nav>${aa('bolsa', `Bolsa · ${total()}`)}${aa('album', `Álbum · ${q}/${TIPOS.length}`)}</nav><div class="pt-nv">${aba === 'album' ? `<i><u style="width:${q / TIPOS.length * 100}%"></u></i>` : b ? `<span>${ui(IK[bonusDe(b).k])}${txtBonus(bonusDe(b))}</span>` : ''}</div><button class="pt-x" data-a="x" aria-label="Fechar">✕</button>`;
    ficha(); const ls = win.querySelector('.pt-ls'); ls.innerHTML = aba === 'album' ? album() : bolsa(); ls.scrollTop = rola[aba] || 0;
  }
  function ficha() { win.querySelector('.pt-f').innerHTML = aba === 'album' ? fichaAlbum() : fichaBolsa(); const t = sel && (aba === 'album' || S()[sel]) ? sel : null; if (t) bicho(t); else largaBicho(); win.querySelector('.pt-v').classList.toggle('so', !t); }
  function pegar(cv) { let x = 0; cv.addEventListener('pointerdown', e => { const v = palco(); v.pega = true; x = e.clientX; try { cv.setPointerCapture(e.pointerId); } catch (er) { } }); cv.addEventListener('pointermove', e => { const v = palco(); if (!v.pega) return; v.giro += (e.clientX - x) * .012; x = e.clientX; v.solto = 0; }); for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, () => { palco().pega = false; }); }
  /* a primeira escolha de cada aba: na Bolsa, quem anda com você; no Álbum, o que já dá para capturar */
  function escolhe() { if (aba === 'bolsa') { if (sel && S()[sel] && (de === 'com' ? junto() === sel : de === 'quintal' ? noQ(sel) : dorme(sel))) return; const M = meus(); sel = junto() || M.find(t => noQ(t) > 0) || M[0] || null; de = !sel ? 'bolsa' : junto() === sel ? 'com' : noQ(sel) > 0 ? 'quintal' : 'bolsa'; } else if (!sel || !ehTipo(sel)) sel = TIPOS.find(t => !S()[t] && iscas(t) >= CHEIA) || TIPOS.find(t => iscas(t) >= CHEIA) || TIPOS.find(t => !S()[t]) || TIPOS[0]; }
  function abre(op = {}) {
    if (!win) {
      win = document.createElement('div'); win.id = 'petwin'; win.className = 'win hidden'; document.body.appendChild(win); if (typeof JANELAS !== 'undefined' && !JANELAS.includes('petwin')) JANELAS.push('petwin');
      win.addEventListener('pointerdown', e => e.stopPropagation()); win.addEventListener('click', e => { if (e.target === win) return fecha(); const t = e.target.closest('[data-a]'); if (!t || t.disabled) return; Audio8.sfx('click'); acao(t.dataset.a, t.dataset.v, t.dataset.de); });
    }
    if (dialogOpen) closeDialog(); if (typeof fecharJanelas === 'function') fecharJanelas('petwin'); aba = op.aba || 'bolsa'; sel = op.t && MOBDEF[op.t] ? op.t : null; de = op.de || 'bolsa'; rola = {}; escolhe(); win.classList.remove('hidden'); desenha();
    if (op.t) { const el = win.querySelector('.pt-c.sel'); if (el) win.querySelector('.pt-ls').scrollTop = Math.max(0, el.offsetTop - 60); }
  }
  const fecha = () => { if (win) win.classList.add('hidden'); largaBicho(); };
  function acao(a, v, d) {
    if (a === 'x') return fecha(); if (a === 'aba') { aba = v; escolhe(); } if (a === 'sel') { sel = v; if (d && aba === 'bolsa') de = d; for (const e of win.querySelectorAll('.pt-c')) e.classList.toggle('sel', e.dataset.v === v && e.dataset.de === d); return ficha(); }   /* só muda a ficha: a lista não pisca */
    if (a === 'leva' && leva(sel, de)) { de = 'com'; Audio8.sfx('equipa'); } if (a === 'quintal' && poeQuintal(sel, de)) { de = 'quintal'; Audio8.sfx('equipa'); } if (a === 'guarda' && guarda(sel, de)) { de = 'bolsa'; Audio8.sfx('equipa'); }
    if (a === 'levaq' && leva(sel, dorme(sel) > 0 ? 'bolsa' : 'quintal')) Audio8.sfx('equipa'); if (a === 'captura') { fecha(); return irCapturar(sel); } if (a === 'cacar') { fecha(); const l = lugar(sel); if (l.ir) l.ir(); return; } desenha();
  }
  function nearest() { return running && !inTower(P.z) && Math.hypot(P.x - PLACA.x, P.z - PLACA.z) < 3 ? { label: 'Quintal dos Mascotes', fn: () => abre({ aba: 'bolsa' }) } : null; }

  let iniciado = false, bolsaDe = null;
  function update(dt) {
    if (!running) return;
    if (!iniciado) { iniciado = true; montarQuintal(); montarSeg(); }
    if (bolsaDe !== P.inv && P.inv) { bolsaDe = P.inv; for (const k of Object.keys(P.inv)) { const I = /^isca_.+_x\d+$/.test(k) && ITEMS[k]; if (I && I.pacote) { P.inv[I.isca] = (P.inv[I.isca] || 0) + P.inv[k] * I.pacote; delete P.inv[k]; } } }   /* pacote do leilão que caiu na mochila por uma versão antiga do jogo: abre */
    if (capturando && time - capturando.at > 1.2) termina();
    if (cap && (tiraT -= dt) <= 0) { tiraT = .2; if (P.dead) fim('🪤 Você caiu: a captura parou.'); else if (!capturando && !(iscas(cap.t) > 0)) fim(); else { const a = alvo(); if (a && a.d < 40) cap.visto = time; else if (time - cap.visto > 300) fim(`🪤 A captura de ${nome(cap.t)} parou: nenhum por perto há um tempo.`); pintaTira(); } }
    const noSitio = !inTower(P.z) && Math.hypot(P.x - FARM.x, P.z - FARM.z) < 60;
    if (quintal) quintal.visible = noSitio; if (noSitio) moradoresDe();
    for (const o of moradores) {
      o.g.visible = noSitio; if (!noSitio) continue;
      if ((o.wait -= dt) <= 0 && Math.hypot(o.tx - o.x, o.tz - o.z) < 0.5) { o.tx = rand(Q.x0 + 1.2, Q.x1 - 1.2); o.tz = rand(Q.z0 + 1.2, Q.z1 - 1.2); o.wait = rand(2, 5); }
      mexer(o, dt, o.tx, o.tz);
    }
    if (seg) {
      if (seg.t !== junto()) montarSeg();
      if (seg) {
        const tx = P.x - Math.sin(P.face) * 1.8 + Math.cos(P.face) * 0.9, tz = P.z - Math.cos(P.face) * 1.8 - Math.sin(P.face) * 0.9;
        if (Math.hypot(tx - seg.x, tz - seg.z) > 25) { seg.x = tx; seg.z = tz; }
        mexer(seg, dt, tx, tz, 0.6, true); seg.g.visible = !P.dead;   // na Torre também usa o chão do degrau onde ele está (antes usava a altura do herói e afundava na escada)
      }
    } else if (junto()) montarSeg();
  }

  const css = document.createElement('style'); css.textContent = `
    #petwin { position: fixed; inset: 0; z-index: 97; transform: none; width: auto; max-width: none; max-height: none; height: auto; margin: 0; border: 0; border-radius: 0; box-shadow: none; backdrop-filter: none; -webkit-backdrop-filter: none; overflow: hidden; display: flex; align-items: center; justify-content: center; background: rgba(3,8,5,.78); padding: max(7px, env(safe-area-inset-top)) max(9px, env(safe-area-inset-right)) max(7px, env(safe-area-inset-bottom)) max(9px, env(safe-area-inset-left)); font: 600 13px/1.3 'Nunito', sans-serif; color: #34301c; } #petwin.hidden { display: none; } #petwin * { box-sizing: border-box; } #petwin button { font-family: inherit; cursor: pointer; margin: 0; -webkit-tap-highlight-color: transparent; }
    .pt-w { width: min(1200px, 100%); height: min(760px, 100%); display: flex; flex-direction: column; border: 2px solid #a5793a; border-radius: 16px; overflow: hidden; background: radial-gradient(120% 120% at 50% 0%, #2f5a3c, #12241a 78%); box-shadow: 0 24px 70px rgba(0,0,0,.75), inset 0 0 0 1px rgba(255,224,150,.2); } .pt-w header { flex: none; display: flex; align-items: center; gap: 11px; padding: 7px 10px 7px 14px; color: #fff0cf; border-bottom: 1.5px solid rgba(255,214,130,.35); } .pt-w header > img { width: 30px; height: 30px; border-radius: 7px; } .pt-w h2 { margin: 0; font: 800 20px Cinzel, Georgia, serif; color: #ffe6a8; text-shadow: 0 2px 5px #000; }
    .pt-w nav { display: flex; gap: 6px; } .pt-w nav button { padding: 6px 16px; border-radius: 15px; border: 1px solid rgba(255,214,130,.45); background: rgba(0,0,0,.28); color: #f4e6c0; font-weight: 800; font-size: 13px; white-space: nowrap; } .pt-w nav .on { background: linear-gradient(180deg, #f6cf74, #c98a2c); color: #2b1604; border-color: #ffe6a8; } .pt-nv { flex: 1; min-width: 0; display: flex; align-items: center; justify-content: flex-end; } .pt-nv i { display: block; width: min(210px, 100%); height: 10px; border-radius: 5px; background: rgba(0,0,0,.42); border: 1px solid rgba(255,214,130,.4); overflow: hidden; } .pt-nv u { display: block; height: 100%; background: linear-gradient(90deg, #6aa84a, #d8f08a); } .pt-nv span { display: inline-flex; align-items: center; gap: 6px; font-weight: 800; color: #c4f5b0; white-space: nowrap; } .pt-nv img { width: 22px; height: 22px; border-radius: 5px; }
    .pt-x { width: 34px; height: 34px; border-radius: 50%; border: 1px solid #b98a3a; background: rgba(0,0,0,.35); color: #ffd77a; font-size: 15px; font-weight: 800; padding: 0; flex: none; } .pt-m { flex: 1; min-height: 0; display: grid; grid-template-columns: minmax(0, .82fr) minmax(0, 1.18fr); gap: 10px; padding: 10px; } .pt-v { position: relative; min-width: 0; min-height: 0; border-radius: 12px; overflow: hidden; border: 1.5px solid #a5793a; background: #101c18; box-shadow: inset 0 0 30px rgba(0,0,0,.6); } #pt-cv { position: absolute; inset: 0; width: 100%; height: 100%; display: block; touch-action: none; cursor: grab; } .pt-v.so #pt-cv { visibility: hidden; }
    .pt-f { position: absolute; left: 0; right: 0; bottom: 0; padding: 30px 14px 12px; text-align: center; color: #f0ead0; background: linear-gradient(180deg, transparent, rgba(8,18,12,.86) 34%, rgba(8,18,12,.95)); pointer-events: none; } .pt-f button { pointer-events: auto; } .pt-f h3 { margin: 0; font: 800 18px/1.15 Cinzel, Georgia, serif; color: #ffe6a8; text-shadow: 0 2px 5px #000; } .pt-f > small { color: #c6d2b4; font-size: 12px; } .pt-f p { margin: 5px 0 0; font-size: 12.5px; } .pt-f ul { list-style: none; margin: 7px 0 0; padding: 0; display: flex; flex-wrap: wrap; justify-content: center; gap: 6px; } .pt-f li { display: inline-flex; align-items: center; gap: 5px; padding: 4px 10px; border-radius: 10px; background: rgba(255,255,255,.08); border: 1px solid rgba(255,255,255,.14); font-size: 12px; color: #d8dcc4; white-space: nowrap; } .pt-f li img { width: 17px; height: 17px; border-radius: 4px; } .pt-f li.b { color: #ffd76a; font-weight: 800; } .pt-f li.ok { background: rgba(60,150,80,.32); border-color: rgba(130,230,150,.5); color: #c9ffd2; }
    .pt-ac { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; margin-top: 9px; } .pt-b { min-height: 38px; padding: 6px 16px; border-radius: 12px; border: 1px solid rgba(255,214,130,.5); background: rgba(24,52,34,.92); color: #fff0cf; font-weight: 800; font-size: 13px; line-height: 1.1; } .pt-b small { display: block; font-size: 10.5px; opacity: .85; } .pt-b.ouro { background: linear-gradient(180deg, #f8d67e, #c6872a); color: #2b1604; border-color: #ffe9b0; } .pt-b.nao { opacity: .55; cursor: default !important; }
    .pt-pg { min-width: 0; min-height: 0; border-radius: 12px; background: radial-gradient(130% 100% at 20% 10%, #f3ecca, #e0d6a4 66%, #bfb27a); box-shadow: inset 0 0 40px rgba(96,92,36,.32); overflow: hidden; } .pt-ls { height: 100%; overflow-y: auto; -webkit-overflow-scrolling: touch; overscroll-behavior: contain; padding: 4px 13px 16px; position: relative; } .pt-t { display: flex; align-items: baseline; gap: 9px; margin: 9px 0 7px; border-bottom: 1px solid rgba(80,84,34,.32); padding-bottom: 3px; } .pt-t h3 { margin: 0; font: 800 15.5px/1.1 Cinzel, Georgia, serif; color: #2f4a1e; } .pt-t small { font-size: 12px; color: #6a6a3a; }
    .pt-g { display: grid; grid-template-columns: repeat(auto-fill, minmax(86px, 1fr)); gap: 8px; } .pt-c { position: relative; display: flex; flex-direction: column; align-items: center; gap: 3px; padding: 5px 3px 7px; border-radius: 12px; border: 1.5px solid rgba(80,84,34,.26); background: rgba(255,253,236,.45); text-align: center; color: #33340f; } .pt-c > img { width: 66px; height: 66px; object-fit: contain; filter: drop-shadow(0 2px 3px rgba(40,40,10,.45)); } .pt-c b { font-size: 11.5px; line-height: 1.08; } .pt-c.sel { border-color: #c6872a; background: rgba(255,226,140,.62); box-shadow: 0 0 0 1.5px #c6872a; } .pt-c.com { border-color: #3d8a4c; } .pt-c.falta > img { filter: grayscale(1) contrast(.75) brightness(1.05) opacity(.42); } .pt-c.falta b { color: #7c7a52; }
    .pt-c u { position: absolute; right: 5px; top: 4px; padding: 2px 7px; border-radius: 8px; background: #2f5a3c; color: #fff; text-decoration: none; font-size: 11px; font-weight: 800; line-height: 1.1; } .pt-c em { position: absolute; left: 3px; top: 3px; display: inline-flex; align-items: center; gap: 2px; padding: 1px 6px 1px 2px; border-radius: 8px; background: rgba(60,34,10,.88); color: #ffe0a0; font-style: normal; font-size: 11px; font-weight: 800; line-height: 1; } .pt-c em img { width: 17px; height: 17px; } .pt-nada { grid-column: 1 / -1; padding: 7px 10px; border-radius: 10px; border: 1.5px dashed rgba(80,84,34,.35); color: #6a6a3a; font-size: 12.5px; } .pt-vz { height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 11px; text-align: center; } .pt-vz > img { width: 58px; height: 58px; border-radius: 13px; } .pt-vz p { margin: 0; max-width: 360px; font-size: 13.5px; }
    #petcap { position: fixed; left: 50%; bottom: calc(64px + env(safe-area-inset-bottom)); transform: translateX(-50%); z-index: 40; display: flex; align-items: center; gap: 10px; width: min(460px, 56vw); padding: 5px 7px; border-radius: 15px; border: 1.5px solid #c79a48; background: linear-gradient(180deg, rgba(30,58,40,.95), rgba(10,22,16,.95)); box-shadow: 0 8px 26px rgba(0,0,0,.55); font: 700 12px/1.2 'Nunito', sans-serif; color: #f4ecd0; touch-action: manipulation; user-select: none; -webkit-user-select: none; } #petcap.hidden { display: none; } #petcap * { box-sizing: border-box; } #petcap > img { width: 42px; height: 42px; flex: none; } #petcap span { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 3px; } #petcap span b { font: 800 13.5px/1.1 Cinzel, Georgia, serif; color: #ffe6a8; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; } #petcap small { font-size: 11px; line-height: 1.1; color: #cfdcc0; }
    #petcap i { position: relative; display: block; height: 8px; border-radius: 4px; background: rgba(0,0,0,.5); border: 1px solid rgba(255,214,130,.35); overflow: hidden; } #petcap u { display: block; height: 100%; background: linear-gradient(90deg, #c98a2c, #ffd76a); transition: width .18s; } #petcap u.al { background: linear-gradient(90deg, #a83a2a, #f07a5a); } #petcap u.ok { background: #7dff9a; } #petcap button { flex: none; min-height: 40px; padding: 4px 13px; border-radius: 11px; border: 1px solid rgba(255,214,130,.6); background: rgba(0,0,0,.35); color: #ffe9b8; font: 800 12.5px/1.1 'Nunito', sans-serif; cursor: pointer; } #petcap button b { display: block; font-size: 15px; } #petcap .pronto { background: linear-gradient(180deg, #f8d67e, #c6872a); color: #2b1604; border-color: #fff0c0; animation: petpulsa .9s ease-in-out infinite alternate; } #petcap .arm { background: linear-gradient(180deg, #d8573e, #8c2418); border-color: #ffb8a0; color: #fff; } #petcap .x { min-height: 30px; width: 30px; padding: 0; border-radius: 50%; color: #ffd77a; } @keyframes petpulsa { to { box-shadow: 0 0 16px rgba(255,214,110,.75); } }
    @media (min-height: 740px) and (min-width: 1100px) { .pt-w { width: min(1340px, 100%); height: min(840px, 100%); } .pt-w h2 { font-size: 25px; } .pt-w header { padding: 10px 14px 10px 18px; } .pt-w nav button { font-size: 15px; padding: 8px 22px; } .pt-g { grid-template-columns: repeat(auto-fill, minmax(112px, 1fr)); gap: 11px; } .pt-c > img { width: 90px; height: 90px; } .pt-c b { font-size: 13px; } .pt-f h3 { font-size: 24px; } .pt-f li { font-size: 14px; } .pt-t h3 { font-size: 19px; } #petcap { bottom: 92px; width: 480px; } }
    @media (max-height: 520px) { .pt-w header { padding: 4px 7px 4px 10px; gap: 8px; } .pt-w header > img { width: 24px; height: 24px; } .pt-w h2 { font-size: 16px; } .pt-w nav button { padding: 4px 13px; font-size: 12px; } .pt-x { width: 29px; height: 29px; } .pt-m { padding: 7px; gap: 7px; } .pt-f { padding: 22px 8px 8px; } .pt-f h3 { font-size: 15.5px; } .pt-f > small { font-size: 11px; } .pt-f ul { margin-top: 4px; gap: 4px; } .pt-f li { font-size: 11px; padding: 3px 7px; } .pt-ac { margin-top: 6px; gap: 6px; } .pt-b { min-height: 34px; padding: 4px 12px; font-size: 12px; } .pt-g { grid-template-columns: repeat(auto-fill, minmax(78px, 1fr)); gap: 6px; } .pt-c > img { width: 54px; height: 54px; } .pt-c b { font-size: 10.5px; } .pt-t { margin: 7px 0 5px; } .pt-t h3 { font-size: 13.5px; } }
    @media (orientation: portrait) and (max-width: 700px) { .pt-m { grid-template-columns: 1fr; grid-template-rows: minmax(0, 1fr) minmax(0, 1fr); } .pt-w header { flex-wrap: wrap; } .pt-nv { display: none; } #petcap { width: calc(100vw - 24px); bottom: 118px; } }`;
  document.head.appendChild(css);
  return { capturar, segura, bonus, update, nearest, abre, fecha, aberto, quadro, bonusDe, txtBonus, ondeAchar, ondeVive, irPara, simbolo, junto, total, completos, leva, poeQuintal, guarda, ganha, lugar, TIPOS, MAXQ, get cap() { return cap; }, get moradores() { return moradores; } };
})();
