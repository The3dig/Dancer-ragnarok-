// Setas para encolher os quadros da tela (o de mensagens, à esquerda, e o de missões, à direita).
// Tocou na seta: o quadro some e fica só a seta; tocou de novo: ele volta. O jogo lembra a escolha.
// 01/01 (o Rone, com foto do quadro de missões por cima do botão de correr: "embolou [...] podia deixar a gente colocar ali em cima e ajustar sozinhos"):
// o quadro de missões pode ser arrastado pela barra do título. Ele fica onde a pessoa deixou (guardado no aparelho), nunca passa por cima dos botões
// redondos (o que não cabe, rola por dentro) e uma segunda setinha devolve ao lugar de antes.
const Encolher = (() => {
  const QUADROS = [{ id: 'chat', lado: 'esq', nome: 'mensagens' }, { id: 'quest', lado: 'dir', nome: 'missões' }];
  const chave = id => 'encolher-' + id;
  const ler = id => { try { return localStorage.getItem(chave(id)) === '1'; } catch (e) { return false; } };
  const gravar = (id, v) => { try { localStorage.setItem(chave(id), v ? '1' : '0'); } catch (e) { } };
  const pos = {};
  function seta(q, fechado) { return q.lado === 'esq' ? (fechado ? '▶' : '◀') : (fechado ? '◀' : '▶'); }
  function aplicar(q) {
    const fechado = ler(q.id), b = q.btn;
    document.body.classList.toggle('enc-' + q.id, fechado);
    b.textContent = ''; b.dataset.dir = seta(q, fechado) === '▶' ? 'dir' : 'esq'; b.title = (fechado ? 'Mostrar ' : 'Esconder ') + q.nome;
    b.classList.toggle('fechado', fechado);
    posicionar(q);
  }
  // com mochila, diário, conversa ou outra janela aberta as setas somem (antes ficavam por cima da janela)
  function janelaAberta() {
    if (typeof dialogOpen !== 'undefined' && dialogOpen) return true;
    if (typeof BigMap !== 'undefined' && BigMap.open) return true;
    if (document.getElementById('avisos') || document.querySelector('#forja:not(.hidden)')) return true;
    const ids = typeof JANELAS !== 'undefined' ? JANELAS : [];
    return ids.some(id => { if (id === 'dialog' || id === 'bigmap' || id === 'kvx' || id === 'avisos') return false; const el = document.getElementById(id); return el && !el.classList.contains('hidden'); });
  }
  // 🖼️ painéis pequenos que abrem por cima dos quadros (o do Kravenox, a caixa do MVP...): se um deles cobre o lugar
  // da seta, ela some (pedido da Lady Ingrid: a seta ficava em cima do painel do Kravenox)
  const PAINEIS = ['kvx', 'mvp-painel', 'mvpwin', 'grupo-painel'];
  function cobre(x, y) {
    for (const id of PAINEIS) { const el = document.getElementById(id); if (!el || el.classList.contains('hidden') || getComputedStyle(el).display === 'none') continue;
      const r = typeof rectReal === 'function' ? rectReal(el) : el.getBoundingClientRect(); if (!r.width) continue;
      if (x + 24 > r.left && x < r.right && y + 24 > r.top && y < r.bottom) return true; }
    return false;
  }
  // a seta fica colada no canto de cima do quadro (do lado de fora do jogo); com ele escondido, fica onde ele estava
  function posicionar(q) {
    const el = document.getElementById(q.id), b = q.btn; if (!el) return;
    const hud = document.getElementById('hud'), some = !hud || hud.classList.contains('hidden') || janelaAberta();
    // escondido: mede sempre no tamanho normal (sem o "grande" do chat), mostrando um instante só para medir
    // (antes guardava a posição do quadro grande e a seta ficava lá em cima, por cima do retrato)
    const fech = ler(q.id), medir = true;
    if (medir) {
      const grande = fech && el.classList.contains('grande'); if (grande) el.classList.remove('grande');
      if (fech) document.body.classList.remove('enc-' + q.id);
      const r = el.getBoundingClientRect(), vis = r.width > 0 && r.height > 0 && getComputedStyle(el).display !== 'none';
      if (fech) document.body.classList.add('enc-' + q.id);
      if (!vis) { b.style.display = 'none'; return; }
      // o HUD tem "zoom" (tamanho da tela, barra.js). O Safari mede o quadro SEM o zoom e as setas iam parar no lugar
      // errado quando a janela mudava de tamanho (pedido da Lady Ingrid). Se a medida veio sem o zoom, corrige aqui.
      const z = parseFloat((hud && hud.style.zoom) || '1') || 1; let semZoom = false;
      if (z !== 1 && hud) { let pr = document.getElementById('enc-sonda'); if (!pr) { pr = document.createElement('div'); pr.id = 'enc-sonda'; pr.style.cssText = 'position:absolute;left:0;top:0;width:100px;height:1px;visibility:hidden;pointer-events:none'; hud.appendChild(pr); }
        const wv = pr.getBoundingClientRect().width; semZoom = wv > 0 && Math.abs(wv - 100) < Math.abs(wv - 100 * z); }   // sonda de 100 px: mede se o navegador já conta o zoom
      const k = semZoom ? z : 1;
      pos[q.id] = { top: r.top * k, l: r.left * k, r: r.right * k };
    }
    const p = pos[q.id]; if (!p || some) { b.style.display = 'none'; return; }
    const f = ler(q.id), top = Math.max(0, p.top), left = q.lado === 'esq' ? (f ? p.l : p.r - 22) : (f ? p.r - 22 : p.l - 25);
    if (cobre(left, top)) { b.style.display = 'none'; return; }
    /* arrastado para a beirada, a seta passa para o outro lado do quadro */
    const esq = left < 2 && q.lado === 'dir' && !f ? p.r + 3 : left;
    b.style.display = ''; b.style.top = top + 'px'; b.style.left = esq + 'px';
    if (q.id === 'quest') { volta.style.display = !f && lugar() ? '' : 'none'; volta.style.top = (top + 28) + 'px'; volta.style.left = esq + 'px'; }
  }
  // ---------------- arrastar o quadro de missões
  const LUG = 'quadro-missoes', zoomHud = () => { const h = document.getElementById('hud'); return parseFloat((h && h.style.zoom) || '1') || 1; }, real = el => typeof rectReal === 'function' ? rectReal(el) : el.getBoundingClientRect();
  let lug = null, arrasta = null; try { lug = JSON.parse(localStorage.getItem(LUG) || 'null'); } catch (e) { }
  const lugar = () => lug && lug.x >= 0 && lug.y >= 0 ? lug : null, volta = document.createElement('button');
  /* x e y guardados de 0 a 1 (do espaço que sobra na tela): o quadro continua no mesmo canto quando a janela muda de tamanho */
  function arruma() {
    const el = document.getElementById('quest'); if (!el || getComputedStyle(el).display === 'none') return; const r0 = real(el); if (!r0.width) return;
    const W = innerWidth, H = innerHeight, w = r0.width, z = zoomHud(), L = lugar(), MIN = 96 * z; let x, y;
    if (L) { x = L.x * (W - w); y = L.y * (H - MIN); } else { x = null; const m = document.getElementById('mapbox'), b = m && real(m); y = b && b.height ? b.bottom + 7 * z : r0.top; }
    const X = x === null ? r0.left : x; let teto = H - 6;
    for (const b of document.querySelectorAll('#tbtns button, #hotbar')) { if (b.classList.contains('hidden')) continue; const o = real(b); if (!o.width || o.right < X + 4 || o.left > X + w - 4 || o.bottom < y) continue; teto = Math.min(teto, o.top - 7 * z); }
    y = Math.max(4, Math.min(y, teto - MIN));
    const S = el.style, t = (y / z).toFixed(1) + 'px', h = Math.max(60, (teto - y) / z).toFixed(1) + 'px', l = x === null ? '' : (x / z).toFixed(1) + 'px';
    if (S.top !== t) S.top = t; if (S.maxHeight !== h) S.maxHeight = h; if (S.left !== l) { S.left = l; S.right = l ? 'auto' : ''; }
    const wb = el.querySelector('.wb'); if (wb) wb.classList.toggle('rola', wb.scrollHeight - wb.clientHeight - wb.scrollTop > 6);   /* tem mais embaixo: a última linha some aos poucos */
  }
  /* toque de verdade: encostou e soltou no mesmo lugar. Arrastar pela barra do título muda o quadro de lugar; arrastar por dentro rola a lista */
  function toque(el, fn) {
    let t = null, x0 = 0, y0 = 0, dx = 0, dy = 0, pego = null;
    el.addEventListener('pointerdown', e => { if (e.button > 0) return; t = e.target; x0 = e.clientX; y0 = e.clientY; pego = e.pointerId; const r = real(el); dx = x0 - r.left; dy = y0 - r.top; arrasta = null; if (t.closest('.wt')) e.preventDefault(); });
    addEventListener('pointermove', e => {
      if (!t || e.pointerId !== pego || (!arrasta && Math.hypot(e.clientX - x0, e.clientY - y0) < 8)) return;
      if (!arrasta) { if (!t.closest('.wt') && !t.dataset.barra) { t = null; return; } arrasta = true; el.classList.add('arrasta'); }
      const r = real(el), W = innerWidth, H = innerHeight, z = zoomHud(), x = Math.max(4, Math.min(W - r.width - 4, e.clientX - dx)), y = Math.max(4, Math.min(H - 96 * z, e.clientY - dy));
      lug = { x: x / Math.max(1, W - r.width), y: y / Math.max(1, H - 96 * z) }; arruma(); posicionar(QUADROS[1]); e.preventDefault();
    }, { passive: false });
    const fim = (e, vale) => { if (!t || e.pointerId !== pego) return; const a = t; t = null; if (arrasta) { arrasta = null; el.classList.remove('arrasta'); try { localStorage.setItem(LUG, JSON.stringify(lug)); } catch (x) { } return; } if (vale) fn({ target: a }); };
    addEventListener('pointerup', e => fim(e, true)); addEventListener('pointercancel', e => fim(e, false));
  }
  function iniciar() {
    for (const q of QUADROS) {
      const b = document.createElement('button'); b.className = 'enc-seta enc-' + q.lado; b.type = 'button'; q.btn = b;
      b.addEventListener('click', e => { e.stopPropagation(); const el = document.getElementById(q.id); if (el) el.classList.remove('grande'); gravar(q.id, !ler(q.id)); if (typeof Audio8 !== 'undefined') Audio8.sfx('click'); aplicar(q); });
      document.body.appendChild(b); aplicar(q);
    }
    volta.className = 'enc-seta enc-volta'; volta.type = 'button'; volta.title = 'Devolver o quadro de missões ao lugar de antes'; volta.style.display = 'none'; volta.innerHTML = '<svg viewBox="0 0 24 24"><path d="M5 9h9a5 5 0 0 1 0 10H8M9 5 5 9l4 4"/></svg>';
    volta.addEventListener('click', e => { e.stopPropagation(); lug = null; try { localStorage.removeItem(LUG); } catch (x) { } if (typeof Audio8 !== 'undefined') Audio8.sfx('click'); arruma(); posicionar(QUADROS[1]); }); document.body.appendChild(volta);
    let n = 0; setInterval(() => { if (!arrasta && ++n % 4 === 0) arruma(); for (const q of QUADROS) posicionar(q); }, 150);
    addEventListener('resize', () => { arruma(); for (const q of QUADROS) posicionar(q); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
  return { aplicar: () => QUADROS.forEach(aplicar), arruma, toque };
})();
