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
      if (e.target === w || e.target.closest('[data-fechar]')) { Audio8.sfx('click'); w.classList.add('hidden'); return; }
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
    /* 31/12: na moldura escura com dourado (padrao.js), igual à mochila e às Tarefas */
    const ic = Padrao.ic;
    const cartao = T => {
      const k = chave(cls, T.id), tem = !!s.ganhou[k], veste = s.usa === T.id && tem, req = T.req(cls), c = hexCss(T.cor(cls)), feitos = req.filter(([, v, n]) => v >= n).length;
      const linhas = req.map(([t, v, n]) => `<div class="tj-req"><small>${t}</small>${Padrao.barra(v, n, `${fmt(Math.min(v, n))} / ${fmt(n)}`)}</div>`).join('');
      return `<div class="pd-c tj-c${tem ? ' tem' : ''}${veste ? ' on' : ''}${Tv === T ? ' sel' : ''}" style="--tc:${c}"><div class="tj-cab"><span class="pd-q tj-ic">${icT(T)}</span><div class="tj-nm"><b>${T.nome}</b><small><i class="tj-cor"></i>brilho ${T.id === 'alvorada' ? 'na cor clara da classe' : T.id === 'abismo' ? 'roxo' : 'vermelho'}</small></div>
          <span class="tj-st${veste ? ' on' : tem ? ' tem' : ''}">${veste ? 'Vestido' : tem ? 'Ganho' : `${feitos} de ${req.length} missões`}</span></div>
        <div class="tj-reqs">${linhas}</div><small class="tj-dica">${DICA[T.id]}</small>
        <div class="tj-acoes">${tem ? `<button class="pd-b${veste ? ' s' : ''}" data-tj="${T.id}">${ic('inv_roupas')}${veste ? 'Guardar' : 'Vestir'}</button>` : ''}<button class="pd-b s" data-tv="${T.id}">${ic('ic_olho_eco')}Ver o brilho</button></div></div>`;
    };
    const outras = Object.keys(TIERS).filter(c => c !== cls).map(c => { const n = TRAJES.filter(T => s.ganhou[chave(c, T.id)]); return `<div class="tj-o"><b>${nomeCl(c)}</b>${n.map(T => icT(T)).join('')}<small>${n.length}/3</small></div>`; }).join('');
    Padrao.janela(w, { icone: 'inv_roupas', titulo: `Trajes de ${nomeC}`, classe: 'tj-m0', topo: `<span class="pd-t tj-chip"><b>${ganhos}/3</b> ganhos</span>`, corpo: [
      ['tj-lado', `<div class="tj-palco" style="--tc:${corV}"><div class="tj-aura"></div>${foto ? `<img src="${foto}" alt="">` : ''}<div class="tj-pv">${Tv ? `<b>${Tv.nome}</b><small>${vest === Tv ? 'vestido' : s.ganhou[chave(cls, Tv.id)] ? 'ganho, não vestido' : 'ainda não ganho: só prévia'}</small>` : `<b>Sem traje</b><small>${(P.tier || 0) >= 1 ? 'brilho da evolução' : 'nenhum brilho'}</small>`}</div></div>
        <div class="tj-rol pd-r"><p>Cada traje é um brilho na cor dele em volta do personagem, e todo mundo vê. Cada classe tem os seus 3, ganhos com missões.</p>
          <div>${Padrao.faixa('ic_faisca', 'Marca da evolução')}<p>${marca}</p></div><div>${Padrao.faixa('btn_heroi', 'Outras classes')}<div class="tj-outras">${outras}</div><small>Os trajes são de cada classe: troque de herói para ver e vestir os dele.</small></div>
          <div class="tj-atalhos"><button class="pd-b s" data-ta="tarefas">${ic('btn_tarefas')}Tarefas</button><button class="pd-b s" data-ta="masm">${ic('btn_masmorras')}Masmorras</button></div></div>`],
      ['tj-lista pd-r', TRAJES.map(cartao).join('')]] });
  }
  const css = document.createElement('style'); css.textContent = `
    .tj-m0 { display: grid; grid-template-columns: minmax(0, 356px) minmax(0, 1fr); } .tj-chip { padding: 4px 12px; } .tj-chip b { color: #ffe0a0; }
    .tj-lado { min-height: 0; display: flex; flex-direction: column; border-right: 1px solid rgba(217,170,72,.3); } .tj-palco { flex: none; position: relative; height: 290px; overflow: hidden; display: flex; align-items: center; justify-content: center; background: radial-gradient(circle at 50% 46%, rgba(150,96,190,.34), rgba(19,13,26,.96) 74%); } .tj-aura { position: absolute; width: 270px; height: 270px; top: 6px; border-radius: 50%; background: radial-gradient(circle, var(--tc) 0%, transparent 68%); opacity: .7; animation: tjPulso 2.4s ease-in-out infinite; } .tj-palco > img { position: relative; height: 232px; max-width: 86%; object-fit: contain; margin-bottom: 26px; filter: drop-shadow(0 0 10px var(--tc)) drop-shadow(0 0 4px var(--tc)); }
    .tj-pv { position: absolute; left: 0; right: 0; bottom: 0; padding: 24px 12px 8px; text-align: center; background: linear-gradient(180deg, transparent, rgba(12,7,14,.9) 60%); line-height: 1.2; } .tj-pv b { display: block; font: 800 18px/1.15 Cinzel, Georgia, serif; color: #ffe6a8; } .tj-rol { flex: 1; display: flex; flex-direction: column; gap: 12px; padding: 12px 14px 14px; } .tj-rol > * { flex: none; } .tj-rol p { line-height: 1.4; color: #dccfe6; } .tj-rol .pd-f { position: static; margin-bottom: 7px; }
    .tj-outras { display: grid; grid-template-columns: 1fr 1fr; gap: 5px; margin-bottom: 6px; } .tj-o { display: flex; align-items: center; gap: 4px; padding: 5px 10px; border-radius: 10px; background: rgba(0,0,0,.3); border: 1px solid rgba(255,255,255,.08); } .tj-o b { flex: 1; font-size: 12.5px; } .tj-o img { width: 20px; height: 20px; border-radius: 5px; } .tj-atalhos { display: flex; gap: 7px; flex-wrap: wrap; }
    .tj-lista { display: flex; flex-direction: column; gap: 10px; padding: 12px 14px; } .tj-c { flex: none; display: flex; flex-direction: column; gap: 9px; padding: 11px 13px 12px; } .tj-c.sel { border-color: var(--tc); } .tj-c.on { border-color: #ffd97a; box-shadow: 0 0 16px color-mix(in srgb, var(--tc) 45%, transparent); } .tj-cab { display: flex; align-items: center; gap: 12px; } .tj-ic { width: 58px; height: 58px; box-shadow: 0 0 12px color-mix(in srgb, var(--tc) 60%, transparent); } .tj-nm { flex: 1; min-width: 0; } .tj-nm b { display: block; font: 800 18px/1.15 Cinzel, Georgia, serif; color: #ffe0a0; } .tj-cor { display: inline-block; width: 10px; height: 10px; margin-right: 5px; border-radius: 50%; background: var(--tc); box-shadow: 0 0 6px var(--tc); vertical-align: -1px; }
    .tj-st { flex: none; padding: 4px 12px; border-radius: 13px; font-weight: 800; font-size: 12.5px; background: rgba(0,0,0,.34); border: 1px solid rgba(255,255,255,.12); color: #cbbfd8; } .tj-st.tem { color: #a9f0b6; border-color: rgba(111,224,127,.5); } .tj-st.on { color: #2b1604; background: linear-gradient(180deg, #f6cf74, #c98a2c); border-color: #ffe6a8; } .tj-reqs { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 9px 14px; } .tj-req small { display: block; margin-bottom: 4px; color: #efe3f6; font-size: 12.8px; } .tj-dica { line-height: 1.4; } .tj-acoes { display: flex; gap: 8px; flex-wrap: wrap; } .tj-acoes .pd-b.s { min-height: 38px; border-radius: 12px; }
    @media (max-height: 520px) { .tj-m0 { grid-template-columns: minmax(0, 33%) minmax(0, 1fr); } .tj-palco { height: 156px; } .tj-aura { width: 150px; height: 150px; } .tj-palco > img { height: 126px; margin-bottom: 18px; } .tj-pv b { font-size: 14px; } .tj-pv { padding: 16px 8px 5px; } .tj-rol { padding: 8px 9px; gap: 8px; } .tj-rol p { line-height: 1.3; font-size: 11.8px; } .tj-o { padding: 3px 7px; } .tj-o b { font-size: 11px; } .tj-lista { padding: 8px 9px; gap: 7px; } .tj-c { padding: 7px 9px 8px; gap: 6px; } .tj-ic { width: 42px; height: 42px; } .tj-nm b { font-size: 14.5px; } .tj-st { font-size: 11px; padding: 2px 9px; } .tj-reqs { grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 6px 10px; } .tj-req small { font-size: 11.3px; margin-bottom: 2px; } .tj-dica { font-size: 11px !important; line-height: 1.28; } .tj-acoes .pd-b.s { min-height: 31px; } }`;
  document.head.appendChild(css);
  function painel() {
    verificar();   /* missão feita fora do caminho de sempre (ex.: Kravenox) já libera o traje ao abrir */
    const w = janela(); if (typeof fecharJanelas === 'function') fecharJanelas('trajwin'); w.classList.remove('hidden'); ver = null; desenhar();
  }
  return { kill, templo, cor, forca, painel, verificar };
})();
