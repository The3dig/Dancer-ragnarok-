// =====================================================================
//  🗿 O Guardião do Limiar (25/12, ideia do Rone: "quando a pessoa entra no limiar aparece um guardião falando 'sou o guardião do
//  limiar, o que querem aqui??', voz imponente com um pouco de eco, e aí aparece um menu com todos os eventos e catacumbas de lá, e aí a
//  pessoa clica e vai até o local, e aí o guardião some").
//   - Sobe da praça, encosta as mãos no chão, fala (som/voz_*.mp3, feita em scripts/som/voz_guardiao.py) e a luz dele acompanha a voz.
//   - Escolheu a porta: ele manda ir, afunda na névoa e o herói vai andando sozinho até ela (P.qGo + AUTO, como no Marco).
//   - Voltou em menos de 15 minutos: aparece mais rápido e com outra fala. O Marco, no meio da praça, chama ele de novo.
//   - Quem chega ao Limiar já com destino marcado (missão, mapa, tarefa) não é parado.
//  Criado para o jogo, não está no livro.
// =====================================================================
'use strict';
const GuardiaoLimiar = (() => {
  if (typeof Catacumba === 'undefined' || typeof Central === 'undefined' || !Central || typeof Criaturas3D === 'undefined') return null;
  const LIM = Catacumba.LIM, POS = { x: -13, z: -13 }, ALTO = 19, FIG = 'gigante', $ = id => document.getElementById(id), lerp = (a, b, k) => a + (b - a) * k, suave = k => k * k * (3 - 2 * k), G0 = window.GAME_BASE || '';
  const FALA = { entra: ['Sou o Guardião do Limiar.', 'O que querem aqui?', 'Escolham o seu caminho.'], volta: ['Outra vez, você.', 'Escolha a sua porta.'], vai: ['Então, vá.'], fica: ['O Limiar observa.'] };
  let pai = null, c = null, vistoEm = -1e9, luz = null, el = null;

  // ---------------- a voz
  const bufs = {}; let falando = null;
  function traz(n) { if (bufs[n] || !Audio8.ctx) return bufs[n]; return bufs[n] = fetch(G0 + 'som/voz_' + n + '.mp3').then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => new Promise((ok, no) => Audio8.ctx.decodeAudioData(b, ok, no))).catch(() => { delete bufs[n]; return null; }); }
  function fala(n) {
    const v = VOZES_GUARDIAO[n], e = falando = { n, t0: performance.now(), curva: v[1], s: null }, legenda = $('gl-fala'); if (legenda) { legenda.innerHTML = FALA[n].map((f, i) => `<span style="animation-delay:${v[2][i]}s">${f}</span>`).join(' '); }
    if (!Audio8.ctx || Audio8.ctx.state !== 'running' || (typeof Som !== 'undefined' && Som.cfg.e <= 0)) return;
    Promise.resolve(traz(n)).then(b => { if (!b || falando !== e) return; const x = Audio8.ctx, s = x.createBufferSource(), g = x.createGain(); s.buffer = b; g.gain.value = 1.25 * (typeof Som !== 'undefined' ? Som.cfg.e : .85); s.connect(g); g.connect(Audio8.master); s.start(); e.s = s; e.g = g; e.t0 = performance.now(); if (Audio8.volume && typeof Som !== 'undefined') { Audio8.volume(Som.cfg.m * .32); s.onended = () => { Audio8.volume(Som.cfg.m); }; } });
  }
  function cala() { if (falando && falando.g) try { falando.g.gain.setTargetAtTime(0, Audio8.ctx.currentTime, .12); } catch (e) { } falando = null; }
  const forcaVoz = () => { if (!falando) return 0; const i = Math.floor((performance.now() - falando.t0) / 1000 * 30); return i < falando.curva.length ? +falando.curva[i] / 9 : 0; };

  // ---------------- a névoa em volta da base
  function nevoa(n, forte = 1) { if (typeof VFX === 'undefined') return; for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, r = 3 + Math.random() * 5.5; VFX.particle(new THREE.Vector3(LIM.x + POS.x + Math.sin(a) * r, .3 + Math.random() * 1.2, LIM.z + POS.z + Math.cos(a) * r * .8), i % 3 ? 0x4a3478 : 0x8a6ad8, { map: VFX.T.smoke, size: 3.4 + Math.random() * 2.6, grow: 1.7, speed: 1.6 * forte, op: .42, life: 1.5 + Math.random(), up: .8 * forte }); } }

  // ---------------- chegar
  const comDestino = () => P.qGo && P.qGo.name && !/Ossário/.test(P.qGo.name);
  function chega(via, chamado) {
    if (c && c.fase !== 'desce') return; vistoAgora(); setTimeout(() => { if (P.dead || !Central.noLimiar() || (!chamado && comDestino())) return; comeca(chamado || performance.now() - vistoEm < 9e5); }, chamado ? 0 : 420);
  }
  function vistoAgora() { traz('entra'); traz('volta'); setTimeout(() => { traz('vai'); traz('fica'); }, 1500); Criaturas3D.carrega(FIG).catch(() => { }); }
  function comeca(curto) {
    if (c) tira(); if (typeof autoStop === 'function') autoStop(''); if (typeof closeDialog === 'function' && dialogOpen) closeDialog(); P.qGo = null; vistoEm = performance.now();
    c = { t: 0, fase: 'sobe', dur: curto ? 1.05 : 2.05, curto, cam: { pitch: camS.pitch, dist: camS.dist, yaw: camS.yaw }, k: 0, golpe: 0, m: null, falou: false, menu: false }; camS.yaw = Math.round((camS.yaw || 0) / 6.2832) * 6.2832; P.face = Math.PI - .38;
    Criaturas3D.carrega(FIG).then(X => { if (!c || c.m) return; const D = Criaturas3D.F[FIG], u = Criaturas3D.novoU(D, FIG === 'gigante' ? { tom: [1.75, 1.62, 1.78], bri: [.45, 1.0, 1.7], sat: .22, borda: [.50, .55, 1.0] } : {}), /* provisório até a escultura dele chegar: o corpo do Gigante em pedra clara e luz azul */ m = new THREE.Mesh(X.geo, Criaturas3D.material(FIG, X, u)); m.scale.setScalar(ALTO / D.h); m.frustumCulled = false; m.castShadow = !TOUCH; m.position.set(POS.x, -ALTO, POS.z); m.rotation.y = Math.atan2(P.x - LIM.x - POS.x, P.z - LIM.z - POS.z) * .8; pai.add(m); c.m = m; c.u = u; }).catch(() => { });
    if (!luz && typeof LuzP !== 'undefined') { luz = new LuzP(0x9a7aff, 0, 46); pai.add(luz); } if (luz) luz.position.set(POS.x + 3, 8, POS.z + 8);
    if (typeof Som !== 'undefined') Som.toca('r_pedra', { x: LIM.x + POS.x, z: LIM.z + POS.z, vol: .9, tom: .72, dono: 1, alcance: 80, perto: 30 }); TREMOR = Math.max(TREMOR, curto ? .35 : .9); nevoa(TOUCH ? 14 : 24, 1.5);
    try { Golpes.luz('circulo', { x: LIM.x + POS.x, y: .12, z: LIM.z + POS.z, h: 17, cor: 0x8a5aff, life: 2.6 }); Golpes.luz('fenda', { x: LIM.x + POS.x, y: .1, z: LIM.z + POS.z, h: 15, cor: 0x7a4aff, life: 2.4, p: [12, .2, 1] }); } catch (e) { }
    monta();
  }
  function tira() { if (!c) return; if (c.m) { pai.remove(c.m); c.m.material.dispose(); } c = null; if (luz) luz.intensity = 0; camS.sobe = 0; }

  // ---------------- a janela
  const ORDEM = [['Catacumbas', ['cata']], ['Fendas do Vazio', ['fsinos', 'fcinzas', 'ftrono']], ['Masmorras', ['templo', 'cripta', 'mina']], ['Livro e arenas', ['capitulos', 'arena', 'facc']]];
  const resta = id => { try { if (id === 'templo') return [Templo.restam(), 3]; if (id === 'cripta') return [Cartas.Cripta.restam(), Cartas.Cripta.limite]; if (id === 'mina') return [Minas.restam(), Minas.limite]; const D = MASMORRAS[id]; return D && D.restam && D.limite ? [D.restam(), D.limite] : null; } catch (e) { return null; } };
  const FRASE = { cata: 'O poço ao norte: mergulhe até a porta', fsinos: 'O Guardião do Sétimo Sino', fcinzas: 'O Gigante do Vazio', ftrono: 'O Rei do Vazio', templo: 'Enigmas, alavancas e armadilhas', cripta: 'Ondas que guardam Cartas Arcanas', mina: 'Minério e têmpera para o refino', capitulos: 'Cinco mapas de caça sem fim', arena: 'Duelo um contra um, com ranking', facc: 'Luz contra Escuridão, pela ponte ao sul' };
  function cartao(p) {
    const n = +((/Nv (\d+)/.exec(p.lv) || [])[1] || 0), falta = n > P.lv, r = resta(p.id), acabou = r && !r[0];
    return `<button class="gl-p${falta ? ' falta' : ''}${acabou ? ' acabou' : ''}" data-p="${p.id}" style="--c:${p.css}"><img src="${G0}arte/${p.ic}.webp" alt=""><span><b>${p.nome}</b><small>${FRASE[p.id] || ''}</small><em>${n ? `${falta ? 'pede nível' : 'Nível'} ${n}${falta ? '' : '+'}` : p.id === 'facc' ? 'Todos os níveis' : p.lv}${r ? ` · ${acabou ? 'volta na segunda' : `${r[0]} de ${r[1]}`}` : ''}</em></span></button>`;
  }
  function monta() {
    if (!el) { el = document.createElement('div'); el.id = 'guardiao'; el.className = 'hidden'; document.body.appendChild(el); el.addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (b) return vai(b.dataset.p); if (e.target.closest('.gl-sai')) return fica(); if (c && !c.menu) { if (c.fase === 'sobe') c.t = Math.max(c.t, c.dur); else c.abre = true; } /* tocou na tela: pula a subida; tocou de novo: abre o menu sem esperar a fala */ }); document.addEventListener('keydown', e => { if (e.key === 'Escape' && c && c.menu) fica(); }); }
    const D = {}; for (const p of Central.portas()) D[p.id] = p;
    el.innerHTML = `<div class="gl-diz"><b>Guardião do Limiar</b><p id="gl-fala"></p></div><div class="gl-menu"><div class="gl-tit">Escolha a sua porta<small>ele leva você até lá</small></div><div class="gl-rol"><div class="gl-g">${ORDEM.flatMap(([, L]) => L.filter(i => D[i]).map(i => cartao(D[i]))).join('')}</div></div><button class="gl-sai">Só estou de passagem</button></div>`;
    el.className = ''; document.body.classList.add('gl-on');
  }
  function fecha() { if (el) { el.classList.add('saindo'); const e = el; setTimeout(() => { if (e.classList.contains('saindo')) e.className = 'hidden'; }, 420); } document.body.classList.remove('gl-on'); }
  function vai(id) {
    const p = Central.portas().find(q => q.id === id); if (!p || !c || c.fase === 'desce') return; Audio8.sfx('pick'); fala('vai'); c.fase = 'manda'; c.t = 0; fecha();
    setTimeout(() => { if (!Central.noLimiar()) return; P.qGo = { x: p.px, z: p.pz, name: p.nome, clique: true }; if (typeof autoStart === 'function') autoStart(true); }, 700);
  }
  function fica() { if (!c || c.fase === 'desce' || c.fase === 'manda') return; fala('fica'); c.fase = 'manda'; c.t = 0; fecha(); }

  // ---------------- a cada quadro (só no Limiar)
  function update(dt) {
    if (!c) return; const d = Math.min(.05, dt), v = forcaVoz(); c.t += d; const t = performance.now() / 1000; c.voz = lerp(c.voz || 0, v, Math.min(1, d * 18));
    if (!Central.noLimiar() || P.dead) { fecha(); cala(); tira(); return; }
    /* a câmera abaixa e olha para cima, para ele caber inteiro ao lado do menu */
    const alvo = c.fase === 'desce' || c.fase === 'manda' && c.t > .5 ? 0 : 1; c.k = lerp(c.k, alvo, Math.min(1, d * (alvo ? 2.1 : 2.6))); const q = suave(Math.min(1, c.k)); camS.pitch = lerp(c.cam.pitch, .02, q); camS.dist = lerp(c.cam.dist, 13, q); camS.sobe = 5.2 * q;
    let y = 0; if (c.fase === 'sobe') { const k = Math.min(1, c.t / c.dur); y = -ALTO * Math.pow(1 - k, 2.2); c.golpe = Math.sin(Math.min(1, Math.max(0, (k - .55) / .45)) * Math.PI) * .9; if (Math.random() < d * 9) nevoa(2); if (k > .8 && !c.bateu) { c.bateu = true; TREMOR = Math.max(TREMOR, .7); if (typeof Som !== 'undefined') { Som.toca('passo_gigante', { x: LIM.x + POS.x, z: LIM.z + POS.z, vol: 1, dono: 1, alcance: 80, perto: 30, folga: 0 }); setTimeout(() => Som.toca('passo_gigante', { x: LIM.x + POS.x, z: LIM.z + POS.z, vol: .9, tom: .9, dono: 1, alcance: 80, perto: 30, folga: 0 }), 170); } } if (k >= 1) { c.fase = 'fala'; c.t = 0; } }
    if (c.fase === 'fala') { if (!c.falou) { c.falou = true; fala(c.curto ? 'volta' : 'entra'); } const dito = falando ? (performance.now() - falando.t0) / 1000 : 99; if (!c.menu && (c.abre || dito > (c.curto ? .35 : VOZES_GUARDIAO.entra[2][2] - .15))) {   /* o Rone: "depois da fala ele apresenta os caminhos": o menu entra junto do "Escolham o seu caminho" */ c.menu = true; el.classList.add('aberto'); if (typeof Som !== 'undefined') Som.toca('abre', { bus: 'ui' }); } if (Math.random() < d * 1.6) nevoa(1, .6); if (c.t > 45 && !c.menu) tira(); }
    if (c.fase === 'manda') { c.golpe = Math.sin(Math.min(1, c.t / .9) * Math.PI) * .6; if (c.t > 1.0) { c.fase = 'desce'; c.t = 0; nevoa(TOUCH ? 12 : 20, 1.2); if (typeof Som !== 'undefined') Som.toca('r_pedra', { x: LIM.x + POS.x, z: LIM.z + POS.z, vol: .5, tom: .8, dono: 1, alcance: 80, perto: 30, folga: 0 }); } }
    if (c.fase === 'desce') { const k = Math.min(1, c.t / 1.5); y = -ALTO * Math.pow(k, 1.8); if (k >= 1) { camS.pitch = c.cam.pitch; camS.dist = c.cam.dist; camS.sobe = 0; tira(); return; } }
    if (c.m) { c.m.position.y = y + Math.sin(t * .8) * .12; const u = c.u; u.uT.value = t % 1000; u.uGolpe.value = c.golpe; u.uPulso.value = .75 + 1.5 * c.voz + .12 * Math.sin(t * 2); if (u.uFala) u.uFala.value = c.voz; } if (luz) luz.intensity = (.7 + 1.6 * c.voz) * Math.max(0, 1 + y / ALTO);
  }
  Catacumba.EXTRAS.push({ montar: g => { pai = g; }, update, bloq: () => false });

  const css = document.createElement('style'); css.textContent = `
    body.gl-on > *:not(canvas):not(#guardiao):not(script):not(style) { opacity: 0 !important; pointer-events: none !important; } body.gl-on > *:not(canvas):not(#guardiao) * { pointer-events: none !important; }   /* só ele, o menu e o mundo */
    #guardiao { position: fixed; inset: 0; z-index: 60; color: #efe8fb; font-family: Nunito, sans-serif; transition: opacity .35s; } #guardiao.hidden { display: none; } #guardiao.saindo { opacity: 0; pointer-events: none; }
    #guardiao::before { content: ''; position: absolute; inset: 0; pointer-events: none; background: linear-gradient(180deg, rgba(6,3,14,.55), rgba(6,3,14,0) 16%, rgba(6,3,14,0) 70%, rgba(6,3,14,.82)); }
    .gl-diz { position: absolute; left: max(22px, env(safe-area-inset-left)); bottom: max(16px, env(safe-area-inset-bottom)); width: 42%; } .gl-diz b { font-family: Cinzel, Georgia, serif; font-size: 13px; letter-spacing: 2px; text-transform: uppercase; color: #c8b0ff; text-shadow: 0 1px 4px #000; }
    .gl-diz p { margin: 3px 0 0; font-family: Cinzel, Georgia, serif; font-size: clamp(17px, 2.5vw, 27px); line-height: 1.22; font-weight: 700; color: #fff6dc; text-shadow: 0 2px 10px #000, 0 0 22px rgba(140,90,255,.75); } .gl-diz p span { display: inline-block; opacity: 0; animation: glfala .7s ease-out forwards; margin-right: .35em; } @keyframes glfala { from { opacity: 0; transform: translateY(8px); filter: blur(4px); } to { opacity: 1; transform: none; filter: none; } }
    .gl-menu { position: absolute; right: max(12px, env(safe-area-inset-right)); top: 10px; bottom: max(10px, env(safe-area-inset-bottom)); width: min(54%, 640px); display: flex; flex-direction: column; background: linear-gradient(180deg, rgba(26,17,48,.94), rgba(12,8,24,.95)); border: 1px solid rgba(200,170,255,.38); border-radius: 16px; box-shadow: 0 0 0 3px rgba(10,6,20,.6), 0 14px 44px rgba(0,0,0,.6), inset 0 0 40px rgba(120,80,220,.16); transform: translateX(110%); transition: transform .5s cubic-bezier(.2,.9,.25,1); overflow: hidden; }
    #guardiao.aberto .gl-menu { transform: none; } .gl-tit { padding: 7px 14px 6px; font-family: Cinzel, Georgia, serif; font-weight: 700; font-size: 16px; letter-spacing: 1px; color: #f6dfa4; border-bottom: 1px solid rgba(242,200,106,.28); background: linear-gradient(90deg, rgba(242,200,106,.16), transparent); }
    .gl-rol { flex: 1; min-height: 0; display: flex; overflow-y: auto; -webkit-overflow-scrolling: touch; padding: 0 10px 6px; } .gl-tit small { margin-left: 10px; font: 600 12px Nunito, sans-serif; letter-spacing: 0; color: #b9a8dc; } .gl-g { flex: 1; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); grid-auto-rows: minmax(42px, 1fr); gap: 5px 6px; padding-top: 6px; }   /* as portas dividem a altura da tela: até 12 cabem sem correr (o Rone, 25/12) */
    .gl-p { display: flex; align-items: center; gap: 10px; min-height: 0; padding: 2px 8px 2px 6px; text-align: left; font: inherit; color: inherit; cursor: pointer; border-radius: 12px; border: 1px solid color-mix(in srgb, var(--c) 42%, transparent); border: 1px solid rgba(200,180,255,.22); border-left: 3px solid var(--c); background: rgba(255,255,255,.045); transition: background .15s, transform .1s; } .gl-p:hover { background: rgba(255,255,255,.11); } .gl-p:active { transform: scale(.975); background: rgba(255,255,255,.16); }
    .gl-p img { flex: none; width: 38px; height: 38px; border-radius: 10px; object-fit: cover; box-shadow: 0 2px 7px rgba(0,0,0,.5); } .gl-p span { min-width: 0; flex: 1; line-height: 1.22; } .gl-p b { display: block; font-size: 13.5px; line-height: 1.15; color: #fff; } .gl-p small { display: none; font-size: 11.5px; color: #c6bbdd; } .gl-p em { display: block; font-style: normal; font-size: 11px; font-weight: 700; color: var(--c); }
    .gl-p.falta { opacity: .72; } .gl-p.falta em { color: #ff9d8c; } .gl-p.falta img, .gl-p.acabou img { filter: grayscale(.7) brightness(.75); } .gl-sai { margin: 2px 10px 8px; min-height: 38px; border-radius: 12px; border: 1px solid rgba(200,180,255,.3); background: rgba(255,255,255,.06); color: #e2d8f6; font: 700 14px Nunito, sans-serif; cursor: pointer; } .gl-sai:active { background: rgba(255,255,255,.16); }
    @media (min-width: 1100px), (min-height: 560px) { .gl-p small { display: block; } .gl-g { grid-auto-rows: minmax(68px, 96px); align-content: start; } .gl-p img { width: 54px; height: 54px; } .gl-p b { font-size: 15.5px; } .gl-p small, .gl-p em { font-size: 12.5px; } }`;
  document.head.appendChild(css);
  return { chega, get cena() { return c; }, vai, fica, fala, POS };
})();
