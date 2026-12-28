// =====================================================================
//  👘 Trajes de classe (ideia do Rone: missões que dão visuais de classe)
//  e a marca da evolução. Cada herói tem 3 trajes, cada um com a sua missão:
//   🌅 Traje da Alvorada — derrote 1.000 monstros com esta classe e vença o Templo do Eco 2 vezes
//   🌑 Traje do Abismo   — chegue ao nível 60 e ao 15º andar do Abismo do Cisma
//   👑 Traje do Soberano — derrote o Kravenox ou o Verme Colossal
//  O traje é um brilho na cor dele por cima do personagem (todos veem).
//  Sem traje, quem já evoluiu ganha um brilho fraco na cor da própria classe (2ª e 3ª classe).
// =====================================================================
'use strict';
const Trajes = (() => {
  const S = () => (P.trajes = P.trajes || { kills: {}, eco: {}, ganhou: {}, usa: null });
  const icT = (T, cls) => T.img && typeof uiIc === 'function' ? uiIc(T.img, cls) : T.ic;   // ícone pintado (folha do Gemini de 05/12)
  const TRAJES = [
    { id: 'alvorada', nome: 'Traje da Alvorada', ic: '🌅', img: 'tj_sol', cor: c => CLASSES[c] && CLASSES[c].colors ? clarear(CLASSES[c].colors.accent) : 0xffe0a0,
      req: c => [[`Derrote 1.000 monstros com ${nomeCl(c)}`, S().kills[c] || 0, 1000], [`Vença o Templo do Eco 2 vezes com ${nomeCl(c)}`, S().eco[c] || 0, 2]] },
    { id: 'abismo', nome: 'Traje do Abismo', ic: '🌑', img: 'tj_lua', cor: () => 0x9a40ff,
      req: () => [['Chegue ao nível 60', P.lv, 60], ['Chegue ao 15º andar do Abismo do Cisma', P.abismoBest || 0, 15]] },
    { id: 'soberano', nome: 'Traje do Soberano', ic: '👑', img: 'tj_coroa', cor: () => 0xff3040,
      req: () => [['Derrote o Primeiro Silêncio ou o Verme Colossal', (P.kvxKills || 0) + (P.vermeKills || 0), 1]] },
  ];
  function clarear(h) { const c = new THREE.Color(h); c.lerp(new THREE.Color(1, 1, 1), 0.35); return c.getHex(); }
  const nomeCl = c => (TIERS && TIERS[c] ? TIERS[c][0] : c);
  const chave = (c, id) => c + ':' + id;
  const pronto = (c, T) => T.req(c).every(([, v, n]) => v >= n);
  // contadores (com a classe atual)
  function kill() { const s = S(); s.kills[P.cls] = (s.kills[P.cls] || 0) + 1; verificar(); }
  function templo() { const s = S(); s.eco[P.cls] = (s.eco[P.cls] || 0) + 1; verificar(); }
  function verificar() {
    const s = S();
    for (const T of TRAJES) { const k = chave(P.cls, T.id); if (!s.ganhou[k] && pronto(P.cls, T)) { s.ganhou[k] = 1; banner(`${T.ic} ${T.nome}!`); Audio8.sfx('level'); log(`👘 Você ganhou o <b>${T.ic} ${T.nome}</b> de ${nomeCl(P.cls)}! Vista em 📅 Tarefas → 👘 Trajes.`, 'gold'); } }
  }
  // cor do brilho que vai no personagem: o traje vestido ou, sem traje, a marca da evolução
  function cor() {
    const s = S(); if (s.usa) { const T = TRAJES.find(t => t.id === s.usa); if (T && s.ganhou[chave(P.cls, T.id)]) return T.cor(P.cls); }
    return (P.tier || 0) >= 1 && CLASSES[P.cls] && CLASSES[P.cls].colors ? clarear(CLASSES[P.cls].colors.accent) : 0;
  }
  const forca = () => S().usa ? 0.26 : (P.tier || 0) >= 2 ? 0.16 : 0.09;
  /* 04/12 (Rone): página inteira, como Tarefas e Masmorras. Prévia do brilho no retrato, cada traje com as
     missões em barras, dica de onde fazer, botão de vestir e o que já ganhou nas outras classes. */
  const DICA = {
    alvorada: 'Qualquer monstro conta, desde que você esteja com esta classe. O Templo do Eco Selado é a masmorra de 6 salas com quebra-cabeças: vença o chefe no fim.',
    abismo: 'Suba de nível caçando e fazendo tarefas. O Abismo do Cisma desce andar por andar até o Fundo, e cada andar é mais forte que o anterior.',
    soberano: 'O Primeiro Silêncio desce no alto da Torre todo sábado às 20h. O Verme Colossal acorda no Fundo do Abismo do Cisma, de 15 em 15 dias, no domingo às 20h. Basta ajudar a derrotar um dos dois.',
  };
  const hexCss = h => '#' + (h >>> 0).toString(16).padStart(6, '0').slice(-6);
  const fmt = n => Math.floor(n).toLocaleString('pt-BR');
  let ver = null;   /* traje mostrado na prévia (só olhar, sem vestir) */
  function janela() {
    let w = document.getElementById('trajwin'); if (w) return w;
    w = document.createElement('div'); w.id = 'trajwin'; w.className = 'hidden'; document.body.appendChild(w);
    w.addEventListener('click', e => {
      const t = e.target.closest('[data-tj]'), v = e.target.closest('[data-tv]'), a = e.target.closest('[data-ta]');
      if (e.target.closest('[data-fechar]')) { Audio8.sfx('click'); w.classList.add('hidden'); return; }
      if (a) { Audio8.sfx('click'); w.classList.add('hidden'); if (a.dataset.ta === 'tarefas' && typeof Tarefas !== 'undefined') Tarefas.painel(); if (a.dataset.ta === 'masm' && typeof Ranking !== 'undefined') Ranking.masmorras(); return; }
      if (v) { ver = v.dataset.tv; Audio8.sfx('click'); return desenhar(); }
      if (t) {
        const s = S(), T = TRAJES.find(x => x.id === t.dataset.tj); if (!T || !s.ganhou[chave(P.cls, T.id)]) return;
        const veste = s.usa === T.id; s.usa = veste ? null : T.id; ver = T.id; Audio8.sfx('buff');
        log(veste ? '👘 Traje guardado.' : `👘 Você vestiu o <b>${T.nome}</b>.`, 'sys'); try { save(); } catch (er) { } desenhar();
      }
    });
    if (typeof JANELAS !== 'undefined' && !JANELAS.includes('trajwin')) JANELAS.push('trajwin');
    return w;
  }
  function desenhar() {
    const w = janela(), s = S(), cls = P.cls, nomeC = nomeCl(cls);
    const ganhos = TRAJES.filter(T => s.ganhou[chave(cls, T.id)]).length, vest = TRAJES.find(T => T.id === s.usa && s.ganhou[chave(cls, T.id)]);
    const Tv = TRAJES.find(T => T.id === ver) || vest || null, corV = Tv ? hexCss(Tv.cor(cls)) : (cor() ? hexCss(cor()) : '#8a7aa8');
    const C = CLASSES[cls] || {}, foto = typeof Formas !== 'undefined' && Formas.tem(cls) ? `${Formas.URL0}${cls}/${Formas.n2(Math.max(1, typeof Degraus !== 'undefined' ? Degraus.fase() : 1))}_foto.webp` : window.SPR && C.portrait && SPR[C.portrait] ? 'data:image/png;base64,' + SPR[C.portrait] : '';
    const marca = (P.tier || 0) >= 1 ? `Você já evoluiu (${(TIERS[cls] || [])[P.tier] || 'classe ' + (P.tier + 1)}): sem traje, fica um brilho ${P.tier >= 2 ? 'médio' : 'fraco'} na cor da classe.` : 'Ao evoluir de classe (a partir do nível 20, com o Vigia Morvan), você ganha um brilho fraco na cor da classe, mesmo sem traje.';
    const cartao = T => {
      const k = chave(cls, T.id), tem = !!s.ganhou[k], veste = s.usa === T.id && tem, req = T.req(cls), c = hexCss(T.cor(cls));
      const feitos = req.filter(([, v, n]) => v >= n).length;
      const linhas = req.map(([t, v, n]) => { const pc = Math.min(100, v / n * 100);
        return `<div class="tj-req${v >= n ? ' ok' : ''}"><div class="tj-rt"><span>${v >= n ? '✅' : '▫️'} ${t}</span><b>${fmt(Math.min(v, n))} / ${fmt(n)}</b></div><div class="tj-bar"><i style="width:${pc}%;background:${c}"></i></div></div>`; }).join('');
      const est = veste ? '<em class="tj-st on">✨ Vestido</em>' : tem ? '<em class="tj-st tem">✅ Ganho</em>' : `<em class="tj-st">🔒 ${feitos}/${req.length} missões</em>`;
      const bt = tem ? `<button class="tj-bt${veste ? ' sec' : ''}" data-tj="${T.id}">${veste ? '👘 Guardar' : '👘 Vestir'}</button>` : '';
      return `<div class="tj-c${tem ? ' tem' : ''}${veste ? ' on' : ''}${Tv === T ? ' sel' : ''}" style="--tc:${c}">
        <div class="tj-cab"><span class="tj-ic">${icT(T, 'tj-ici')}</span><div class="tj-nm"><b>${T.nome}</b><small><i class="tj-cor" style="background:${c}"></i> brilho ${T.id === 'alvorada' ? 'na cor clara da classe' : T.id === 'abismo' ? 'roxo' : 'vermelho'}</small></div>${est}</div>
        ${linhas}<p class="tj-dica">💡 ${DICA[T.id]}</p>
        <div class="tj-acoes">${bt}<button class="tj-bt sec" data-tv="${T.id}">👁️ Ver o brilho</button></div></div>`;
    };
    const outras = Object.keys(TIERS).filter(c => c !== cls).map(c => { const n = TRAJES.filter(T => s.ganhou[chave(c, T.id)]); return `<div class="tj-o"><b>${nomeCl(c)}</b><span>${n.length ? n.map(T => icT(T, 'tj-mi')).join(' ') : '—'}</span><small>${n.length}/3</small></div>`; }).join('');
    const sc = w.querySelector('.tj-lista'), top = sc ? sc.scrollTop : 0;
    w.innerHTML = `<div class="mv-topo"><b>👘 Trajes de ${nomeC}</b><small>Cada traje é um brilho na cor dele em volta do personagem, e todo mundo vê. Cada classe tem os seus 3, ganhos com missões.</small>
      <span class="tj-chip">🏅 ${ganhos}/3 ganhos</span><span class="tj-chip">${vest ? icT(vest, 'tj-mi') + ' vestindo' : '— sem traje'}</span><button class="x" data-fechar>✕</button></div>
      <div class="tj-corpo"><div class="tj-lado">
        <div class="tj-palco" style="--tc:${corV}"><div class="tj-aura"></div>${foto ? `<img src="${foto}" alt="">` : '<span class="tj-sem">👤</span>'}</div>
        <p class="tj-pv">${Tv ? `${icT(Tv, 'tj-mi')} <b>${Tv.nome}</b>${vest === Tv ? ' (vestido)' : s.ganhou[chave(cls, Tv.id)] ? ' (ganho, não vestido)' : ' (ainda bloqueado: só prévia)'}` : vest ? '' : 'Sem traje: ' + ((P.tier || 0) >= 1 ? 'brilho da evolução' : 'nenhum brilho')}</p>
        <div class="tj-box"><h4>🌟 Marca da evolução</h4><p>${marca}</p></div>
        <div class="tj-box"><h4>🎭 Outras classes</h4><div class="tj-outras">${outras}</div><p class="tj-pq">Os trajes são de cada classe: troque de herói para ver e vestir os dele.</p></div>
        <div class="tj-atalhos"><button class="tj-bt sec" data-ta="tarefas">📅 Tarefas</button><button class="tj-bt sec" data-ta="masm">🏰 Masmorras</button></div>
      </div><div class="tj-lista">${TRAJES.map(cartao).join('')}</div></div>`;
    const sc2 = w.querySelector('.tj-lista'); if (sc2) sc2.scrollTop = top;
  }
  function painel() {
    verificar();   /* missão feita fora do caminho de sempre (ex.: Kravenox) já libera o traje ao abrir */
    const w = janela(); if (typeof fecharJanelas === 'function') fecharJanelas('trajwin'); w.classList.remove('hidden'); ver = null; desenhar();
  }
  return { kill, templo, cor, forca, painel, verificar };
})();
