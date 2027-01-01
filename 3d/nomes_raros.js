// =====================================================================
//  🏷️ Molduras do nome e balões de conversa (31/12), vendidos nos Raros da Loja do Reino, só por Diamantes. Só beleza.
//   - A moldura é uma classe (nr nr-<id>) na plaquinha que já existe em cima do herói: fundo, borda e um enfeite esculpido de cada lado
//     (arte/raros/enfeite_<e>.webp, feitos em scripts/teste/loja/enfeites.js). A cor de PK continua mandando na cor do nome.
//   - O balão é a mesma coisa no balão do chat (bl bl-<id>). Os outros veem pela presença: nm = moldura, bl = balão.
//  Criado para o jogo, não está no livro.
// =====================================================================
'use strict';
const NomesRaros = (() => {
  /* e: enfeite; f: fundo; b: cor da borda; t: cor do nome (duas cores = degradê que anda); l: brilho em volta */
  const NOMES = {
    realeza: { n: 'Moldura da Realeza', r: 5, cor: 0xb07a20, e: 'realeza', f: 'linear-gradient(180deg,#5a1224,#2a0812)', b: '#f0c050', t: ['#fff3c0', '#ffb830'], l: '#ffb83088', d: 'Ouro batido na corte. O Reino abre caminho antes de ler o nome.' },
    asas: { n: 'Asas da Aurora', r: 5, cor: 0x8aa0e0, e: 'asas', f: 'linear-gradient(180deg,#5a6ab0,#283060)', b: '#e8ecff', t: ['#ffffff', '#ffdf90'], l: '#cfd8ffaa', d: 'Duas asas que não voam. Só lembram a todos que você poderia.' },
    cisma: { n: 'Olhos do Cisma', r: 5, cor: 0x6a1020, e: 'cisma', f: 'linear-gradient(180deg,#2a0a14,#08040a)', b: '#8a1a24', t: ['#ff6a50', '#ff2040'], l: '#ff203077', d: 'Dois olhos ao lado do seu nome. Eles leem quem está lendo.' },
    gelo: { n: 'Nome Congelado', r: 3, cor: 0x3a8ac0, e: 'gelo', f: 'linear-gradient(180deg,#2a6a9a,#0e2c4a)', b: '#b8e8ff', t: ['#f0fbff'], l: '#80d0ff77', d: 'Gravado no gelo que não derrete.' },
    vulcao: { n: 'Nome em Brasa', r: 3, cor: 0xa03a10, e: 'vulcao', f: 'linear-gradient(180deg,#5a1e0c,#1e0a08)', b: '#ff8a30', t: ['#ffe0a0', '#ff7a20'], l: '#ff6a1a77', d: 'Não encoste nas letras.' },
    mar: { n: 'Recife de Coral', r: 3, cor: 0x147a80, e: 'mar', f: 'linear-gradient(180deg,#127078,#06303e)', b: '#ffa08a', t: ['#dffcff'], l: '#50e0e066', d: 'Cresceu em volta do nome enquanto ninguém olhava.' },
    trovao: { n: 'Estrondo', r: 3, cor: 0x3a4aa0, e: 'trovao', f: 'linear-gradient(180deg,#2a3068,#0c0e28)', b: '#ffe060', t: ['#fff6b0', '#8ad0ff'], l: '#ffe06066', d: 'Primeiro a luz, depois o seu nome.' },
    floresta: { n: 'Ramo Florido', r: 2, cor: 0x3a7a3a, e: 'floresta', f: 'linear-gradient(180deg,#2e5a2c,#122a14)', b: '#9ad070', t: ['#f4ffe0'], l: '#80d06055', d: 'Floresce o ano inteiro, até no Vale dos Mortos.' },
    lua: { n: 'Nome da Lua', r: 2, cor: 0x3a3a80, e: 'lua', f: 'linear-gradient(180deg,#2c2a60,#100e2a)', b: '#e8d490', t: ['#fff4c8'], l: '#c8c0ff55', d: 'Aparece melhor à noite.' },
    ossos: { n: 'Caveira do Ossário', r: 2, cor: 0x4a5a44, e: 'ossos', f: 'linear-gradient(180deg,#3a3a34,#141612)', b: '#d8ceb0', t: ['#e8ffd8'], l: '#60ff9a44', d: 'O coveiro jura que não fez falta a ninguém.' },
  };
  const BALOES = {
    cisma: { n: 'Voz do Cisma', r: 3, cor: 0x6a1020, e: 'cisma', f: 'linear-gradient(180deg,#2a0c18,#0c0408)', b: '#a02030', t: '#ffb0a0', d: 'Cada palavra sai com eco.' },
    lava: { n: 'Palavra Quente', r: 3, cor: 0xa03a10, e: 'vulcao', f: 'linear-gradient(180deg,#7a2a0c,#2a0e08)', b: '#ff9a40', t: '#ffe8b8', d: 'Para quem fala e a praça pega fogo.' },
    ouro: { n: 'Decreto Real', r: 3, cor: 0xb07a20, e: 'coroa', f: 'linear-gradient(180deg,#ffe9a8,#e0a840)', b: '#8a5410', t: '#3a1c04', d: 'O que você escreve vira lei. Pelo menos parece.' },
    estrelas: { n: 'Céu Aberto', r: 3, cor: 0x3a3a80, e: 'lua', f: 'radial-gradient(1.5px 1.5px at 18% 30%,#fff,transparent),radial-gradient(1px 1px at 42% 72%,#fff,transparent),radial-gradient(1.5px 1.5px at 70% 24%,#ffe9a0,transparent),radial-gradient(1px 1px at 86% 66%,#fff,transparent),linear-gradient(180deg,#2c2c70,#12102e)', b: '#b8b0ff', t: '#f4f0ff', d: 'A conversa fica com estrelas em volta.' },
    carta: { n: 'Carta Lacrada', r: 2, cor: 0x8a5a2a, e: 'selo', f: 'linear-gradient(180deg,#f8e8c0,#e4c890)', b: '#9a6a34', t: '#3a2210', d: 'Pergaminho, cera e boa educação.' },
    gelo: { n: 'Sopro Frio', r: 2, cor: 0x3a8ac0, e: 'gelo', f: 'linear-gradient(180deg,#eaf9ff,#b0dcf4)', b: '#58a8d8', t: '#123a58', d: 'Dá para ver a sua respiração.' },
    flores: { n: 'Recado Florido', r: 2, cor: 0x3a7a3a, e: 'floresta', f: 'linear-gradient(180deg,#f6ffe8,#d0ecb0)', b: '#6aa040', t: '#234014', d: 'Até bronca fica bonita aqui dentro.' },
    coracao: { n: 'Do Coração', r: 2, cor: 0xa0305a, e: 'coracao', f: 'linear-gradient(180deg,#fff0f5,#ffc4d8)', b: '#ff5a88', t: '#6a1030', d: 'Para falar com quem importa.' },
  };
  const B = () => window.GAME_BASE || '', tem = (c, id) => !!(P.loja && P.loja.raros && P.loja.raros[c + ':' + id]), usa = (c, L) => { const e = P.loja && P.loja.eq && P.loja.eq[c]; return e && L[e] && tem(c, e) ? e : ''; };
  const nome = () => usa('nome', NOMES), balao = () => usa('balao', BALOES), clN = id => NOMES[id] ? ' nr nr-' + id : '', clB = id => BALOES[id] ? ' bl bl-' + id : '';
  let css = false;
  function estilo() {
    if (css) return; css = true; const u = e => `url(${B()}arte/raros/enfeite_${e}.webp)`, c = document.createElement('style');
    c.textContent = `.nr { padding: 3px 15px 4px; border-radius: 11px; border: 1.5px solid var(--b); background: var(--f); box-shadow: 0 0 9px var(--l), inset 0 0 7px rgba(0,0,0,.45); white-space: nowrap; text-align: center; }
      .nr::before, .nr::after { content: ''; position: absolute; top: 50%; width: 34px; height: 34px; margin-top: -19px; background: var(--e) center / contain no-repeat; filter: drop-shadow(0 1px 2px rgba(0,0,0,.7)); pointer-events: none; } .nr::before { left: -23px; } .nr::after { right: -23px; transform: scaleX(-1); }
      .nr > span:first-of-type { color: var(--t); } .nr small { color: #ffe6a8; } .nr .bk { white-space: normal; }
      .bl { background: var(--f) !important; color: var(--t) !important; border: 2px solid var(--b); padding: 8px 13px !important; min-width: 64px; } .bl::after { bottom: -9px !important; margin-left: -8px !important; border: 8px solid transparent !important; border-top-color: var(--b) !important; border-bottom: 0 !important; }
      .nr-alto { margin-top: -30px; }
      .bl::before { content: ''; position: absolute; left: -17px; top: -17px; width: 34px; height: 34px; background: var(--e) center / contain no-repeat; filter: drop-shadow(0 1px 2px rgba(0,0,0,.55)); }
      .vt-nome.nr { left: 50%; right: auto; transform: translateX(-50%); top: 20px; padding: 5px 20px 6px; } .vt-nome.nr::before, .vt-nome.nr::after { width: 50px; height: 50px; margin-top: -27px; } .vt-nome.nr::before { left: -35px; } .vt-nome.nr::after { right: -35px; } .vt-nome.nr > b { color: var(--t); }
      .vt-fala { position: absolute; z-index: 2; left: 50%; top: 20px; transform: translateX(-50%); pointer-events: none; font: 700 14px/1.25 'Nunito', sans-serif; border-radius: 12px; text-align: center; width: max-content; max-width: 78%; } .vt-fala::after { content: ''; position: absolute; left: 50%; }
      .nr-mostra { display: flex; align-items: center; justify-content: center; } .nr-mostra > div { position: relative !important; font: 800 12px 'Nunito', sans-serif; color: #fff; text-shadow: 0 0 3px #000; transform: scale(.92); } .nr-mostra > .bl { text-shadow: none; border-radius: 12px; margin-bottom: 26px; } .nr-mostra > .nr { margin-bottom: 26px; }
      @media (max-height: 480px) { .vt-nome.nr { top: 14px; } .vt-nome.nr::before, .vt-nome.nr::after { width: 40px; height: 40px; margin-top: -22px; } .vt-nome.nr::before { left: -28px; } .vt-nome.nr::after { right: -28px; } }
      @keyframes nr-anda { to { background-position: -200% 0; } }`
      + Object.entries(NOMES).map(([id, k]) => `.nr-${id} { --f: ${k.f}; --b: ${k.b}; --l: ${k.l}; --e: ${u(k.e)}; --t: ${k.t[0]}; }` + (k.t[1] ? ` .nr-${id} > span:first-of-type:not([style*="color"]) .nr-n, .vt-nome.nr-${id} > b { background: linear-gradient(90deg, ${k.t[0]}, ${k.t[1]}, ${k.t[0]}) 0 0 / 200% 100%; -webkit-background-clip: text; background-clip: text; -webkit-text-fill-color: transparent; text-shadow: none; animation: nr-anda 3.2s linear infinite; }` : '')).join('\n')
      + Object.entries(BALOES).map(([id, k]) => `.bl-${id} { --f: ${k.f}; --b: ${k.b}; --e: ${u(k.e)}; --t: ${k.t}; }`).join('\n');
    document.head.appendChild(c);
  }
  /* troca só a classe, e só quando muda: a plaquinha continua sendo a de sempre */
  const poe = (el, cl) => { if (!el || el._nr === cl) return; if (cl) estilo(); for (const c of [...el.classList]) if (/^(nr|bl)(-|$)/.test(c)) el.classList.remove(c); if (cl) el.classList.add(...cl.trim().split(' ')); el._nr = cl; };
  const noMeu = () => { poe(document.getElementById('pname'), clN(nome())); poe(document.getElementById('mybubble'), clB(balao()) + (nome() ? ' nr-alto' : '')); }, noOutro = (r, s) => { poe(r.lab, clN(s.nm)); poe(r.bub, clB(s.bl) + (NOMES[s.nm] ? ' nr-alto' : '')); };   /* nr-alto: com moldura a plaquinha é mais alta, o balão sobe */
  const pres = () => { const n = nome(), b = balao(); return { ...(n ? { nm: n } : {}), ...(b ? { bl: b } : {}) }; };
  const FALA = 'Saudações, viajante!', mostra = (c, id) => { estilo(); return c === 'nome' ? `<div class="nr nr-${id}"><span>${typeof P !== 'undefined' && P.name || 'Seu nome'}</span></div>` : `<div class="bl bl-${id}">Oi!</div>`; };
  /* no palco da loja: a plaquinha ou o balão em cima do herói */
  function palco(w, c, id) { estilo(); const n = w.querySelector('.vt-nome'), v = w.querySelector('.vt-v'); let f = w.querySelector('.vt-fala'); poe(n, c === 'nome' ? clN(id) : ''); if (c !== 'balao') { if (f) f.remove(); if (n) n.style.display = ''; return; } if (n) n.style.display = 'none'; if (!f && v) { f = document.createElement('div'); v.appendChild(f); } if (f) { f.className = 'vt-fala' + clB(id); f.textContent = FALA; } }
  return { NOMES, BALOES, nome, balao, pres, noMeu, noOutro, mostra, palco, estilo };
})();
