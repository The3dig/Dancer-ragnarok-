// =====================================================================
//  🎁 Prêmios dos eventos (01/01/2027). O Rone, dos eventos da guilda e do dia: "Sim e veja as recompensas elas podem estar
//  ultrapassado ou com ícones ruins". Antes cada evento dava o seu prêmio de um jeito, e a mensagem escrevia o emoji do item.
//    Premios.da({ cr, xp, item: n })      entrega tudo e devolve a lista em HTML, com o ícone desenhado de cada coisa
//    Premios.html(o) / Premios.curto(o)   a mesma lista sem entregar (curto: só ícone e número, para etiqueta pequena)
//    Premios.aviso({ img, tag, titulo }, o)   anúncio no alto da tela com o que a pessoa ganhou
//    Premios.pot(nível)                   [poção de vida, poção de SP] que servem para aquele nível
//    Premios.xp(nível, %)                 XP em porcentagem do nível
//    Placar.mostra({ img, titulo, valor, p, n, barra, linha, rank }) / Placar.some()   o quadro no alto da tela durante um evento
//  Nada aqui é comprado: diamante não entra em prêmio de evento.
// =====================================================================
'use strict';
const Premios = (() => {
  const B = () => window.GAME_BASE || '', num = n => Math.round(n).toLocaleString('pt-BR'), ui = n => `<img class="ico-in" src="${B()}arte/${n.includes('/') ? n : 'ui/' + n}.webp" alt="">`;
  const base = id => ITEMS[id] || ITEMS[String(id).replace(/_t\d$/, '')];
  const ico = id => { const I = base(id); if (!I) return ''; if (I.img) return `<img class="ico-in" src="${I.img}" alt="">`; return I.kind === 'carta' ? ui('inv_cartas') : icoTxt(id); };
  const pot = L => L >= 80 ? ['red_x', 'blue_g'] : L >= 60 ? ['red_g', 'blue_m'] : L >= 40 ? ['red_m', 'blue_m'] : ['red', 'blue'];
  const xp = (L, pc) => P.lv >= LV_MAX ? 0 : Math.round(xpNeed(L) * pc / 100);
  const limpo = o => Object.entries(o).filter(([k, n]) => n > 0 && (k === 'cr' || k === 'xp' || base(k)));
  const html = o => limpo(o).map(([k, n]) => k === 'cr' ? `${ui('ic_moedas')} <b>${num(n)}</b> coroas` : k === 'xp' ? `<b>${num(n)}</b> XP` : `${ico(k)} <b>${num(n)}x</b> ${base(k).name}`).join(', ');
  const curto = o => limpo(o).filter(([k]) => k !== 'xp').map(([k, n]) => `<span class="pm-i">${k === 'cr' ? ui('ic_moedas') : ico(k)}${n > 1 ? `<b>${k === 'cr' ? n >= 1e6 ? num(n / 1e5) / 10 + 'M' : num(n / 1e3) + ' mil' : num(n)}</b>` : ''}</span>`).join('');
  function da(o) {
    const t = html(o); for (const [k, n] of limpo(o)) if (k === 'cr') P.zeny += n; else if (k !== 'xp') P.inv[k] = (P.inv[k] || 0) + n;
    if (o.xp > 0 && typeof gainXp === 'function') gainXp(o.xp); try { buildHotbar(); save(); } catch (e) { } return t;
  }
  function aviso({ img, tag, titulo, cor = 'ouro', seg = 7, agora = true }, o) { if (typeof Anuncio !== 'undefined') Anuncio.mostrar({ cor, tag, titulo, sub: `<span class="pm-l">${curto(o)}</span>`, img: `${B()}arte/${img.includes('/') ? img : 'ui/' + img}.webp`, seg, agora, som: 'level' }); }
  return { da, html, curto, aviso, pot, xp, ico, ui, num };
})();

const Placar = (() => {
  let el = null, antes = '';
  {
    const st = document.createElement('style'); st.textContent = `
      #placar-ev{position:fixed;left:50%;transform:translateX(-50%);z-index:12;pointer-events:none;width:min(330px,48vw);padding:6px 11px 7px;border-radius:12px;background:linear-gradient(180deg,rgba(44,32,54,.9),rgba(16,10,22,.86));border:1.5px solid rgba(217,170,72,.7);color:#f2e8f4;font:700 12px/1.3 'Nunito',sans-serif;text-shadow:0 1px 2px #000;box-shadow:0 6px 18px rgba(0,0,0,.45)}
      #placar-ev .pc-a{display:flex;align-items:center;gap:7px}#placar-ev .pc-a>img{width:26px;height:26px;border-radius:7px;flex:none}#placar-ev .pc-a b{flex:1;min-width:0;font:800 13.5px/1.1 Cinzel,Georgia,serif;color:#ffe0a0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#placar-ev .pc-a u{flex:none;text-decoration:none;font-weight:800;color:#fff}
      #placar-ev .pc-b{height:7px;border-radius:5px;background:rgba(0,0,0,.5);margin:5px 0 4px;overflow:hidden;box-shadow:inset 0 0 0 1px rgba(255,220,160,.2)}#placar-ev .pc-b i{display:block;height:100%;border-radius:5px;background:linear-gradient(90deg,#c98a2c,#ffdf8c);transition:width .3s}
      #placar-ev .pc-c{display:flex;align-items:center;gap:5px;flex-wrap:wrap;color:#e0d4ea}#placar-ev .pc-r{margin-top:3px;padding-top:3px;border-top:1px solid rgba(255,220,160,.16);color:#cbbfd8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#placar-ev .pc-r b{color:#ffe0a0}
      body #anuncio .an-tx span.pm-l,body #anuncio .an-tx span.pm-l span.pm-i{display:inline-flex;align-items:center;margin:0;overflow:visible;-webkit-line-clamp:none;-webkit-box-orient:horizontal}body #anuncio .an-tx span.pm-l{flex-wrap:wrap;gap:3px 11px}body #anuncio .an-tx span.pm-i b{display:inline;flex:none;overflow:visible;text-overflow:clip;max-width:none;margin:0;font:800 13.5px/1.2 'Nunito',sans-serif;letter-spacing:0;text-transform:none;color:#fff}
      body #anuncio .an-tx span:has(>.pm-l){display:block;-webkit-line-clamp:none;overflow:visible}   /* o texto do anúncio corta na 2ª linha, e cada prêmio contava como linha: saía '3…' */
      .pm-l{display:flex;flex-wrap:wrap;gap:4px 9px}.pm-i{display:inline-flex;align-items:center;gap:2px;white-space:nowrap}.pm-i img{width:21px!important;height:21px!important;object-fit:contain;margin:0!important}#placar-ev .pm-i img{width:19px!important;height:19px!important}.pm-i b{font-weight:800}
      @media (max-height:520px){#placar-ev{width:min(290px,42vw);padding:4px 9px 5px;font-size:11px}#placar-ev .pc-a>img{width:21px;height:21px}#placar-ev .pc-a b{font-size:12px}#placar-ev .pc-b{margin:3px 0 3px;height:6px}}`;
    document.head.appendChild(st);
  }
  const monta = () => { el = document.createElement('div'); el.id = 'placar-ev'; document.body.appendChild(el); };
  /* nomes dos outros jogadores entram em rank: sempre como texto */
  const esc = t => String(t || '').replace(/[<>&"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c]));
  function mostra({ img, titulo, valor = '', p, n, linha = '', rank }) {
    if (!el) monta(); const m = document.getElementById('menu'); let top = 46; try { const r = m && m.getBoundingClientRect(); if (r && r.height) top = r.bottom + 6; const b = document.getElementById('bossbar'), q = b && !b.classList.contains('hidden') ? b.getBoundingClientRect() : null; if (q && q.height) top = Math.max(top, q.bottom + 5);   /* a barra do chefe fica por cima */ } catch (e) { }
    const h = `<div class="pc-a"><img src="${window.GAME_BASE || ''}arte/${img.includes('/') ? img : 'ui/' + img}.webp" alt=""><b>${titulo}</b><u>${valor}</u></div>${n ? `<div class="pc-b"><i style="width:${Math.max(0, Math.min(100, Math.round(p / n * 100)))}%"></i></div>` : ''}${linha ? `<div class="pc-c">${linha}</div>` : ''}${rank && rank.length ? `<div class="pc-r">${rank.map(([q, v], i) => `<b>${i + 1}º</b> ${esc(q)} ${v}`).join(' · ')}</div>` : ''}`;
    if (h !== antes) { antes = h; el.innerHTML = h; } el.style.top = Math.round(top) + 'px'; el.style.display = '';
  }
  function some() { if (el && el.style.display !== 'none') { el.style.display = 'none'; antes = ''; } }
  return { mostra, some };
})();
