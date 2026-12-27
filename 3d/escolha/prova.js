// Só para conferir a tela num navegador, sem conta: escolha/index.html#prova=Nome:heroi:nivel:fase:chapeu,Nome2:...
// (vazio = conta nova). Várias telas de uma vez: escolha/prova.html.
// Faz o papel do jogo (ponte.js), não fala com o servidor e não grava nada.
'use strict';
window.PROVA = (() => {
  if (/toque/.test(location.search)) { const m0 = window.matchMedia.bind(window); window.matchMedia = q => /pointer: coarse/.test(q) ? { matches: true, addEventListener() { }, addListener() { } } : m0(q); }   /* faz de conta que é um celular */
  const L = decodeURIComponent(location.hash.replace(/^#prova=?/, '')).split(',').map((t, i) => { const [nome, cls, lv, fase, chapeu] = t.split(':'); return nome ? { i, nome, cls: cls || 'kravenox', lv: +lv || 1, fase: +fase || 0, chapeu: chapeu || null } : null; }), v = [L[0] || null, L[1] || null, L[2] || null], espera = ms => new Promise(f => setTimeout(f, ms));
  let api = null; const abre = m => api.abre({ modo: m, conta: 'prova', aviso: '', versao: 'prova', vagas: v, area: null });
  return { V: 1, leve: /leve/.test(location.search), chegou(a) { api = a; abre(v.some(Boolean) ? 'entrar' : 'criar'); }, pronta() { }, falhou(m) { document.getElementById('eTexto').textContent = 'Falhou: ' + m; }, digitando() { }, musica() { }, volume() { }, clique() { }, volta() { document.title = 'voltou'; }, sair() { document.title = 'saiu da conta'; }, jogos() { }, async nome(n) { await espera(500); return n === 'Usado' ? 'Esse nome já existe no Reino.' : true; }, async apaga(i) { await espera(400); v[i] = null; return v; }, async entra(i) { await espera(900); document.title = 'entrou ' + v[i].nome; api.fim(); }, async comeca(c, n) { await espera(900); document.title = 'criou ' + n; api.fim(); } };
})();
