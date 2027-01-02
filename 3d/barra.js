// =====================================================================
//  ☰ Barra de cima mais curta (pedido do Rone: ela batia no quadro do jogador e no mapa).
//  Ficam à mostra só os botões mais usados; os outros vão para o painel ☰ Mais.
//  Os botões continuam existindo (só ficam escondidos), então tudo que já funcionava neles continua.
//  Tocar no quadro do personagem (vida, SP) abre os 📊 Atributos.
// =====================================================================
'use strict';
const Barra = (() => {
  const GAVETA = ['btn-tela', 'btn-auto', 'btn-stat', 'btn-amizade', 'btn-paginas', 'btn-best', 'btn-sit', 'btn-gestos', 'btn-music', 'btn-recordes', 'btn-shop', 'btn-guild', 'btn-help', 'btn-vr', 'btn-moveis'];
  const HEROI = 'btn-heroi';   /* 27/12 (o Rone: "Onde eu saio pra abrir outro jogador"): trocar de personagem só existia dentro da Ajuda. Agora é a primeira coisa do painel, numa faixa só dela */
  let painel = null, feito = '';
  // ícones nossos (31/12, scripts/icones/menu), todos no mesmo padrão: quadro azul-escuro, objeto no meio, sem texto (ver arte/PADRAO.md)
  const ICO = new Set(['btn-tela', 'btn-auto', 'btn-stat', 'btn-amizade', 'btn-paginas', 'btn-best', 'btn-sit', 'btn-gestos', 'btn-music', 'btn-recordes', 'btn-shop', 'btn-guild', 'btn-help', 'btn-vr', 'btn-moveis']);
  const nome = b => (b.title || '').replace(/\s*\([^)]*\)\s*$/, '');
  function arrumar() {
    const m = $('menu'); if (!m) return;
    let mais = $('btn-mais');
    if (!mais) { mais = document.createElement('button'); mais.id = 'btn-mais'; mais.title = 'Mais opções'; mais.textContent = '☰'; mais.onclick = e => { e.stopPropagation(); Audio8.sfx('click'); abrir(); }; m.appendChild(mais); }
    if (m.lastElementChild !== mais) m.appendChild(mais);                        // sempre o último da barra
    let aviso = false;
    for (const id of [HEROI, ...GAVETA]) { const b = $(id); if (!b) continue; b.classList.add('na-gaveta'); if (b.classList.contains('badge') || b.classList.contains('alert')) aviso = true; }
    mais.classList.toggle('badge', aviso);
    if (painel && !painel.classList.contains('hidden')) montar();
  }
  function montar() {
    const bs = GAVETA.map(id => $(id)).filter(Boolean);
    const h = `<div class="wt">☰ Mais<span class="x" data-x>×</span></div><button class="gv-heroi" data-id="${HEROI}"><span class="gv-ico" style="background-image:url(${window.GAME_BASE || ''}arte/ui/btn_heroi.webp)"></span><span class="gv-txt"><b>Trocar de personagem</b><small>Salva o jogo e volta para os seus heróis</small></span></button><div class="gv-grade">${bs.map(b => `<button data-id="${b.id}" class="${b.classList.contains('badge') || b.classList.contains('alert') ? 'tem' : ''}${b.classList.contains('on') ? ' on' : ''}">${ICO.has(b.id) ? `<span class="gv-ico" style="background-image:url(${window.GAME_BASE || ''}arte/ui/${b.id.replace('-', '_')}.webp)"></span>` : `<span>${b.textContent}</span>`}<small>${nome(b)}</small></button>`).join('')}</div>`;
    if (h !== feito) { painel.innerHTML = h; feito = h; }   /* só refaz se mudou: refazer a cada 1,5 s piscava os ícones e podia engolir o toque */
  }
  function abrir() {
    if (!painel) {
      painel = document.createElement('div'); painel.id = 'gaveta'; painel.className = 'win hidden'; $('hud').appendChild(painel);
      painel.addEventListener('click', e => { if (e.target.closest('[data-x]')) { fechar(); return; } const t = e.target.closest('[data-id]'); if (!t) return; fechar(); const b = $(t.dataset.id); if (b) b.click(); });
      document.addEventListener('pointerdown', e => { if (painel && !painel.classList.contains('hidden') && !painel.contains(e.target) && e.target.id !== 'btn-mais') fechar(); });
    }
    if (!painel.classList.contains('hidden')) { fechar(); return; }
    montar(); painel.classList.remove('hidden');
  }
  function fechar() { if (painel) painel.classList.add('hidden'); }
  // 🔍 Tamanho da tela (pedido do Rone: no Mac fica tudo pequeno, no celular do Balhulk tudo encavalado):
  // automático pelo tamanho da tela, ou a pessoa escolhe. Aumenta/diminui só os botões e janelas, não o mundo.
  const ESCALAS = [['auto', 'Automático'], [0.8, 'Pequeno'], [1, 'Normal'], [1.25, 'Grande'], [1.5, 'Bem grande']];
  const lerEsc = () => { try { const v = localStorage.getItem('ui-escala'); return v === null || v === 'auto' ? 'auto' : +v; } catch (e) { return 'auto'; } };
  function escalaAuto() { const m = Math.min(innerWidth, innerHeight); return m < 360 ? 0.82 : m < 420 ? 0.92 : m < 600 ? 1 : m < 800 ? 1.2 : 1.35; }
  function aplicarEscala() {
    const v = lerEsc(), z = v === 'auto' ? escalaAuto() : v;
    document.documentElement.style.setProperty('--ui', z);
    for (const id of ['hud', 'alvo-hud', 'btn-sair-dg']) { const el = document.getElementById(id); if (el) el.style.zoom = z; }   // o diálogo fica dentro do HUD (já aumenta junto)
  }
  /* 01/01: a mesma janela cuida do tamanho e dos efeitos das habilidades (calma.js) */
  function escolherEscala() {
    const v = lerEsc(), ef = typeof Calma !== 'undefined' ? Calma : null, op = (t, k, n, on) => `<button class="tl-o${on ? ' on' : ''}" data-${t}="${k}">${n}</button>`;
    dialog('Tela e efeitos', `<div class="tl-g"><b>Tamanho dos botões e janelas</b><div>${ESCALAS.map(([k, n]) => op('esc', k, n, v === k)).join('')}</div><small>No Automático o jogo escolhe pelo tamanho da sua tela (agora: ${Math.round(escalaAuto() * 100)}%).</small></div>${ef ? `<div class="tl-g"><b>Efeitos das habilidades</b><div>${ef.JEITOS.map(([k, n]) => op('ef', k, n, ef.jeito === k)).join('')}</div><small>${{ suave: 'O golpe aparece bem, e o resto fica discreto. Os danos do mesmo instante viram um número só.', minimo: 'Só o essencial. Bom para celular mais fraco ou luta com muita gente.', cheio: 'Tudo aceso, com todos os números.' }[ef.jeito]} Os avisos de perigo dos chefes nunca mudam.</small></div>` : ''}`, [{ label: 'Fechar' }]);
    const D = $('dialog'); if (D) D.querySelectorAll('.tl-o').forEach(b => { b.onclick = e => { e.stopPropagation(); Audio8.sfx('click'); if (b.dataset.ef) ef.muda(b.dataset.ef); else { try { localStorage.setItem('ui-escala', b.dataset.esc); } catch (x) { } aplicarEscala(); } escolherEscala(); }; });
  }
  /* fora das masmorras vai direto (o jogo já salva); dentro delas pergunta, porque na volta a pessoa aparece do lado de fora */
  function trocarHeroi() {
    Audio8.sfx('click'); if (typeof Contas === 'undefined') return;
    const zn = inTower(P.z) ? zoneOf(P.x, P.z) : ''; if (!zn || zn === 'casa') return Contas.trocar();
    dialog('🔄 Trocar de personagem', `Você está em <b>${ZONES[zn] ? ZONES[zn].name : 'uma masmorra'}</b>. O jogo salva tudo o que você ganhou, mas ao voltar com <b>${P.name}</b> você aparece do lado de fora.`, [{ label: 'Trocar agora', fn: () => { Contas.trocar(); } }, { label: 'Fechar' }]);
  }
  function init() {
    { const m = $('menu'); if (m && !$('btn-tela')) { const b = document.createElement('button'); b.id = 'btn-tela'; b.title = 'Tela e efeitos'; b.textContent = '🔍'; b.onclick = e => { e.stopPropagation(); Audio8.sfx('click'); escolherEscala(); }; m.appendChild(b); } }
    { const m = $('menu'); if (m && !$(HEROI)) { const b = document.createElement('button'); b.id = HEROI; b.title = 'Trocar de personagem'; b.textContent = '🔄'; b.onclick = trocarHeroi; m.appendChild(b); } }
    aplicarEscala(); addEventListener('resize', aplicarEscala); setInterval(aplicarEscala, 3000);
    arrumar(); setInterval(arrumar, 1500);
    const st = $('status'); if (st && !st.dataset.ficha) { st.dataset.ficha = 1; st.title = 'Toque para ver os atributos'; st.style.cursor = 'pointer'; st.addEventListener('click', e => { if (e.target.closest('button')) return; const b = $('btn-stat'); if (b) b.click(); }); }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  return { arrumar, abrir, fechar };
})();
