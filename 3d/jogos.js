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
    const g = new THREE.Group(); g.position.set(M.x, 0, M.z); g.visible = false;   /* só entra na cena quando o herói está dentro (21/12: o celular fechava) */
    const S = { M, g, saida, leaveT: 0, armada: false, dentro: () => Math.abs(P.z - M.z) < M.r + 4 && Math.abs(P.x - M.x) < M.r + 4 };
    S.arco = (zl, cor) => {   /* arco de luz da saída, em z local */
      const pm = PM('pedra_templo.jpg', [1, 1], new THREE.Color(0.75, 0.7, 0.8));
      for (const x of [-1.5, 1.5]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.5, 3.6, 0.5), pm); p.position.set(x, 1.8, zl); g.add(p); }
      const t = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.5, 0.6), pm); t.position.set(0, 3.6, zl); g.add(t);
      const l = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 3.3), new THREE.MeshBasicMaterial({ color: cor || 0xe8e0ff, transparent: true, opacity: 0.6, toneMapped: false, side: THREE.DoubleSide })); l.position.set(0, 1.65, zl - 0.1); g.add(l);
      S.luz = l; S.saidaIn = { x: M.x, z: M.z + zl + 0.5 };
    };
    /* fora da sala ela sai da cena e devolve a memória da placa de vídeo (tudo volta sozinho ao entrar) */
    S.mostra = dentro => {
      if (dentro && !g.parent) scene.add(g);
      else if (!dentro && g.parent) { scene.remove(g); g.traverse(o => { if (o.geometry) o.geometry.dispose(); for (const m of [].concat(o.material || [])) { for (const k of ['map', 'emissiveMap', 'alphaMap']) if (m[k]) m[k].dispose(); m.dispose(); } }); }
      g.visible = dentro;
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
  #jg-fliper{position:fixed;inset:0;z-index:200;background:radial-gradient(ellipse at center,#1a1028 0%,#050308 70%);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;touch-action:none;user-select:none;-webkit-user-select:none}
  #jg-fliper.hidden{display:none}
  #jg-fliper .moldura{border:10px solid #15101e;border-radius:26px;box-shadow:0 0 0 2px #3a2a58,0 0 40px #7a4aff66,inset 0 0 20px #000;background:#000;padding:6px;max-width:96vw}
  #jg-fliper .moldura{position:relative}#jg-fliper .crt{position:absolute;inset:6px;pointer-events:none;border-radius:18px/14px;background:repeating-linear-gradient(0deg,rgba(0,0,0,.28) 0 1px,transparent 1px 3px),radial-gradient(ellipse at center,transparent 55%,rgba(0,0,0,.55) 100%);box-shadow:inset 0 0 40px rgba(0,0,0,.8)}
  #jg-fliper canvas{border-radius:18px/14px;filter:saturate(1.25) contrast(1.08) brightness(1.08);display:block;width:min(92vw,880px,calc((100vh - 190px) * 1.6));aspect-ratio:16/10;image-rendering:pixelated}
  #jg-fliper .topo{display:flex;gap:12px;align-items:center;color:#ffe9a0;font:bold 16px Georgia,serif}
  #jg-fliper .topo button,#jg-fliper .ctl button{font:bold 18px Georgia,serif;color:#fff;background:#3a2a58;border:2px solid #9a7aff;border-radius:12px;padding:6px 14px}
  #jg-fliper .ctl{display:flex;gap:14px;align-items:center}
  #jg-fliper .ctl button{width:58px;height:56px;font-size:24px;padding:0}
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
  const STUD = new THREE.CylinderGeometry(0.13, 0.13, 0.1, 16);
  /* um bloco de montar: caixa + pinos em cima (tamanho em "pinos" de 0,4 m) */
  function bloco(pai, mats, nx, nz, alt, cor, x, y, z) {
    const m = new THREE.MeshPhongMaterial({ color: cor, specular: 0x666666, shininess: 70 }); mats.push(m);   /* plástico brilhante de brinquedo */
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
    const S = sala(BL), C = BL, g = S.g; let CofreRoda = null;
    /* o chão de placa de montar, paredes de blocos e luz alegre */
    const chao = new THREE.Mesh(new THREE.CircleGeometry(C.r + 1, 48).rotateX(-Math.PI / 2), new THREE.MeshPhongMaterial({ color: 0x4aa04a, specular: 0x333333, shininess: 40 })); chao.receiveShadow = true; g.add(chao);
    { const pin = new THREE.InstancedMesh(STUD, new THREE.MeshPhongMaterial({ color: 0x58b058, specular: 0x444444, shininess: 60 }), 1400); let n = 0; const m4 = new THREE.Matrix4();
      for (let x = -C.r; x <= C.r && n < 1400; x += 1.6) for (let z = -C.r; z <= C.r && n < 1400; z += 1.6) if (Math.hypot(x, z) < C.r - 0.5) { m4.makeTranslation(x, 0.05, z); pin.setMatrixAt(n++, m4); } pin.count = n; g.add(pin); }
    /* parede: 672 blocos de 9×2 em duas peças instanciadas (21/12: antes eram 13 mil peças e o celular fechava) */
    { const NB = 56 * 12, caixa = new THREE.InstancedMesh(new THREE.BoxGeometry(3.6, 1.2, 0.8), new THREE.MeshPhongMaterial({ specular: 0x666666, shininess: 70 }), NB),
        pinos = new THREE.InstancedMesh(STUD, new THREE.MeshPhongMaterial({ specular: 0x666666, shininess: 70 }), NB * 18);
      const pai = new THREE.Object3D(), fi = new THREE.Object3D(), cor = new THREE.Color(); pai.add(fi); let n = 0, np = 0;
      for (let k = 0; k < 56; k++) { const a = k / 56 * TAU; pai.position.set(Math.sin(a) * (C.r + 0.6), 0, Math.cos(a) * (C.r + 0.6)); pai.rotation.y = a;
        for (let j = 0; j < 12; j++) { const x0 = (j % 2) * 0.4, y0 = j * 1.2; cor.setHex(CORES[(k + j) % 7]);
          fi.position.set(x0, y0 + 0.6, 0); pai.updateMatrixWorld(true); caixa.setMatrixAt(n, fi.matrixWorld); caixa.setColorAt(n++, cor);
          for (let i = 0; i < 9; i++) for (let q = 0; q < 2; q++) { fi.position.set(x0 - 1.8 + 0.2 + i * 0.4, y0 + 1.25, -0.4 + 0.2 + q * 0.4); pai.updateMatrixWorld(true); pinos.setMatrixAt(np, fi.matrixWorld); pinos.setColorAt(np++, cor); } } }
      caixa.receiveShadow = true; g.add(caixa); g.add(pinos); }
    /* teto de blocos coloridos (Rone 20/12: "no lego não tem teto"), com os pinos virados para baixo */
    { const TY = 12 * 1.2 + 0.05, bx = new THREE.BoxGeometry(3.2, 0.5, 1.6), lst = [];
      for (let x = -C.r - 2; x <= C.r + 2; x += 3.2) for (let z = -C.r - 2; z <= C.r + 2; z += 1.6) if (Math.hypot(x, z) < C.r + 2.5) lst.push([x + ((Math.round(z / 1.6) % 2) ? 1.6 : 0), z]);
      const im = new THREE.InstancedMesh(bx, new THREE.MeshPhongMaterial({ color: 0xffffff, specular: 0x444444, shininess: 60 }), lst.length), cor = new THREE.Color(), m4 = new THREE.Matrix4();
      lst.forEach(([x, z], k) => { m4.makeTranslation(x, TY + 0.25, z); im.setMatrixAt(k, m4); im.setColorAt(k, cor.setHex(CORES[(Math.abs(Math.round(x * 3 + z * 7))) % 7])); }); g.add(im);
      const pin = new THREE.InstancedMesh(STUD, new THREE.MeshLambertMaterial({ color: 0xf2f2f2 }), lst.length * 2); let n = 0;
      lst.forEach(([x, z], k) => { if (k % 3) return; for (const dx of [-0.8, 0.8]) { m4.makeTranslation(x + dx, TY - 0.05, z); pin.setMatrixAt(n, m4); pin.setColorAt(n, cor.setHex(CORES[(k + (dx > 0 ? 1 : 0)) % 7])); n++; } }); pin.count = n; g.add(pin);
      const luzes = [0xffe0a0, 0xa0d0ff, 0xffa0d0]; for (let k = 0; k < 3; k++) { const pl = new THREE.PointLight(luzes[k], 0.8, 50, 1.3); pl.position.set(Math.sin(k * 2.1) * 12, TY - 0.8, Math.cos(k * 2.1) * 12); g.add(pl); } }
    g.add(new THREE.HemisphereLight(0xfff4e0, 0x6a8a5a, 1.15));
    { const pl = new THREE.PointLight(0xffe0a0, 1.0, 60, 1.2); pl.position.set(0, 12, 0); g.add(pl); }
    S.arco(C.r - 0.8, 0xffe9a0);
    /* a porta do cofre no fundo: roda dourada com raios e trinco, moldura de blocos e pilhas de moedas */
    { const ouro = new THREE.MeshPhongMaterial({ color: 0xffc030, emissive: 0x3a2200, specular: 0xffffff, shininess: 100 }), aco = new THREE.MeshPhongMaterial({ color: 0x9aa0b0, specular: 0xffffff, shininess: 90 });
      const pg = new THREE.Group(); pg.position.set(0, 0, -C.r + 0.9); g.add(pg); const mats = [];
      for (let k = 0; k < 9; k++) { bloco(pg, mats, 2, 2, 1.0, k % 2 ? 0xf2c030 : 0xe03a3a, -4.6, k * 1.0, 0); bloco(pg, mats, 2, 2, 1.0, k % 2 ? 0xe03a3a : 0xf2c030, 4.6, k * 1.0, 0); }
      for (let k = 0; k < 12; k++) bloco(pg, mats, 2, 2, 0.8, k % 2 ? 0xf2c030 : 0x3a7ae0, -4.4 + k * 0.8, 9.0, 0);
      const disco = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 3.6, 0.5, 48), aco); disco.rotation.x = Math.PI / 2; disco.position.set(0, 4.4, 0.1); pg.add(disco);
      const aro = new THREE.Mesh(new THREE.TorusGeometry(3.6, 0.3, 12, 48), ouro); aro.position.set(0, 4.4, 0.35); pg.add(aro);
      const roda = new THREE.Group(); roda.position.set(0, 4.4, 0.5); pg.add(roda);
      roda.add(new THREE.Mesh(new THREE.TorusGeometry(1.3, 0.12, 8, 32), ouro)); const cubo = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.3, 20), ouro); cubo.rotation.x = Math.PI / 2; roda.add(cubo);
      for (let k = 0; k < 6; k++) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 2.6, 8), ouro); r.rotation.z = k * Math.PI / 6 * 2 / 2 * 1; r.rotation.z = k * Math.PI / 6; roda.add(r); const pon = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), ouro); pon.position.set(Math.cos(k * Math.PI / 3) * 1.3, Math.sin(k * Math.PI / 3) * 1.3, 0); roda.add(pon); }
      for (let k = 0; k < 8; k++) { const pino = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.3, 12), ouro); pino.rotation.x = Math.PI / 2; pino.position.set(Math.cos(k * Math.PI / 4) * 3.0, 4.4 + Math.sin(k * Math.PI / 4) * 3.0, 0.4); pg.add(pino); }
      const moedaG = new THREE.CylinderGeometry(0.3, 0.3, 0.08, 16);
      for (const [px, pz, n] of [[-3, 2, 9], [-2.2, 2.8, 6], [3.1, 2.2, 11], [2.3, 3, 5], [-3.6, 3.2, 4], [3.7, 3.4, 7]]) for (let k = 0; k < n; k++) { const mo = new THREE.Mesh(moedaG, ouro); mo.position.set(px + Math.sin(k * 1.7) * 0.05, 0.04 + k * 0.085, pz); pg.add(mo); }
      CofreRoda = roda;
      if (typeof addOb === 'function') addOb(S.M.x, S.M.z - C.r + 1.5, 3.5); }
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
      const dentro = S.dentro(); S.mostra(dentro);
      musica('jblocos', dentro ? 'blocos' : null);
      if (!dentro) { if (run) { premiar(true); limpar(); run = null; S.hudOn(false); } return; }
      if (CofreRoda) CofreRoda.rotation.z = run && run.completo ? CofreRoda.rotation.z + dt * 1.5 : Math.sin(time * 0.5) * 0.08;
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
    g.add(new THREE.HemisphereLight(0xb0c8ff, 0x2a1a4a, 0.75));
    { const pl = new THREE.PointLight(0xa0e0ff, 1.1, 60, 1.3); pl.position.set(0, 8, ZH - 6); g.add(pl); const p2 = new THREE.PointLight(0xff5ad8, 0.8, 50, 1.4); p2.position.set(0, 6, ZH - 30); g.add(p2); }
    const ceuTex = (() => { const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const x = c.getContext('2d'), gr = x.createLinearGradient(0, 0, 0, 512);
      gr.addColorStop(0, '#05030f'); gr.addColorStop(0.45, '#1a0f3a'); gr.addColorStop(0.62, '#3a1a5a'); gr.addColorStop(0.75, '#0f2a4a'); gr.addColorStop(1, '#05030f'); x.fillStyle = gr; x.fillRect(0, 0, 1024, 512);
      for (let i = 0; i < 14; i++) { const px = Math.random() * 1024, py = 150 + Math.random() * 220, r = 60 + Math.random() * 140, n = x.createRadialGradient(px, py, 0, px, py, r); n.addColorStop(0, ['rgba(255,90,216,.22)', 'rgba(90,216,255,.2)', 'rgba(154,90,255,.22)'][i % 3]); n.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = n; x.fillRect(px - r, py - r, r * 2, r * 2); }
      for (let i = 0; i < 700; i++) { x.fillStyle = `rgba(255,255,255,${0.3 + Math.random() * 0.7})`; const z = Math.random() < 0.08 ? 2 : 1; x.fillRect(Math.random() * 1024, Math.random() * 512, z, z); }
      const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; return t; })();
    const ceu = new THREE.Mesh(new THREE.SphereGeometry(C.r + 2, 40, 20), new THREE.MeshBasicMaterial({ map: ceuTex, side: THREE.BackSide, toneMapped: false, fog: false })); g.add(ceu);
    const brilhoT = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.3, 'rgba(255,255,255,.4)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
    const halo = (cor, s) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: brilhoT, color: cor, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); sp.scale.set(s, s, 1); return sp; };
    const chaoTex = photo('pedra_templo.jpg', [2, 30]).clone(); chaoTex.needsUpdate = true; chaoTex.wrapS = chaoTex.wrapT = THREE.RepeatWrapping; chaoTex.repeat.set(2, 30);
    const chao = new THREE.Mesh(new THREE.PlaneGeometry(PIS * 3 + 1.4, 84).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ map: chaoTex, color: 0xd8d0e8 })); chao.position.set(0, 0.01, ZH - 40); chao.receiveShadow = true; g.add(chao);
    const faixaM = new THREE.MeshBasicMaterial({ color: 0x5ad8ff, toneMapped: false });
    for (const s of [-1, 1]) { const f = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.03, 84), faixaM); f.position.set(s * PIS / 2, 0.03, ZH - 40); g.add(f); }
    const borda = new THREE.MeshLambertMaterial({ color: 0x6a5a8a });
    for (const s of [-1, 1]) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.5, 84), borda); b.position.set(s * (PIS * 1.5 + 0.9), 0.25, ZH - 40); g.add(b); }
    const pilares = []; const pilM = PM('pedra_templo.jpg', [1, 3], 0xb0a0d0), CRIST = new THREE.OctahedronGeometry(1, 0), cristA = new THREE.MeshBasicMaterial({ color: 0x7ae8ff, toneMapped: false }), cristR = new THREE.MeshBasicMaterial({ color: 0xff7ae0, toneMapped: false });
    for (let k = 0; k < 14; k++) for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.8, 4 + (k % 3), 0.8), pilM); p.position.set(s * (PIS * 1.5 + 1.6), (4 + (k % 3)) / 2, ZH + 6 - k * 6); g.add(p); pilares.push(p);
      const ch = new THREE.Mesh(CRIST, k % 2 ? cristA : cristR); ch.position.y = (4 + (k % 3)) / 2 + 0.55; ch.scale.set(0.35, 0.8, 0.35); p.add(ch); const hl = halo(k % 2 ? 0x5ad8ff : 0xff5ad8, 2.2); hl.position.y = (4 + (k % 3)) / 2 + 0.6; p.add(hl); }
    const pedras = []; for (let k = 0; k < 18; k++) { const p = new THREE.Mesh(new THREE.DodecahedronGeometry(1 + (k % 4) * 0.6, 0), borda); p.position.set((k % 2 ? 1 : -1) * (10 + (k * 7) % 14), -2 + (k * 5) % 12, ZH - (k * 9) % 80); g.add(p); pedras.push(p); if (k % 2 === 0) { const cr = new THREE.Mesh(CRIST, k % 4 ? cristA : cristR); cr.scale.set(0.3, 0.9, 0.3); cr.position.y = 1 + (k % 4) * 0.5; p.add(cr); } }
    S.arco(ZH + 14, 0xa0e8ff);   /* a saída fica atrás de quem chega */
    const RISCOS = Array.from({ length: 26 }, (_, k) => { const r = new THREE.Mesh(new THREE.PlaneGeometry(0.04, 2.5).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: k % 2 ? 0x7ae8ff : 0xffffff, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
      r.position.set((k % 2 ? 1 : -1) * (PIS * 1.5 + 0.2 + Math.random() * 2.5), 0.3 + Math.random() * 3, ZH - Math.random() * 60); g.add(r); return r; });
    /* coisas da pista */
    const GEO = { baixa: new THREE.BoxGeometry(PIS - 0.3, 0.7, 0.4), alta: new THREE.BoxGeometry(PIS - 0.3, 2.6, 1.4), moeda: new THREE.CylinderGeometry(0.32, 0.32, 0.08, 16).rotateZ(Math.PI / 2), ima: new THREE.TorusGeometry(0.4, 0.13, 8, 16, Math.PI), escudo: new THREE.OctahedronGeometry(0.45) };
    const MAT = { baixa: PM('pedra_templo.jpg', [2, 0.5], 0xc8b8a0), alta: PM('pedra_templo.jpg', [1.5, 2], 0x8a7a9a), moeda: new THREE.MeshPhongMaterial({ color: 0xffcc33, emissive: 0x664400, specular: 0xffffff, shininess: 90 }), ima: new THREE.MeshBasicMaterial({ color: 0xff4a6a, toneMapped: false }), escudo: new THREE.MeshBasicMaterial({ color: 0x8ae8ff, toneMapped: false, transparent: true, opacity: 0.85 }) };
    const faixaAlta = new THREE.MeshBasicMaterial({ color: 0xff4a6a, toneMapped: false }), runaM = new THREE.MeshBasicMaterial({ color: 0x5ad8ff, toneMapped: false });
    let R = null;
    const k = { lane: 0, jump: false };
    function obj(tipo, lane, z) {
      const m = new THREE.Mesh(GEO[tipo], MAT[tipo]); m.castShadow = true;
      if (tipo === 'alta') { for (const fy of [0.5, -0.4]) { const f = new THREE.Mesh(new THREE.BoxGeometry(PIS - 0.28, 0.12, 1.42), faixaAlta); f.position.y = fy; m.add(f); } const hl = halo(0xff4a6a, 3); hl.position.set(0, 0.2, 0.8); m.add(hl); }
      if (tipo === 'baixa') { const f = new THREE.Mesh(new THREE.BoxGeometry(PIS - 0.6, 0.1, 0.42), runaM); f.position.y = 0.12; m.add(f); }
      if (tipo === 'moeda') { m.add(halo(0xffcc33, 1.3)); }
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
      const dentro = S.dentro(); S.mostra(dentro);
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
      chaoTex.offset.y -= v * dt / (84 / 30); for (const r of RISCOS) { r.position.z += v * dt * 2.2; r.material.opacity = Math.min(0.45, v / 60); if (r.position.z > ZH + 8) r.position.z -= 64; } for (const p of pilares) { p.position.z += v * dt; if (p.position.z > ZH + 10) p.position.z -= 84; }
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
    castelo: { nome: 'Castelo das Chaves', cor: '#ffe060', fichas: p => Math.floor(p / 150), dica: 'Ande pelas salas (◀ ▶ ▲ ▼). Ache a chave e leve até o portão do castelo. O dragão persegue você: só com a espada dá para vencê-lo. Você carrega uma coisa de cada vez (A larga).' },
    mineiro: { nome: 'Mineiro Voador', cor: '#e0a030', fichas: p => Math.floor(p / 150), dica: 'Segure ▲ para voar com a hélice. A solta dinamite: exploda as paredes de barro e os morcegos, mas fique longe da explosão. Resgate o mineiro preso lá embaixo antes de a energia acabar.' },
    estrada: { nome: 'Estrada sem Fim', cor: '#ff5a6a', fichas: p => Math.floor(p / 120), dica: 'Acelere (▲ ou A) e desvie (◀ ▶). Ultrapasse a cota de carros antes do dia acabar: manhã, tarde, noite e neblina.' },
    iglu: { nome: 'Iglu do Norte', cor: '#8ad8ff', fichas: p => Math.floor(p / 120), dica: 'Pule para baixo (▼) e para cima (▲) nas placas de gelo. Cada fileira branca vira um bloco do iglu. Com o iglu pronto, volte para a margem e entre nele antes de congelar.' },
    pinball: { nome: 'Pinball do Limiar', cor: '#ff5ad8', fichas: p => Math.floor(p / 600), dica: '◀ e ▶ mexem as palhetas. Segure A para puxar a mola e solte para lançar a bola. Acenda as três luzes do alto para ganhar bônus. 3 bolas.' },
    cobra: { nome: 'Cobrinha', cor: '#9aff6a', fichas: p => Math.floor(p / 60), dica: 'Vire com ◀ ▶ ▲ ▼, coma as frutinhas e cresça. Não bata no rabo nem na parede.' },
    sapo: { nome: 'Sapo Saltador', cor: '#5aff5a', fichas: p => Math.floor(p / 120), dica: 'Pule (◀ ▶ ▲ ▼) pela estrada sem ser atropelado e atravesse o rio em cima dos troncos. Encha as quatro tocas.' },
    surpresa: { nome: 'Máquina Surpresa', cor: '#ffcc33', fichas: p => 0, dica: 'Ninguém sabe o que tem dentro: ela sorteia um jogo.' },
  };
  const Fliper = (() => {
    const S = sala(FL), C = FL, g = S.g;
    /* 🌃 salão escuro de fliperama de antigamente (Rone 21/12: "mais escuro como eram as salas"): carpete que brilha na luz negra,
       paredes pretas com faixas de neon, teto preto com spots, poeira na luz e cada máquina pintando o chão com a cor da tela */
    const carpete = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#07040c'; x.fillRect(0, 0, 256, 256);
      const cs = ['#ff3ad0', '#3ad8ff', '#ffe03a', '#7aff5a', '#9a5aff']; let s = 7; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
      for (let i = 0; i < 46; i++) { x.strokeStyle = x.fillStyle = cs[i % 5]; x.lineWidth = 3; const px = r() * 256, py = r() * 256, t = i % 4;
        if (t === 0) { x.beginPath(); x.arc(px, py, 4 + r() * 6, 0, TAU); x.stroke(); }
        else if (t === 1) { x.beginPath(); x.moveTo(px, py); x.lineTo(px + 10, py + 14); x.lineTo(px - 8, py + 12); x.closePath(); x.stroke(); }
        else if (t === 2) { x.beginPath(); x.moveTo(px - 12, py); for (let k = 1; k < 5; k++) x.lineTo(px - 12 + k * 6, py + (k % 2 ? -6 : 6)); x.stroke(); }
        else { x.fillRect(px, py, 3, 3); x.fillRect(px + 6, py + 4, 2, 2); } }
      const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(22, 22); return t; })();
    const chao = new THREE.Mesh(new THREE.CircleGeometry(C.r + 1, 48).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ map: carpete, color: 0x6a6080, emissive: 0x4a3a78, emissiveMap: carpete })); chao.receiveShadow = true; g.add(chao);
    const parede = new THREE.Mesh(new THREE.CylinderGeometry(C.r + 0.5, C.r + 0.5, 7, 48, 1, true), new THREE.MeshLambertMaterial({ color: 0x0c0912, side: THREE.BackSide })); parede.position.y = 3.5; g.add(parede);
    const neonM = [0xff3ad0, 0x3ad8ff, 0xffe03a].map(c => new THREE.MeshBasicMaterial({ color: c, toneMapped: false }));
    for (const [k, y] of [[0, 0.25], [1, 4.4]]) { const n = new THREE.Mesh(new THREE.TorusGeometry(C.r + 0.35, 0.045, 6, 120), neonM[k]); n.rotation.x = Math.PI / 2; n.position.y = y; g.add(n); }
    const teto = new THREE.Mesh(new THREE.CircleGeometry(C.r + 1, 48).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x030205 })); teto.position.y = 7; g.add(teto);
    { const spotM = new THREE.MeshBasicMaterial({ color: 0xfff0d0, toneMapped: false }); for (let k = 0; k < 10; k++) { const a = k / 10 * TAU, r = k % 2 ? 8 : 16; const sp = new THREE.Mesh(new THREE.CircleGeometry(0.18, 12).rotateX(Math.PI / 2), spotM); sp.position.set(Math.sin(a) * r, 6.98, Math.cos(a) * r); g.add(sp); } }
    g.add(new THREE.HemisphereLight(0x7a7ab8, 0x1a1028, 0.55));
    const LUZES = [[0xff3ad0, -9, -8], [0x3ad8ff, 9, -8], [0x9a5aff, 0, 6], [0xffb060, 0, -16]].map(([c, x, z]) => { const pl = new THREE.PointLight(c, 0.9, 22, 1.6); pl.position.set(x, 5.5, z); g.add(pl); return pl; });
    /* brilho no chão (luz falsa, leve): um disco que some nas bordas */
    const brilhoTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(0.4, 'rgba(255,255,255,.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
    const brilho = (cor, w, l) => new THREE.Mesh(new THREE.PlaneGeometry(w, l).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: brilhoTex, color: cor, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
    /* poeira flutuando na luz */
    const POEIRA = (() => { const n = 220, pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const a = Math.random() * TAU, r = Math.random() * (C.r - 2); pos[i * 3] = Math.sin(a) * r; pos[i * 3 + 1] = 0.5 + Math.random() * 6; pos[i * 3 + 2] = Math.cos(a) * r; }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const p = new THREE.Points(geo, new THREE.PointsMaterial({ size: 0.06, map: brilhoTex, color: 0xd0c8ff, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending })); g.add(p); return p; })();
    /* letreiros de neon nas paredes */
    function neon(txt, cor, w, h, x, y, z, ry) {
      const c = document.createElement('canvas'); c.width = 1024; c.height = Math.round(1024 * h / w); const k = c.getContext('2d');
      k.clearRect(0, 0, c.width, c.height); let fs = c.height * 0.62; k.font = `900 ${fs}px Georgia`; while (k.measureText(txt).width > 960 && fs > 20) { fs -= 4; k.font = `900 ${fs}px Georgia`; }
      k.textAlign = 'center'; k.textBaseline = 'middle'; k.lineJoin = 'round';
      for (const [b, a] of [[40, cor], [16, cor], [0, '#ffffff']]) { k.shadowColor = cor; k.shadowBlur = b; k.strokeStyle = a; k.lineWidth = b ? 10 : 4; k.strokeText(txt, 512, c.height / 2); }
      const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending }));
      m.position.set(x, y, z); m.rotation.y = ry; g.add(m); return m;
    }
    const NEONS = [neon('FLIPERAMA', '#ff3ad0', 11, 2.2, 0, 5.6, -C.r + 0.6, 0), neon('HI-SCORE', '#3ad8ff', 6, 1.3, Math.sin(-1.1) * (C.r - 0.6), 5.4, Math.cos(-1.1) * (C.r - 0.6), Math.PI - 1.1 + Math.PI),
      neon('GAME OVER?', '#ffe03a', 6, 1.3, Math.sin(1.1) * (C.r - 0.6), 5.4, Math.cos(1.1) * (C.r - 0.6), 1.1 + Math.PI), neon('INSIRA FICHA', '#7aff5a', 6, 1.2, Math.sin(2.2) * (C.r - 0.6), 5.0, Math.cos(2.2) * (C.r - 0.6), 2.2 + Math.PI)];
    NEONS.push(neon('FICHAS', '#ffe03a', 3.2, 0.9, -9.6, 2.6, 12.6, 0));
    for (const n of NEONS) n.rotation.y = Math.atan2(-n.position.x, -n.position.z);
    S.arco(C.r - 0.8, 0xffb0f0);
    const ENTRADA = { x: S.M.x, z: S.M.z + C.r - 5 }, GARRAS = []; let DEMO_I = 0;
    /* as máquinas: gabinete, tela com o nome do jogo e o painel de botões */
    /* salão de parque dos anos 90 (Rone 20/12): máquinas em volta da parede e duas fileiras no meio, de costas uma para a outra */
    const JOGOS_L = ['selva', 'invasores', 'tijolada', 'castelo', 'mineiro', 'estrada', 'iglu', 'pinball', 'cobra', 'sapo'], IDS = [...JOGOS_L, ...JOGOS_L], POS = [];
    IDS.splice(6, 0, 'surpresa');   /* a dourada fica no meio da parede do fundo */
    for (let k = 0; k < 13; k++) { const a = Math.PI * (0.28 + k / 12 * 1.44), r = C.r - 2.2; POS.push([IDS[k], Math.sin(a) * r, Math.cos(a) * r, Math.atan2(-Math.sin(a), -Math.cos(a))]); }
    for (const fila of [-1, 1]) for (let k = 0; k < 4; k++) POS.push([IDS[13 + (fila > 0 ? 4 : 0) + k], -5.4 + k * 3.6, -3 + fila * 1.2, fila > 0 ? 0 : Math.PI]);
    /* gabinete de fliperama de verdade: lateral recortada, letreiro aceso, tela funda com moldura, manche, botões e porta de ficha */
    const LADO = (() => { const sh = new THREE.Shape(), pts = [[-0.45, 0], [0.48, 0], [0.48, 1.02], [0.66, 1.08], [0.66, 1.16], [0.3, 1.26], [0.36, 2.02], [0.46, 2.08], [0.46, 2.52], [-0.45, 2.52]];
      sh.moveTo(pts[0][0], pts[0][1]); for (const [a, b] of pts.slice(1)) sh.lineTo(a, b); sh.closePath();
      return new THREE.ExtrudeGeometry(sh, { depth: 0.07, bevelEnabled: false }).rotateY(-Math.PI / 2); })();
    const GEO = { baixo: new THREE.BoxGeometry(1.1, 1.02, 0.9), cima: new THREE.BoxGeometry(1.1, 1.3, 0.6), marq: new THREE.BoxGeometry(1.1, 0.44, 0.84), painel: new THREE.BoxGeometry(1.1, 0.1, 0.42),
      moldura: new THREE.PlaneGeometry(1.0, 0.82), tela: new THREE.PlaneGeometry(0.82, 0.62), marqF: new THREE.PlaneGeometry(1.04, 0.36), haste: new THREE.CylinderGeometry(0.015, 0.015, 0.14, 6), bola: new THREE.SphereGeometry(0.045, 10, 8), botao: new THREE.CylinderGeometry(0.04, 0.04, 0.03, 12), ficha: new THREE.PlaneGeometry(0.05, 0.09), porta: new THREE.PlaneGeometry(0.4, 0.34), filV: new THREE.BoxGeometry(0.025, 2.4, 0.025), filT: new THREE.BoxGeometry(0.025, 0.46, 0.025), filH: new THREE.BoxGeometry(1.26, 0.025, 0.025) };
    const PRETO = new THREE.MeshLambertMaterial({ color: 0x0a0a0e }), METAL = new THREE.MeshPhongMaterial({ color: 0x8a8a96, specular: 0xffffff, shininess: 80 }), FICHA_M = new THREE.MeshBasicMaterial({ color: 0xff2a2a, toneMapped: false });
    const BTN = [0xff2a2a, 0x2a8aff, 0xffd02a, 0x2aff6a].map(c => new THREE.MeshBasicMaterial({ color: c, toneMapped: false }));
    function arteLado(cor) {   /* pintura da lateral: faixas e raio na cor do jogo, em cima de preto */
      const c = document.createElement('canvas'); c.width = 128; c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#0c0a12'; x.fillRect(0, 0, 128, 256);
      x.fillStyle = cor; x.globalAlpha = 0.9; x.beginPath(); x.moveTo(0, 150); x.lineTo(128, 90); x.lineTo(128, 120); x.lineTo(0, 180); x.fill(); x.globalAlpha = 0.5; x.beginPath(); x.moveTo(0, 190); x.lineTo(128, 130); x.lineTo(128, 140); x.lineTo(0, 200); x.fill();
      x.globalAlpha = 1; const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; return t; }
    function marquise(G) {   /* letreiro aceso com o nome */
      const c = document.createElement('canvas'); c.width = 512; c.height = 176; const x = c.getContext('2d'), gr = x.createLinearGradient(0, 0, 0, 176); gr.addColorStop(0, '#1a0a2a'); gr.addColorStop(1, '#05030a'); x.fillStyle = gr; x.fillRect(0, 0, 512, 176);
      x.strokeStyle = G.cor; x.lineWidth = 6; x.strokeRect(8, 8, 496, 160); let fs = 70; x.font = `900 ${fs}px Georgia`; while (x.measureText(G.nome.toUpperCase()).width > 470) { fs -= 3; x.font = `900 ${fs}px Georgia`; }
      x.textAlign = 'center'; x.textBaseline = 'middle'; x.shadowColor = G.cor; x.shadowBlur = 24; x.fillStyle = '#fff'; x.fillText(G.nome.toUpperCase(), 256, 92); x.shadowBlur = 0; x.strokeStyle = G.cor; x.lineWidth = 2; x.strokeText(G.nome.toUpperCase(), 256, 92);
      const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; return t; }
    /* tela em modo demonstração: desenhada aos poucos (algumas por quadro), para não pesar */
    function demo(q, t) {
      const x = q.cx, G = GAMES[q.id], W2 = 160, H2 = 120; x.fillStyle = '#000'; x.fillRect(0, 0, W2, H2);
      const cor = G.cor, f = t * 60, cs = ['#e03a3a', '#ff8a2a', '#f2c030', '#3ab04a', '#3a7ae0', '#9a5ae0'];
      switch (q.id) {
        case 'selva': x.fillStyle = '#0e2a14'; x.fillRect(0, 0, W2, 90); x.fillStyle = '#5a3a1a'; x.fillRect(0, 90, W2, 30); x.fillStyle = '#000'; x.fillRect(60, 90, 40, 30); x.strokeStyle = '#7ac040'; x.beginPath(); x.moveTo(80, 10); x.lineTo(80 + Math.sin(t * 1.7) * 40, 70); x.stroke(); x.fillStyle = '#f0c090'; x.fillRect((f % 180) - 10, 78, 6, 12); break;
        case 'invasores': for (let i = 0; i < 18; i++) { x.fillStyle = cs[(i / 6 | 0) + 3]; x.fillRect(20 + (i % 6) * 20 + Math.sin(t) * 10, 15 + (i / 6 | 0) * 14, 12, 8); } x.fillStyle = '#5ad8ff'; x.fillRect(70 + Math.sin(t * 1.3) * 50, 105, 14, 6); x.fillStyle = '#ffe060'; x.fillRect(77 + Math.sin(t * 1.3) * 50, 105 - (f * 3 % 90), 2, 5); break;
        case 'tijolada': for (let i = 0; i < 40; i++) { x.fillStyle = cs[i / 8 | 0]; x.fillRect(4 + (i % 8) * 19, 10 + (i / 8 | 0) * 8, 17, 6); } x.fillStyle = '#fff'; x.fillRect(60 + Math.sin(t * 2) * 40, 110, 30, 4); x.fillStyle = '#ffe060'; x.fillRect(80 + Math.sin(t * 2.6) * 60, 60 + Math.cos(t * 3.1) * 40, 4, 4); break;
        case 'castelo': x.fillStyle = '#c8c8d8'; x.fillRect(55, 15, 50, 30); x.fillStyle = '#000'; x.fillRect(73, 32, 14, 13); x.fillStyle = '#ffe060'; x.fillRect(80 + Math.sin(t) * 40, 80 + Math.cos(t * 0.7) * 20, 5, 5); x.fillStyle = '#3ac04a'; x.fillRect(100 + Math.sin(t * 0.8) * 30, 70, 12, 16); break;
        case 'mineiro': x.fillStyle = '#5a4a3a'; for (const y of [30, 60, 90]) x.fillRect(0, y, W2, 8); x.fillStyle = '#e0a030'; x.fillRect(30 + Math.sin(t) * 50, 40 + Math.sin(t * 2) * 10, 7, 10); x.fillStyle = '#c04aff'; x.fillRect(100 + Math.sin(t * 2) * 30, 75, 8, 4); break;
        case 'estrada': for (let y = 50; y < H2; y += 2) { const p = (y - 50) / 70, w = 10 + p * 140, l = Math.floor(1 / (p + 0.05) * 3 + f * 0.3) % 2; x.fillStyle = l ? '#2f7a2f' : '#3a8a3a'; x.fillRect(0, y, W2, 2); x.fillStyle = '#5a5a5a'; x.fillRect(80 - w / 2, y, w, 2); } x.fillStyle = '#5aa0e8'; x.fillRect(0, 0, W2, 50); x.fillStyle = '#fff'; x.fillRect(68, 100, 24, 10); break;
        case 'iglu': x.fillStyle = '#e8f0ff'; x.fillRect(0, 20, W2, 16); x.fillStyle = '#0a2a6a'; x.fillRect(0, 36, W2, 84); for (let r = 0; r < 4; r++) for (let k = 0; k < 3; k++) { x.fillStyle = r % 2 ? '#5ab0ff' : '#f2f6ff'; x.fillRect(((k * 60 + (r % 2 ? -1 : 1) * f * 0.5 + r * 20) % 200 + 200) % 200 - 30, 46 + r * 18, 28, 6); } break;
        case 'pinball': x.fillStyle = '#0a1438'; x.fillRect(40, 0, 80, H2); for (const [px, py] of [[62, 30], [98, 30], [80, 55]]) { x.fillStyle = '#ff5ad8'; x.beginPath(); x.arc(px, py, 7, 0, TAU); x.fill(); } x.fillStyle = '#fff'; x.beginPath(); x.arc(80 + Math.sin(t * 2.3) * 30, 60 + Math.cos(t * 1.7) * 40, 3, 0, TAU); x.fill(); break;
        case 'cobra': for (let k = 0; k < 12; k++) { x.fillStyle = k ? '#3ab04a' : '#9aff6a'; x.fillRect(((Math.floor(f / 6) - k) * 8 % 160 + 160) % 160, 56, 7, 7); } x.fillStyle = '#ff4a5a'; x.fillRect(120, 56, 6, 6); break;
        case 'sapo': x.fillStyle = '#1a3a8a'; x.fillRect(0, 20, W2, 40); x.fillStyle = '#2a2a2a'; x.fillRect(0, 66, W2, 40); x.fillStyle = '#8a5a2a'; x.fillRect((f % 200) - 40, 30, 40, 8); x.fillStyle = '#e03a3a'; x.fillRect(160 - (f * 1.5 % 200), 80, 16, 8); x.fillStyle = '#5aff5a'; x.fillRect(74, 108 - (Math.floor(t * 2) % 4) * 10, 8, 8); break;
        case 'surpresa': x.fillStyle = `hsl(${(t * 80) % 360},90%,55%)`; x.font = 'bold 80px monospace'; x.textAlign = 'center'; x.fillText('?', 80, 90); break;
      }
      if (q.id !== 'surpresa') { x.fillStyle = cor; x.font = 'bold 13px monospace'; x.textAlign = 'center'; x.fillText(G.nome.toUpperCase(), 80, 12); }
      if (Math.floor(t * 1.5) % 2) { x.fillStyle = '#fff'; x.font = 'bold 11px monospace'; x.textAlign = 'center'; x.fillText('INSIRA FICHA', 80, 117); }
      x.fillStyle = 'rgba(0,0,0,.25)'; for (let y = 0; y < H2; y += 2) x.fillRect(0, y, W2, 1);   /* linhas da tela antiga */
      q.tx.needsUpdate = true;
    }
    const MAQ = POS.map(([id, x, z, ry]) => {
      const gg = new THREE.Group(); gg.position.set(x, 0, z); gg.rotation.y = ry; g.add(gg); const G = GAMES[id], cor = new THREE.Color(G.cor);
      const cv = document.createElement('canvas'); cv.width = 160; cv.height = 120; const tx = new THREE.CanvasTexture(cv); tx.encoding = THREE.sRGBEncoding;
      const telaM = new THREE.MeshBasicMaterial({ map: tx, toneMapped: false });
      let tela;
      if (id === 'pinball') {   /* mesa de pinball: tampo inclinado com vidro, pés de metal, painel de pontos aceso atrás */
        const corpoP = new THREE.MeshPhongMaterial({ color: cor.clone().multiplyScalar(0.35), specular: 0x666666, shininess: 50 });
        const mesa = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.32, 2.0), corpoP); mesa.position.set(0, 0.95, 0.2); mesa.rotation.x = 0.1; gg.add(mesa);
        const c2 = document.createElement('canvas'); c2.width = 128; c2.height = 208; const x2 = c2.getContext('2d'); x2.fillStyle = '#0a1438'; x2.fillRect(0, 0, 128, 208);
        for (const [px, py] of [[40, 60], [88, 60], [64, 95]]) { x2.fillStyle = '#ff5ad8'; x2.beginPath(); x2.arc(px, py, 12, 0, TAU); x2.fill(); x2.fillStyle = '#ffd0f4'; x2.beginPath(); x2.arc(px, py, 5, 0, TAU); x2.fill(); }
        x2.strokeStyle = '#5ad8ff'; x2.lineWidth = 3; x2.strokeRect(6, 6, 116, 196); x2.strokeStyle = '#ffe060'; x2.lineWidth = 7; x2.beginPath(); x2.moveTo(30, 180); x2.lineTo(56, 192); x2.moveTo(98, 180); x2.lineTo(72, 192); x2.stroke();
        const tt = new THREE.CanvasTexture(c2); tt.encoding = THREE.sRGBEncoding;
        const tampo = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 1.85), new THREE.MeshBasicMaterial({ map: tt, toneMapped: false })); tampo.rotation.x = -Math.PI / 2 + 0.1; tampo.position.set(0, 1.12, 0.2); gg.add(tampo);
        const vidro = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.9), new THREE.MeshPhongMaterial({ color: 0xffffff, transparent: true, opacity: 0.12, specular: 0xffffff, shininess: 120 })); vidro.rotation.x = -Math.PI / 2 + 0.1; vidro.position.set(0, 1.15, 0.2); gg.add(vidro);
        for (const [lx, lz] of [[-0.52, -0.6], [0.52, -0.6], [-0.52, 1.0], [0.52, 1.0]]) { const pe = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.85, 8), METAL); pe.position.set(lx, 0.42, lz); gg.add(pe); }
        const caixa = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.0, 0.25), corpoP); caixa.position.set(0, 1.75, -0.8); gg.add(caixa);
        tela = new THREE.Mesh(GEO.tela, telaM); tela.position.set(0, 1.75, -0.67); gg.add(tela);
        const mq = new THREE.Mesh(GEO.marqF, new THREE.MeshBasicMaterial({ map: marquise(G), toneMapped: false })); mq.scale.set(1.1, 1, 1); mq.position.set(0, 2.42, -0.72); gg.add(mq);
        const bm = brilho(cor, 2.6, 3.2); bm.position.set(0, 0.03, 0.4); gg.add(bm);
      } else {
        const ouro = id === 'surpresa', corpo = ouro ? new THREE.MeshPhongMaterial({ color: 0xffc030, emissive: 0x3a2400, specular: 0xffffff, shininess: 90 }) : new THREE.MeshPhongMaterial({ color: 0x2a2436, emissive: cor.clone().multiplyScalar(0.06), specular: 0x5a5a7a, shininess: 40 });
        const lado = new THREE.MeshLambertMaterial({ map: arteLado(ouro ? '#ffe9a0' : G.cor), color: ouro ? 0xffd060 : 0xffffff });
        for (const sx of [-0.55, 0.62]) { const l = new THREE.Mesh(LADO, lado); l.position.x = sx; gg.add(l); }
        const b1 = new THREE.Mesh(GEO.baixo, corpo); b1.position.set(0, 0.51, 0.02); gg.add(b1);
        const b2 = new THREE.Mesh(GEO.cima, corpo); b2.position.set(0, 1.67, -0.12); gg.add(b2);
        const b3 = new THREE.Mesh(GEO.marq, corpo); b3.position.set(0, 2.3, 0.0); gg.add(b3);
        const mq = new THREE.Mesh(GEO.marqF, new THREE.MeshBasicMaterial({ map: marquise(G), toneMapped: false })); mq.position.set(0, 2.3, 0.425); gg.add(mq);
        const mold = new THREE.Mesh(GEO.moldura, PRETO); mold.position.set(0, 1.64, 0.2); mold.rotation.x = -0.1; gg.add(mold);
        tela = new THREE.Mesh(GEO.tela, telaM); tela.position.set(0, 1.64, 0.215); tela.rotation.x = -0.1; gg.add(tela);
        const pn = new THREE.Mesh(GEO.painel, new THREE.MeshLambertMaterial({ color: cor.clone().multiplyScalar(0.5) })); pn.position.set(0, 1.12, 0.46); pn.rotation.x = 0.28; gg.add(pn);
        const hs = new THREE.Mesh(GEO.haste, PRETO); hs.position.set(-0.28, 1.24, 0.48); gg.add(hs); const bl = new THREE.Mesh(GEO.bola, BTN[0]); bl.position.set(-0.28, 1.32, 0.48); gg.add(bl);
        [[0.05, 0.5], [0.18, 0.47], [0.31, 0.44], [0.1, 0.38]].forEach(([bx, bz], k) => { const bt = new THREE.Mesh(GEO.botao, BTN[k]); bt.position.set(bx, 1.19 + (0.5 - bz) * 0.1, bz); bt.rotation.x = 0.28; gg.add(bt); });
        const pt = new THREE.Mesh(GEO.porta, METAL); pt.position.set(0, 0.6, 0.471); gg.add(pt);
        for (const fx of [-0.08, 0.08]) { const f = new THREE.Mesh(GEO.ficha, FICHA_M); f.position.set(fx, 0.66, 0.475); gg.add(f); }
        const bm = brilho(cor, 2.4, 2.8); bm.position.set(0, 0.03, 1.2); gg.add(bm);
        /* filetes de neon nas bordas da frente: a máquina aparece no escuro, como no salão de verdade */
        const fil = new THREE.MeshBasicMaterial({ color: ouro ? 0xffe9a0 : cor, toneMapped: false });
        for (const sx of [-0.59, 0.66]) { const v = new THREE.Mesh(GEO.filV, fil); v.position.set(sx - 0.035, 1.26, 0.49); gg.add(v); const v2 = new THREE.Mesh(GEO.filT, fil); v2.position.set(sx - 0.035, 2.3, 0.43); gg.add(v2); }
        const h1 = new THREE.Mesh(GEO.filH, fil); h1.position.set(0.035, 2.53, 0.43); gg.add(h1); const h2 = new THREE.Mesh(GEO.filH, fil); h2.position.set(0.035, 0.04, 0.48); gg.add(h2);
      }
      const wx = S.M.x + x + Math.sin(ry) * 1.6, wz = S.M.z + z + Math.cos(ry) * 1.6;
      if (typeof addOb === 'function') addOb(S.M.x + x, S.M.z + z, 0.9);
      const q = { id, gg, tela, wx, wz, arm: true, cx: cv.getContext('2d'), tx };
      demo(q, Math.random() * 10);
      return q;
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
      const dentro = S.dentro(); S.mostra(dentro);
      musica('jfliper', dentro ? 'salao' : null);
      if (!dentro) { if (ok) { ok = false; S.hudOn(false); } return; }
      if (!ok) { ok = true; S.hudOn(true); }
      const j = J();
      S.hud.innerHTML = `🕹️ Fliperama · ${JOGOS_L.length} jogos e a máquina surpresa · prêmios cheios hoje: <b>${premiosRestam('fliper') * 2}</b>`;
      for (const gg of GARRAS) { const ga = gg.userData.garra; ga.position.x = Math.sin(time * 0.7 + gg.position.x) * 0.5; ga.position.z = Math.cos(time * 0.5 + gg.position.x) * 0.5; }
      { const n = MAQ.length, t = performance.now() / 1000; for (let k = 0; k < 3; k++) { DEMO_I = (DEMO_I + 1) % n; const q = MAQ[DEMO_I]; if (Math.hypot(P.x - q.wx, P.z - q.wz) < 16) demo(q, t + DEMO_I); } }
      POEIRA.rotation.y += dt * 0.02; POEIRA.position.y = Math.sin(time * 0.3) * 0.15;
      LUZES.forEach((l, k) => { l.intensity = 0.8 + Math.sin(time * (0.7 + k * 0.3) + k) * 0.15; });
      if (Math.random() < 0.004) { const nn = NEONS[Math.floor(Math.random() * NEONS.length)]; nn.visible = false; setTimeout(() => { nn.visible = true; }, 60 + Math.random() * 120); }   /* neon velho piscando */
      for (const q of MAQ) {
        const d = Math.hypot(P.x - q.wx, P.z - q.wz);
        if (d > 3) q.arm = true; else if (d < 1.6 && q.arm && !P.dead && !(typeof dialogOpen !== 'undefined' && dialogOpen) && !Arcade.aberto()) { q.arm = false; perguntar(q.id); } }
      S.vigiaSaida(dt, () => { ok = false; S.hudOn(false); S.sair('🕹️ Você saiu do Fliperama do Limiar.'); });
    }
    function perguntar(id) {
      if (id === 'surpresa') { const sort = JOGOS_L[Math.floor(Math.random() * JOGOS_L.length)], G2 = GAMES[sort]; Audio8.sfx('level');
        dialog('🎁 Máquina Surpresa', `A máquina girou, piscou… e sorteou: <b>${G2.nome}</b>!<br><br>${G2.dica}`, [{ label: '▶️ Jogar', fn: () => { Arcade.abrir(sort); } }, { label: 'Agora não' }]); return; }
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
    el.innerHTML = `<div class="topo"><span id="jg-tit"></span><button id="jg-sair">✕ Sair</button></div><div class="moldura"><canvas width="${W}" height="${H}"></canvas><div class="crt"></div></div>
      <div class="ctl"><button data-k="l">◀</button><button data-k="r">▶</button><button data-k="u">▲</button><button data-k="d">▼</button><button data-k="a" class="a">A</button></div>`;
    document.body.appendChild(el);
    const cv = el.querySelector('canvas'), x = cv.getContext('2d');
    const K = { l: 0, r: 0, u: 0, d: 0, a: 0 }, ED = { u: 0, a: 0, d: 0, l: 0, r: 0 };
    let jogo = null, id = '', raf = 0, ult = 0;
    const mapa = { ArrowLeft: 'l', a: 'l', A: 'l', ArrowRight: 'r', d: 'r', D: 'r', ArrowUp: 'u', w: 'u', W: 'u', ArrowDown: 'd', s: 'd', S: 'd', ' ': 'a', Enter: 'a', z: 'a', Z: 'a', x: 'a', X: 'a' };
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
      if (!jogo) return; const dt = Math.max(0, Math.min(0.05, (t - ult) / 1000)); ult = t;
      if (!jogo.acabou) jogo.passo(dt); else if (ED.a || ED.u) { jogo = FAB[id](); }
      x.fillStyle = '#000'; x.fillRect(0, 0, W, H); jogo.desenha();
      txt(`${num(Math.round(jogo.pts))}`, 6, 11, '#ffe060'); txt('♥'.repeat(Math.max(0, jogo.vidas)), W - 6, 11, '#ff5a6a', 10, 'right');
      if (jogo.acabou) { if (!jogo.pago) fimDe(jogo); R_(60, 70, 200, 60, 'rgba(0,0,0,.8)'); txt('FIM DE JOGO', W / 2, 92, '#ff5a6a', 16, 'center'); txt(`${num(Math.round(jogo.pts))} pontos`, W / 2, 110, '#fff', 11, 'center'); txt('A: jogar de novo', W / 2, 124, '#ffe060', 9, 'center'); }
      for (const k in ED) ED[k] = 0;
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
      /* 🏰 Castelo das Chaves (aventura de salas): ache a chave, abra o castelo, cuidado com o dragão (a espada vence ele). Carrega uma coisa de cada vez. */
      castelo() {
        const S = { pts: 0, vidas: 3, acabou: false, nivel: 0 }, COR = ['#3a6a3a', '#6a5a2a', '#2a5a6a', '#5a3a6a', '#2a4a8a', '#6a3a3a', '#3a5a4a', '#4a4a6a', '#6a4a2a'];
        const sorte = ex => { let s; do s = [Math.floor(Math.random() * 3), Math.floor(Math.random() * 3)]; while (ex.some(e => e[0] === s[0] && e[1] === s[1])); return s; };
        function nova() { S.rx = 1; S.ry = 2; S.x = 157; S.y = 140; S.leva = null; const ch = sorte([[1, 2], [1, 0]]), es = sorte([[1, 0], ch]), dr = sorte([[1, 2], es]);
          S.it = { chave: { s: ch, x: 70 + Math.random() * 180, y: 60 + Math.random() * 90 }, espada: { s: es, x: 70 + Math.random() * 180, y: 60 + Math.random() * 90 } };
          S.dr = { s: dr, x: 160, y: 90, vivo: true }; S.aberto = false; }
        nova();
        const aqui = s => s[0] === S.rx && s[1] === S.ry, CAST = { x: 120, y: 30, w: 80, h: 44 }, PORTA = { x: 150, y: 62, w: 20, h: 12 };
        const solido = (x, y) => { if (S.rx === 1 && S.ry === 0 && x + 6 > CAST.x && x < CAST.x + CAST.w && y + 6 > CAST.y && y < CAST.y + CAST.h) return !(S.aberto && x + 6 > PORTA.x && x < PORTA.x + PORTA.w); return false; };
        function morre() { Chip.sfx('morte'); S.vidas--; if (S.vidas <= 0) S.acabou = true; S.rx = 1; S.ry = 2; S.x = 157; S.y = 140; if (S.leva) { const I = S.it[S.leva]; I.s = [1, 2]; I.x = 120; I.y = 150; S.leva = null; } }
        return { get pts() { return S.pts; }, get vidas() { return S.vidas; }, get acabou() { return S.acabou; }, set acabou(v) { S.acabou = v; },
          passo(dt) {
            const v = 80 * dt, nx = S.x + (K.r - K.l) * v, ny = S.y + (K.d - K.u) * v;
            const portaX = x => x > 138 && x < 176, portaY = y => y > 92 && y < 128;
            if (!solido(nx, S.y)) { if (nx < 16) { if (S.rx > 0 && portaY(S.y)) { S.rx--; S.x = 296; } } else if (nx > 298) { if (S.rx < 2 && portaY(S.y)) { S.rx++; S.x = 18; } } else S.x = nx; }
            if (!solido(S.x, ny)) { if (ny < 22) { if (S.ry > 0 && portaX(S.x)) { S.ry--; S.y = 186; } } else if (ny > 188) { if (S.ry < 2 && portaX(S.x)) { S.ry++; S.y = 24; } } else S.y = ny; }
            const eu = { x: S.x, y: S.y, w: 6, h: 6 };
            if (S.leva) { const I = S.it[S.leva]; I.s = [S.rx, S.ry]; I.x = S.x + 8; I.y = S.y; if (ED.a) { S.leva = null; Chip.sfx('bip'); } }
            else for (const k in S.it) { const I = S.it[k]; if (aqui(I.s) && choca(eu, { x: I.x, y: I.y, w: 10, h: 6 })) { S.leva = k; Chip.sfx('moeda'); break; } }
            if (S.rx === 1 && S.ry === 0) { if (!S.aberto && S.leva === 'chave' && choca(eu, { x: PORTA.x - 4, y: PORTA.y, w: PORTA.w + 8, h: PORTA.h + 6 })) { S.aberto = true; Chip.sfx('onda'); S.pts += 300; }
              if (S.aberto && choca(eu, { x: PORTA.x + 4, y: CAST.y + 20, w: PORTA.w - 8, h: 20 })) { S.pts += 1000 + S.nivel * 300; S.nivel++; Chip.sfx('fim'); nova(); return; } }
            const D = S.dr; if (D.vivo && aqui(D.s)) { const dx = S.x - D.x, dy = S.y - D.y, d = Math.hypot(dx, dy) || 1, sp = (38 + S.nivel * 8) * dt; D.x += dx / d * sp; D.y += dy / d * sp;
              if (choca(eu, { x: D.x, y: D.y, w: 14, h: 16 })) { if (S.leva === 'espada') { D.vivo = false; S.pts += 500; Chip.sfx('explode'); } else morre(); } }
          },
          desenha() {
            const c = COR[S.ry * 3 + S.rx]; R_(0, 14, W, H - 14, '#101010');
            R_(8, 16, W - 16, 4, c); R_(8, H - 6, W - 16, 4, c); R_(8, 16, 6, H - 18, c); R_(W - 14, 16, 6, H - 18, c);
            if (S.ry > 0) R_(138, 16, 44, 4, '#101010'); if (S.ry < 2) R_(138, H - 6, 44, 4, '#101010'); if (S.rx > 0) R_(8, 92, 6, 40, '#101010'); if (S.rx < 2) R_(W - 14, 92, 6, 40, '#101010');
            if (S.rx === 1 && S.ry === 0) { R_(CAST.x, CAST.y, CAST.w, CAST.h, '#c8c8d8'); for (let i = 0; i < 5; i++) R_(CAST.x + i * 18, CAST.y - 8, 8, 8, '#c8c8d8'); R_(PORTA.x, PORTA.y, PORTA.w, PORTA.h, S.aberto ? '#000' : '#7a4a20'); }
            for (const k in S.it) { const I = S.it[k]; if (!aqui(I.s)) continue; if (k === 'chave') { R_(I.x, I.y + 2, 8, 2, '#ffcc33'); R_(I.x + 6, I.y, 4, 6, '#ffcc33'); } else { R_(I.x, I.y + 2, 10, 2, '#e8e8f0'); R_(I.x + 2, I.y, 2, 6, '#c08040'); } }
            const D = S.dr; if (aqui(D.s)) { if (D.vivo) { R_(D.x + 4, D.y, 8, 6, '#3ac04a'); R_(D.x, D.y + 6, 14, 6, '#3ac04a'); R_(D.x + 2, D.y + 12, 3, 4, '#3ac04a'); R_(D.x + 9, D.y + 12, 3, 4, '#3ac04a'); R_(D.x + 9, D.y + 2, 2, 2, '#ff3030'); } else R_(D.x, D.y + 10, 16, 4, '#2a6a2a'); }
            R_(S.x, S.y, 6, 6, '#ffe060');
            txt(`fase ${S.nivel + 1}${S.leva ? ' · levando ' + S.leva : ''}`, W / 2, 11, '#c8c8d8', 9, 'center');
          } };
      },
      /* ⛏️ Mineiro Voador: desça pelas galerias com a hélice (▲), exploda as paredes de barro com dinamite (A) e resgate o mineiro preso lá embaixo */
      mineiro() {
        const T = 16, S = { pts: 0, vidas: 3, acabou: false, nivel: 0 };
        function nova() {
          const n = S.nivel, g = []; for (let r = 0; r < 12; r++) g.push(Array.from({ length: 20 }, (_, c) => c === 0 || c === 19 || r === 11 ? '#' : '.'));
          [3, 6, 9].forEach((r, k) => { const gap = (k + n) % 2 ? 2 : 15; for (let c = 1; c < 19; c++) if (c < gap || c > gap + 2) g[r][c] = '#'; });
          [[1, 9 + (n % 3)], [4, 8 + (n % 4)], [7, 10 - (n % 3)], [10, 9]].forEach(([r, c]) => { g[r][c] = 'b'; g[r + 1] && g[r + 1][c] === '.' && (g[r + 1][c] = 'b'); });
          S.g = g; S.x = 24; S.y = 47; S.vy = 0; S.en = 100; S.din = null; S.exp = 0;
          S.bats = [[2, 5], [5, 13], [8, 6], [10, 14]].slice(0, 2 + Math.min(2, n)).map(([r, c]) => ({ x: c * T, y: 8 + r * T + 4, v: 30 + n * 6, vivo: true }));
          const fim = (2 + n) % 2 ? 2 : 17; S.min = { x: fim * T, y: 8 + 10 * T + 2 };
        }
        nova();
        const sol = (px, py) => { const c = Math.floor(px / T), r = Math.floor((py - 8) / T); if (r < 0) return false; const t = S.g[r] && S.g[r][c]; return t === '#' || t === 'b'; };
        const bate = (x, y) => sol(x, y - 13) || sol(x + 7, y - 13) || sol(x, y - 1) || sol(x + 7, y - 1) || sol(x, y - 7) || sol(x + 7, y - 7);
        function morre() { Chip.sfx('morte'); S.vidas--; if (S.vidas <= 0) S.acabou = true; else { const g = S.g, n = S.nivel; nova(); S.g = g; } }
        return { get pts() { return S.pts; }, get vidas() { return S.vidas; }, get acabou() { return S.acabou; }, set acabou(v) { S.acabou = v; },
          passo(dt) {
            S.en = Math.max(0, S.en - dt * (K.u ? 3 : 1)); if (S.en <= 0) { morre(); return; }
            const nx = S.x + (K.r - K.l) * 60 * dt; if (!bate(nx, S.y)) S.x = nx;
            S.vy += (K.u && S.en > 0 ? -320 : 300) * dt; S.vy = Math.max(-70, Math.min(160, S.vy));
            const ny = S.y + S.vy * dt; if (!bate(S.x, ny)) S.y = ny; else S.vy = 0;
            if (ED.a && !S.din) { S.din = { x: S.x + 2, y: S.y - 4, t: 1.2 }; Chip.sfx('bip'); }
            if (S.din && (S.din.t -= dt) <= 0) { const d = S.din, r = Math.floor((d.y - 8) / T), c = Math.floor(d.x / T); S.din = null; S.exp = 0.3; S.expP = d; Chip.sfx('explode');
              for (const dr of [-1, 0, 1]) for (const dc of [-1, 0, 1]) if (S.g[r + dr] && S.g[r + dr][c + dc] === 'b') { S.g[r + dr][c + dc] = '.'; S.pts += 75; }
              for (const b of S.bats) if (b.vivo && Math.hypot(b.x - d.x, b.y - d.y) < 26) { b.vivo = false; S.pts += 50; }
              if (Math.hypot(S.x + 4 - d.x, S.y - 7 - d.y) < 18) { morre(); return; } }
            S.exp -= dt;
            const eu = { x: S.x, y: S.y - 14, w: 8, h: 14 };
            for (const b of S.bats) { if (!b.vivo) continue; const nb = b.x + b.v * dt; if (sol(nb, b.y) || sol(nb + 10, b.y)) b.v *= -1; else b.x = nb; if (choca(eu, { x: b.x, y: b.y - 3, w: 10, h: 6 })) { morre(); return; } }
            if (choca(eu, { x: S.min.x, y: S.min.y, w: 10, h: 14 })) { S.pts += 1000 + Math.round(S.en) * 10; S.nivel++; Chip.sfx('fim'); nova(); }
          },
          desenha() {
            R_(0, 8, W, H - 8, '#140c08');
            for (let r = 0; r < 12; r++) for (let c = 0; c < 20; c++) { const t = S.g[r][c]; if (t === '#') { R_(c * T, 8 + r * T, T, T, '#5a4a3a'); R_(c * T, 8 + r * T, T, 2, '#7a6a5a'); } else if (t === 'b') { R_(c * T + 1, 8 + r * T, T - 2, T, '#a0602a'); R_(c * T + 4, 8 + r * T + 5, 4, 3, '#7a4018'); } }
            R_(S.min.x, S.min.y, 10, 14, '#f0c090'); R_(S.min.x, S.min.y, 10, 4, '#ffe060'); R_(S.min.x - 2, S.min.y - 6, 14, 4, '#fff'); txt('SOCORRO', S.min.x + 5, S.min.y - 8, '#fff', 6, 'center');
            for (const b of S.bats) if (b.vivo) { const a = Math.floor(performance.now() / 120) % 2; R_(b.x + 3, b.y - 2, 4, 4, '#c04aff'); R_(b.x, b.y - (a ? 3 : 0), 3, 2, '#c04aff'); R_(b.x + 7, b.y - (a ? 3 : 0), 3, 2, '#c04aff'); }
            if (S.din) { R_(S.din.x, S.din.y, 3, 7, '#e03030'); if (Math.floor(S.din.t * 8) % 2) R_(S.din.x + 1, S.din.y - 2, 1, 2, '#ffe060'); }
            if (S.exp > 0 && S.expP) { x.fillStyle = 'rgba(255,200,80,.7)'; x.beginPath(); x.arc(S.expP.x, S.expP.y, 22 * (1 - S.exp / 0.3) + 6, 0, TAU); x.fill(); }
            R_(S.x, S.y - 14, 8, 6, '#f0c090'); R_(S.x, S.y - 8, 8, 8, '#e0a030'); R_(S.x - 2, S.y - 17, 12, 2, K.u && Math.floor(performance.now() / 50) % 2 ? '#fff' : '#9a9aaa'); R_(S.x + 3, S.y - 16, 2, 2, '#9a9aaa');
            R_(W / 2 - 50, 3, 100, 6, '#3a2a1a'); R_(W / 2 - 50, 3, S.en, 6, S.en > 30 ? '#5ad8ff' : '#ff5a6a'); txt(`galeria ${S.nivel + 1}`, 6, 22, '#c0a080', 8);
          } };
      },
      /* 🏁 Estrada sem Fim: corrida de estrada; ultrapasse a cota de carros antes do dia acabar (manhã, tarde, noite e neblina) */
      estrada() {
        const S = { pts: 0, vidas: 0, acabou: false, dia: 1, t: 0, v: 0, x: 0, pos: 0, curva: 0, alvo: 0, passou: 0, cota: 20, carros: [], novaT: 0 }, DUR = 70;
        const fase = () => { const f = S.t / DUR; return f < 0.35 ? 0 : f < 0.55 ? 1 : f < 0.85 ? 2 : 3; };
        const CEU = ['#5aa0e8', '#e8804a', '#0a0a20', '#8a8a9a'], CHAO = ['#3a8a3a', '#7a6a3a', '#0a140a', '#6a7a6a'];
        const centro = p => 160 + S.curva * (1 - p) * (1 - p) * 140 - S.x * (20 + p * 260) * 0.5, larg = p => 20 + p * 260;
        return { get pts() { return S.pts; }, get vidas() { return 0; }, get acabou() { return S.acabou; }, set acabou(v) { S.acabou = v; },
          passo(dt) {
            S.t += dt; if (S.t > DUR) { if (S.passou >= S.cota) { S.dia++; S.t = 0; S.passou = 0; S.cota = 20 + S.dia * 8; S.pts += 500; Chip.sfx('onda'); } else { S.acabou = true; return; } }
            const acel = K.u || K.a; S.v = Math.max(0, Math.min(230, S.v + (acel ? 70 : -40) * dt)); if (Math.abs(S.x) > 1) S.v = Math.min(S.v, 60);
            S.x += (K.r - K.l) * 1.5 * dt; S.x = Math.max(-1.4, Math.min(1.4, S.x)); S.pos += S.v * dt;
            if (Math.random() < dt * 0.25) S.alvoN = (Math.random() - 0.5) * 1.6; S.curva += ((S.alvoN || 0) - S.curva) * dt * 0.6; S.x -= S.curva * S.v / 230 * dt * 0.9;
            if ((S.novaT -= dt) <= 0 && S.carros.length < 6) { S.novaT = 0.8 + Math.random(); S.carros.push({ z: 1.05, l: (Math.floor(Math.random() * 3) - 1) * 0.6, v: 90 + Math.random() * 40, cor: ['#e03a3a', '#3a7ae0', '#f2c030', '#9a5ae0', '#3ab04a'][Math.floor(Math.random() * 5)] }); }
            for (let i = S.carros.length - 1; i >= 0; i--) { const c = S.carros[i]; c.z -= (S.v - c.v) * dt / 500;
              if (c.z < 0.06 && c.z > -0.02 && Math.abs(c.l - S.x) < 0.38) { S.v = 25; c.z = 0.2; Chip.sfx('explode'); }
              if (c.z < -0.08) { S.carros.splice(i, 1); S.passou++; S.pts += 20; if (S.passou === S.cota) Chip.sfx('moeda'); }
              else if (c.z > 1.15) { S.carros.splice(i, 1); S.passou = Math.max(0, S.passou - 1); } }
            S.pts += S.v * dt * 0.05;
          },
          desenha() {
            const f = fase(), H0 = 90; R_(0, 14, W, H0 - 14, CEU[f]); if (f === 2) for (let i = 0; i < 25; i++) R_((i * 53) % W, 16 + (i * 29) % 60, 1, 1, '#fff');
            R_(0, 74, W, 16, f === 2 ? '#141424' : '#4a5a7a'); for (let i = 0; i < 8; i++) R_(i * 44 + ((S.curva * 40) % 44), 66 + (i % 3) * 3, 30, 24 - (i % 3) * 3, f === 2 ? '#1a1a2a' : '#3a4a6a');
            for (let y = H0; y < H; y += 2) { const p = (y - H0) / (H - H0), c = centro(p), w = larg(p), lista = Math.floor((1 / (p + 0.05)) * 3 + S.pos * 0.05) % 2;
              R_(0, y, W, 2, f === 3 ? CHAO[3] : lista ? CHAO[f] : (f === 2 ? '#081008' : '#2f7a2f'));
              if (f === 3 && p < 0.35) continue;
              R_(c - w / 2 - w * 0.06, y, w * 1.12, 2, lista ? '#e8e8e8' : '#c03030'); R_(c - w / 2, y, w, 2, f === 2 ? '#1a1a1a' : '#5a5a5a'); if (lista) R_(c - w * 0.01, y, Math.max(1, w * 0.02), 2, '#e8e8e8'); }
            const carros = S.carros.slice().sort((a, b) => b.z - a.z);
            for (const c of carros) { if (c.z < -0.05 || c.z > 1) continue; const p = Math.max(0, 1 - c.z), y = H0 + p * (H - H0), s = 4 + p * 34, cx = centro(p) + c.l * larg(p) / 2;
              if (f === 3 && p < 0.45) continue; if (f === 2) { R_(cx - s / 2, y - s * 0.3, s * 0.2, s * 0.15, '#ff3030'); R_(cx + s * 0.3, y - s * 0.3, s * 0.2, s * 0.15, '#ff3030'); continue; }
              R_(cx - s / 2, y - s * 0.5, s, s * 0.4, c.cor); R_(cx - s * 0.35, y - s * 0.75, s * 0.7, s * 0.28, c.cor); R_(cx - s * 0.5, y - s * 0.15, s * 0.22, s * 0.15, '#111'); R_(cx + s * 0.28, y - s * 0.15, s * 0.22, s * 0.15, '#111'); }
            const px = 160 - 18; R_(px, 168, 36, 14, '#f2f2f2'); R_(px + 6, 160, 24, 9, '#f2f2f2'); R_(px + 8, 162, 20, 5, '#5ad8ff'); R_(px - 2, 178, 9, 8, '#111'); R_(px + 29, 178, 9, 8, '#111');
            txt(`dia ${S.dia} · faltam ${Math.max(0, S.cota - S.passou)} carros`, W / 2, 11, '#fff', 9, 'center'); txt(`${Math.round(S.v)} km/h`, W - 6, 24, '#ffe060', 8, 'right');
            R_(6, 18, 60, 4, '#333'); R_(6, 18, 60 * (S.t / DUR), 4, '#ffe060');
          } };
      },
      /* 🧊 Iglu do Norte: pule entre as fileiras de gelo (▲ ▼), cada fileira branca vira bloco do iglu; com o iglu pronto, volte para a margem */
      iglu() {
        const S = { pts: 0, vidas: 3, acabou: false, nivel: 0 }, YR = [86, 116, 146, 176], MARGEM = 56, BLOCOS = 12;
        function nova() { S.lin = -1; S.x = 150; S.y = MARGEM; S.pulo = 0; S.blocos = 0; S.temp = 45; S.rows = YR.map((y, i) => ({ y, v: (i % 2 ? -1 : 1) * (28 + S.nivel * 6 + i * 3), azul: false, off: i * 37 })); }
        nova();
        const placas = r => [0, 1, 2].map(k => ((r.off + k * 110) % 330 + 330) % 330 - 10);
        function morre() { Chip.sfx('morte'); S.vidas--; if (S.vidas <= 0) S.acabou = true; else { S.lin = -1; S.x = 150; S.y = MARGEM; S.temp = 45; S.pulo = 0; } }
        return { get pts() { return S.pts; }, get vidas() { return S.vidas; }, get acabou() { return S.acabou; }, set acabou(v) { S.acabou = v; },
          passo(dt) {
            if ((S.temp -= dt) <= 0) { morre(); return; }
            for (const r of S.rows) r.off += r.v * dt;
            if (S.pulo > 0) { S.pulo -= dt; const yAlvo = S.lin < 0 ? MARGEM : YR[S.lin]; S.y += (yAlvo - S.y) * Math.min(1, dt * 14); if (S.pulo <= 0) { S.y = yAlvo;
              if (S.lin >= 0) { const r = S.rows[S.lin]; if (!placas(r).some(px => S.x + 4 > px && S.x + 4 < px + 40)) { morre(); return; }
                if (!r.azul && S.blocos < BLOCOS) { r.azul = true; S.blocos++; S.pts += 10; Chip.sfx('bip'); if (S.rows.every(q => q.azul)) S.rows.forEach(q => q.azul = false); } } }
              return; }
            S.x += (K.r - K.l) * 70 * dt; if (S.lin >= 0) S.x += S.rows[S.lin].v * dt;
            if (S.x < -4 || S.x > W - 4) { if (S.lin >= 0) { morre(); return; } S.x = Math.max(0, Math.min(W - 8, S.x)); }
            if (ED.d && S.lin < 3) { S.lin++; S.pulo = 0.25; Chip.sfx('pulo'); } else if (ED.u && S.lin >= 0) { S.lin--; S.pulo = 0.25; Chip.sfx('pulo'); }
            if (S.lin < 0 && S.blocos >= BLOCOS && S.x > 236 && S.x < 270) { S.pts += 500 + Math.round(S.temp) * 15 + S.nivel * 200; S.nivel++; Chip.sfx('fim'); nova(); }
          },
          desenha() {
            R_(0, 14, W, 50, '#1a2a5a'); R_(0, 64, W, H - 64, '#0a2a6a'); R_(0, 40, W, 24, '#e8f0ff');
            for (let k = 0; k < S.blocos; k++) { const c = k % 4, r = Math.floor(k / 4); R_(232 + c * 10 + (r % 2) * 5, 52 - r * 6, 9, 5, '#bfe0ff'); }
            if (S.blocos >= BLOCOS) R_(248, 46, 10, 10, '#000');
            for (const r of S.rows) for (const px of placas(r)) { R_(px, r.y - 3, 40, 8, r.azul ? '#5ab0ff' : '#f2f6ff'); R_(px, r.y + 5, 40, 2, '#3a6aa0'); }
            R_(S.x, S.y - 14, 8, 6, '#f0c090'); R_(S.x - 1, S.y - 16, 10, 3, '#c03030'); R_(S.x, S.y - 8, 8, 8, '#8a4a2a');
            txt(`🌡 ${Math.ceil(S.temp)}°`, W / 2, 11, S.temp < 10 ? '#ff5a6a' : '#fff', 10, 'center'); txt(`iglu ${S.blocos}/${BLOCOS}`, 6, 24, '#bfe0ff', 8);
          } };
      },
      /* 🎯 Pinball do Limiar: mesa com três para-choques, três luzes no alto e duas palhetas. Segure A para puxar a mola e solte. */
      pinball() {
        const S = { pts: 0, vidas: 3, acabou: false, bola: null, forca: 0, luz: [0, 0, 0], aL: 0.45, aR: 0.45, solto: 0 }, X0 = 85, BR = 3.5;
        const SEG = [[88, 165, 88, 36], [88, 36, 112, 12], [112, 12, 208, 12], [208, 12, 233, 36], [233, 36, 233, 199], [222, 199, 222, 52], [88, 150, 114, 174], [222, 150, 206, 174], [222, 52, 214, 44], [222, 196, 233, 196]];
        const PARA = [[130, 62, 10], [190, 62, 10], [160, 98, 10]], LUZ = [[118, 30], [160, 26], [202, 30]], PL = { x: 114, y: 176 }, PR = { x: 206, y: 176 }, LF = 30;
        const nova = () => { S.bola = { x: 228, y: 190, vx: 0, vy: 0, mola: true }; };
        nova();
        const ponta = (lado, a) => lado < 0 ? { x: PL.x + Math.cos(a) * LF, y: PL.y + Math.sin(a) * LF } : { x: PR.x - Math.cos(a) * LF, y: PR.y + Math.sin(a) * LF };
        function colSeg(b, x1, y1, x2, y2, r, e, vsx = 0, vsy = 0) {
          const dx = x2 - x1, dy = y2 - y1, L2 = dx * dx + dy * dy, t = Math.max(0, Math.min(1, ((b.x - x1) * dx + (b.y - y1) * dy) / L2)), px = x1 + dx * t, py = y1 + dy * t, ex = b.x - px, ey = b.y - py, d = Math.hypot(ex, ey);
          if (d >= r || d === 0) return false; const nx = ex / d, ny = ey / d; b.x = px + nx * r; b.y = py + ny * r;
          const rvx = b.vx - vsx * t, rvy = b.vy - vsy * t, vn = rvx * nx + rvy * ny; if (vn < 0) { b.vx -= (1 + e) * vn * nx; b.vy -= (1 + e) * vn * ny; } return true;
        }
        return { get pts() { return S.pts; }, get vidas() { return S.vidas; }, get acabou() { return S.acabou; }, set acabou(v) { S.acabou = v; },
          passo(dt) {
            const b = S.bola;
            if (b.mola) { if (K.a || K.u) S.forca = Math.min(1, S.forca + dt * 1.2); else if (S.forca > 0) { b.vy = -(260 + S.forca * 300); b.mola = false; S.forca = 0; Chip.sfx('pulo'); } return; }
            const N = 6, h = dt / N;
            for (let k = 0; k < N; k++) {
              const aL0 = S.aL, aR0 = S.aR; S.aL += Math.max(-18 * h, Math.min(18 * h, (K.l ? -0.5 : 0.45) - S.aL)); S.aR += Math.max(-18 * h, Math.min(18 * h, (K.r ? -0.5 : 0.45) - S.aR));
              b.vy += 230 * h; b.x += b.vx * h; b.y += b.vy * h;
              for (const s of SEG) colSeg(b, s[0], s[1], s[2], s[3], BR + 1, 0.5);
              for (const [lado, a, a0, P0] of [[-1, S.aL, aL0, PL], [1, S.aR, aR0, PR]]) { const t1 = ponta(lado, a), t0 = ponta(lado, a0); colSeg(b, P0.x, P0.y, t1.x, t1.y, BR + 2.5, 0.35, (t1.x - t0.x) / h, (t1.y - t0.y) / h); }
              for (const [px, py, r] of PARA) { const dx = b.x - px, dy = b.y - py, d = Math.hypot(dx, dy); if (d < r + BR && d > 0) { const nx = dx / d, ny = dy / d; b.x = px + nx * (r + BR); b.y = py + ny * (r + BR); const vn = b.vx * nx + b.vy * ny; b.vx -= 2 * vn * nx; b.vy -= 2 * vn * ny; b.vx += nx * 90; b.vy += ny * 90; S.pts += 100; Chip.sfx('bip'); } }
              const sp = Math.hypot(b.vx, b.vy); if (sp > 650) { b.vx *= 650 / sp; b.vy *= 650 / sp; }
            }
            LUZ.forEach(([lx, ly], i) => { if (!S.luz[i] && Math.hypot(b.x - lx, b.y - ly) < 8) { S.luz[i] = 1; S.pts += 250; Chip.sfx('moeda'); } });
            if (S.luz.every(Boolean)) { S.luz = [0, 0, 0]; S.pts += 2000; Chip.sfx('onda'); }
            if (Math.hypot(b.vx, b.vy) < 8 && b.y < 160) { if ((S.solto += dt) > 3) { b.vy = -120; b.vx = (Math.random() - 0.5) * 100; S.solto = 0; } } else S.solto = 0;
            if (b.x > 222 && b.y > 186) { S.bola = { x: 228, y: 190, vx: 0, vy: 0, mola: true }; return; }
            if (b.y > H + 6) { Chip.sfx('morte'); S.vidas--; if (S.vidas <= 0) S.acabou = true; else nova(); }
          },
          desenha() {
            R_(X0, 8, 150, H - 8, '#0a1438'); x.strokeStyle = '#5ad8ff'; x.lineWidth = 2; x.beginPath(); for (const s of SEG) { x.moveTo(s[0], s[1]); x.lineTo(s[2], s[3]); } x.stroke();
            x.fillStyle = '#1a2a5a'; x.beginPath(); x.arc(160, 130, 30, 0, TAU); x.fill(); txt('LIMIAR', 160, 134, '#3a5aa0', 10, 'center');
            for (const [px, py, r] of PARA) { x.fillStyle = '#ff5ad8'; x.beginPath(); x.arc(px, py, r, 0, TAU); x.fill(); x.fillStyle = '#ffd0f4'; x.beginPath(); x.arc(px, py, r * 0.5, 0, TAU); x.fill(); }
            LUZ.forEach(([lx, ly], i) => { x.fillStyle = S.luz[i] ? '#ffe060' : '#4a4a2a'; x.beginPath(); x.arc(lx, ly, 4, 0, TAU); x.fill(); });
            x.strokeStyle = '#ffe060'; x.lineWidth = 5; x.lineCap = 'round'; for (const [lado, a, P0] of [[-1, S.aL, PL], [1, S.aR, PR]]) { const t = ponta(lado, a); x.beginPath(); x.moveTo(P0.x, P0.y); x.lineTo(t.x, t.y); x.stroke(); } x.lineCap = 'butt';
            if (S.bola.mola) { R_(224, 194 - S.forca * 20, 8, 6 + S.forca * 20, '#c03030'); txt('segure A', 40, 120, '#fff', 9, 'center'); txt('e solte', 40, 132, '#fff', 9, 'center'); }
            txt('◀ ▶ palhetas', 280, 120, '#9ab0ff', 8, 'center');
            x.fillStyle = '#f2f2f2'; x.beginPath(); x.arc(S.bola.x, S.bola.y, BR, 0, TAU); x.fill();
          } };
      },
      /* 🐍 Cobrinha (surpresa): coma as frutinhas e não bata no rabo nem na parede */
      cobra() {
        const T = 10, CW = 32, CH2 = 18, S = { pts: 0, vidas: 1, acabou: false, c: [[10, 9], [9, 9], [8, 9]], d: [1, 0], nd: [1, 0], t: 0 };
        const fruta = () => { let f; do f = [Math.floor(Math.random() * CW), Math.floor(Math.random() * CH2)]; while (S.c.some(p => p[0] === f[0] && p[1] === f[1])); return f; };
        S.f = fruta();
        return { get pts() { return S.pts; }, get vidas() { return S.vidas; }, get acabou() { return S.acabou; }, set acabou(v) { S.acabou = v; },
          passo(dt) {
            if (ED.l && S.d[0] !== 1) S.nd = [-1, 0]; else if (ED.r && S.d[0] !== -1) S.nd = [1, 0]; else if (ED.u && S.d[1] !== 1) S.nd = [0, -1]; else if (ED.d && S.d[1] !== -1) S.nd = [0, 1];
            if ((S.t += dt) < Math.max(0.05, 0.13 - S.c.length * 0.002)) return; S.t = 0; S.d = S.nd;
            const h = [S.c[0][0] + S.d[0], S.c[0][1] + S.d[1]];
            if (h[0] < 0 || h[1] < 0 || h[0] >= CW || h[1] >= CH2 || S.c.some(p => p[0] === h[0] && p[1] === h[1])) { Chip.sfx('morte'); S.vidas = 0; S.acabou = true; return; }
            S.c.unshift(h); if (h[0] === S.f[0] && h[1] === S.f[1]) { S.pts += 10 + S.c.length; S.f = fruta(); Chip.sfx('moeda'); } else S.c.pop();
          },
          desenha() {
            R_(0, 16, W, H - 16, '#0a1a0a'); x.strokeStyle = '#3ab04a'; x.strokeRect(0.5, 16.5, CW * T - 1, CH2 * T - 1);
            R_(S.f[0] * T + 2, 16 + S.f[1] * T + 2, 6, 6, '#ff4a5a');
            S.c.forEach((p, i) => R_(p[0] * T + 1, 16 + p[1] * T + 1, 8, 8, i ? '#3ab04a' : '#9aff6a'));
            txt(`tamanho ${S.c.length}`, W / 2, 11, '#9aff6a', 9, 'center');
          } };
      },
      /* 🐸 Sapo Saltador (surpresa): atravesse a estrada e o rio pulando nos troncos e chegue nas quatro tocas */
      sapo() {
        const T = 16, S = { pts: 0, vidas: 3, acabou: false, nivel: 0, tocas: [0, 0, 0, 0] };
        const FAIXAS = { 10: ['carro', 50, 2], 9: ['carro', -70, 3], 8: ['carro', 40, 2], 7: ['carro', -90, 2], 5: ['tronco', 30, 3], 4: ['tronco', -45, 2], 3: ['tronco', 35, 3], 2: ['tronco', -55, 2] };
        function nova() { S.lin = 11; S.x = 152; S.maior = 11; S.f = {}; for (const r in FAIXAS) { const [t, v, n] = FAIXAS[r]; S.f[r] = { t, v: v * (1 + S.nivel * 0.15), itens: Array.from({ length: n }, (_, k) => ({ x: k * (W / n) + r * 13, w: t === 'tronco' ? 56 : 22 })) }; } }
        nova();
        const yDe = l => 8 + l * T;
        function morre() { Chip.sfx('morte'); S.vidas--; if (S.vidas <= 0) S.acabou = true; else { S.lin = 11; S.x = 152; } }
        return { get pts() { return S.pts; }, get vidas() { return S.vidas; }, get acabou() { return S.acabou; }, set acabou(v) { S.acabou = v; },
          passo(dt) {
            for (const r in S.f) for (const it of S.f[r].itens) { it.x += S.f[r].v * dt; if (it.x > W + 10) it.x -= W + it.w + 20; if (it.x < -it.w - 10) it.x += W + it.w + 20; }
            if (ED.u) { S.lin--; Chip.sfx('pulo'); if (S.lin < S.maior) { S.maior = S.lin; S.pts += 10; } } else if (ED.d && S.lin < 11) { S.lin++; Chip.sfx('pulo'); } else if (ED.l) S.x -= T; else if (ED.r) S.x += T;
            S.x = Math.max(0, Math.min(W - 12, S.x)); const F = S.f[S.lin], eu = { x: S.x + 2, y: yDe(S.lin) + 3, w: 10, h: 10 };
            if (F && F.t === 'carro' && F.itens.some(it => choca(eu, { x: it.x, y: yDe(S.lin) + 2, w: it.w, h: 12 }))) { morre(); return; }
            if (F && F.t === 'tronco') { const em = F.itens.find(it => S.x + 6 > it.x && S.x + 6 < it.x + it.w); if (!em) { morre(); return; } S.x += F.v * dt; if (S.x < -6 || S.x > W - 6) { morre(); return; } }
            if (S.lin <= 1) { const k = Math.round((S.x - 40) / 80); if (k >= 0 && k < 4 && !S.tocas[k] && Math.abs(S.x - (40 + k * 80)) < 14) { S.tocas[k] = 1; S.pts += 200; Chip.sfx('moeda'); S.lin = 11; S.x = 152; S.maior = 11;
                if (S.tocas.every(Boolean)) { S.tocas = [0, 0, 0, 0]; S.nivel++; S.pts += 1000; Chip.sfx('fim'); nova(); } } else { morre(); } }
          },
          desenha() {
            R_(0, yDe(1), W, T, '#1a5a1a'); for (let k = 0; k < 4; k++) R_(32 + k * 80, yDe(1) + 2, 22, 12, S.tocas[k] ? '#3ab04a' : '#0a2a0a');
            R_(0, yDe(2), W, T * 4, '#1a3a8a'); R_(0, yDe(6), W, T, '#5a3a7a'); R_(0, yDe(7), W, T * 4, '#2a2a2a'); R_(0, yDe(11), W, T, '#5a3a7a');
            for (const r in S.f) { const F = S.f[r]; for (const it of F.itens) { if (F.t === 'tronco') { R_(it.x, yDe(+r) + 3, it.w, 10, '#8a5a2a'); R_(it.x + 4, yDe(+r) + 5, it.w - 8, 2, '#a0703a'); } else { const c = ['#e03a3a', '#f2c030', '#3a7ae0', '#ff8a2a'][r % 4]; R_(it.x, yDe(+r) + 3, it.w, 10, c); R_(it.x + (F.v > 0 ? it.w - 6 : 2), yDe(+r) + 5, 4, 6, '#bfe8ff'); } } }
            const y = yDe(S.lin); R_(S.x + 2, y + 4, 10, 9, '#5aff5a'); R_(S.x + 3, y + 2, 3, 3, '#5aff5a'); R_(S.x + 8, y + 2, 3, 3, '#5aff5a'); R_(S.x + 4, y + 3, 1, 1, '#000'); R_(S.x + 9, y + 3, 1, 1, '#000');
            txt(`fase ${S.nivel + 1}`, W / 2, 11, '#9aff9a', 9, 'center');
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
