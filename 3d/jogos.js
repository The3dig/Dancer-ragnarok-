// =====================================================================
//  🎮 MASMORRAS DE JOGO: três salas novas na Central das Masmorras do Limiar
//  (pedido do Rone, 20/12: "crie tipos de masmorras novas, o limiar tem que estar cheio").
//
//   - 🧱 Cofre dos Blocos: tudo é feito de blocos de montar. Bata nos bichos e também
//     no cenário (caixotes, torres, estátuas, árvores): tudo quebra e solta moedas. Para
//     completar o cofre é preciso pegar TODAS as moedas da sala.
//   - 🏃 Trilha dos Ventos: corrida sem fim em três pistas. Troque de pista, pule as
//     barreiras e pegue as moedas. Quanto mais longe, mais rápido.
//   - 🕹️ Fliperama do Limiar: uma sala de máquinas antigas com três jogos de tela, em
//     homenagem aos jogos da época do Atari e do fliperama (sem copiar nenhum: nomes,
//     desenhos e fases são nossos): Selva dos Cipós, Invasores do Vazio e Tijolada.
//
//  Ficam fora do mapa (z = TZ), como as Fendas. São de uma pessoa só e funcionam sem
//  internet: nada vai para o servidor. Entrada livre; o prêmio grande vale poucas vezes
//  por dia (PREMIOS_DIA), para ninguém virar fazenda de moedas.
//  Criado para o jogo, não está no livro.
// =====================================================================
'use strict';
const Jogos = (() => {
  if (typeof MASMORRAS === 'undefined' || typeof ZONAS_EXTRA === 'undefined') return null;
  const LIM = typeof Catacumba !== 'undefined' && Catacumba && Catacumba.LIM ? Catacumba.LIM : { x: 2080, z: 1700 };
  const num = n => Math.round(n).toLocaleString('pt-BR');
  const mmss = s => { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  const PREMIOS_DIA = 5;
  const hoje = () => new Date().toISOString().slice(0, 10);
  function J() { P.jogos = P.jogos || { rec: {} }; if (P.jogos.dia !== hoje()) { P.jogos.dia = hoje(); P.jogos.pr = {}; } P.jogos.pr = P.jogos.pr || {}; return P.jogos; }
  const premiosRestam = k => Math.max(0, PREMIOS_DIA - (J().pr[k] || 0));
  const gastaPremio = k => { const j = J(); j.pr[k] = (j.pr[k] || 0) + 1; };
  function dar(it, n, lista) { if (!ITEMS[it] || n <= 0) return; P.inv[it] = (P.inv[it] || 0) + n; lista.push(`${typeof icoTxt === 'function' ? icoTxt(it) : ITEMS[it].ic} ${ITEMS[it].name}${n > 1 ? ' ×' + n : ''}`); }
  function recorde(k, v) { const j = J(); if (v > (j.rec[k] || 0)) { const antes = j.rec[k] || 0; j.rec[k] = v; return antes > 0 ? 'novo' : 'primeiro'; } return ''; }
  const salvar = () => { try { save(); } catch (e) { } };

  // ---------------- molde de sala fora do mapa (entrada, saída pelo arco de luz, painel)
  function sala(o) {
    const M = { i: o.zona, mina: true, zona: o.zona, x: o.x, z: TZ, y: 0, r: o.r };
    ZONAS_EXTRA.push(M);
    if (typeof ZONES !== 'undefined') ZONES[o.zona] = { name: o.nome, music: o.musica };
    const saida = { x: LIM.x + o.portal.x + (o.portal.x < 0 ? 18 : -18), z: LIM.z + o.portal.z };
    const g = new THREE.Group(); g.position.set(M.x, 0, M.z); g.visible = false; scene.add(g);
    const S = { M, g, saida, leaveT: 0, armada: false, dentro: () => Math.abs(P.z - M.z) < M.r + 4 && Math.abs(P.x - M.x) < M.r + 4 };
    S.arco = (zl, cor) => {   /* arco de luz da saída, em z local */
      const pm = PM('pedra_templo.jpg', [1, 1], new THREE.Color(0.75, 0.7, 0.8));
      for (const x of [-1.5, 1.5]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.5, 3.6, 0.5), pm); p.position.set(x, 1.8, zl); g.add(p); }
      const t = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.5, 0.6), pm); t.position.set(0, 3.6, zl); g.add(t);
      const l = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 3.3), new THREE.MeshBasicMaterial({ color: cor || 0xe8e0ff, transparent: true, opacity: 0.6, toneMapped: false, side: THREE.DoubleSide })); l.position.set(0, 1.65, zl - 0.1); g.add(l);
      S.luz = l; S.saidaIn = { x: M.x, z: M.z + zl + 0.5 };
    };
    S.levar = (x, z, face) => {
      if (typeof autoStop === 'function') autoStop('');
      P.x = x; P.z = z; P.y = 0; P.vy = 0; P.face = face ?? Math.PI; camS.yaw = 0; camS.x = P.x; camS.z = P.z; camS.y = 0;
      P.protT = time + 2; Audio8.sfx('warp'); S.leaveT = 1.5; S.armada = false;
    };
    S.sair = msg => {
      const q = (typeof pontoLivre === 'function' && pontoLivre(saida.x, saida.z)) || saida;
      P.x = q.x; P.z = q.z; P.y = groundY(P.x, P.z); P.vy = 0; P.face = o.portal.x < 0 ? -Math.PI / 2 : Math.PI / 2; camS.yaw = 0; Audio8.sfx('warp'); S.leaveT = 1.5;
      if (msg) log(msg, 'sys');
    };
    S.vigiaSaida = (dt, aoSair) => {
      S.leaveT -= dt; if (!S.saidaIn) return;
      if (S.luz) S.luz.material.opacity = 0.45 + Math.sin(time * 2) * 0.15;
      const d = Math.hypot(P.x - S.saidaIn.x, P.z - S.saidaIn.z); if (d > 4) S.armada = true;
      if (S.leaveT <= 0 && S.armada && !P.dead && d < 1.6) aoSair();
    };
    const hud = document.createElement('div'); hud.className = 'jg-hud hidden'; document.body.appendChild(hud); S.hud = hud;
    S.hudOn = on => hud.classList.toggle('hidden', !on);
    return S;
  }

  // ---------------- estilo das telas (painel, fliperama)
  const css = document.createElement('style');
  css.textContent = `
  .jg-hud{position:fixed;left:50%;top:104px;transform:translateX(-50%);z-index:60;background:rgba(14,10,24,.82);border:2px solid #f2c86a;border-radius:12px;padding:6px 14px;color:#fff3d0;font:bold 15px Georgia,serif;text-align:center;pointer-events:none;white-space:nowrap}
  .jg-hud b.pouco{color:#ff7070}.jg-hud small{opacity:.8;font-weight:normal}
  .jg-hud .barra{height:7px;background:#3a2a48;border-radius:4px;margin-top:4px;overflow:hidden}.jg-hud .barra i{display:block;height:100%;background:linear-gradient(90deg,#f2c86a,#ffe9a0)}
  #jg-fliper{position:fixed;inset:0;z-index:200;background:rgba(6,4,12,.94);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;touch-action:none;user-select:none;-webkit-user-select:none}
  #jg-fliper.hidden{display:none}
  #jg-fliper .moldura{border:6px solid #3a2a58;border-radius:14px;box-shadow:0 0 30px #7a4aff88,inset 0 0 20px #000;background:#000;padding:6px;max-width:96vw}
  #jg-fliper canvas{display:block;width:min(92vw,880px,calc((100vh - 190px) * 1.6));aspect-ratio:16/10;image-rendering:pixelated}
  #jg-fliper .topo{display:flex;gap:12px;align-items:center;color:#ffe9a0;font:bold 16px Georgia,serif}
  #jg-fliper .topo button,#jg-fliper .ctl button{font:bold 18px Georgia,serif;color:#fff;background:#3a2a58;border:2px solid #9a7aff;border-radius:12px;padding:6px 14px}
  #jg-fliper .ctl{display:flex;gap:14px;align-items:center}
  #jg-fliper .ctl button{width:64px;height:56px;font-size:24px;padding:0}
  #jg-fliper .ctl button.a{width:84px;background:#7a2a3a;border-color:#ff9a9a}
  #jg-fliper .ctl button:active{filter:brightness(1.6)}
  @media (hover:hover) and (pointer:fine){#jg-fliper .ctl{display:none}}`;
  document.head.appendChild(css);


  // ---------------- 🎵 músicas e efeitos no estilo das máquinas antigas (sintetizados, nada baixado; melodias feitas para o jogo)
  const Chip = (() => {
    let ctx = null, bus = null, cur = null, timer = 0, next = 0, i = 0, ruidoBuf = null;
    const FREQ = n => { const m = /^([A-G])(#?)(\d)$/.exec(n); if (!m) return 0; return 440 * Math.pow(2, ({ C: -9, D: -7, E: -5, F: -4, G: -2, A: 0, B: 2 }[m[1]] + (m[2] ? 1 : 0) + (m[3] - 4) * 12) / 12); };
    function init() { try { if (!ctx) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; ctx = new AC(); bus = ctx.createGain(); bus.gain.value = 0.16; bus.connect(ctx.destination); } if (ctx.state !== 'running') ctx.resume(); } catch (e) { } }
    function tom(f, t, d, tipo = 'square', vol = 1, f2) { if (!ctx || !f) return; const o = ctx.createOscillator(), g = ctx.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g); g.connect(bus); o.start(t); o.stop(t + d + 0.02); }
    function ruido(t, d, vol) { if (!ctx) return; if (!ruidoBuf) { ruidoBuf = ctx.createBuffer(1, ctx.sampleRate * 0.5, ctx.sampleRate); const a = ruidoBuf.getChannelData(0); for (let k = 0; k < a.length; k++) a[k] = Math.random() * 2 - 1; }
      const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = ruidoBuf; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d); s.connect(g); g.connect(bus); s.start(t); s.stop(t + d + 0.02); }
    const sep = t => t.trim().split(/\s+/);
    const MUS = {
      selva: { bpm: 150, m: sep('A4 - C5 A4 D5 - C5 A4 E5 - D5 C5 A4 - G4 - A4 - C5 A4 D5 - E5 G5 A5 - G5 E5 D5 - C5 -'), b: sep('A2 - A2 - D3 - D3 - E3 - E3 - A2 - A2 - A2 - A2 - D3 - D3 - E3 - E3 - A2 - E2 -'), hat: 1 },
      invasores: { bpm: 112, m: sep('- - E4 - - - D4 - - - C4 - - - B3 - - - E4 - - - G4 - - - F#4 - - - B3 -'), b: sep('E2 - D2 - C2 - B1 - E2 - D2 - C2 - B1 - E2 - D2 - C2 - B1 - E2 - G2 - F#2 - B1 -') },
      tijolada: { bpm: 160, m: sep('C5 E5 G5 E5 F5 A5 G5 - E5 G5 C6 G5 D5 F5 E5 -'), b: sep('C3 - G2 - F2 - G2 - C3 - G2 - G2 - C3 -'), hat: 1 },
      salao: { bpm: 128, m: sep('G4 B4 D5 B4 C5 E5 D5 - B4 D5 G5 D5 A4 C5 B4 - G4 B4 D5 G5 E5 C5 A4 - F#4 A4 D5 C5 B4 A4 G4 -'), b: sep('G2 - D3 - C3 - D3 - G2 - D3 - D3 - G2 - G2 - D3 - C3 - A2 - D3 - D3 - G2 - D3 -'), hat: 1 },
      corrida: { bpm: 172, m: sep('E5 E5 G5 E5 A5 G5 E5 D5 C5 D5 E5 - D5 C5 D5 - E5 E5 G5 E5 A5 G5 E5 G5 C6 B5 A5 G5 A5 - - -'), b: sep('C3 C3 G2 G2 A2 A2 G2 G2 F2 F2 C3 C3 G2 G2 G2 G2'), hat: 1 },
      blocos: { bpm: 140, m: sep('C5 - D5 E5 - C5 G5 - F5 E5 D5 - E5 C5 D5 - C5 - D5 E5 - G5 A5 - G5 F5 E5 D5 C5 - - -'), b: sep('C3 - G2 - A2 - E2 - F2 - C3 - G2 - C3 -'), hat: 1 },
    };
    function passo() { if (!cur || !ctx) return; const M = MUS[cur], dur = 60 / M.bpm / 2; if (next < ctx.currentTime - 0.5) next = ctx.currentTime;
      while (next < ctx.currentTime + 0.2) { const a = M.m[i % M.m.length], b = M.b[i % M.b.length]; if (a !== '-') tom(FREQ(a), next, dur * 0.9, 'square', 0.3); if (b !== '-') tom(FREQ(b), next, dur * 0.95, 'triangle', 0.6); if (M.hat && i % 2) ruido(next, 0.03, 0.08); i++; next += dur; } }
    function tocar(n) { init(); if (!ctx || !MUS[n]) return; cur = n; i = 0; next = ctx.currentTime + 0.05; if (!timer) timer = setInterval(passo, 30); }
    function parar() { cur = null; }
    const SFX = { pulo: t => tom(300, t, 0.15, 'square', 0.4, 700), moeda: t => { tom(988, t, 0.07, 'square', 0.35); tom(1319, t + 0.07, 0.15, 'square', 0.35); }, morte: t => tom(440, t, 0.5, 'square', 0.4, 80), tiro: t => tom(1200, t, 0.08, 'square', 0.25, 300), explode: t => ruido(t, 0.25, 0.5),
      bip: t => tom(660, t, 0.05, 'square', 0.3), tijolo: t => tom(880, t, 0.06, 'square', 0.3), cipo: t => tom(200, t, 0.12, 'triangle', 0.5, 400), fim: t => [523, 392, 330, 262].forEach((f, k) => tom(f, t + k * 0.15, 0.14, 'square', 0.35)), onda: t => [523, 659, 784, 1047].forEach((f, k) => tom(f, t + k * 0.08, 0.1, 'square', 0.3)) };
    function sfx(n) { init(); if (ctx && SFX[n]) SFX[n](ctx.currentTime); }
    addEventListener('pointerdown', () => { if (cur) init(); }, true);
    return { init, tocar, parar, sfx };
  })();
  /* quem pede música: as salas e a máquina aberta. Enquanto alguém pede, a música normal do jogo fica desligada (e volta ao sair).
     Quem já tinha desligado a música no 🎵 não ouve a música das salas, só os efeitos. */
  const pedidos = {}; let tocando = null, calei = false;
  function musica(dono, n) {
    if (pedidos[dono] === n) return; pedidos[dono] = n;
    const q = pedidos.arcade || pedidos.jfliper || pedidos.jblocos || pedidos.jcorrida || null; if (q === tocando) return; tocando = q;
    if (q) { if (!calei && Audio8.musicOn && typeof toggleMusic === 'function') { toggleMusic(); calei = true; } if (calei) Chip.tocar(q); }
    else { Chip.parar(); if (calei) { calei = false; if (!Audio8.musicOn && typeof toggleMusic === 'function') toggleMusic(); } }
  }

  // =====================================================================
  //  🧱 COFRE DOS BLOCOS
  // =====================================================================
  const BL = { zona: 'jblocos', x: 2100, r: 30, nome: 'Cofre dos Blocos', icone: '🧱', musica: 'vila', portal: { x: -100, z: 34 }, cor: 0xffc040, css: '#ffc040' };
  const CORES = [0xe03a3a, 0x3a7ae0, 0xf2c030, 0x3ab04a, 0xf2f2f2, 0xff8a2a, 0x9a5ae0];
  const STUD = new THREE.CylinderGeometry(0.13, 0.13, 0.1, 12);
  /* um bloco de montar: caixa + pinos em cima (tamanho em "pinos" de 0,4 m) */
  function bloco(pai, mats, nx, nz, alt, cor, x, y, z) {
    const m = new THREE.MeshLambertMaterial({ color: cor }); mats.push(m);
    const w = nx * 0.4, d = nz * 0.4, b = new THREE.Mesh(new THREE.BoxGeometry(w, alt, d), m); b.position.set(x, y + alt / 2, z); b.castShadow = b.receiveShadow = true; pai.add(b);
    for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) { const s = new THREE.Mesh(STUD, m); s.position.set(x - w / 2 + 0.2 + i * 0.4, y + alt + 0.05, z - d / 2 + 0.2 + k * 0.4); pai.add(s); }
    return b;
  }
  /* modelos (devolvem o formato que o jogo espera: g, mats, h, anim) */
  const MOD = {
    caixote: (r, c) => { bloco(r.g, r.mats, 3, 3, 0.9, c, 0, 0, 0); bloco(r.g, r.mats, 2, 2, 0.4, CORES[(CORES.indexOf(c) + 2) % 7], 0, 0.9, 0); r.h = 1.6; },
    torre: (r, c) => { for (let k = 0; k < 4; k++) bloco(r.g, r.mats, 2 + (k % 2), 2, 0.6, CORES[(CORES.indexOf(c) + k) % 7], (k % 2) * 0.1, k * 0.6, 0); r.h = 2.8; },
    flor: (r, c) => { bloco(r.g, r.mats, 1, 1, 0.9, 0x3ab04a, 0, 0, 0); for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; bloco(r.g, r.mats, 1, 1, 0.2, c, Math.sin(a) * 0.35, 0.9, Math.cos(a) * 0.35); } bloco(r.g, r.mats, 1, 1, 0.25, 0xf2c030, 0, 1.0, 0); r.h = 1.5; },
    arvore: (r, c) => { bloco(r.g, r.mats, 2, 2, 1.4, 0x8a5a2a, 0, 0, 0); bloco(r.g, r.mats, 5, 5, 0.8, 0x2a9a3a, 0, 1.4, 0); bloco(r.g, r.mats, 3, 3, 0.7, 0x3ab04a, 0, 2.2, 0); r.h = 3.2; },
    estatua: (r, c) => { bloco(r.g, r.mats, 4, 4, 0.5, 0x8a8a9a, 0, 0, 0); bloco(r.g, r.mats, 2, 1, 1.0, c, 0, 0.5, 0); bloco(r.g, r.mats, 3, 2, 0.9, c, 0, 1.5, 0); bloco(r.g, r.mats, 2, 2, 0.6, 0xf2d0a0, 0, 2.4, 0); r.h = 3.3; },
    bau: (r, c) => { bloco(r.g, r.mats, 4, 3, 0.8, 0x9a6a2a, 0, 0, 0); bloco(r.g, r.mats, 4, 3, 0.4, 0xf2c030, 0, 0.8, 0); r.h = 1.6; },
    bloquinho: (r, c) => {   /* bicho de blocos: corpo, olhos e perninhas */
      const corpo = new THREE.Group(); r.g.add(corpo); r.corpo = corpo;
      bloco(corpo, r.mats, 3, 2, 0.9, c, 0, 0.35, 0);
      const olho = new THREE.MeshBasicMaterial({ color: 0xffffff }), pup = new THREE.MeshBasicMaterial({ color: 0x111111 });
      for (const s of [-1, 1]) { const o = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 0.05), olho); o.position.set(s * 0.26, 0.95, 0.41); corpo.add(o); const p = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.12, 0.06), pup); p.position.set(s * 0.26, 0.93, 0.44); corpo.add(p); }
      r.pernas = [-1, 1].map(s => { const pg = new THREE.Group(); pg.position.set(s * 0.3, 0.35, 0); r.g.add(pg); bloco(pg, r.mats, 1, 1, 0.35, 0x333340, 0, -0.35, 0); return pg; });
      r.h = 1.5;
    },
    tijolao: (r, c) => {
      const corpo = new THREE.Group(); r.g.add(corpo); r.corpo = corpo;
      bloco(corpo, r.mats, 4, 3, 1.4, c, 0, 0.5, 0); bloco(corpo, r.mats, 2, 2, 0.6, CORES[(CORES.indexOf(c) + 3) % 7], 0, 1.9, 0);
      const olho = new THREE.MeshBasicMaterial({ color: 0xff3030, toneMapped: false });
      for (const s of [-1, 1]) { const o = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.14, 0.05), olho); o.position.set(s * 0.2, 2.25, 0.41); corpo.add(o); }
      r.pernas = [-1, 1].map(s => { const pg = new THREE.Group(); pg.position.set(s * 0.45, 0.5, 0); r.g.add(pg); bloco(pg, r.mats, 2, 2, 0.5, 0x333340, 0, -0.5, 0); return pg; });
      r.h = 2.8;
    },
    rei: (r, c) => {
      const corpo = new THREE.Group(); r.g.add(corpo); r.corpo = corpo;
      bloco(corpo, r.mats, 6, 4, 2.0, 0x9a5ae0, 0, 0.8, 0); bloco(corpo, r.mats, 4, 3, 1.0, 0xf2d0a0, 0, 2.8, 0);
      for (let k = 0; k < 5; k++) bloco(corpo, r.mats, 1, 1, 0.5 + (k % 2) * 0.3, 0xf2c030, -0.8 + k * 0.4, 3.8, 0);   /* coroa */
      const olho = new THREE.MeshBasicMaterial({ color: 0x111111 });
      for (const s of [-1, 1]) { const o = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.3, 0.05), olho); o.position.set(s * 0.35, 3.4, 0.62); corpo.add(o); }
      r.pernas = [-1, 1].map(s => { const pg = new THREE.Group(); pg.position.set(s * 0.6, 0.8, 0); r.g.add(pg); bloco(pg, r.mats, 2, 3, 0.8, 0x3a3a50, 0, -0.8, 0); return pg; });
      r.h = 4.6;
    },
  };
  function fazModelo(tipo, cor) {
    return r => { MOD[tipo](r, cor); r.anim = (m, t) => { if (!r.pernas) return; const a = m.moving ? Math.sin(t * 10 + m.seed) * 0.6 : 0; r.pernas[0].rotation.x = a; r.pernas[1].rotation.x = -a; if (r.corpo) r.corpo.position.y = m.moving ? Math.abs(Math.sin(t * 10 + m.seed)) * 0.08 : 0; if (r.corpo && m.swing) r.corpo.rotation.x = -m.swing * 0.4; }; return r; };
  }
  /* objetos que quebram (vida em golpes do herói) e moedas que soltam */
  const OBJ = { caixote: { n: 'Caixote de Blocos', g: 2, v: 10 }, torre: { n: 'Torre de Blocos', g: 3, v: 20 }, flor: { n: 'Flor de Blocos', g: 1, v: 5 }, arvore: { n: 'Árvore de Blocos', g: 3, v: 15 }, estatua: { n: 'Estátua de Blocos', g: 4, v: 30 }, bau: { n: 'Baú de Ouro', g: 6, v: 50 } };
  const BICHO = { bloquinho: { n: 'Bloquinho', vida: 5, v: 15, sp: 2.8 }, tijolao: { n: 'Tijolão', vida: 10, v: 25, sp: 2.2 }, rei: { n: 'Rei dos Blocos', vida: 60, v: 200, sp: 2.0 } };
  for (const [k, o] of Object.entries(OBJ)) MOBDEF['jb_' + k] = { name: o.n, lv: 1, hp: 100, atk: 0, def: 0, speed: 0, aggro: 0, xp: 0, zeny: [0, 0], respawn: 1e9, drops: [], objeto: true, modelo: null };
  for (const [k, o] of Object.entries(BICHO)) MOBDEF['jb_' + k] = { name: o.n, lv: 1, hp: 100, atk: 10, def: 0, speed: o.sp, aggro: 18, xp: 0, zeny: [0, 0], respawn: 1e9, drops: [], modelo: null, ...(k === 'rei' ? { mini: true } : {}) };

  /* o mapa da sala: posições fixas (sempre a mesma sala, para dar para decorar onde fica cada coisa) */
  const LAYOUT = (() => {
    const L = [], h = s => { let x = Math.sin(s * 91.7) * 43758.5; return x - Math.floor(x); };
    const tipos = ['caixote', 'caixote', 'flor', 'flor', 'torre', 'arvore', 'caixote', 'flor', 'estatua', 'torre'];
    for (let i = 0; i < 46; i++) { const a = i * 2.399, r = 6 + (i * 5.3) % 20; L.push({ t: tipos[i % tipos.length], x: Math.sin(a) * r, z: Math.cos(a) * r * 0.9 - 2, c: CORES[Math.floor(h(i) * 7)] }); }
    L.push({ t: 'bau', x: -10, z: -22, c: 0 }, { t: 'bau', x: 10, z: -22, c: 0 }, { t: 'bau', x: 0, z: -25, c: 0 });
    return L.filter(o => Math.hypot(o.x, o.z - 26) > 6);   /* longe do arco de entrada */
  })();
  const ONDAS = [['bloquinho', 6], ['bloquinho', 6, 'tijolao', 2], ['tijolao', 4, 'bloquinho', 4], ['rei', 1]];
  const TOTAL = LAYOUT.reduce((t, o) => t + OBJ[o.t].v, 0) + ONDAS.reduce((t, w) => { for (let i = 0; i < w.length; i += 2) t += BICHO[w[i]].v * w[i + 1]; return t; }, 0);
  const TEMPO_BL = 10 * 60;

  const Blocos = (() => {
    const S = sala(BL), C = BL, g = S.g;
    /* o chão de placa de montar, paredes de blocos e luz alegre */
    const chao = new THREE.Mesh(new THREE.CircleGeometry(C.r + 1, 48).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x4aa04a })); chao.receiveShadow = true; g.add(chao);
    { const pin = new THREE.InstancedMesh(STUD, new THREE.MeshLambertMaterial({ color: 0x58b058 }), 1400); let n = 0; const m4 = new THREE.Matrix4();
      for (let x = -C.r; x <= C.r && n < 1400; x += 1.6) for (let z = -C.r; z <= C.r && n < 1400; z += 1.6) if (Math.hypot(x, z) < C.r - 0.5) { m4.makeTranslation(x, 0.05, z); pin.setMatrixAt(n++, m4); } pin.count = n; g.add(pin); }
    for (let k = 0; k < 56; k++) { const a = k / 56 * TAU, mats = []; const gg = new THREE.Group(); gg.position.set(Math.sin(a) * (C.r + 0.6), 0, Math.cos(a) * (C.r + 0.6)); gg.rotation.y = a; g.add(gg);
      for (let j = 0; j < 6; j++) bloco(gg, mats, 9, 2, 1.2, CORES[(k + j) % 7], (j % 2) * 0.4, j * 1.2, 0); }
    /* teto de blocos coloridos (Rone 20/12: "no lego não tem teto"), com os pinos virados para baixo */
    { const TY = 6 * 1.2 + 0.05, bx = new THREE.BoxGeometry(3.2, 0.5, 1.6), lst = [];
      for (let x = -C.r - 2; x <= C.r + 2; x += 3.2) for (let z = -C.r - 2; z <= C.r + 2; z += 1.6) if (Math.hypot(x, z) < C.r + 2.5) lst.push([x + ((Math.round(z / 1.6) % 2) ? 1.6 : 0), z]);
      const im = new THREE.InstancedMesh(bx, new THREE.MeshLambertMaterial({ color: 0xffffff }), lst.length), cor = new THREE.Color(), m4 = new THREE.Matrix4();
      lst.forEach(([x, z], k) => { m4.makeTranslation(x, TY + 0.25, z); im.setMatrixAt(k, m4); im.setColorAt(k, cor.setHex(CORES[(Math.abs(Math.round(x * 3 + z * 7))) % 7])); }); g.add(im);
      const pin = new THREE.InstancedMesh(STUD, new THREE.MeshLambertMaterial({ color: 0xf2f2f2 }), lst.length * 2); let n = 0;
      lst.forEach(([x, z], k) => { if (k % 3) return; for (const dx of [-0.8, 0.8]) { m4.makeTranslation(x + dx, TY - 0.05, z); pin.setMatrixAt(n, m4); pin.setColorAt(n, cor.setHex(CORES[(k + (dx > 0 ? 1 : 0)) % 7])); n++; } }); pin.count = n; g.add(pin);
      const luzes = [0xffe0a0, 0xa0d0ff, 0xffa0d0]; for (let k = 0; k < 3; k++) { const pl = new THREE.PointLight(luzes[k], 0.7, 40, 1.4); pl.position.set(Math.sin(k * 2.1) * 12, TY - 0.8, Math.cos(k * 2.1) * 12); g.add(pl); } }
    g.add(new THREE.HemisphereLight(0xfff4e0, 0x6a8a5a, 1.15));
    { const pl = new THREE.PointLight(0xffe0a0, 1.0, 60, 1.2); pl.position.set(0, 6.4, 0); g.add(pl); }
    S.arco(C.r - 0.8, 0xffe9a0);
    const ENTRADA = { x: S.M.x, z: S.M.z + C.r - 6.5 };

    const MOEDA = new THREE.CylinderGeometry(0.2, 0.2, 0.06, 14).rotateX(Math.PI / 2);
    const MOEDA_M = new THREE.MeshPhongMaterial({ color: 0xffcc33, emissive: 0x664400, specular: 0xffffff, shininess: 90 });
    let run = null;
    const meus = () => mobs.filter(m => m.jb);
    function limpar() { for (const m of meus()) { m.dead = true; scene.remove(m.model.g); if (m.lab) m.lab.remove(); } mobs = mobs.filter(m => !m.jb); if (run) for (const c of run.moedas) scene.remove(c.m); }
    function soltar(x, z, y, valor) {
      const n = Math.min(8, Math.max(2, Math.round(valor / 5))), parte = valor / n;
      for (let i = 0; i < n; i++) { const m = new THREE.Mesh(MOEDA, MOEDA_M); m.position.set(x, y, z); scene.add(m); const a = Math.random() * TAU, s = 2 + Math.random() * 3; run.moedas.push({ m, vx: Math.sin(a) * s, vz: Math.cos(a) * s, vy: 5 + Math.random() * 3, t: 0, v: parte }); }
    }
    function criar(tipo, x, z, cor) {
      const k = tipo.slice(3), ob = OBJ[k], bi = BICHO[k];
      MOBDEF[tipo].modelo = fazModelo(k, cor);
      const m = spawnMob(tipo, null, { x, z }), A = stats.atk(), H = stats.maxHp(), D = stats.def ? stats.def() : 0;
      const hp = Math.max(10, Math.round(A * (ob ? ob.g : bi.vida) * 0.95));
      m.d = { ...m.d, lv: P.lv, hp, atk: ob ? 0 : Math.round(D + H * (k === 'rei' ? 0.09 : k === 'tijolao' ? 0.06 : 0.045)), def: 0, xp: ob ? 0 : Math.max(1, Math.round((typeof xpNeed === 'function' ? xpNeed(P.lv) : 1000) * (k === 'rei' ? 0.05 : 0.006))), zeny: [0, 0], semPen: true };
      m.hp = m.maxHp = hp; m.noRespawn = true; m.towerFloor = C.zona; m.jb = true; m.face = Math.random() * TAU;
      const valor = ob ? ob.v : bi.v;
      m.aoMorrer = mm => { if (!run) return; soltar(mm.x, mm.z, (mm.model.h || 1.5) * 0.6, valor); run.quebrados++; if (ob) { Audio8.sfx('hit'); burst(new THREE.Vector3(mm.x, 1, mm.z), cor || 0xffcc33, 26, 6, 0.8); } };
      const sp = m.lab && m.lab.querySelector('span'); if (sp) sp.innerHTML = ob ? `<small>${ob.n}</small>` : `${bi.n} <small>Nv ${P.lv}</small>`;
      if (k === 'rei') m.model.g.scale.setScalar(1.3);
      return m;
    }
    function onda(i) {
      const w = ONDAS[i]; let q = 0;
      for (let j = 0; j < w.length; j += 2) for (let k = 0; k < w[j + 1]; k++, q++) { const a = q * 1.7 + i, r = w[j] === 'rei' ? 0 : 8 + (q % 3) * 4; criar('jb_' + w[j], S.M.x + Math.sin(a) * r, S.M.z - 6 + Math.cos(a) * r * 0.8, CORES[(q + i) % 7]); }
      run.onda = i; run.bichos = true;
      if (w[0] === 'rei') { banner('👑 REI DOS BLOCOS'); Audio8.sfx('boom'); log('👑 <b>O Rei dos Blocos</b> apareceu! Derrube-o: ele guarda a maior pilha de moedas.', 'bad'); }
      else { banner(`🧱 ONDA ${i + 1} DE ${ONDAS.length - 1}`); log(`🧱 <b>Onda ${i + 1}:</b> os bichos de blocos acordaram. Lembre: o cenário também quebra e solta moedas!`, 'bad'); }
    }
    function entrar() {
      if (P.dead) return; Chip.init();
      limpar(); S.levar(ENTRADA.x, ENTRADA.z);
      run = { pegas: 0, moedas: [], quebrados: 0, onda: -1, bichos: false, fim: time + TEMPO_BL, espera: 2, acabou: false, completo: false };
      for (const o of LAYOUT) criar('jb_' + o.t, S.M.x + o.x, S.M.z + o.z, o.c || CORES[3]);
      banner('🧱 COFRE DOS BLOCOS');
      log(`🧱 <b>Cofre dos Blocos:</b> bata em <b>tudo</b>: bichos, caixotes, torres, flores, árvores e estátuas. Tudo quebra e solta moedas. Pegue as <b>${TOTAL} moedas</b> para completar o cofre. Você tem <b>${TEMPO_BL / 60} minutos</b>.`, 'gold');
      S.hudOn(true);
    }
    function premiar(saindo) {
      if (!run || run.pago) return; run.pago = true;
      const frac = run.pegas / TOTAL, ganhou = [], tem = premiosRestam('blocos') > 0;
      const zeny = Math.round(run.pegas * (4 + P.lv * 0.6) * (tem ? 1 : 0.25)); P.zeny += zeny;
      if (tem && frac >= 0.5) { gastaPremio('blocos'); dar('red_g', frac >= 1 ? 5 : 2, ganhou); dar('blue_m', frac >= 1 ? 5 : 2, ganhou); if (frac >= 1) dar('fragmento_dourado', 2, ganhou); }
      const rc = recorde('blocos', Math.round(frac * 100));
      log(`🧱 <b>Cofre dos Blocos:</b> ${run.pegas} de ${TOTAL} moedas (${Math.round(frac * 100)}%). Prêmio: <b>${num(zeny)} cr</b>${ganhou.length ? ', ' + ganhou.join(', ') : ''}.${tem ? '' : ' <small>(os prêmios cheios de hoje já acabaram: amanhã voltam)</small>'}${rc === 'novo' ? ' 🏆 <b>Recorde!</b>' : ''}`, 'gold');
      if (!saindo) { Audio8.sfx('level'); burst(new THREE.Vector3(P.x, P.y + 1.2, P.z), 0xffcc33, 60, 7, 1.2); }
      salvar();
    }
    function update(dt) {
      const dentro = S.dentro(); g.visible = dentro;
      musica('jblocos', dentro ? 'blocos' : null);
      if (!dentro) { if (run) { premiar(true); limpar(); run = null; S.hudOn(false); } return; }
      if (!run) run = { pegas: 0, moedas: [], quebrados: 0, onda: ONDAS.length, acabou: true, completo: false, pago: true, fim: time };
      /* moedas: pulam, caem e voam para o herói (nenhuma se perde) */
      for (let i = run.moedas.length - 1; i >= 0; i--) {
        const c = run.moedas[i], p = c.m.position; c.t += dt; c.m.rotation.y += dt * 6;
        if (c.t < 0.7) { c.vy -= 18 * dt; p.x += c.vx * dt; p.z += c.vz * dt; p.y = Math.max(0.25, p.y + c.vy * dt); if (p.y <= 0.25) { c.vy = Math.abs(c.vy) * 0.4; } }
        else { const dx = P.x - p.x, dz = P.z - p.z, dy = P.y + 1 - p.y, d = Math.hypot(dx, dy, dz), s = Math.min(d, (8 + (c.t - 0.7) * 30) * dt); p.x += dx / d * s; p.y += dy / d * s; p.z += dz / d * s;
          if (d < 0.6) { scene.remove(c.m); run.moedas.splice(i, 1); run.pegas += c.v; if (Math.random() < 0.35) Audio8.sfx('pick'); } }
      }
      run.pegas = Math.min(TOTAL, Math.round(run.pegas * 100) / 100);
      const vivos = meus().filter(m => !m.dead && !m.d.objeto).length, falta = run.fim - time;
      if (!run.acabou) {
        if (vivos === 0 && (run.espera -= dt) <= 0) { if (run.onda + 1 < ONDAS.length) { onda(run.onda + 1); run.espera = 2.5; } }
        const pg = Math.round(run.pegas);
        if (pg >= TOTAL && !run.moedas.length) { run.acabou = run.completo = true; banner('🏆 COFRE COMPLETO!'); log('🏆 <b>Cofre completo!</b> Você pegou todas as moedas. Saia pelo arco de luz.', 'gold'); premiar(); }
        else if (falta <= 0) { run.acabou = true; Audio8.sfx('boom'); banner('⏳ O TEMPO ACABOU'); premiar(); log('⏳ O tempo do cofre acabou. Saia pelo arco de luz e tente de novo para pegar tudo.', 'sys'); }
      }
      const pg = Math.min(TOTAL, Math.round(run.pegas)), resta = meus().filter(m => !m.dead).length;
      S.hud.innerHTML = run.acabou ? `🧱 Cofre dos Blocos: ${run.completo ? '<b>completo!</b>' : `${pg}/${TOTAL}`} · saia pelo arco de luz`
        : `🧱 🪙 <b>${pg}/${TOTAL}</b> · ${resta} para quebrar · <b class="${falta < 60 ? 'pouco' : ''}">⏳ ${mmss(falta)}</b><div class="barra"><i style="width:${(pg / TOTAL * 100).toFixed(1)}%"></i></div>`;
      S.vigiaSaida(dt, () => { premiar(true); limpar(); run = null; S.hudOn(false); S.sair('🧱 Você saiu do Cofre dos Blocos.'); });
    }
    function minimap(mg) {
      const W = mg.canvas.width, H = mg.canvas.height, s = Math.min(W, H) / (2 * C.r + 6), cx = W / 2, cz = H / 2;
      mg.fillStyle = '#1a3a1a'; mg.fillRect(0, 0, W, H); mg.strokeStyle = C.css; mg.lineWidth = 2; mg.beginPath(); mg.arc(cx, cz, C.r * s, 0, TAU); mg.stroke();
      for (const m of meus()) if (!m.dead) { mg.fillStyle = m.d.objeto ? '#ffd860' : '#ff6060'; mg.beginPath(); mg.arc(cx + (m.x - S.M.x) * s, cz + (m.z - S.M.z) * s, m.d.objeto ? 2 : 3, 0, TAU); mg.fill(); }
      mg.fillStyle = '#fff'; mg.beginPath(); mg.arc(cx + (P.x - S.M.x) * s, cz + (P.z - S.M.z) * s, 3.5, 0, TAU); mg.fill();
      mg.textAlign = 'center'; mg.fillStyle = C.css; mg.font = 'bold 12px Georgia'; mg.fillText('🧱 Cofre dos Blocos', W / 2, 14); mg.textAlign = 'left';
    }
    const api = { update, minimap, entrar, saida: S.saida, C };
    MASMORRAS[C.zona] = api;
    return api;
  })();

  // =====================================================================
  //  🏃 TRILHA DOS VENTOS (corrida sem fim em três pistas)
  // =====================================================================
  const CO = { zona: 'jcorrida', x: 2200, r: 44, nome: 'Trilha dos Ventos', icone: '🏃', musica: 'estrelas', portal: { x: 100, z: 34 }, cor: 0x5ad8ff, css: '#5ad8ff' };
  const Corrida = (() => {
    const S = sala(CO), C = CO, g = S.g, PIS = 2.6, ZH = 22;   /* largura da pista; z local onde o herói corre */
    const PX = S.M.x, PZ = S.M.z + ZH;
    /* céu do Limiar, ponte de pedra que rola, pilares dos lados */
    g.add(new THREE.HemisphereLight(0xcfe8ff, 0x3a2a5a, 1.1));
    { const pl = new THREE.PointLight(0xa0e0ff, 1.0, 90, 1.2); pl.position.set(0, 14, ZH - 10); g.add(pl); }
    const ceu = new THREE.Mesh(new THREE.SphereGeometry(C.r + 2, 32, 16), new THREE.MeshBasicMaterial({ color: 0x241a48, side: THREE.BackSide })); g.add(ceu);
    const chaoTex = photo('pedra_templo.jpg', [2, 30]).clone(); chaoTex.needsUpdate = true; chaoTex.wrapS = chaoTex.wrapT = THREE.RepeatWrapping; chaoTex.repeat.set(2, 30);
    const chao = new THREE.Mesh(new THREE.PlaneGeometry(PIS * 3 + 1.4, 84).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ map: chaoTex, color: 0xd8d0e8 })); chao.position.set(0, 0.01, ZH - 40); chao.receiveShadow = true; g.add(chao);
    const faixaM = new THREE.MeshBasicMaterial({ color: 0x5ad8ff, toneMapped: false });
    for (const s of [-1, 1]) { const f = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.03, 84), faixaM); f.position.set(s * PIS / 2, 0.03, ZH - 40); g.add(f); }
    const borda = new THREE.MeshLambertMaterial({ color: 0x6a5a8a });
    for (const s of [-1, 1]) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.5, 84), borda); b.position.set(s * (PIS * 1.5 + 0.9), 0.25, ZH - 40); g.add(b); }
    const pilares = []; const pilM = PM('pedra_templo.jpg', [1, 3], 0xb0a0d0);
    for (let k = 0; k < 14; k++) for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.8, 4 + (k % 3), 0.8), pilM); p.position.set(s * (PIS * 1.5 + 1.6), (4 + (k % 3)) / 2, ZH + 6 - k * 6); g.add(p); pilares.push(p);
      const ch = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 6), faixaM); ch.position.y = (4 + (k % 3)) / 2 + 0.3; p.add(ch); }
    const pedras = []; for (let k = 0; k < 18; k++) { const p = new THREE.Mesh(new THREE.DodecahedronGeometry(1 + (k % 4) * 0.6, 0), borda); p.position.set((k % 2 ? 1 : -1) * (10 + (k * 7) % 14), -2 + (k * 5) % 12, ZH - (k * 9) % 80); g.add(p); pedras.push(p); }
    S.arco(ZH + 14, 0xa0e8ff);   /* a saída fica atrás de quem chega */
    /* coisas da pista */
    const GEO = { baixa: new THREE.BoxGeometry(PIS - 0.3, 0.7, 0.4), alta: new THREE.BoxGeometry(PIS - 0.3, 2.6, 1.4), moeda: new THREE.CylinderGeometry(0.32, 0.32, 0.08, 16).rotateZ(Math.PI / 2), ima: new THREE.TorusGeometry(0.4, 0.13, 8, 16, Math.PI), escudo: new THREE.OctahedronGeometry(0.45) };
    const MAT = { baixa: new THREE.MeshLambertMaterial({ color: 0xe0a030 }), alta: new THREE.MeshLambertMaterial({ color: 0xa03a4a }), moeda: new THREE.MeshPhongMaterial({ color: 0xffcc33, emissive: 0x664400, specular: 0xffffff, shininess: 90 }), ima: new THREE.MeshBasicMaterial({ color: 0xff4a6a, toneMapped: false }), escudo: new THREE.MeshBasicMaterial({ color: 0x8ae8ff, toneMapped: false, transparent: true, opacity: 0.85 }) };
    const faixaAlta = new THREE.MeshBasicMaterial({ color: 0xffe060, toneMapped: false });
    let R = null;
    const k = { lane: 0, jump: false };
    function obj(tipo, lane, z) {
      const m = new THREE.Mesh(GEO[tipo], MAT[tipo]); m.castShadow = true;
      if (tipo === 'alta') { const f = new THREE.Mesh(new THREE.BoxGeometry(PIS - 0.28, 0.15, 1.42), faixaAlta); f.position.y = 0.5; m.add(f); }
      g.add(m); const o = { tipo, lane, z, m, y: tipo === 'baixa' ? 0.35 : tipo === 'alta' ? 1.3 : tipo === 'moeda' ? 1.0 : 1.2 }; R.objs.push(o); return o;
    }
    function semear() {
      /* uma fileira: barreiras em 1 ou 2 pistas (sempre sobra uma livre) e moedas na livre */
      const z = R.prox, dif = Math.min(1, R.dist / 1500), sorte = Math.random();
      const lanes = [-1, 0, 1].sort(() => Math.random() - 0.5);
      if (sorte < 0.35) { obj('baixa', -1, z); obj('baixa', 0, z); obj('baixa', 1, z); for (let i = 0; i < 3; i++) obj('moeda', lanes[0], z + 1.2 * i - 1.2).y = 1.9 + (i === 1 ? 0.4 : 0); }
      else { const nb = Math.random() < 0.35 + dif * 0.4 ? 2 : 1; for (let i = 0; i < nb; i++) obj(Math.random() < 0.7 ? 'alta' : 'baixa', lanes[i], z); for (let i = 0; i < 5; i++) obj('moeda', lanes[2], z - 3 + i * 1.6); }
      if (Math.random() < 0.06) obj(Math.random() < 0.5 ? 'ima' : 'escudo', lanes[2], z - 8);
      R.prox += Math.max(9, 18 - dif * 8) + Math.random() * 4;
    }
    function limpar() { if (R) for (const o of R.objs) g.remove(o.m); }
    function nova() {
      limpar();
      R = { v: 12, dist: 0, moedas: 0, lane: 0, xl: 0, y: 0, vy: 0, objs: [], prox: 55, ima: 0, escudo: 0, conta: 3, morto: false, fimT: 0 };
      k.lane = 0; k.jump = false; for (let i = 0; i < 5; i++) semear();
    }
    function entrar() { if (P.dead) return; Chip.init(); nova(); S.levar(PX, PZ); S.hudOn(true); banner('🏃 TRILHA DOS VENTOS'); log('🏃 <b>Trilha dos Ventos:</b> você corre sozinho. <b>Troque de pista</b> (◀ ▶ ou deslize o dedo para os lados) e <b>pule</b> as barreiras baixas (▲, espaço ou deslize para cima). As barreiras altas (vermelhas) só desviando. Quanto mais longe, mais rápido!', 'gold'); }
    /* controles: teclado e deslizar o dedo (valem só durante a corrida) */
    const correndo = () => R && !R.morto && R.conta <= 0 && S.dentro();
    addEventListener('keydown', e => { if (!correndo()) return; const c = e.key;
      if (c === 'ArrowLeft' || c === 'a' || c === 'A') k.lane = Math.max(-1, k.lane - 1); else if (c === 'ArrowRight' || c === 'd' || c === 'D') k.lane = Math.min(1, k.lane + 1); else if (c === 'ArrowUp' || c === 'w' || c === 'W' || c === ' ') k.jump = true; else return;
      e.preventDefault(); e.stopPropagation(); }, true);
    let t0 = null;
    addEventListener('touchstart', e => { if (!correndo()) return; const t = e.changedTouches[0]; t0 = { x: t.clientX, y: t.clientY, usado: false }; }, { capture: true, passive: true });
    addEventListener('touchmove', e => { if (!correndo() || !t0 || t0.usado) return; const t = e.changedTouches[0], dx = t.clientX - t0.x, dy = t.clientY - t0.y;
      if (Math.abs(dx) > 28 && Math.abs(dx) > Math.abs(dy)) { k.lane = Math.max(-1, Math.min(1, k.lane + (dx > 0 ? 1 : -1))); t0.usado = true; } else if (dy < -28) { k.jump = true; t0.usado = true; } }, { capture: true, passive: true });
    addEventListener('touchend', e => { if (correndo() && t0 && !t0.usado) { const t = e.changedTouches[0]; if (Math.hypot(t.clientX - t0.x, t.clientY - t0.y) < 12) k.jump = true; } t0 = null; }, { capture: true, passive: true });
    function bater() {
      if (R.escudo > 0) { R.escudo = 0; Audio8.sfx('crit'); floater(P.x, P.y + 2, P.z, 'Escudo!', 'miss'); return false; }
      R.morto = true; R.fimT = time; Audio8.sfx('boom'); burst(new THREE.Vector3(P.x, P.y + 1, P.z), 0x5ad8ff, 40, 6, 0.9);
      const metros = Math.round(R.dist), pts = metros + R.moedas * 10, tem = premiosRestam('corrida') > 0, ganhou = [];
      const zeny = Math.round(R.moedas * (3 + P.lv * 0.5) * (tem ? 1 : 0.25) + metros * (tem ? 1 : 0.25)); P.zeny += zeny;
      if (tem && metros >= 300) { gastaPremio('corrida'); dar('red_g', 1 + Math.floor(metros / 600), ganhou); dar('blue_m', 1 + Math.floor(metros / 600), ganhou); if (metros >= 2000) dar('fragmento_dourado', 1, ganhou); }
      const rc = recorde('corrida', pts); salvar();
      setTimeout(() => { if (!S.dentro()) return;
        dialog('🏃 Fim da corrida', `Você correu <b>${num(metros)} m</b> e pegou <b>${R.moedas} moedas</b>: <b>${num(pts)} pontos</b>.${rc ? ' 🏆 <b>Recorde!</b>' : ` Seu recorde: ${num(J().rec.corrida || 0)}.`}<br>Prêmio: <b>${num(zeny)} cr</b>${ganhou.length ? ', ' + ganhou.join(', ') : ''}.<br><small>${tem ? `Prêmios cheios hoje: restam ${premiosRestam('corrida')} de ${PREMIOS_DIA} (correndo 300 m ou mais).` : 'Os prêmios cheios de hoje acabaram: amanhã voltam.'}</small>`,
          [{ label: '🏃 Correr de novo', fn: () => { nova(); } }, { label: '🚪 Sair', fn: () => { limpar(); R = null; S.hudOn(false); S.sair('🏃 Você saiu da Trilha dos Ventos.'); } }]); }, 900);
      return true;
    }
    function update(dt) {
      const dentro = S.dentro(); g.visible = dentro;
      musica('jcorrida', dentro ? 'corrida' : null);
      if (!dentro) { if (R) { limpar(); R = null; S.hudOn(false); } return; }
      if (!R) { nova(); R.morto = true; R.fimT = -99; }
      if (R.morto) { P.x = PX + R.xl; P.z = PZ; P.y = 0; S.hud.innerHTML = `🏃 ${num(R.dist)} m · 🪙 ${R.moedas}`; S.vigiaSaida(dt, () => { limpar(); R = null; S.hudOn(false); S.sair('🏃 Você saiu da Trilha dos Ventos.'); }); return; }
      if (R.conta > 0) { const a = Math.ceil(R.conta); R.conta -= dt; if (Math.ceil(R.conta) !== a && R.conta > 0) { banner(String(Math.ceil(R.conta))); Audio8.sfx('pick'); } if (R.conta <= 0) { banner('JÁ!'); Audio8.sfx('level'); } }
      const corre = R.conta <= 0, v = corre ? R.v : 0;
      if (corre) { R.dist += v * dt; R.v = Math.min(30, 12 + R.dist * 0.012); }
      /* pista e pulo */
      R.lane = k.lane; R.xl += (R.lane * PIS - R.xl) * Math.min(1, dt * 14);
      if (k.jump && R.y <= 0.001) { R.vy = 9.5; Audio8.sfx('miss'); } k.jump = false;
      R.vy -= 26 * dt; R.y = Math.max(0, R.y + R.vy * dt); if (R.y === 0) R.vy = 0;
      if (R.ima > 0) R.ima -= dt; if (R.escudo > 0) R.escudo -= dt;
      /* o mundo vem até você */
      chaoTex.offset.y -= v * dt / (84 / 30); for (const p of pilares) { p.position.z += v * dt; if (p.position.z > ZH + 10) p.position.z -= 84; }
      for (const p of pedras) { p.position.z += v * dt * 0.3; p.rotation.x += dt * 0.2; if (p.position.z > ZH + 12) p.position.z -= 92; }
      R.prox -= v * dt; while (R.prox < 80) semear();
      for (let i = R.objs.length - 1; i >= 0; i--) {
        const o = R.objs[i]; o.z -= v * dt;
        const ox = o.lane * PIS;
        if ((o.tipo === 'moeda' || o.tipo === 'ima' || o.tipo === 'escudo') && R.ima > 0 && o.z < 14 && o.z > -1) { o.lane = o.lane + (R.xl / PIS - o.lane) * Math.min(1, dt * 8); }
        o.m.position.set(o.lane * PIS, o.y + (o.tipo === 'moeda' ? 0 : 0), ZH - o.z); if (o.tipo !== 'baixa' && o.tipo !== 'alta') o.m.rotation.y += dt * 4;
        if (o.z < -6) { g.remove(o.m); R.objs.splice(i, 1); continue; }
        const mesmo = Math.abs(o.lane * PIS - R.xl) < PIS * 0.55;
        if (!mesmo || Math.abs(o.z) > (o.tipo === 'alta' ? 0.9 : 0.5)) continue;
        if (o.tipo === 'moeda') { if (Math.abs(o.y - (R.y + 1)) < 1.3) { R.moedas++; Audio8.sfx('pick'); g.remove(o.m); R.objs.splice(i, 1); } }
        else if (o.tipo === 'ima') { R.ima = 10; log('🧲 <b>Ímã!</b> As moedas vêm até você por 10 s.', 'gold'); g.remove(o.m); R.objs.splice(i, 1); }
        else if (o.tipo === 'escudo') { R.escudo = 15; log('💠 <b>Escudo!</b> Aguenta uma batida (15 s).', 'gold'); g.remove(o.m); R.objs.splice(i, 1); }
        else if (o.tipo === 'baixa' && R.y > 0.75) continue;
        else { g.remove(o.m); R.objs.splice(i, 1); if (bater()) break; }
      }
      /* o herói fica parado no lugar; quem anda é a pista */
      P.x = PX + R.xl; P.z = PZ; P.y = R.y; P.vy = 0; P.face = Math.PI; camS.yaw = 0;
      S.hud.innerHTML = R.conta > 0 ? '🏃 Prepare-se…' : `🏃 <b>${num(R.dist)} m</b> · 🪙 <b>${R.moedas}</b>${R.ima > 0 ? ' · 🧲' : ''}${R.escudo > 0 ? ' · 💠' : ''} <small>· recorde ${num(J().rec.corrida || 0)}</small>`;
    }
    function minimap(mg) {
      const W = mg.canvas.width, H = mg.canvas.height; mg.fillStyle = '#1a1438'; mg.fillRect(0, 0, W, H);
      mg.fillStyle = '#3a2a6a'; mg.fillRect(W / 2 - 30, 20, 60, H - 30);
      for (const s of [-1, 1]) { mg.fillStyle = '#5ad8ff'; mg.fillRect(W / 2 + s * 10 - 1, 20, 2, H - 30); }
      if (R) { for (const o of R.objs) { if (o.z > 60) continue; mg.fillStyle = o.tipo === 'moeda' ? '#ffcc33' : o.tipo === 'alta' ? '#ff5060' : o.tipo === 'baixa' ? '#e0a030' : '#8ae8ff'; mg.fillRect(W / 2 + o.lane * 20 - 4, H - 24 - o.z * (H - 50) / 60, 8, o.tipo === 'moeda' ? 3 : 5); }
        mg.fillStyle = '#fff'; mg.beginPath(); mg.arc(W / 2 + R.xl / PIS * 20, H - 22, 4, 0, TAU); mg.fill(); }
      mg.textAlign = 'center'; mg.fillStyle = C.css; mg.font = 'bold 12px Georgia'; mg.fillText('🏃 Trilha dos Ventos', W / 2, 14); mg.textAlign = 'left';
    }
    const api = { update, minimap, entrar, saida: S.saida, C };
    MASMORRAS[C.zona] = api;
    return api;
  })();

  // =====================================================================
  //  🕹️ FLIPERAMA DO LIMIAR (sala com três máquinas; cada uma abre um jogo de tela)
  // =====================================================================
  const FL = { zona: 'jfliper', x: 2300, r: 26, nome: 'Fliperama do Limiar', icone: '🕹️', musica: 'cidade', portal: { x: -100, z: -40 }, cor: 0xff5ad8, css: '#ff7ae0' };
  const GAMES = {
    selva: { nome: 'Selva dos Cipós', cor: '#3ab04a', fichas: p => Math.floor(p / 100), dica: 'Corra, pule os buracos, os troncos e as aranhas. Nos buracos grandes, pule no cipó e solte (▲) do outro lado. Pegue as barras de ouro. 2 minutos, 3 vidas.' },
    invasores: { nome: 'Invasores do Vazio', cor: '#9a7aff', fichas: p => Math.floor(p / 150), dica: 'Os olhos do Vazio descem em fileiras. Ande (◀ ▶) e atire (A). Não deixe chegarem embaixo. 3 vidas.' },
    tijolada: { nome: 'Tijolada', cor: '#ff8a2a', fichas: p => Math.floor(p / 100), dica: 'Rebata a bola com a tábua (◀ ▶) e quebre todos os tijolos. A lança a bola. 3 vidas.' },
  };
  const Fliper = (() => {
    const S = sala(FL), C = FL, g = S.g;
    const chao = new THREE.Mesh(new THREE.CircleGeometry(C.r + 1, 40).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x1a1428 })); g.add(chao);
    { const q = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.9, 1.9).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), 900); let n = 0; const m4 = new THREE.Matrix4(), cor = new THREE.Color(), cs = [0x3a1a5a, 0x1a2a5a, 0x5a1a4a];
      for (let x = -C.r; x <= C.r; x += 2) for (let z = -C.r; z <= C.r; z += 2) if (Math.hypot(x, z) < C.r + 0.5 && n < 900) { m4.makeTranslation(x, 0.02, z); q.setMatrixAt(n, m4); q.setColorAt(n, cor.setHex(cs[(Math.round(x / 2) + Math.round(z / 2) + 30) % 3])); n++; } q.count = n; g.add(q); }
    const parede = new THREE.Mesh(new THREE.CylinderGeometry(C.r + 0.5, C.r + 0.5, 7, 40, 1, true), new THREE.MeshLambertMaterial({ color: 0x2a1a3a, side: THREE.BackSide })); parede.position.y = 3.5; g.add(parede);
    const neonM = [0xff5ad8, 0x5ad8ff, 0xffe060].map(c => new THREE.MeshBasicMaterial({ color: c, toneMapped: false }));
    for (let k = 0; k < 3; k++) { const n = new THREE.Mesh(new THREE.TorusGeometry(C.r + 0.3, 0.06, 6, 80), neonM[k]); n.rotation.x = Math.PI / 2; n.position.y = 1.5 + k * 1.8; g.add(n); }
    const teto = new THREE.Mesh(new THREE.CircleGeometry(C.r + 1, 40).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x0e0a18 })); teto.position.y = 7; g.add(teto);
    g.add(new THREE.HemisphereLight(0xe0d0ff, 0x302040, 0.9));
    { const pl = new THREE.PointLight(0xff9ae8, 1.1, 40, 1.3); pl.position.set(0, 6, -2); g.add(pl); }
    S.arco(C.r - 0.8, 0xffb0f0);
    const ENTRADA = { x: S.M.x, z: S.M.z + C.r - 5 }, GARRAS = [];
    /* as máquinas: gabinete, tela com o nome do jogo e o painel de botões */
    function telaTex(id) {
      const c = document.createElement('canvas'); c.width = 256; c.height = 192; const x = c.getContext('2d'), G = GAMES[id];
      x.fillStyle = '#000'; x.fillRect(0, 0, 256, 192); x.fillStyle = G.cor; x.font = 'bold 26px monospace'; x.textAlign = 'center';
      const pal = G.nome.split(' '); pal.forEach((p, i) => x.fillText(p.toUpperCase(), 128, 60 + i * 30 - (pal.length - 2) * 15));
      x.fillStyle = '#fff'; x.font = 'bold 16px monospace'; x.fillText('APERTE PARA JOGAR', 128, 170);
      if (id === 'selva') { x.fillStyle = '#3a8a2a'; x.fillRect(20, 130, 216, 8); x.fillStyle = '#ffcc33'; x.fillRect(180, 120, 14, 8); }
      if (id === 'invasores') for (let i = 0; i < 6; i++) { x.fillStyle = '#9a7aff'; x.fillRect(40 + i * 32, 128, 18, 10); }
      if (id === 'tijolada') for (let i = 0; i < 7; i++) { x.fillStyle = ['#e03a3a', '#ff8a2a', '#f2c030'][i % 3]; x.fillRect(22 + i * 31, 128, 28, 9); }
      const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; return t;
    }
    /* salão de parque dos anos 90 (Rone 20/12): máquinas em volta da parede e duas fileiras no meio, de costas uma para a outra */
    const IDS = ['selva', 'invasores', 'tijolada'], POS = [];
    for (let k = 0; k < 13; k++) { const a = Math.PI * (0.28 + k / 12 * 1.44), r = C.r - 2.2; POS.push([IDS[k % 3], Math.sin(a) * r, Math.cos(a) * r, Math.atan2(-Math.sin(a), -Math.cos(a))]); }
    for (const fila of [-1, 1]) for (let k = 0; k < 4; k++) POS.push([IDS[(k + (fila > 0 ? 1 : 0)) % 3], -5.4 + k * 3.6, -3 + fila * 1.2, fila > 0 ? 0 : Math.PI]);
    const MAQ = POS.map(([id, x, z, ry]) => {
      const gg = new THREE.Group(); gg.position.set(x, 0, z); gg.rotation.y = ry; g.add(gg); const G = GAMES[id], cor = new THREE.Color(G.cor);
      const corpo = new THREE.MeshLambertMaterial({ color: cor.clone().multiplyScalar(0.55) }), preto = new THREE.MeshLambertMaterial({ color: 0x141018 });
      const b = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.6, 1.1), corpo); b.position.y = 1.3; b.castShadow = true; gg.add(b);
      const painel = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.15, 0.6), preto); painel.position.set(0, 1.15, 0.75); painel.rotation.x = 0.35; gg.add(painel);
      for (const [bx, c] of [[-0.35, 0xff3030], [0.15, 0x30a0ff], [0.4, 0xffe030]]) { const bt = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.06, 10), new THREE.MeshBasicMaterial({ color: c, toneMapped: false })); bt.position.set(bx, 1.26, 0.78); gg.add(bt); }
      const tela = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.9), new THREE.MeshBasicMaterial({ map: telaTex(id), toneMapped: false })); tela.position.set(0, 1.9, 0.56); gg.add(tela);
      const letreiro = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.35, 0.3), new THREE.MeshBasicMaterial({ color: cor, toneMapped: false })); letreiro.position.set(0, 2.75, 0.45); gg.add(letreiro);
      const wx = S.M.x + x + Math.sin(ry) * 1.6, wz = S.M.z + z + Math.cos(ry) * 1.6;
      if (typeof addOb === 'function') addOb(S.M.x + x, S.M.z + z, 0.9);
      return { id, gg, tela, wx, wz, arm: true };
    });
    /* enfeites do salão: letreiro de neon, balcão de prêmios e máquinas de garra (só enfeite) */
    { const c = document.createElement('canvas'); c.width = 1024; c.height = 192; const x = c.getContext('2d');
      x.fillStyle = '#0a0612'; x.fillRect(0, 0, 1024, 192); x.font = '900 120px Georgia'; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.shadowColor = '#ff5ad8'; x.shadowBlur = 30; x.fillStyle = '#ffb0f0'; x.fillText('FLIPERAMA', 512, 100);
      const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding;
      const l = new THREE.Mesh(new THREE.PlaneGeometry(10, 1.9), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); l.position.set(0, 5.4, -C.r + 0.7); g.add(l); }
    { const madeira = new THREE.MeshLambertMaterial({ color: 0x6a3a5a }), vidro = new THREE.MeshPhongMaterial({ color: 0xbfe8ff, transparent: true, opacity: 0.25, shininess: 100 });
      const bal = new THREE.Mesh(new THREE.BoxGeometry(5, 1.1, 1.2), madeira); bal.position.set(-9, 0.55, 12); bal.rotation.y = 0.9; g.add(bal);
      const tampo = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.12, 1.4), neonM[0]); tampo.position.set(-9, 1.15, 12); tampo.rotation.y = 0.9; g.add(tampo);
      if (typeof addOb === 'function') { addOb(S.M.x - 9, S.M.z + 12, 2.2); }
      const cores = [0xff5a6a, 0xffe060, 0x5ad8ff, 0x7aff8a];
      for (let i = 0; i < 6; i++) { const u = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), new THREE.MeshLambertMaterial({ color: cores[i % 4] })); u.position.set(-9 + Math.cos(0.9) * (-2 + i * 0.8), 1.5, 12 - Math.sin(0.9) * (-2 + i * 0.8)); g.add(u); }   /* bichinhos de pelúcia no balcão */
      for (const gx of [9, 11.5]) { const gg = new THREE.Group(); gg.position.set(gx, 0, 11 - (gx - 9) * 0.8); gg.rotation.y = -0.9; g.add(gg);
        const base = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.0, 1.6), new THREE.MeshLambertMaterial({ color: 0xff5ad8 })); base.position.y = 0.5; gg.add(base);
        const cx = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.6, 1.5), vidro); cx.position.y = 1.8; gg.add(cx);
        for (let i = 0; i < 7; i++) { const u = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 6), new THREE.MeshLambertMaterial({ color: cores[(i + gx) % 4] })); u.position.set(-0.45 + (i % 3) * 0.45, 1.2, -0.4 + Math.floor(i / 3) * 0.4); gg.add(u); }
        const topo = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.3, 1.6), new THREE.MeshLambertMaterial({ color: 0xff5ad8 })); topo.position.y = 2.75; gg.add(topo);
        const garra = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.3, 4), neonM[2]); garra.position.y = 2.3; gg.add(garra); gg.userData.garra = garra;
        if (typeof addOb === 'function') addOb(S.M.x + gx, S.M.z + 11 - (gx - 9) * 0.8, 1.1); GARRAS.push(gg); } }
    let ok = false;
    function entrar() { if (P.dead) return; Chip.init(); S.levar(ENTRADA.x, ENTRADA.z); S.hudOn(true); ok = true; banner('🕹️ FLIPERAMA DO LIMIAR'); log('🕹️ <b>Fliperama do Limiar:</b> um salão de parque cheio de máquinas antigas. Chegue perto de uma para jogar. Cada partida vira <b>fichas</b>, e as fichas viram créditos (e o recorde fica guardado).', 'gold'); }
    function update(dt) {
      const dentro = S.dentro(); g.visible = dentro;
      musica('jfliper', dentro ? 'salao' : null);
      if (!dentro) { if (ok) { ok = false; S.hudOn(false); } return; }
      if (!ok) { ok = true; S.hudOn(true); }
      const j = J();
      S.hud.innerHTML = `🕹️ Fliperama · prêmios cheios hoje: <b>${premiosRestam('fliper') * 2}</b> <small>· recordes: 🌴 ${num(j.rec.selva || 0)} · 👁️ ${num(j.rec.invasores || 0)} · 🧱 ${num(j.rec.tijolada || 0)}</small>`;
      for (const gg of GARRAS) { const ga = gg.userData.garra; ga.position.x = Math.sin(time * 0.7 + gg.position.x) * 0.5; ga.position.z = Math.cos(time * 0.5 + gg.position.x) * 0.5; }
      for (const q of MAQ) { q.tela.material.color.setScalar(0.85 + Math.sin(time * 3 + q.wx) * 0.15);
        const d = Math.hypot(P.x - q.wx, P.z - q.wz);
        if (d > 3) q.arm = true; else if (d < 1.6 && q.arm && !P.dead && !(typeof dialogOpen !== 'undefined' && dialogOpen) && !Arcade.aberto()) { q.arm = false; perguntar(q.id); } }
      S.vigiaSaida(dt, () => { ok = false; S.hudOn(false); S.sair('🕹️ Você saiu do Fliperama do Limiar.'); });
    }
    function perguntar(id) {
      const G = GAMES[id]; Audio8.sfx('pick');
      dialog(`🕹️ ${G.nome}`, `${G.dica}<br><br>Seu recorde: <b>${num(J().rec[id] || 0)}</b>.`, [{ label: '▶️ Jogar', fn: () => { Arcade.abrir(id); } }, { label: 'Agora não' }]);
    }
    function minimap(mg) {
      const W = mg.canvas.width, H = mg.canvas.height, s = Math.min(W, H) / (2 * C.r + 6), cx = W / 2, cz = H / 2;
      mg.fillStyle = '#140c20'; mg.fillRect(0, 0, W, H); mg.strokeStyle = C.css; mg.lineWidth = 2; mg.beginPath(); mg.arc(cx, cz, C.r * s, 0, TAU); mg.stroke();
      for (const q of MAQ) { mg.fillStyle = GAMES[q.id].cor; mg.fillRect(cx + (q.wx - S.M.x) * s - 4, cz + (q.wz - S.M.z) * s - 4, 8, 8); }
      mg.fillStyle = '#fff'; mg.beginPath(); mg.arc(cx + (P.x - S.M.x) * s, cz + (P.z - S.M.z) * s, 3.5, 0, TAU); mg.fill();
      mg.textAlign = 'center'; mg.fillStyle = C.css; mg.font = 'bold 12px Georgia'; mg.fillText('🕹️ Fliperama', W / 2, 14); mg.textAlign = 'left';
    }
    const api = { update, minimap, entrar, saida: S.saida, C };
    MASMORRAS[C.zona] = api;
    return api;
  })();

  // ---------------- a tela do fliperama (320×200, desenho de pixel)
  const Arcade = (() => {
    const W = 320, H = 200;
    const el = document.createElement('div'); el.id = 'jg-fliper'; el.className = 'hidden';
    el.innerHTML = `<div class="topo"><span id="jg-tit"></span><button id="jg-sair">✕ Sair</button></div><div class="moldura"><canvas width="${W}" height="${H}"></canvas></div>
      <div class="ctl"><button data-k="l">◀</button><button data-k="r">▶</button><button data-k="u">▲</button><button data-k="a" class="a">A</button></div>`;
    document.body.appendChild(el);
    const cv = el.querySelector('canvas'), x = cv.getContext('2d');
    const K = { l: 0, r: 0, u: 0, a: 0 }, ED = { u: 0, a: 0 };
    let jogo = null, id = '', raf = 0, ult = 0;
    const mapa = { ArrowLeft: 'l', a: 'l', A: 'l', ArrowRight: 'r', d: 'r', D: 'r', ArrowUp: 'u', w: 'u', W: 'u', ' ': 'a', Enter: 'a', z: 'a', Z: 'a', x: 'a', X: 'a' };
    addEventListener('keydown', e => { if (!jogo) return; if (e.key === 'Escape') { fechar(); return; } const k = mapa[e.key]; if (!k) return; if (!K[k] && k in ED) ED[k] = 1; K[k] = 1; e.preventDefault(); e.stopPropagation(); }, true);
    addEventListener('keyup', e => { if (!jogo) return; const k = mapa[e.key]; if (k) { K[k] = 0; e.preventDefault(); e.stopPropagation(); } }, true);
    for (const b of el.querySelectorAll('.ctl button')) { const k = b.dataset.k;
      const on = e => { e.preventDefault(); if (!K[k] && k in ED) ED[k] = 1; K[k] = 1; }, off = e => { e.preventDefault(); K[k] = 0; };
      b.addEventListener('touchstart', on, { passive: false }); b.addEventListener('touchend', off, { passive: false }); b.addEventListener('touchcancel', off); b.addEventListener('mousedown', on); b.addEventListener('mouseup', off); b.addEventListener('mouseleave', off); }
    el.querySelector('#jg-sair').onclick = () => fechar();
    const R_ = (a, b, c, d, cor) => { x.fillStyle = cor; x.fillRect(Math.round(a), Math.round(b), Math.round(c), Math.round(d)); };
    const txt = (t, a, b, cor = '#fff', tam = 10, al = 'left') => { x.fillStyle = cor; x.font = `bold ${tam}px monospace`; x.textAlign = al; x.fillText(t, a, b); };
    function abrir(qual) {
      Chip.init(); musica('arcade', qual);
      id = qual; jogo = FAB[qual](); el.classList.remove('hidden'); el.querySelector('#jg-tit').textContent = '🕹️ ' + GAMES[qual].nome;
      for (const k in K) K[k] = 0; ult = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(laco);
      if (typeof Audio8 !== 'undefined') Audio8.sfx('warp');
    }
    function fechar() {
      if (!jogo) return; const j = jogo; jogo = null; cancelAnimationFrame(raf); el.classList.add('hidden'); musica('arcade', null);
      if (!j.acabou && j.pts > 0) fimDe(j, true);
    }
    function fimDe(j, saiu) {
      if (j.pago) return; j.pago = true; if (!saiu) Chip.sfx('fim');
      const pts = Math.round(j.pts), fichas = GAMES[id].fichas(pts), tem = premiosRestam('fliper') > 0 || (J().pr.fliperMeio || 0) > 0;
      let zeny = 0;
      if (fichas > 0) { zeny = Math.round(fichas * (20 + P.lv * 3) * (tem ? 1 : 0.25)); P.zeny += zeny;
        if (tem) { const jj = J(); if (jj.pr.fliperMeio) { jj.pr.fliperMeio = 0; } else { gastaPremio('fliper'); jj.pr.fliperMeio = 1; } } }
      /* 🎁 a surpresa: às vezes a máquina cospe um prêmio do balcão */
      const surpresa = []; if (fichas >= 2 && tem && Math.random() < Math.min(0.6, 0.15 + fichas * 0.05)) { const S2 = [['fragmento_dourado', 1], ['red_g', 5], ['blue_m', 5], ['fragmento_dourado', 2]], [it, n] = S2[Math.floor(Math.random() * S2.length)]; dar(it, n, surpresa); }
      const rc = recorde(id, pts); salvar();
      log(`🕹️ <b>${GAMES[id].nome}:</b> ${num(pts)} pontos${rc ? ' 🏆 <b>recorde!</b>' : ''} · ${fichas} ficha${fichas === 1 ? '' : 's'} = <b>${num(zeny)} cr</b>.`, 'gold');
      if (surpresa.length) { log(`🎁 <b>Surpresa!</b> A máquina tocou a sirene e soltou um prêmio: ${surpresa.join(', ')}.`, 'gold'); if (typeof Audio8 !== 'undefined') Audio8.sfx('level'); }
    }
    function laco(t) {
      if (!jogo) return; const dt = Math.min(0.05, (t - ult) / 1000); ult = t;
      if (!jogo.acabou) jogo.passo(dt); else if (ED.a || ED.u) { jogo = FAB[id](); }
      x.fillStyle = '#000'; x.fillRect(0, 0, W, H); jogo.desenha();
      txt(`${num(Math.round(jogo.pts))}`, 6, 11, '#ffe060'); txt('♥'.repeat(Math.max(0, jogo.vidas)), W - 6, 11, '#ff5a6a', 10, 'right');
      if (jogo.acabou) { if (!jogo.pago) fimDe(jogo); R_(60, 70, 200, 60, 'rgba(0,0,0,.8)'); txt('FIM DE JOGO', W / 2, 92, '#ff5a6a', 16, 'center'); txt(`${num(Math.round(jogo.pts))} pontos`, W / 2, 110, '#fff', 11, 'center'); txt('A: jogar de novo', W / 2, 124, '#ffe060', 9, 'center'); }
      ED.a = ED.u = 0;
      raf = requestAnimationFrame(laco);
    }
    const choca = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

    const FAB = {
      /* 🌴 Selva dos Cipós: telas lado a lado na mata, buracos, cipós, troncos, aranhas e ouro */
      selva() {
        const CH = 150, hs = s => { let v = Math.sin(s * 127.1 + 7) * 43758.5453; return v - Math.floor(v); };
        const S = { pts: 0, vidas: 3, acabou: false, tela: 0, x: 20, y: CH, vy: 0, chao: true, tempo: 120, inv: 0, cipo: null, solto: 0, ouro: {}, tela0: -1 };
        function montar() {
          const h = hs(S.tela), tipo = S.tela === 0 ? 'nada' : ['buraco', 'cipo', 'troncos', 'aranha', 'cipo', 'troncos'][Math.floor(h * 6)];
          S.cena = { tipo, buraco: tipo === 'buraco' ? [140, 178] : tipo === 'cipo' ? [100, 220] : null, troncos: tipo === 'troncos' ? [{ x: 200 }, { x: 290 }] : [], aranha: tipo === 'aranha' ? { x: 160, v: 45 } : null, ouro: S.tela > 0 && hs(S.tela + 0.5) < 0.5 && !S.ouro[S.tela] ? (tipo === 'cipo' ? 270 : 280) : 0, ang: 0 };
        }
        montar();
        const morrer = () => { Chip.sfx('morte'); S.vidas--; S.inv = 1.5; S.x = 20; S.y = CH; S.vy = 0; S.cipo = null; if (S.vidas <= 0) S.acabou = true; };
        return { get pts() { return S.pts; }, get vidas() { return S.vidas; }, get acabou() { return S.acabou; }, set acabou(v) { S.acabou = v; },
          passo(dt) {
            S.tempo -= dt; if (S.tempo <= 0) { S.acabou = true; return; } S.inv -= dt; S.solto -= dt;
            const c = S.cena; c.ang = Math.sin(performance.now() / 1000 * 1.7) * 0.95;
            const piv = { x: 160, y: 22 }, L = 100, ponta = { x: piv.x + Math.sin(c.ang) * L, y: piv.y + Math.cos(c.ang) * L };
            if (S.cipo) { S.x = ponta.x - 4; S.y = ponta.y + 12; if (ED.u || ED.a) { S.cipo = null; S.solto = 0.8; S.vy = -120; S.chao = false; S.vx = K.r ? 100 : K.l ? -100 : (Math.cos(performance.now() / 1000 * 1.7) >= 0 ? 100 : -100); Chip.sfx('pulo'); } }   /* solto: não agarra de novo logo em seguida (antes ficava preso na corda, Rone 20/12) */
            else {
              const vx = (K.r - K.l) * 80; S.x += (S.chao ? vx : (S.vx ?? vx)) * dt;
              if (S.chao && (ED.u || ED.a)) { S.vy = -175; S.chao = false; S.vx = vx; Chip.sfx('pulo'); }
              if (!S.chao) { S.vy += 480 * dt; S.y += S.vy * dt; if (K.r || K.l) S.vx = vx; }
              const noBuraco = c.buraco && S.x + 4 > c.buraco[0] && S.x + 4 < c.buraco[1];
              if (!S.chao && S.y >= CH && !(noBuraco)) { S.y = CH; S.vy = 0; S.chao = true; S.vx = undefined; }
              if (S.chao && noBuraco) { S.chao = false; S.vy = 20; }
              if (S.y > H + 10) morrer();
              if (c.tipo === 'cipo' && !S.chao && S.solto <= 0 && Math.hypot(S.x + 4 - ponta.x, S.y - 12 - ponta.y) < 14) { S.cipo = true; Chip.sfx('cipo'); }
            }
            if (S.x > W - 6) { S.tela++; S.x = 6; montar(); S.pts += 10; } else if (S.x < 0) { if (S.tela > 0) { S.tela--; S.x = W - 10; montar(); } else S.x = 0; }
            const eu = { x: S.x, y: S.y - 16, w: 8, h: 16 };
            for (const t of c.troncos) { t.x -= 55 * dt; if (t.x < -12) t.x = W + 10; if (S.inv <= 0 && choca(eu, { x: t.x, y: CH - 10, w: 12, h: 10 })) morrer(); }
            if (c.aranha) { const a = c.aranha; a.x += a.v * dt; if (a.x < 90 || a.x > 250) a.v *= -1; if (S.inv <= 0 && choca(eu, { x: a.x, y: CH - 7, w: 12, h: 7 })) morrer(); }
            if (c.ouro && choca(eu, { x: c.ouro, y: CH - 10, w: 12, h: 8 })) { S.pts += 200; S.ouro[S.tela] = 1; c.ouro = 0; Chip.sfx('moeda'); }
          },
          desenha() {
            const c = S.cena;
            R_(0, 0, W, H, '#0e2a14'); for (let i = 0; i < 8; i++) { R_(i * 42 + 8, 20, 10, CH - 20, '#3a2414'); R_(i * 42 - 6, 14, 38, 22, '#1e5a22'); }
            R_(0, 16, W, 6, '#2a7a2a'); R_(0, CH, W, H - CH, '#5a3a1a'); R_(0, CH, W, 4, '#8a6a2a');
            if (c.buraco) R_(c.buraco[0], CH, c.buraco[1] - c.buraco[0], H - CH, '#000');
            if (c.tipo === 'cipo') { const px = 160 + Math.sin(c.ang) * 100, py = 22 + Math.cos(c.ang) * 100; x.strokeStyle = '#7ac040'; x.lineWidth = 2; x.beginPath(); x.moveTo(160, 22); x.lineTo(px, py); x.stroke(); }
            for (const t of c.troncos) { R_(t.x, CH - 10, 12, 10, '#7a4a20'); R_(t.x + 3, CH - 7, 6, 4, '#a07040'); }
            if (c.aranha) { const a = c.aranha; R_(a.x + 2, CH - 7, 8, 5, '#c03030'); for (let k = 0; k < 3; k++) { R_(a.x - 1 + k * 5, CH - 3, 2, 3, '#c03030'); } }
            if (c.ouro) { R_(c.ouro, CH - 8, 12, 7, '#ffcc33'); R_(c.ouro + 2, CH - 7, 4, 2, '#fff6b0'); }
            if (S.inv <= 0 || Math.floor(S.inv * 10) % 2) { R_(S.x + 1, S.y - 16, 6, 5, '#f0c090'); R_(S.x, S.y - 11, 8, 6, '#e8e0f0'); R_(S.x + 1, S.y - 5, 2, 5, '#3a2a6a'); R_(S.x + 5, S.y - 5, 2, 5, '#3a2a6a'); R_(S.x + 1, S.y - 17, 6, 2, '#3a2414'); }
            txt(`⏱ ${Math.ceil(Math.max(0, S.tempo))}`, W / 2, 11, '#fff', 10, 'center'); txt(`tela ${S.tela}`, 6, 22, '#9ad09a', 8);
          } };
      },
      /* 👁️ Invasores do Vazio: fileiras de olhos que descem; você atira de baixo */
      invasores() {
        const S = { pts: 0, vidas: 3, acabou: false, onda: 0, px: W / 2 - 8, tiro: null, tiros: [], inv: 0 };
        function nova() { S.al = []; for (let l = 0; l < 5; l++) for (let c = 0; c < 9; c++) S.al.push({ c, l, vivo: 1 }); S.ox = 30; S.oy = 26 + Math.min(40, S.onda * 8); S.dir = 1; S.passoT = 0; S.vel = Math.max(0.12, 0.55 - S.onda * 0.07); S.atiraT = 1; }
        nova();
        const pos = a => ({ x: S.ox + a.c * 26, y: S.oy + a.l * 17, w: 16, h: 11 });
        return { get pts() { return S.pts; }, get vidas() { return S.vidas; }, get acabou() { return S.acabou; }, set acabou(v) { S.acabou = v; },
          passo(dt) {
            S.inv -= dt; S.px = Math.max(4, Math.min(W - 20, S.px + (K.r - K.l) * 130 * dt));
            if ((ED.a || ED.u) && !S.tiro) { S.tiro = { x: S.px + 7, y: 176 }; Chip.sfx('tiro'); }
            if (S.tiro) { S.tiro.y -= 240 * dt; if (S.tiro.y < 0) S.tiro = null; }
            const vivos = S.al.filter(a => a.vivo);
            if (!vivos.length) { S.onda++; S.pts += 100; nova(); Chip.sfx('onda'); return; }
            const ritmo = S.vel * Math.max(0.25, vivos.length / 45);
            if ((S.passoT += dt) > ritmo) { S.passoT = 0; const xs = vivos.map(a => S.ox + a.c * 26), mn = Math.min(...xs), mx = Math.max(...xs) + 16;
              if ((S.dir > 0 && mx + 6 > W - 4) || (S.dir < 0 && mn - 6 < 4)) { S.dir *= -1; S.oy += 7; } else S.ox += 6 * S.dir; }
            if ((S.atiraT -= dt) <= 0) { S.atiraT = Math.max(0.35, 1.1 - S.onda * 0.1); const cols = {}; for (const a of vivos) if (!cols[a.c] || cols[a.c].l < a.l) cols[a.c] = a; const lst = Object.values(cols), q = lst[Math.floor(Math.random() * lst.length)], p = pos(q); S.tiros.push({ x: p.x + 7, y: p.y + 11 }); }
            for (let i = S.tiros.length - 1; i >= 0; i--) { const t = S.tiros[i]; t.y += (90 + S.onda * 10) * dt; if (t.y > H) { S.tiros.splice(i, 1); continue; }
              if (S.inv <= 0 && choca({ x: t.x, y: t.y, w: 2, h: 5 }, { x: S.px, y: 180, w: 16, h: 8 })) { S.tiros.splice(i, 1); S.vidas--; S.inv = 1.2; Chip.sfx('morte'); if (S.vidas <= 0) S.acabou = true; } }
            if (S.tiro) for (const a of vivos) { if (choca({ x: S.tiro.x, y: S.tiro.y, w: 2, h: 6 }, pos(a))) { a.vivo = 0; S.tiro = null; S.pts += (5 - a.l) * 10; Chip.sfx('explode'); break; } }
            if (vivos.some(a => pos(a).y + 11 > 174)) S.acabou = true;
          },
          desenha() {
            for (let i = 0; i < 40; i++) R_((i * 73) % W, (i * 37) % H, 1, 1, '#4a3a6a');
            const cores = ['#ff5ad8', '#c07aff', '#9a7aff', '#7a8aff', '#5ad8ff'], pisca = Math.floor(performance.now() / 300) % 2;
            for (const a of S.al) if (a.vivo) { const p = pos(a); R_(p.x + 2, p.y, 12, 11, cores[a.l]); R_(p.x, p.y + 3, 16, 5, cores[a.l]); R_(p.x + 5, p.y + 3, 6, 5, '#fff'); R_(p.x + 7 + (pisca ? 1 : -1), p.y + 4, 2, 3, '#000'); R_(p.x + (pisca ? 1 : 3), p.y + 11, 3, 2, cores[a.l]); R_(p.x + (pisca ? 12 : 10), p.y + 11, 3, 2, cores[a.l]); }
            if (S.inv <= 0 || Math.floor(S.inv * 10) % 2) { R_(S.px, 182, 16, 6, '#5ad8ff'); R_(S.px + 6, 177, 4, 5, '#5ad8ff'); }
            if (S.tiro) R_(S.tiro.x, S.tiro.y, 2, 6, '#ffe060'); for (const t of S.tiros) R_(t.x, t.y, 2, 5, '#ff5a6a');
            R_(0, 190, W, 1, '#5ad8ff'); txt(`onda ${S.onda + 1}`, W / 2, 11, '#c0b0ff', 9, 'center');
          } };
      },
      /* 🧱 Tijolada: tábua, bola e parede de tijolos */
      tijolada() {
        const S = { pts: 0, vidas: 3, acabou: false, nivel: 0, px: W / 2 - 24, pw: 48, b: null, presa: true };
        function nova() { S.tj = []; const cs = ['#e03a3a', '#ff8a2a', '#f2c030', '#3ab04a', '#3a7ae0', '#9a5ae0']; for (let l = 0; l < 6; l++) for (let c = 0; c < 10; c++) S.tj.push({ x: 8 + c * 30.4, y: 24 + l * 11, w: 28, h: 9, cor: cs[l], v: (6 - l) * 10 }); S.presa = true; }
        nova();
        return { get pts() { return S.pts; }, get vidas() { return S.vidas; }, get acabou() { return S.acabou; }, set acabou(v) { S.acabou = v; },
          passo(dt) {
            S.px = Math.max(0, Math.min(W - S.pw, S.px + (K.r - K.l) * 200 * dt));
            if (S.presa) { S.b = { x: S.px + S.pw / 2, y: 178, vx: 0, vy: 0 }; if (ED.a || ED.u) { S.presa = false; const v = 150 + S.nivel * 25; S.b.vx = v * 0.6 * (Math.random() < 0.5 ? -1 : 1); S.b.vy = -v * 0.8; } return; }
            const b = S.b; b.x += b.vx * dt; b.y += b.vy * dt;
            if (b.x < 3) { b.x = 3; b.vx *= -1; } if (b.x > W - 3) { b.x = W - 3; b.vx *= -1; } if (b.y < 16) { b.y = 16; b.vy *= -1; }
            if (b.vy > 0 && b.y > 180 && b.y < 188 && b.x > S.px - 3 && b.x < S.px + S.pw + 3) { const off = (b.x - (S.px + S.pw / 2)) / (S.pw / 2), v = Math.hypot(b.vx, b.vy) * 1.01; b.vx = v * off * 0.85; b.vy = -Math.sqrt(Math.max(1, v * v - b.vx * b.vx)); Chip.sfx('bip'); }
            if (b.y > H + 6) { Chip.sfx('morte'); S.vidas--; if (S.vidas <= 0) S.acabou = true; else S.presa = true; }
            for (const t of S.tj) if (t.v && choca({ x: b.x - 3, y: b.y - 3, w: 6, h: 6 }, t)) { S.pts += t.v; t.v = 0; Chip.sfx('tijolo'); const dx = Math.min(Math.abs(b.x - t.x), Math.abs(b.x - t.x - t.w)), dy = Math.min(Math.abs(b.y - t.y), Math.abs(b.y - t.y - t.h)); if (dx < dy) b.vx *= -1; else b.vy *= -1; break; }
            if (!S.tj.some(t => t.v)) { S.nivel++; S.pts += 200; nova(); Chip.sfx('onda'); }
          },
          desenha() {
            R_(0, 14, W, 2, '#6a5a8a'); for (const t of S.tj) if (t.v) { R_(t.x, t.y, t.w, t.h, t.cor); R_(t.x, t.y, t.w, 2, 'rgba(255,255,255,.35)'); }
            R_(S.px, 184, S.pw, 6, '#e8e0f0'); R_(S.px + 4, 184, S.pw - 8, 2, '#fff');
            if (S.b) { R_(S.b.x - 3, S.b.y - 3, 6, 6, '#ffe060'); }
            txt(`nível ${S.nivel + 1}`, W / 2, 11, '#ffc080', 9, 'center'); if (S.presa) txt('A: lançar', W / 2, 150, '#fff', 9, 'center');
          } };
      },
    };
    return { abrir, fechar, aberto: () => !!jogo };
  })();

  // ---------------- o que vai para a Central das Masmorras (portal, enfeite e pregoeiro)
  const fogoMat = cor => new THREE.MeshBasicMaterial({ color: cor, toneMapped: false });
  const ENFEITE = {
    jblocos: (g) => {   /* uma pilha de blocos coloridos girando */
      const gg = new THREE.Group(); gg.position.set(0, 13.6, 0.3); g.add(gg); const mats = [];
      bloco(gg, mats, 4, 2, 1.0, 0xe03a3a, 0, 0, 0); bloco(gg, mats, 3, 2, 1.0, 0x3a7ae0, 0.2, 1.0, 0); bloco(gg, mats, 2, 2, 1.0, 0xf2c030, -0.2, 2.0, 0);
      gg.scale.setScalar(1.6);
      return t => { gg.rotation.y = t * 0.7; gg.position.y = 13.6 + Math.sin(t * 1.5) * 0.3; };
    },
    jcorrida: (g) => {   /* uma seta de vento atravessando um anel */
      const gg = new THREE.Group(); gg.position.set(0, 15, 0.3); g.add(gg);
      const anel = new THREE.Mesh(new THREE.TorusGeometry(1.8, 0.16, 8, 32), fogoMat(0xffcc33)); gg.add(anel);
      const seta = new THREE.Group(); gg.add(seta);
      const haste = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.35, 0.35), fogoMat(0x5ad8ff)); seta.add(haste);
      const ponta = new THREE.Mesh(new THREE.ConeGeometry(0.6, 1.0, 4), fogoMat(0x5ad8ff)); ponta.rotation.z = -Math.PI / 2; ponta.position.x = 2.0; seta.add(ponta);
      return t => { anel.rotation.y = t * 1.2; seta.position.x = ((t * 3) % 6) - 3; };
    },
    jfliper: (g) => {   /* uma maquininha de fliperama com a tela piscando */
      const gg = new THREE.Group(); gg.position.set(0, 13.2, 0.3); g.add(gg);
      const corpo = new THREE.Mesh(new THREE.BoxGeometry(1.6, 2.8, 1.2), new THREE.MeshLambertMaterial({ color: 0x8a2a7a })); corpo.position.y = 1.4; gg.add(corpo);
      const tela = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.9), fogoMat(0x5ad8ff)); tela.position.set(0, 1.9, 0.61); gg.add(tela);
      const bt = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8), fogoMat(0xff3030)); bt.position.set(0.3, 1.1, 0.7); gg.add(bt);
      return t => { gg.rotation.y = Math.sin(t * 0.8) * 0.4; tela.material.color.setHSL((t * 0.15) % 1, 0.8, 0.6); };
    },
  };
  const DG = [
    { id: 'jblocos', nome: 'Cofre dos Blocos', sub: 'quebre tudo e junte as moedas · todos os níveis', lv: 'Todos os níveis', lugar: 'Tudo quebra e solta moedas', x: BL.portal.x, z: BL.portal.z, cor: BL.cor, css: BL.css },
    { id: 'jcorrida', nome: 'Trilha dos Ventos', sub: 'corrida sem fim em três pistas · todos os níveis', lv: 'Todos os níveis', lugar: 'Corra, pule e desvie', x: CO.portal.x, z: CO.portal.z, cor: CO.cor, css: CO.css },
    { id: 'jfliper', nome: 'Fliperama do Limiar', sub: 'três jogos de tela antigos · todos os níveis', lv: 'Todos os níveis', lugar: 'Máquinas de fliperama', x: FL.portal.x, z: FL.portal.z, cor: FL.cor, css: FL.css },
  ].map(d => ({ ...d, enfeite: ENFEITE[d.id] }));
  const rest = k => `Prêmios cheios hoje: <b>${k === 'fliper' ? premiosRestam(k) * 2 : premiosRestam(k)}</b> (a entrada é livre; depois disso o prêmio fica menor).`;
  const PREG = {
    jblocos: { nome: 'Brinquedeira Tonha', fala: eu => `🎩 <b>Venha brincar, ${eu}!</b> No <b>Cofre dos Blocos</b> tudo é feito de bloquinhos de montar: os bichos, as árvores, as estátuas e até os caixotes. <b>Bata em tudo!</b> Cada coisa quebrada solta moedas, e o cofre só fica <b>completo</b> quando você pega <b>todas</b>.<br><br>${rest('blocos')}${J().rec.blocos ? `<br><small>Seu melhor: ${J().rec.blocos}% do cofre.</small>` : ''}`,
      ops: () => [{ label: '🧱 Entrar no Cofre dos Blocos', fn: () => { Blocos.entrar(); } }] },
    jcorrida: { nome: 'Corredor Zeca Ventania', fala: eu => `🎩 <b>Fôlego, ${eu}!</b> Na <b>Trilha dos Ventos</b> a ponte não para de andar: troque de pista, pule as barreiras e pegue as moedas. Quanto mais longe, mais rápido fica.<br><br>${rest('corrida')}${J().rec.corrida ? `<br><small>Seu recorde: ${num(J().rec.corrida)} pontos.</small>` : ''}`,
      ops: () => [{ label: '🏃 Correr na Trilha dos Ventos', fn: () => { Corrida.entrar(); } }] },
    jfliper: { nome: 'Fliperamista Dona Fifi', fala: eu => `🎩 <b>Ficha na mão, ${eu}!</b> O <b>Fliperama do Limiar</b> tem três máquinas antigas: <b>Selva dos Cipós</b>, <b>Invasores do Vazio</b> e <b>Tijolada</b>. Cada partida vira fichas, e as fichas viram créditos.<br><br>${rest('fliper')}`,
      ops: () => [{ label: '🕹️ Entrar no Fliperama', fn: () => { Fliper.entrar(); } }] },
  };
  return { DG, PREG, Blocos, Corrida, Fliper, Arcade, TOTAL };
})();
