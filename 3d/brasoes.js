// =====================================================================
//  🛡️ Brasões das guildas: 16 escudos desenhados em vetor (nada de emoji; regra do Rone, 05/12).
//  O servidor continua guardando o emoji escolhido; aqui ele vira escudo com moldura dourada e a figura.
//  Brasoes.svg(emoji, largura) para a tela; Brasoes.pinta(contexto, emoji, x, y, largura) para canvas (estandarte).
//  Criado para o jogo, não está no livro.
// =====================================================================
'use strict';
const Brasoes = (() => {
  const ESC = 'M50 3 C62 10 78 12 93 11 C95 45 92 78 50 107 C8 78 5 45 7 11 C22 12 38 10 50 3 Z', DENTRO = 'M50 11 C61 17 74 18.5 86 18 C87 47 84 74 50 98 C16 74 13 47 14 18 C26 18.5 39 17 50 11 Z';
  const estrela = (cx, cy, r, r2 = r * .42) => 'M' + Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r2 : r; return (cx + Math.cos(a) * q).toFixed(1) + ' ' + (cy + Math.sin(a) * q).toFixed(1); }).join(' L') + ' Z';
  const bola = (x, y, r, r2 = r) => `M${x - r} ${y} a${r} ${r2} 0 1 0 ${2 * r} 0 a${r} ${r2} 0 1 0 ${-2 * r} 0 Z`;
  const flor = (n, R, r, cy = 52) => Array.from({ length: n }, (_, i) => { const a = -Math.PI / 2 + i * 2 * Math.PI / n; return bola(+(50 + Math.cos(a) * R).toFixed(1), +(cy + Math.sin(a) * R).toFixed(1), r); }).join(' ');
  /* cada brasão: [cor clara do campo, cor escura, peças]; peça = [caminho, cor, giro] ou [caminho, cor, 0, espessura do traço] */
  const O = 'ouro', P = 'prata', X = 'fundo';
  const B = {
    '🛡️': ['#3f74b8', '#142c58', [['M50 22 L75 30 C75 56 67 71 50 82 C33 71 25 56 25 30 Z', P], ['M31 57 L50 40 L69 57 L69 67 L50 50 L31 67 Z', X], [estrela(50, 34, 6), X]]],
    '⚔️': ['#b8403a', '#4a0f12', [['M47 18 L50 11 L53 18 L53 60 L63 60 L63 65.5 L53 65.5 L53 77 Q53 82 50 82 Q47 82 47 77 L47 65.5 L37 65.5 L37 60 L47 60 Z', P, 42], ['M47 18 L50 11 L53 18 L53 60 L63 60 L63 65.5 L53 65.5 L53 77 Q53 82 50 82 Q47 82 47 77 L47 65.5 L37 65.5 L37 60 L47 60 Z', O, -42]]],
    '🐉': ['#3f8a4a', '#0f3018', [['M17 57 Q19 48 28 47 L38 40 Q42 36 47 37 Q54 28 68 15 Q67 28 59 38 Q69 32 82 29 Q76 41 66 46 L82 48 L70 55 L84 64 L70 66 L77 81 L42 81 Q50 76 48 68 L31 73 L26 67 L41 61 L20 63 Z', O], [bola(44, 48, 3), X], [bola(24.5, 53, 1.7), X]]],
    '🦅': ['#d8a23a', '#6a3a0c', [['M50 21 Q44 19 42 25 L35 28 L42 31 Q43 35 46 37 Q36 40 28 32 Q20 24 14 24 Q14 34 19 40 L13 40 Q16 50 23 52 L18 55 Q25 62 33 60 L29 66 Q38 67 44 60 L44 70 L36 79 L46 76 L50 86 L54 76 L64 79 L56 70 L56 60 Q62 67 71 66 L67 60 Q75 62 82 55 L77 52 Q84 50 87 40 L81 40 Q86 34 86 24 Q80 24 72 32 Q64 40 54 37 Q58 32 57 27 Q55 21 50 21 Z', '#2a1206'], [bola(47, 26, 1.6), O]]],
    '🐺': ['#6f86a4', '#1e2a3e', [['M50 84 L40 75 L29 66 L22 48 L24 17 L40 32 L50 30 L60 32 L76 17 L78 48 L71 66 L60 75 Z', P], ['M29 27 L37 35 L29 42 Z M71 27 L63 35 L71 42 Z', X], ['M31 47 L45 53 L37 57 Z M69 47 L55 53 L63 57 Z', X], ['M50 44 L57 60 L55 72 L45 72 L43 60 Z', '#ffffff'], ['M44 70 L56 70 L50 78 Z', X]]],
    '💀': ['#4a4450', '#0c0a10', [['M50 16 C30 16 20 30 22 46 C23 54 28 58 32 61 L33 72 Q33 77 38 77 L38 71 L43 71 L43 78 L48 78 L48 71 L52 71 L52 78 L57 78 L57 71 L62 71 L62 77 Q67 77 67 72 L68 61 C72 58 77 54 78 46 C80 30 70 16 50 16 Z', P], [bola(38, 46, 7.5, 8.5) + ' ' + bola(62, 46, 7.5, 8.5), X], ['M50 54 L45.5 64 L54.5 64 Z', X]]],
    '🔥': ['#7a1c14', '#22060a', [['M52 13 C58 27 75 35 75 57 C75 75 62 85 50 85 C38 85 25 75 25 58 C25 48 32 42 36 33 C38 41 42 44 45 44 C42 32 46 21 52 13 Z', '#ff8a2a'], ['M50 44 C56 53 63 58 63 68 C63 77 56 81 50 81 C44 81 37 77 37 68 C37 60 46 55 50 44 Z', '#ffe27a']]],
    '🌙': ['#6a4aa8', '#1c0f3c', [['M63 17 A34 34 0 1 0 81 66 A28 28 0 1 1 63 17 Z', P], [estrela(66, 42, 10), O]]],
    '⭐': ['#2f4f9a', '#0c1636', [[estrela(50, 50, 33), O], [estrela(50, 50, 17), '#fff3c8']]],
    '👑': ['#a8243a', '#3c0814', [['M20 68 L15 34 L34 49 L50 22 L66 49 L85 34 L80 68 Z', O], ['M21 72 H79 V81 H21 Z', O], [bola(15, 32, 4.5) + ' ' + bola(50, 20, 4.5) + ' ' + bola(85, 32, 4.5), '#fff0b8'], [bola(35, 76.5, 2.6) + ' ' + bola(50, 76.5, 2.6) + ' ' + bola(65, 76.5, 2.6), '#d8304a']]],
    '🌹': ['#3f7048', '#10281a', [['M50 80 L44 90 L56 90 Z M20 40 L10 34 L14 50 Z M80 40 L90 34 L86 50 Z', '#8fd070'], [flor(5, 18, 13.5), '#d8344e'], [flor(5, 9, 8), '#f0647a'], [bola(50, 52, 6), O]]],
    '🕷️': ['#5a3a72', '#180a26', [['M43 45 Q28 36 19 21 M41 52 Q24 48 13 40 M41 60 Q25 64 16 77 M44 67 Q34 75 32 89 M57 45 Q72 36 81 21 M59 52 Q76 48 87 40 M59 60 Q75 64 84 77 M56 67 Q66 75 68 89', P, 0, 4.2], [bola(50, 61, 11.5, 14), P], [bola(50, 41, 8), P], ['M50 52 L55 60 L50 65 L55 71 L50 75 L45 71 L50 65 L45 60 Z', '#d8304a'], [bola(47, 39, 1.8) + ' ' + bola(53, 39, 1.8), '#d8304a']]],
    '🦇': ['#8a5a2a', '#241006', [['M50 35 L45 25 L42 36 Q30 22 10 27 Q18 35 16 47 Q26 43 32 53 Q40 49 46 59 L50 73 L54 59 Q60 49 68 53 Q74 43 84 47 Q82 35 90 27 Q70 22 58 36 L55 25 Z', '#180c10'], [bola(46.5, 40, 1.9) + ' ' + bola(53.5, 40, 1.9), '#ff5a3a']]],
    '🗡️': ['#2f8a8a', '#0a2c30', [['M50 90 L42.5 75 L42.5 42 L57.5 42 L57.5 75 Z', P], ['M50 86 L50 44', X, 0, 2], ['M27 31 Q50 40 73 31 L73 38 Q50 47 27 38 Z', O], ['M46 16 H54 V35 H46 Z', '#5a2c14'], [bola(50, 14, 5.5), O]]],
    '🏹': ['#5a8a34', '#16280a', [['M36 14 Q80 50 36 86', O, 0, 6], ['M36 14 L36 86', P, 0, 1.8], ['M17 50 L78 50', P, 0, 3.6], ['M76 41 L92 50 L76 59 Z', P], ['M12 42 L25 50 L12 58 L17 50 Z', '#d8304a']]],
    '🔱': ['#2f7ab0', '#08243e', [['M46.5 90 V46 H31 Q21 41 21 19 L30 28 Q31 35 37 37 H46.5 V23 L41 27 L50 10 L59 27 L53.5 23 V37 H63 Q69 35 70 28 L79 19 Q79 41 69 46 H53.5 V90 Z', O]]],
  };
  const TINTA = { ouro: ['#fff0b0', '#c8861c'], prata: ['#ffffff', '#a9b4c4'] };
  const norm = e => String(e || '').replace(/\uFE0F/g, ''), CH = Object.fromEntries(Object.keys(B).map(k => [norm(k), k])), tem = e => CH[norm(e)];
  const seguro = t => String(t || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  /* sempre o MESMO texto para o mesmo brasão (a janela da guilda só se refaz quando o texto muda) e cada um numa imagem própria */
  const PRONTO = {};
  function svg(e, w = 24) {
    const k = tem(e); if (!k) return seguro(e); const u = PRONTO[k] || (PRONTO[k] = 'data:image/svg+xml,' + encodeURIComponent(desenho(k)));
    return `<img class="brasao" width="${w}" height="${Math.round(w * 1.1)}" src="${u}" alt="">`;
  }
  function desenho(k) {
    const [c1, c2, pc] = B[k], id = 'b', cor = c => c === X ? c2 : TINTA[c] ? `url(#${id}${c[0]})` : c;
    return `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="220" viewBox="0 0 100 110"><defs><radialGradient id="${id}f" cx=".42" cy=".3" r=".85"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></radialGradient>${Object.entries(TINTA).map(([t, [a, b]]) => `<linearGradient id="${id}${t[0]}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`).join('')}</defs>
      <path d="${ESC}" fill="url(#${id}o)" stroke="#2a1606" stroke-width="3"/><path d="${DENTRO}" fill="url(#${id}f)" stroke="#5a3208" stroke-width="2"/>
      <g transform="translate(50 50) scale(.8) translate(-50 -48)">${pc.map(([d, c, g, t]) => t ? `<path d="${d}" fill="none" stroke="#160a04" stroke-width="${t + 3}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${cor(c)}" stroke-width="${t}" stroke-linecap="round"/>` : `<path d="${d}" fill="${cor(c)}" stroke="#160a04" stroke-width="${c === X ? 0 : 2.4}" stroke-linejoin="round" paint-order="stroke"${g ? ` transform="rotate(${g} 50 48)"` : ''}/>`).join('')}</g></svg>`;
  }
  /* no canvas (estandarte do castelo): x, y = canto de cima, à esquerda */
  function pinta(g, e, x, y, w) {
    const k = tem(e); if (!k || typeof Path2D === 'undefined') { g.fillText(e || '', x + w / 2, y + w); return; } const [c1, c2, pc] = B[k], s = w / 100; g.save(); g.translate(x, y); g.scale(s, s);
    const lin = ([a, b]) => { const q = g.createLinearGradient(0, 10, 0, 90); q.addColorStop(0, a); q.addColorStop(1, b); return q; }, cor = c => c === X ? c2 : TINTA[c] ? lin(TINTA[c]) : c, fd = g.createRadialGradient(42, 33, 4, 50, 50, 80); fd.addColorStop(0, c1); fd.addColorStop(1, c2);
    const f = (d, c, l, lw) => { const p = new Path2D(d); if (lw) { g.lineWidth = lw; g.strokeStyle = l; g.lineJoin = 'round'; g.stroke(p); } g.fillStyle = c; g.fill(p); }; f(ESC, lin(TINTA.ouro), '#2a1606', 4); f(DENTRO, fd, '#5a3208', 3); g.translate(50, 50); g.scale(.8, .8); g.translate(-50, -48);
    for (const [d, c, r, t] of pc) { g.save(); if (r) { g.translate(50, 48); g.rotate(r * Math.PI / 180); g.translate(-50, -48); } if (t) { const p = new Path2D(d); g.lineCap = 'round'; g.lineWidth = t + 3; g.strokeStyle = '#160a04'; g.stroke(p); g.lineWidth = t; g.strokeStyle = cor(c); g.stroke(p); } else f(d, cor(c), '#160a04', c === X ? 0 : 3); g.restore(); }
    g.restore();
  }
  return { svg, pinta, tem, lista: Object.keys(B) };
})();
