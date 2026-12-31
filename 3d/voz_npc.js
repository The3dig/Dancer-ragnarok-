// =====================================================================
//  🗣️ A voz dos NPCs (31/12). O Rone: "dar voz aos npc que nem o marvin das quest de classe", "uma fala pra cada evolução, uma frase de
//  sabedoria pra começar e quando termina ele dá uns parabéns do seu jeito" e "coloca voz no ferreiro".
//   - As falas estão em som/npc/<npc>_<fala>.mp3 e a lista, com o texto de cada uma, em som/npcs.js. As duas saem de scripts/som/voz_npc.py.
//   - A legenda da janela É o texto da lista: o que se lê é o que ele diz. Tocar na legenda faz ele repetir.
//   - Nada desce na entrada do jogo: cada fala só é buscada na hora. Sem internet, sem som ou com o volume em zero, fica só a legenda.
//   - Não cansa: a mesma fala não volta sozinha antes de FOLGA, fechar a janela cala, e o ferreiro só comenta um refino de vez em quando.
//   - Curandeiras e guias dividem uma voz (guias: uma de homem, uma de mulher), com o tom de cada pessoa em pessoa().
//  NPC novo: gravar no voz_npc.py e pôr VozNpc.abre('<npc>', '<fala>') no começo do texto do dialog().
// =====================================================================
'use strict';
const VozNpc = (() => {
  const LISTA = typeof VOZES_NPC !== 'undefined' ? VOZES_NPC : {}, FOLGA = 240, ATRASO = 2500;   /* s sem repetir sozinha; ms: a fala que demora mais que isso para descer não toca atrasada */
  const bufs = {}, dita = {}, vez = {}; let atual = null, forjaEm = -1e9;
  const seg = () => performance.now() / 1000, vol = () => typeof Som !== 'undefined' ? Som.cfg.e : .85, janela = () => { const d = document.getElementById('dialog'); return !!d && !d.classList.contains('hidden'); };
  const tem = (n, f) => !!(LISTA[n] && LISTA[n][f]), texto = (n, f) => tem(n, f) ? LISTA[n][f][1] : '';
  /* 'falta' → falta1, falta2...: cada vez a seguinte, só entre as que foram pedidas */
  function roda(n, L) { const k = n + L[0]; vez[k] = (vez[k] === undefined ? Math.floor(Math.random() * L.length) : vez[k] + 1) % L.length; return L[vez[k]]; }
  /* quem é a pessoa: a voz dela e o tom (sai do nome, sempre o mesmo) */
  const MULHER = /Nadira|Tessa|Ione|Tália/, TOM = { 'Irmã Celina': 1, 'Eremita Odila': .9 };
  function pessoa(nome) { let h = 0; for (const c of nome) h = (h * 31 + c.charCodeAt(0)) % 997; return { v: /^Guia de Viagem/.test(nome) ? MULHER.test(nome) ? 'guia_m' : 'guia_h' : 'curandeira', tom: TOM[nome] || .95 + (h % 6) * .02 }; }
  function traz(k) { return bufs[k] || (bufs[k] = fetch((window.GAME_BASE || '') + 'som/npc/' + k + '.mp3').then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => new Promise((ok, no) => Audio8.ctx.decodeAudioData(b, ok, no))).catch(() => { delete bufs[k]; return null; })); }
  const pinta = () => document.querySelectorAll('[data-vz]').forEach(e => e.classList.toggle('falando', !!(atual && atual.s && atual.k === e.dataset.vz)));
  function solta(e) { if (atual !== e) return; atual = null; if (e.s && Audio8.volume && typeof Som !== 'undefined') Audio8.volume(Som.cfg.m); pinta(); }
  function cala() { const e = atual; if (!e) return; if (e.g) try { e.g.gain.setTargetAtTime(0, Audio8.ctx.currentTime, .07); e.s.stop(Audio8.ctx.currentTime + .4); } catch (x) { } solta(e); }
  /* o: janela = a fala é da conversa aberta (fechou, calou) · ja = o jogador tocou na legenda: toca mesmo que tenha acabado de ouvir */
  function diz(n, f, o = {}) {
    const k = n + '_' + f; if (!tem(n, f) || typeof Audio8 === 'undefined' || !Audio8.ctx || Audio8.ctx.state !== 'running' || vol() <= 0) return false;
    if (!o.ja && seg() - (dita[k] === undefined ? -1e9 : dita[k]) < (o.folga === undefined ? FOLGA : o.folga)) return false;
    cala(); const e = atual = { k, npc: n, janela: !!o.janela, s: null, g: null }, t0 = performance.now(); dita[k] = seg();
    traz(k).then(b => {
      if (atual !== e) return; if (!b || performance.now() - t0 > ATRASO || (e.janela && !janela())) { delete dita[k]; return solta(e); }
      const x = Audio8.ctx, s = x.createBufferSource(), g = x.createGain(); s.buffer = b; if (o.tom) s.playbackRate.value = o.tom; g.gain.value = 1.25 * vol(); s.connect(g); g.connect(Audio8.master); s.onended = () => solta(e); s.start(); e.s = s; e.g = g;
      if (Audio8.volume && typeof Som !== 'undefined') Audio8.volume(Som.cfg.m * .4); pinta();
    }); return true;
  }
  /* a legenda para o começo do texto do dialog(); a voz entra logo depois que a janela abre */
  function abre(n, f, o = {}) {
    if (Array.isArray(f)) f = roda(n, f); if (!tem(n, f)) return ''; setTimeout(() => { if (janela() && document.querySelector(`#dialog [data-vz="${n}_${f}"]`)) diz(n, f, { janela: true, ...o }); }, 60);
    return `<span class="vz" data-vz="${n}_${f}"${o.tom ? ` data-tom="${o.tom}"` : ''} role="button" aria-label="Ouvir de novo"><i>“${texto(n, f)}”</i><span class="vz-o"><b></b><b></b><b></b></span></span>`;
  }
  /* o Doran na forja: o que quebrou e o que ficou muito forte ele sempre comenta; o resto, no máximo a cada 25 s. Devolve o que ele disse */
  function forja(o) {
    const forte = o.res === 'quebrou' || (o.res === 'sucesso' && (o.desp !== undefined ? o.desp >= 5 : o.para >= 7)); if (!forte && seg() - forjaEm < 25) return '';
    const f = o.res === 'quebrou' ? 'quebrou1' : o.res === 'sucesso' ? roda('doran', ['certo1', 'certo2', 'certo3']) : roda('doran', ['falhou1', 'falhou2']); if (!tem('doran', f)) return '';
    forjaEm = seg(); setTimeout(() => diz('doran', f, { folga: 0 }), 420); return texto('doran', f);
  }
  const fecha = () => { if (atual && atual.janela) cala(); };
  document.addEventListener('click', e => { const q = e.target.closest && e.target.closest('[data-vz]'); if (!q) return; const i = q.dataset.vz.lastIndexOf('_'); diz(q.dataset.vz.slice(0, i), q.dataset.vz.slice(i + 1), { janela: true, ja: true, tom: +q.dataset.tom || 0 }); });

  const css = document.createElement('style'); css.textContent = `.vz { display: flex; align-items: center; gap: 10px; margin: 0 0 9px; padding: 8px 12px; border-left: 3px solid #d9a441; border-radius: 0 10px 10px 0; background: linear-gradient(90deg, rgba(217,164,65,.16), rgba(217,164,65,.04)); cursor: pointer; line-height: 1.35; } .vz i { flex: 1; min-width: 0; }
    .vz-o { flex: none; display: flex; align-items: center; gap: 3px; height: 18px; opacity: .75; } .vz-o b { width: 3px; height: 7px; border-radius: 2px; background: #d9a441; } .vz-o b:nth-child(2) { height: 14px; }
    .vz.falando .vz-o { opacity: 1; } .vz.falando .vz-o b { animation: vzOnda .55s ease-in-out infinite alternate; } .vz.falando .vz-o b:nth-child(2) { animation-delay: -.2s; } .vz.falando .vz-o b:nth-child(3) { animation-delay: -.38s; } @keyframes vzOnda { from { height: 5px; } to { height: 18px; } }
    .fj-voz { margin-top: 5px; font-style: italic; font-size: .86em; color: #ffdc9a; }`;
  document.head.appendChild(css);
  return { abre, pessoa, diz, cala, fecha, forja, roda, tem, texto, get atual() { return atual; } };
})();
