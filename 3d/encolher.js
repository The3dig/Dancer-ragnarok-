// Setas para encolher os quadros da tela (o de mensagens, à esquerda, e o de missões, à direita).
// Tocou na seta: o quadro some e fica só a seta; tocou de novo: ele volta. O jogo lembra a escolha.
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
    b.style.display = ''; b.style.top = top + 'px'; b.style.left = left + 'px';
  }
  function iniciar() {
    for (const q of QUADROS) {
      const b = document.createElement('button'); b.className = 'enc-seta enc-' + q.lado; b.type = 'button'; q.btn = b;
      b.addEventListener('click', e => { e.stopPropagation(); const el = document.getElementById(q.id); if (el) el.classList.remove('grande'); gravar(q.id, !ler(q.id)); if (typeof Audio8 !== 'undefined') Audio8.sfx('click'); aplicar(q); });
      document.body.appendChild(b); aplicar(q);
    }
    setInterval(() => { for (const q of QUADROS) posicionar(q); }, 150);
    addEventListener('resize', () => { for (const q of QUADROS) posicionar(q); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
  return { aplicar: () => QUADROS.forEach(aplicar) };
})();
