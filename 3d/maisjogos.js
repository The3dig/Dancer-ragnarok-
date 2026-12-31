// =====================================================================
//  Mais jogos: os outros jogos do universo Kravenox (igual à tela
//  "MAIS JOGOS" do jogo casual Quadros do Cisma). Todos grátis.
// =====================================================================
'use strict';
const MaisJogos = (() => {
  const BASE = 'https://the3dig.github.io/kravenox-jogar/';
  const JOGOS = [
    { n: 'Reino Quebrado Online', d: 'O MMO em 3D: escolha um herói do livro e explore o reino.', url: BASE + 'mmo/', ic: BASE + 'rpg/icon-192.png', aqui: true },
    { n: 'Quadros do Cisma', d: 'O jogo casual: ande pelo anel de quadros, compre poderes e sobreviva às 15 ondas.', url: BASE + 'quadros/', ic: BASE + 'quadros/index.icon.png' },
    { n: 'Reino Quebrado (RPG)', d: 'O RPG da história do livro, capítulo a capítulo.', url: BASE + 'rpg/', ic: BASE + 'rpg/icon-192.png' },
    { n: 'Kravenox Plataforma', d: 'Jogo de plataforma em 3D: corra, pule e lute pelas fases.', url: BASE + 'plataforma/', ic: BASE + 'plataforma/icon-192.png' },
    { n: 'Cratera do Cisma', d: 'O primeiro jogo do Kravenox, na Cratera do Cisma.', url: BASE, ic: BASE + 'index.icon.png' },
  ];
  let box = null;
  /* 31/12: na moldura escura com dourado (padrao.js). Fica por cima de tudo porque também abre na tela de entrada */
  function montar() {
    const css = document.createElement('style'); css.textContent = `#jogoswin.pd.pd { z-index: 9999; } #jogoswin .pd-w { width: min(780px, 100%); height: auto; max-height: 100%; } #jogoswin .pd-k { color: #d9c7e6; } .mj-m { display: flex; flex-direction: column; gap: 8px; padding: 12px 14px; } .mj-m > * { flex: none; }
      .mj-l { display: flex; gap: 13px; align-items: center; padding: 8px 12px 8px 9px; } .mj-l .pd-q { width: 62px; height: 62px; } .mj-l > div:nth-child(2) { flex: 1; min-width: 0; line-height: 1.3; } .mj-l b { font: 800 16px/1.2 Cinzel, Georgia, serif; color: #ffe0a0; } .mj-l p { color: #e6dcee; font-size: 13.5px; } .mj-l a { text-decoration: none; }
      @media (max-height: 520px) { .mj-m { padding: 7px 9px; gap: 5px; } .mj-l { padding: 4px 9px 4px 5px; gap: 9px; } .mj-l .pd-q { width: 46px; height: 46px; } .mj-l b { font-size: 14px; } .mj-l p { font-size: 12px; } }`; document.head.appendChild(css);
    box = document.createElement('div'); box.id = 'jogoswin'; box.className = 'win hidden';
    Padrao.janela(box, { icone: 'ic_estatua', titulo: 'Mais jogos', topo: 'Outros jogos do universo Kravenox. Todos grátis.', classe: 'mj-m pd-r', corpo: JOGOS.map((j, i) => `<div class="mj-l pd-c"><div class="pd-q"><img src="${j.ic}" alt="" onerror="this.style.visibility='hidden'"></div><div><b>${j.n}</b>${j.aqui ? ' <span class="pd-t" style="padding-left:9px">você está aqui</span>' : ''}<p>${j.d}</p></div>
      ${j.aqui ? `<button data-share="${i}" class="pd-b s" style="padding-left:12px">Mandar a um amigo</button>` : `<a href="${j.url}" target="_blank" rel="noopener" class="pd-b">Jogar</a>`}</div>`).join('') });
    box.addEventListener('click', e => {
      if (e.target === box || e.target.closest('[data-fechar]')) { fechar(); return; }
      const s = e.target.closest('[data-share]'); if (s) compartilhar(JOGOS[+s.dataset.share]);
    });
    document.body.appendChild(box);
  }
  async function compartilhar(j) {
    const txt = `Vem jogar ${j.n} comigo! ${j.url}`;
    try { if (navigator.share) { await navigator.share({ title: j.n, text: `Vem jogar ${j.n} comigo!`, url: j.url }); return; } } catch (e) { return; }
    try { await navigator.clipboard.writeText(txt); alert('Link copiado! Agora é só colar para o seu amigo.'); } catch (e) { prompt('Copie o link:', j.url); }
  }
  function mostrar() { if (!box) montar(); box.classList.remove('hidden'); if (typeof Audio8 !== 'undefined') Audio8.sfx('click'); }
  function fechar() { if (box) box.classList.add('hidden'); }
  return { mostrar, fechar, JOGOS };
})();
