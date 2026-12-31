// =====================================================================
//  Motor de áudio — trilhas ORIGINAIS geradas em tempo real (WebAudio)
// =====================================================================
const Audio8 = (() => {
  let ctx = null, master, musicBus, sfxBus, noiseBuf, mao = false;
  let volM = 1, baixa = null, musicOn = true, current = null, timer = null, nextTime = 0, step = 0, startTime = 0;

  const SEMI = { C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5, 'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11 };
  function freq(n) {
    const m = n.match(/^([A-G][#b]?)(\d)$/);
    if (!m) return 440;
    const midi = (+m[2] + 1) * 12 + SEMI[m[1]];
    return 440 * Math.pow(2, (midi - 69) / 12);
  }
  // "C4 - D4 . E4+G4" -> eventos por passo. "-" sustenta, "." pausa, "+" acorde
  function parse(str) {
    const toks = str.trim().split(/\s+/);
    const out = new Array(toks.length).fill(null);
    let last = -1;
    toks.forEach((t, i) => {
      if (t === '-') { if (last >= 0) out[last].len++; }
      else if (t === '.') last = -1;
      else { out[i] = { f: t.split('+').map(freq), len: 1 }; last = i; }
    });
    return out;
  }

  // ---------- helpers de composição ----------
  const CH = {
    G: 'G3+B3+D4', D: 'F#3+A3+D4', Em: 'E3+G3+B3', C: 'E3+G3+C4', Am: 'E3+A3+C4', A: 'E3+A3+C#4',
    Bm: 'F#3+B3+D4', E: 'E3+G#3+B3', F: 'F3+A3+C4', Dm: 'F3+A3+D4', Gs: 'G3+B3+D4', Bb: 'F3+Bb3+D4', Gm: 'G3+Bb3+D4'
  };
  const rep = (s, n) => Array(n).fill(s).join(' ');

  // ---------- TRILHAS (todas compostas para este jogo) ----------
  const TRACKS = {
    // Valsa alegre da vila — 3/4
    solmira: {
      bpm: 138, div: 2, swing: 0,
      lead: { inst: 'flute', wave: 'triangle', gain: 0.16, vib: 5, rel: 0.12, notes:
        'D5 - B4 - G4 - A4 - B4 C5 D5 - E5 - D5 - B4 - A4 - - - . . ' +
        'G4 - A4 B4 C5 - B4 - A4 - G4 - F#4 - G4 A4 B4 - A4 - - - . . ' +
        'B4 - D5 - G5 - F#5 - E5 - D5 - C5 - E5 - A4 - B4 - - - . . ' +
        'C5 - B4 - A4 - G4 - E4 - F#4 G4 A4 - F#4 - D4 - G4 - - - . .' },
      bass: { inst: 'pluck', wave: 'sine', gain: 0.14, rel: 0.2, notes:
        ['G2', 'D2', 'E2', 'D2', 'C2', 'G2', 'D2', 'D2', 'G2', 'D2', 'A2', 'E2', 'C2', 'G2', 'D2', 'G2']
          .map(r => `${r} - . . . .`).join(' ') },
      pad: { inst: 'pluck', wave: 'square', gain: 0.05, rel: 0.05, notes:
        ['G', 'D', 'Em', 'D', 'C', 'G', 'D', 'D', 'G', 'D', 'Am', 'Em', 'C', 'G', 'D', 'G']
          .map(c => `. . ${CH[c]} . ${CH[c]} .`).join(' ') },
      drums: 'k . h . h . k . h . h h'
    },
    // Campos dourados — 4/4 saltitante
    campos: {
      bpm: 144, div: 2,
      lead: { inst: 'pluck', wave: 'square', gain: 0.13, vib: 0, rel: 0.06, notes:
        'D5 . A4 . F#4 A4 D5 E5 F#5 - E5 D5 E5 - A4 . ' +
        'B4 . D5 . G5 - F#5 E5 F#5 - - - . . . . ' +
        'G5 . F#5 E5 D5 . B4 . A4 . F#4 A4 D5 - C#5 . ' +
        'B4 . C#5 D5 E5 . A4 . D5 - - - . . A4 .' },
      bass: { inst: 'bass', wave: 'triangle', gain: 0.22, rel: 0.08, notes:
        ['D2', 'D2', 'G2', 'D2', 'G2', 'D2', 'A2', 'D2'].map(r => {
          const f = { D2: 'A2', G2: 'D3', A2: 'E3' }[r];
          return `${r} . ${r} . ${f} . ${r} .`;
        }).join(' ') },
      pad: { inst: 'strings', wave: 'triangle', gain: 0.022, rel: 0.3, notes:
        ['D', 'D', 'G', 'D', 'G', 'D', 'A', 'D'].map(c => `${CH[c]} - - - - - - -`).join(' ') },
      drums: 'k . h . s . h . k k h . s . h h'
    },
    // Oásis — escala frígia dominante, tom exótico
    kharum: {
      bpm: 108, div: 2,
      lead: { inst: 'flute', wave: 'sawtooth', gain: 0.15, vib: 7, rel: 0.15, filter: 1600, notes:
        'E4 F4 G#4 - A4 - G#4 F4 E4 - - - . . B3 . ' +
        'E4 F4 G#4 A4 B4 - C5 B4 A4 - G#4 - F4 - E4 . ' +
        'B4 - C5 - D5 C5 B4 A4 G#4 - A4 B4 - - . . ' +
        'C5 B4 A4 G#4 F4 - G#4 F4 E4 - - - - . . .' },
      bass: { inst: 'bass', wave: 'sine', gain: 0.22, rel: 0.4, notes:
        'E2 - - - - - . . E2 - - - F2 - . . E2 - - - - - . . E2 - - - B1 - - . ' +
        'E2 - - - - - . . F2 - - - E2 - . . D2 - - - E2 - . . E2 - - - - - - .' },
      pad: { inst: 'strings', wave: 'triangle', gain: 0.02, rel: 0.5, notes:
        'E3+B3 - - - - - - - - - - - - - - - F3+C4 - - - - - - - E3+B3 - - - - - - - ' +
        'D3+A3 - - - - - - - E3+G#3 - - - - - - - F3+A3 - - - - - - - E3+B3 - - - - - - -' },
      drums: 't . t k . . t . t . t k . t . .'
    },
    // Deserto vermelho — tenso e rápido
    areias: {
      bpm: 156, div: 2,
      lead: { inst: 'strings', wave: 'square', gain: 0.045, vib: 3, rel: 0.05, notes:
        'A4 . A4 C5 B4 . A4 . E5 - D5 - C5 - B4 . ' +
        'A4 . A4 C5 B4 . G#4 . A4 - - - . . E4 . ' +
        'F4 . F4 A4 G4 . F4 . E4 - G4 - B4 - D5 . ' +
        'C5 . B4 A4 G#4 . B4 . A4 - - - . . . .' },
      bass: { inst: 'bass', wave: 'sawtooth', gain: 0.2, rel: 0.05, filter: 700, notes:
        ['A1', 'A1', 'A1', 'E2', 'F1', 'G1', 'E2', 'A1'].map(r => {
          const o = r.replace(/\d/, d => +d + 1);
          return `${r} ${r} ${o} ${r} ${r} ${o} ${r} ${o}`;
        }).join(' ') },
      pad: { inst: 'brass', wave: 'triangle', gain: 0.018, rel: 0.3, notes:
        ['Am', 'Am', 'Am', 'E', 'F', 'C', 'E', 'Am'].map(c => `${CH[c]} - - - - - - -`).join(' ') },
      drums: 'k . s . k k s . k . s . k k s s'
    },
    // Fenda de Kravenox — chefe semanal, ré menor sombrio
    kravenox: {
      bpm: 164, div: 2,
      lead: { inst: 'brass', wave: 'sawtooth', gain: 0.05, vib: 4, rel: 0.05, filter: 2200, notes:
        'D5 . D5 F5 E5 . D5 . A4 - C5 - Bb4 - A4 . ' +
        'D5 . D5 F5 G5 . A5 . Bb5 - A5 - G5 - E5 . ' +
        'F5 . E5 D5 C#5 . D5 . E5 - A4 - C#5 - E5 . ' +
        'D5 - - - . . A4 . D5 - - - - . . .' },
      bass: { inst: 'bass', wave: 'square', gain: 0.24, rel: 0.04, filter: 600, notes:
        ['D2', 'D2', 'Bb1', 'Bb1', 'G1', 'A1', 'A1', 'D2'].map(r => {
          const o = r.replace(/\d/, d => +d + 1);
          return `${r} ${r} ${o} ${r} ${r} ${o} ${r} ${r}`;
        }).join(' ') },
      pad: { inst: 'choir', wave: 'triangle', gain: 0.05, rel: 0.4, notes:
        ['Dm', 'Dm', 'Bb', 'Bb', 'Gm', 'A', 'A', 'Dm'].map(c => `${CH[c]} - - - - - - -`).join(' ') },
      drums: 'k k s . k k s k k k s . k s s s'
    }
  };
  // pré-processa
  for (const t of Object.values(TRACKS)) {
    for (const ch of ['lead', 'bass', 'pad']) if (t[ch]) t[ch].ev = parse(t[ch].notes);
    t.dr = t.drums.split(/\s+/);
  }

  // iPhone: sem isto o som some com a chave do silencioso ligada (e no cabo/espelhamento para a TV)
  function wavMudo(seg) {          // 1 s de silêncio de verdade (um arquivo curtinho em repetição pesa no iPhone)
    const n = Math.round(8000 * seg), b = new Uint8Array(44 + n), v = new DataView(b.buffer), w = (o, t) => { for (let i = 0; i < t.length; i++) b[o + i] = t.charCodeAt(i); };
    w(0, 'RIFF'); v.setUint32(4, 36 + n, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); w(36, 'data'); v.setUint32(40, n, true);
    b.fill(128, 44); return URL.createObjectURL(new Blob([b], { type: 'audio/wav' }));
  }
  let mudo = null;
  function sessaoPlayback() {
    try { if (navigator.audioSession && navigator.audioSession.type !== 'playback') navigator.audioSession.type = 'playback'; } catch (e) { }
    if (navigator.audioSession) return;                    // iOS 16.4+ já resolve só com a linha acima
    try {
      if (!/iP(hone|ad|od)|Macintosh/.test(navigator.userAgent) || !('ontouchend' in document)) return;
      if (!mudo) { mudo = document.createElement('audio'); mudo.src = wavMudo(1); mudo.loop = true; mudo.setAttribute('playsinline', ''); }
      if (mudo.paused) { const pr = mudo.play(); if (pr) pr.catch(() => { }); }
    } catch (e) { }
  }
  // qualquer toque/tecla destrava o som de novo (o iPhone suspende ao trocar a saída, ex.: ligar o cabo da TV)
  const destravar = ev => { if (!ctx) return; if (ctx.state !== 'running') { sessaoPlayback(); try { const p = ctx.resume(); if (p) p.catch(() => { }); } catch (e) { } } if (ev && ev.isTrusted) soltaMusicas(); if (cur && cur.el.paused && !calado() && !document.hidden) cur.el.play().catch(() => { }); };   /* a música parada pelo telefone volta junto */
  /* o jogo voltou sozinho, sem toque (volta.js): o iPhone só libera cada tocador de música num toque de verdade. No primeiro, libera todos */
  let semToque = false; function soltaMusicas() { if (!semToque || !decks.length) return; semToque = false; for (const d of decks) if (d !== cur && d.el.src) d.el.play().then(() => { if (d !== cur && !(cur && cur.prox === d)) d.el.pause(); }).catch(() => { }); }
  /* na volta de uma ligação o relógio do som pode estar "ligado" e parado: confere e religa */
  function desperta() { destravar(); if (!ctx) return; setTimeout(() => { if (!ctx || document.hidden || ctx.state !== 'running') return; const t = ctx.currentTime; setTimeout(() => { if (ctx.state === 'running' && ctx.currentTime === t && !document.hidden) ctx.suspend().then(() => ctx.resume()).catch(() => { }); }, 500); }, 700); }
  ['pointerdown', 'touchend', 'keydown', 'click'].forEach(ev => addEventListener(ev, destravar, true));
  document.addEventListener('visibilitychange', () => { if (!document.hidden) destravar(); });
  function init() {
    sessaoPlayback(); if (!ctx && navigator.userActivation && !navigator.userActivation.hasBeenActive) semToque = true;
    if (ctx) { if (ctx.state === 'suspended' || ctx.state === 'interrupted') ctx.resume(); return; }
    /* 25/12 (o Rone: "fica tendo uns cliques"): no vídeo do Ludi o som falhava 65 vezes em 43 s, e cada falha é um estalo. No celular o
       bloco de som agora é maior (aguenta o jogo pesado), sem o eco de salão das músicas antigas e sem o grave que o alto-falante não toca */
    const AC = window.AudioContext || window.webkitAudioContext; mao = 'ontouchend' in document;
    try { ctx = new AC({ latencyHint: mao ? 0.09 : 'interactive' }); } catch (e) { ctx = new AC(); }
    master = ctx.createGain(); master.gain.value = 0.8; master.connect(ctx.destination);
    // compressor + reverb de salão para a música soar orquestral
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -18; comp.ratio.value = 3; comp.connect(master);
    musicBus = ctx.createGain(); musicBus.gain.value = 0.7; musicBus.connect(comp);
    if (!mao) {
    const verb = ctx.createConvolver(), len = ctx.sampleRate * 2.6, ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
    verb.buffer = ir;
    const wet = ctx.createGain(); wet.gain.value = 0.32;
    musicBus.connect(verb); verb.connect(wet); wet.connect(comp);
    }
    sfxBus = ctx.createGain(); sfxBus.gain.value = 0.6; sfxBus.connect(master);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 0.5, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    if (typeof Som !== 'undefined') Som.liga();   /* o jogo 3D tem a mesa de som dele (3d/som.js) */
  }

  function tone(bus, wave, f, t, dur, gain, o = {}) {
    const osc = ctx.createOscillator(), env = ctx.createGain();
    osc.type = wave; osc.frequency.setValueAtTime(f, t);
    if (o.slide) osc.frequency.exponentialRampToValueAtTime(o.slide, t + dur);
    if (o.vib) {
      const lfo = ctx.createOscillator(), lg = ctx.createGain();
      lfo.frequency.value = 5.5; lg.gain.value = o.vib;
      lfo.connect(lg); lg.connect(osc.frequency); lfo.start(t); lfo.stop(t + dur + 0.5);
    }
    let node = osc;
    if (o.filter) {
      const fl = ctx.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = o.filter;
      osc.connect(fl); node = fl;
    }
    const a = o.att ?? 0.01, r = o.rel ?? 0.1;
    env.gain.setValueAtTime(0, t);
    env.gain.linearRampToValueAtTime(gain, t + a);
    env.gain.setValueAtTime(gain, t + Math.max(a, dur - 0.02));
    env.gain.exponentialRampToValueAtTime(0.0001, t + dur + r);
    node.connect(env); env.connect(bus);
    osc.start(t); osc.stop(t + dur + r + 0.05);
  }
  // instrumentos sintetizados (sem som de videogame antigo)
  function instr(name, f, t, dur, gain) {
    const out = ctx.createGain(); out.connect(musicBus);
    const env = (g, a, hold, r) => { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + a); g.gain.setValueAtTime(gain, t + Math.max(a, hold)); g.gain.exponentialRampToValueAtTime(0.0001, t + hold + r); return t + hold + r + 0.05; };
    const osc = (type, fr, det = 0) => { const o = ctx.createOscillator(); o.type = type; o.frequency.value = fr; o.detune.value = det; return o; };
    const lp = fr => { const b = ctx.createBiquadFilter(); b.type = 'lowpass'; b.frequency.value = fr; return b; };
    let end;
    switch (name) {
      case 'flute': {                        // flauta: seno + vibrato + sopro
        const g = ctx.createGain(); end = env(g, 0.07, dur, 0.18);
        const o1 = osc('sine', f), o2 = osc('sine', f * 2); const g2 = ctx.createGain(); g2.gain.value = 0.18;
        const lfo = osc('sine', 5.2), lg = ctx.createGain(); lg.gain.value = f * 0.006; lfo.connect(lg); lg.connect(o1.frequency); lg.connect(o2.frequency);
        o1.connect(g); o2.connect(g2); g2.connect(g); g.connect(out);
        [o1, o2, lfo].forEach(o => { o.start(t); o.stop(end); });
        const n = ctx.createBufferSource(); n.buffer = noiseBuf; const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f * 2; bp.Q.value = 2;
        const ng = ctx.createGain(); ng.gain.setValueAtTime(gain * 0.25, t); ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
        n.connect(bp); bp.connect(ng); ng.connect(out); n.start(t); n.stop(t + 0.15);
        break;
      }
      case 'strings': {                      // cordas: 3 serras desafinadas + filtro, ataque lento
        const g = ctx.createGain(); end = env(g, 0.18, dur, 0.5); const f1 = lp(Math.min(2600, f * 5)); f1.connect(g); g.connect(out);
        [-9, 0, 8].forEach(d => { const o = osc('sawtooth', f, d); o.connect(f1); o.start(t); o.stop(end); });
        break;
      }
      case 'pluck': {                        // harpa/violão: ataque rápido e decaimento
        const g = ctx.createGain(); g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(0.5, dur * 1.6)); end = t + Math.max(0.5, dur * 1.6) + 0.05;
        const f1 = lp(f * 6); f1.frequency.setValueAtTime(f * 8, t); f1.frequency.exponentialRampToValueAtTime(f * 1.5, t + 0.4);
        const o1 = osc('triangle', f), o2 = osc('sawtooth', f, 4); const g2 = ctx.createGain(); g2.gain.value = 0.35;
        o1.connect(f1); o2.connect(g2); g2.connect(f1); f1.connect(g); g.connect(out); [o1, o2].forEach(o => { o.start(t); o.stop(end); });
        break;
      }
      case 'bell': {                         // sino / celesta
        const g = ctx.createGain(); g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.6); end = t + 1.7;
        const o1 = osc('sine', f), o2 = osc('sine', f * 2.76), o3 = osc('sine', f * 5.4); const g2 = ctx.createGain(); g2.gain.value = 0.3; const g3 = ctx.createGain(); g3.gain.value = 0.12;
        o1.connect(g); o2.connect(g2); g2.connect(g); o3.connect(g3); g3.connect(g); g.connect(out); [o1, o2, o3].forEach(o => { o.start(t); o.stop(end); });
        break;
      }
      case 'brass': {                        // metais: serra com filtro que abre
        const g = ctx.createGain(); end = env(g, 0.06, dur, 0.2); const f1 = lp(400);
        f1.frequency.setValueAtTime(300, t); f1.frequency.linearRampToValueAtTime(Math.min(3500, f * 6), t + 0.12); f1.frequency.linearRampToValueAtTime(f * 3, t + dur);
        [-5, 5].forEach(d => { const o = osc('sawtooth', f, d); o.connect(f1); o.start(t); o.stop(end); });
        f1.connect(g); g.connect(out);
        break;
      }
      case 'bass': {                         // contrabaixo dedilhado
        const g = ctx.createGain(); g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(gain * 0.4, t + 0.15); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.25); end = t + dur + 0.3;
        const f1 = lp(f * 4); const o1 = osc('sine', f), o2 = osc('triangle', f * 2); const g2 = ctx.createGain(); g2.gain.value = 0.25;
        o1.connect(f1); o2.connect(g2); g2.connect(f1); f1.connect(g); g.connect(out); [o1, o2].forEach(o => { o.start(t); o.stop(end); });
        break;
      }
      case 'choir': {                        // coro: formantes sobre serras suaves
        const g = ctx.createGain(); end = env(g, 0.3, dur, 0.6); g.connect(out);
        const mix = ctx.createGain();
        [-6, 6].forEach(d => { const o = osc('sawtooth', f, d); o.connect(mix); o.start(t); o.stop(end); });
        [[700, 6], [1150, 8]].forEach(([fr, q]) => { const b = ctx.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = fr; b.Q.value = q; mix.connect(b); b.connect(g); });
        break;
      }
    }
  }
  function noise(bus, t, dur, gain, type, fr) {
    const src = ctx.createBufferSource(); src.buffer = noiseBuf;
    const fl = ctx.createBiquadFilter(); fl.type = type; fl.frequency.value = fr;
    const env = ctx.createGain();
    env.gain.setValueAtTime(gain, t); env.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(fl); fl.connect(env); env.connect(bus);
    src.start(t); src.stop(t + dur + 0.02);
  }
  function drum(k, t) {
    switch (k) {
      case 'k': tone(musicBus, 'sine', 110, t, 0.2, 0.5, { slide: 42, rel: 0.12 }); noise(musicBus, t, 0.05, 0.05, 'lowpass', 300); break;   // tambor grave
      case 's': noise(musicBus, t, 0.22, 0.13, 'lowpass', 2600); tone(musicBus, 'sine', 190, t, 0.08, 0.12, { slide: 120 }); break;           // caixa suave
      case 'h': noise(musicBus, t, 0.05, 0.03, 'highpass', 9000); break;                                                                     // chocalho
      case 't': tone(musicBus, 'sine', 300, t, 0.14, 0.22, { slide: 180, rel: 0.08 }); noise(musicBus, t, 0.03, 0.04, 'bandpass', 1200); break; // tabla
    }
  }

  function scheduler() {
    if (!current) return;
    const tr = TRACKS[current];
    const spb = 60 / tr.bpm / tr.div;
    while (nextTime < ctx.currentTime + 0.15) {
      for (const ch of ['lead', 'bass', 'pad']) {
        const c = tr[ch]; if (!c) continue;
        const e = c.ev[step % c.ev.length];
        if (e) for (const f of e.f) { if (c.inst) instr(c.inst, f, nextTime, e.len * spb * 0.92, c.gain); else tone(musicBus, c.wave, f, nextTime, e.len * spb * 0.92, c.gain, { vib: c.vib, rel: c.rel, filter: c.filter }); }
      }
      const d = tr.dr[step % tr.dr.length];
      if (d && d !== '.') drum(d, nextTime);
      nextTime += spb; step++;
    }
  }

  // ---------- trilha orquestral gravada (musica/*.m4a) ----------
  // trilhas do RPG Kravenox (kravenox-jogar/rpg/music), com os pontos de laço de lá
  const LOOPS = {"title": {"loop": 1, "a": 0.5, "b": 42.2391304}, "vila": {"loop": 1, "a": 0.5, "b": 34.7857143}, "floresta": {"loop": 1, "a": 0.5, "b": 49.7307692}, "vale": {"loop": 1, "a": 0.5, "b": 64.5}, "abismo": {"loop": 1, "a": 0.5, "b": 60.5}, "cidade": {"loop": 1, "a": 0.5, "b": 53.8333333}, "fortaleza": {"loop": 1, "a": 0.5, "b": 46.2142857}, "masmorra": {"loop": 1, "a": 0.5, "b": 46.2142857}, "chefe": {"loop": 1, "a": 0.5, "b": 26.1}, "torre_doom": {"loop": 1, "a": 0.02, "b": 69.42}, "reino": {"loop": 1, "a": 0.5, "b": 38.9}, "escolha": {"loop": 1, "a": 0.5, "b": 44.1363636}, "semNome": {"loop": 1, "a": 0.5, "b": 40.5}, "alem": {"loop": 1, "a": 0.5, "b": 44.1363636}, "guerra": {"loop": 1, "a": 0.5, "b": 42.2391304}, "valdora": {"loop": 1, "a": 0.5, "b": 34.7857143}, "despedida": {"loop": 1, "a": 0.5, "b": 53.8333333}, "aveline": {"loop": 1, "a": 0.5, "b": 34.7857143}, "mar": {"loop": 1, "a": 0.5, "b": 69.0714286}, "antigo": {"loop": 1, "a": 0.5, "b": 64.5}, "ceus": {"loop": 1, "a": 0.5, "b": 40.5}, "estrelas": {"loop": 1, "a": 0.5, "b": 48.5}, "submersa": {"loop": 1, "a": 0.5, "b": 58.6818182}, "devorador": {"loop": 1, "a": 0.5, "b": 29.5909091}, "origem": {"loop": 1, "a": 0.5, "b": 58.6818182}, "reiVazio": {"loop": 1, "a": 0.5, "b": 53.8333333}, "torre_epica": {"loop": 1, "a": 0.02, "b": 68.5714286}, "mina": {"loop": 1, "a": 0.02, "b": 67.2}, "cripta": {"loop": 1, "a": 0.02, "b": 63.1578947}, "arena": {"loop": 1, "a": 0.02, "b": 41.1428571}, "batalha": {"loop": 1, "a": 0.5, "b": 23.3571429}, "auren": {"loop": 1, "a": 0.5, "b": 28.1923077}, "primeiro": {"loop": 1, "a": 0.5, "b": 58.6818182}, "silencio": {"loop": 1, "a": 0.5, "b": 32.5}, "memoria": {"loop": 1, "a": 0.5, "b": 20.5}, "entre": {"loop": 1, "a": 0.5, "b": 66.7068966}, "aster": {"loop": 1, "a": 0.5, "b": 52.3918919}, "espinhos": {"loop": 1, "a": 0.5, "b": 51.0263158}};   // as 4 últimas: scripts/compor_novas.py
  const FILES = Object.keys(LOOPS);
  const MUSIC_BASE = (() => { try { return new URL('../musica/', document.currentScript.src).href; } catch (e) { return 'musica/'; } })();
  // tocada em streaming por <audio> (não decodifica a trilha inteira na memória: sem travar ao trocar de região).
  // 24/12: três tocadores. O laço não pula mais: perto do fim o tocador de reserva entra mudo no mesmo ponto da música,
  // acerta o passo pela velocidade e os dois se trocam; a música do lugar volta de onde parou; e a batalha entra por cima.
  let fileBus = null, fileName = null, cur = null, base = null, luta = null;
  const onde = {}, decks = []; let atrasoT = 0.03, saltoT = 0.03;
  const laco = n => LOOPS[n] || (typeof MUSICAS_NOVAS !== 'undefined' && MUSICAS_NOVAS[n]) || null;
  let emVideo = false; const calado = () => !musicOn || volM <= 0 || emVideo, forca = n => (laco(n) || {}).v || 1;   /* v: ganho para todas soarem com o mesmo volume */
  function deck() {
    const el = new window.Audio(); el.preload = 'auto'; el.crossOrigin = 'anonymous'; el.setAttribute('playsinline', '');
    const g = ctx.createGain(); g.gain.value = 0;
    try { ctx.createMediaElementSource(el).connect(g); } catch (e) { }
    g.connect(fileBus);
    const d = { el, g, a: 0.5, b: 0, nome: null, vez: 0, prox: null, virando: false, usoEm: 0 };
    el.addEventListener('timeupdate', () => { if (d === cur) vigia(d); });
    el.addEventListener('ended', () => { if (d !== cur) return; el.currentTime = d.a; el.play().catch(() => { }); });
    return d;
  }
  const livre = nome => { const L = decks.filter(d => d !== cur && !(cur && cur.prox === d)); return (nome && L.find(d => d.nome === nome)) || L.sort((x, y) => (y.el.paused - x.el.paused) || x.usoEm - y.usoEm)[0]; };   /* de preferência o que já tem essa música carregada; senão, o parado há mais tempo */
  function rampa(d, v, seg) { const t = ctx.currentTime, g = d.g.gain; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(v, t + seg); }
  function carrega(d, nome, em) {
    const L = laco(nome) || {}; d.a = L.a || 0.05; d.b = L.b || 0; d.prox = null; d.virando = false; d.vez++; d.usoEm = performance.now(); d.el.playbackRate = 1;
    d.g.gain.cancelScheduledValues(ctx.currentTime); d.g.gain.setValueAtTime(0, ctx.currentTime);
    if (d.nome !== nome) { d.nome = nome; d.el.src = MUSIC_BASE + nome + '.mp4'; }
    try { d.el.currentTime = em; } catch (e) { }
  }
  function solta(d, seg) { rampa(d, 0, seg); const vez = ++d.vez; if (d.prox) { d.prox.el.pause(); d.prox = null; } d.virando = false; setTimeout(() => { if (d !== cur && d.vez === vez) d.el.pause(); }, seg * 1000 + 250); }
  function vigia(d) {
    if (!d.b || d.virando || (laco(d.nome) || {}).loop === 0) return;
    const falta = d.b - 0.42 - d.el.currentTime;
    if (falta < -1.7) { d.el.currentTime = d.a; return; }                     /* a aba dormiu e passou do ponto: volta direto */
    if (falta < 8 && !d.prox) { const n = livre(d.nome); if (n) { carrega(n, d.nome, 0.06); d.prox = n; } }
    if (falta < 0.6) { d.virando = true; setTimeout(() => vira(d), Math.max(0, falta * 1000)); }
  }
  function vira(d) {
    const n = d.prox; if (d !== cur || d.el.paused || !n) { d.virando = false; return; }
    const volta = d.b - d.a, falta = () => (d.el.duration || d.b + 0.5) - d.el.currentTime; let pulos = 0, ult = ctx.currentTime;
    try { n.el.currentTime = Math.max(0, d.el.currentTime - volta + atrasoT); } catch (e) { }
    n.el.play().catch(() => { });
    /* a troca fica marcada no relógio do áudio (não depende do jogo estar rápido): começa 1,1 s depois ou, se sobra pouco, um tiquinho antes do fim */
    const t0 = ctx.currentTime, T = t0 + Math.max(0.1, Math.min(1.1, falta() - 0.32)), seg = 0.22, va = d.g.gain.value, vb = forca(n.nome);
    const marca = () => { for (const [q, a, b] of [[d, va, 0], [n, 0, vb]]) { const g = q.g.gain; g.cancelScheduledValues(ctx.currentTime); g.setValueAtTime(a, ctx.currentTime); g.setValueAtTime(a, T); g.linearRampToValueAtTime(b, T + seg); } }; marca();
    const rel = setInterval(() => {
      if (cur !== d || d.prox !== n) { clearInterval(rel); return; }
      const t = ctx.currentTime, dif = n.el.currentTime - (d.el.currentTime - volta), toca = !n.el.paused && n.el.readyState >= 3;
      if (t > T + seg) {   /* trocou */
        clearInterval(rel); cur = n; d.prox = null; d.virando = false; d.el.pause(); d.vez++; api.voltas = (api.voltas || 0) + 1; api.desvio = dif; return;
      }
      if (!toca) { if (t > T - 0.06) { clearInterval(rel); d.prox = null; d.virando = false; for (const [q, v] of [[d, va], [n, 0]]) { q.g.gain.cancelScheduledValues(t); q.g.gain.setValueAtTime(v, t); } d.el.currentTime = d.a; } return; }   /* a reserva não carregou a tempo: volta do jeito antigo */
      if (t > T - 0.2 || t - ult < 0.17) return;   /* sem mexer na velocidade (faz soluço): acerta com no máximo dois pulinhos, ainda mudo */
      if (!pulos) atrasoT = Math.max(0, Math.min(0.35, atrasoT - dif * 0.7));   /* aprende quanto o tocador demora para começar neste aparelho */
      else if (pulos === 1) saltoT = Math.max(0, Math.min(0.25, saltoT - dif * 0.7));
      if (Math.abs(dif) > 0.022 && pulos < 2) { pulos++; ult = t; try { n.el.currentTime = Math.max(0, n.el.currentTime - dif + saltoT); } catch (e) { } }
    }, 40);
  }
  function playFile(name, sobe = 1.6, desce = 1.6, em = null) {
    if (!fileBus) {
      fileBus = ctx.createGain(); fileBus.gain.value = musicOn ? 0.9 * volM : 0; baixa = ctx.createGain(); fileBus.connect(baixa); if (mao) { const f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 68; f.Q.value = 0.6; baixa.connect(f); f.connect(master); } else baixa.connect(master); decks.push(deck(), deck(), deck());
      for (const r of decks.slice(1)) { r.nome = name; r.el.src = MUSIC_BASE + name + '.mp4'; r.el.play().then(() => { if (cur !== r && !(cur && cur.prox === r)) r.el.pause(); }).catch(() => { }); }   // iPhone: libera os três tocadores no mesmo toque
    }
    if (fileName === name) return;
    fileName = name; const old = cur, agora = Date.now();
    if (old) onde[old.nome] = { s: old.el.currentTime, t: agora };
    const v = onde[name], L = laco(name) || {}, volta = em != null ? em : v && agora - v.t < 240e3 && v.s < (L.b || 0) - 4 ? v.s : 0;
    if (old && old.prox) { old.prox.el.pause(); old.prox = null; old.virando = false; }
    const d = livre(name) || decks.find(q => q !== old); carrega(d, name, volta); cur = d; const vez = d.vez;
    /* a de antes só vai embora quando a nova já está soando: internet lenta não deixa buraco */
    let foi = false; const entra = () => { if (foi) return; foi = true; d.el.removeEventListener('playing', entra); if (old && old !== cur) solta(old, desce); if (cur === d && d.vez === vez) rampa(d, forca(name), sobe); };
    if (calado()) return entra();
    d.el.addEventListener('playing', entra); setTimeout(entra, 7000); d.el.play().catch(() => { });
  }

  function play(name) {
    if (!ctx) return;
    if (laco(name)) { current = null; base = name; return luta ? undefined : playFile(name); }
    if (current === name) return;
    current = name; step = 0; nextTime = ctx.currentTime + 0.1; startTime = nextTime;
    if (!timer) timer = setInterval(scheduler, 25);
  }
  /* deixa uma música carregada de reserva (o tema do chefe que está perto, a vinheta quando ele está caindo) */
  function prepara(name) { if (!fileBus || calado() || !laco(name) || decks.some(d => d.nome === name)) return; const d = livre(); if (d && d.el.paused) carrega(d, name, 0.44); }
  /* tema de luta por cima da música do lugar; null = acabou, e a do lugar volta de onde parou */
  function batalha(name, vitoria) {
    if (!ctx || !base || luta === (name || null)) return;
    luta = name || null; if (luta) return playFile(luta, 0.12, 0.35, 0.44);
    if (!vitoria) return playFile(base, 2.6, 1.4);
    const b0 = base; playFile('b_vitoria', 0.03, 0.12, 0.47);   /* o chefe caiu: a vinheta toca uma vez e a música do lugar entra embaixo dela */
    setTimeout(() => { if (!luta && fileName === 'b_vitoria') playFile(base || b0, 2.6, 3.4); }, 5800);
  }
  function stop() { current = null; }
  function toggleMusic() {
    musicOn = !musicOn;
    if (musicBus) musicBus.gain.setTargetAtTime(musicOn ? 0.55 * volM : 0, ctx.currentTime, 0.1);
    if (fileBus) fileBus.gain.setTargetAtTime(musicOn ? 0.9 * volM : 0, ctx.currentTime, 0.1);
    acorda(); return musicOn;
  }

  /* volume da música (painel de som) e a "respiração": num golpe grande a música abaixa um instante e volta */
  function acorda() { if (!cur) return; if (calado()) setTimeout(() => { if (calado() && cur) cur.el.pause(); }, 700); else if (cur.el.paused) cur.el.play().catch(() => { }); }   /* música em zero: para de baixar e de gastar bateria */
  function volume(v) { volM = v; if (!ctx) return; acorda(); const t = ctx.currentTime; if (fileBus) fileBus.gain.setTargetAtTime(musicOn ? 0.9 * volM : 0, t, 0.05); if (musicBus) musicBus.gain.setTargetAtTime(musicOn ? 0.55 * volM : 0, t, 0.05); }
  /* enquanto um vídeo toca (abertura, trailer), a música do jogo se cala e depois volta de onde parou */
  function cala(v) { emVideo = !!v; if (!ctx) return; const t = ctx.currentTime; if (fileBus) fileBus.gain.setTargetAtTime(emVideo || !musicOn ? 0 : 0.9 * volM, t, emVideo ? 0.12 : 0.5); acorda(); }
  function abaixa(k, atraso = 0) { if (!baixa) return; const t = ctx.currentTime + atraso, g = baixa.gain; try { g.cancelScheduledValues(t); g.setTargetAtTime(1 - k, t, 0.02); g.setTargetAtTime(1, t + 0.22, 0.35); } catch (e) { } }
  // ---------- efeitos sonoros ----------
  function sfx(name) {
    if (!ctx) return;
    const t = ctx.currentTime;
    switch (name) {
      case 'hit': noise(sfxBus, t, 0.08, 0.35, 'bandpass', 2500); tone(sfxBus, 'square', 330, t, 0.05, 0.1, { slide: 120 }); break;
      case 'crit': noise(sfxBus, t, 0.15, 0.5, 'bandpass', 1200); tone(sfxBus, 'square', 660, t, 0.1, 0.15, { slide: 160 }); break;
      case 'hurt': tone(sfxBus, 'sawtooth', 200, t, 0.12, 0.15, { slide: 90, filter: 900 }); break;
      case 'miss': tone(sfxBus, 'sine', 900, t, 0.06, 0.08, { slide: 1300 }); break;
      case 'whip': noise(sfxBus, t, 0.12, 0.3, 'highpass', 3000); break;
      case 'skill': [0, 4, 7, 12].forEach((s, i) => tone(sfxBus, 'triangle', 523 * Math.pow(2, s / 12), t + i * 0.05, 0.1, 0.15)); break;
      case 'buff': [0, 5, 9, 12, 17].forEach((s, i) => tone(sfxBus, 'sine', 587 * Math.pow(2, s / 12), t + i * 0.06, 0.15, 0.13, { vib: 4 })); break;
      case 'heal': [12, 7, 12, 16].forEach((s, i) => tone(sfxBus, 'sine', 523 * Math.pow(2, s / 12), t + i * 0.09, 0.25, 0.12)); break;
      case 'level': [0, 4, 7, 12, 7, 12, 16, 19].forEach((s, i) => tone(sfxBus, 'square', 392 * Math.pow(2, s / 12), t + i * 0.08, 0.12, 0.08)); break;
      case 'coin': tone(sfxBus, 'square', 988, t, 0.05, 0.08); tone(sfxBus, 'square', 1319, t + 0.05, 0.12, 0.08); break;
      case 'pick': tone(sfxBus, 'triangle', 700, t, 0.06, 0.12, { slide: 1100 }); break;
      case 'die': tone(sfxBus, 'square', 300, t, 0.25, 0.1, { slide: 60 }); break;
      case 'sino': [[1, 0.2, 5], [2.01, 0.11, 3.6], [2.41, 0.075, 3], [3.02, 0.05, 2.2], [4.53, 0.022, 1.3]].forEach(([k, g, d]) => tone(sfxBus, 'sine', 87 * k, t, 0.02, g, { rel: d })); break;   /* sino grande e distante */
      case 'warp': tone(sfxBus, 'sine', 300, t, 0.4, 0.15, { slide: 1200, vib: 20 }); break;
      case 'click': tone(sfxBus, 'triangle', 1200, t, 0.03, 0.06); break;
      case 'anvil': [0, 0.32].forEach(d => { noise(sfxBus, t + d, 0.05, 0.4, 'highpass', 4000); [1760, 2637, 3520].forEach((f, i) => tone(sfxBus, 'sine', f, t + d, 0.5 - i * 0.12, 0.09 - i * 0.02)); }); break;
      case 'ouch': noise(sfxBus, t, 0.12, 0.55, 'lowpass', 700); tone(sfxBus, 'square', 260, t, 0.16, 0.16, { slide: 110, filter: 1200 }); tone(sfxBus, 'sine', 90, t, 0.18, 0.35, { slide: 45 }); break;
      case 'boom': noise(sfxBus, t, 0.5, 0.5, 'lowpass', 600); tone(sfxBus, 'sine', 120, t, 0.4, 0.4, { slide: 30 }); break;
    }
  }

  // posição no compasso (usado pelo combate rítmico do spin-off 3D)
  function beat() {
    if (!ctx || !current) return null;
    const bpm = TRACKS[current].bpm;
    const b = (ctx.currentTime - startTime) * bpm / 60;
    const ph = ((b % 1) + 1) % 1;
    return { bpm, beat: b, phase: ph, offset: Math.min(ph, 1 - ph) * 60 / bpm };
  }

  // ---------- sons de ambiente: vento, pássaros (dia), grilos (noite), passos ----------
  let ambBus = null, wind = null, ambMode = '', ambT = 0, ambOn = true;
  function ambient(mode, night) {
    if (!ctx) return;
    if (!ambBus) {
      ambBus = ctx.createGain(); ambBus.gain.value = 0.35; ambBus.connect(master);
      const src = ctx.createBufferSource(), len = ctx.sampleRate * 4, b = ctx.createBuffer(1, len, ctx.sampleRate), d = b.getChannelData(0);
      let last = 0; for (let i = 0; i < len; i++) { last = last * 0.985 + (Math.random() * 2 - 1) * 0.015; d[i] = last * 6; }   // ruído marrom (vento)
      src.buffer = b; src.loop = true;
      const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 520;
      wind = ctx.createGain(); wind.gain.value = 0;
      src.connect(f); f.connect(wind); wind.connect(ambBus); src.start();
    }
    const want = { campo: 0.10, deserto: 0.22, torre: 0.14, vila: 0.06 }[mode] ?? 0.08;
    wind.gain.setTargetAtTime(ambOn && musicOn ? want * (0.7 + 0.3 * Math.sin(ctx.currentTime * 0.3)) : 0, ctx.currentTime, 0.8);
    ambT -= 0.25;
    if (ambT > 0 || !ambOn || !musicOn) return;
    const t = ctx.currentTime;
    if (night && (mode === 'campo' || mode === 'vila')) {                    // grilos
      ambT = 0.6 + Math.random() * 1.2;
      for (let k = 0; k < 3; k++) tone(ambBus, 'sine', 4300 + Math.random() * 300, t + k * 0.07, 0.035, 0.035);
    } else if (!night && (mode === 'campo' || mode === 'vila')) {            // pássaros
      ambT = 2 + Math.random() * 5;
      const f0 = 2200 + Math.random() * 1600, n = 2 + Math.floor(Math.random() * 4);
      for (let k = 0; k < n; k++) tone(ambBus, 'sine', f0 * (1 + Math.random() * 0.2), t + k * 0.12, 0.08, 0.03, { slide: f0 * 1.35 });
    } else ambT = 3;
  }
  function footstep(sand) { if (!ctx || !ambOn) return; noise(sfxBus, ctx.currentTime, 0.06, sand ? 0.08 : 0.05, 'bandpass', sand ? 900 : 500); }

  const api = { init, acorda: desperta, play, batalha, prepara, stop, toggleMusic, volume, abaixa, cala, sfx, beat, ambient, step: footstep, get ctx() { return ctx; }, get master() { return master; }, get musicOn() { return musicOn; }, get tocando() { return !!ctx && ctx.state === 'running'; },
    get musica() { return fileName; }, get luta() { return luta; }, get decks() { return decks; }, get cur() { return cur; } };
  return api;
})();
