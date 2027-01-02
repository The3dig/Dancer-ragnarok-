// =====================================================================
//  🗺️ Minimapa e fotos dos mapas (o Rone, 25/12: "a outra coisa pra revisar é o mapa e mini mapa também").
//  Cada mapa foi fotografado de cima dentro do próprio jogo (scripts/mapas_de_cima.js e .py → arte/mapas/<mapa>.webp).
//   - Mapas.mini()                    o minimapa: você no meio, o lugar de verdade em volta; em lugar fechado, a planta do andar
//   - Mapas.foto(nome)                a foto (null enquanto não chegou); 'reino', 'praia'..., 'c_solmira' (cidade ampliada)
//   - Mapas.fundo(g, W, H, reg, M, A, cidade)   pinta o pedaço A do mapa num desenho (mapa grande); false = sem foto
//   - Mapas.icone(g, nome, x, y, r, cor)        um ícone pintado dentro de uma bolinha com aro
//  A planta dos andares vem da grade do 🧭 Caminho (a mesma por onde o AUTO anda): o que aparece livre é livre mesmo.
// =====================================================================
'use strict';
const Mapas = (() => {
  const N = 240, M2 = N / 2, base = () => (window.GAME_BASE || '') + 'arte/', folha = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  mm.width = mm.height = N;
  const FUNDO = { reino: '#5d7a2c', praia: '#2f7fa0', valdora: '#4e3d34', floresta: '#38312c', vale: '#454048', cidade: '#120c22', memorias: '#082a34' };

  // ---------------- fotos: chegam quando são usadas; ficam no máximo três mapas e duas cidades na memória
  const F = {};
  const terra = id => typeof Terras !== 'undefined' && !!Terras.POR[id];
  function foto(id) {
    let f = F[id]; const tc = id.startsWith('c_t') && typeof Terras !== 'undefined' ? Terras.cidadeDe(id.slice(2)) : null, tl = terra(id) ? Terras.FI.indexOf(Terras.POR[id]) : -1, arqT = tc ? 'paginas/c' + String(tc.i + 1).padStart(2, '0') : tl >= 0 ? 'paginas/m' + String(tl + 1).padStart(2, '0') : '';   /* as Terras: foto de cima tirada do jogo (scripts/mapas/terras.js) */
    if (!f) {
      f = F[id] = { im: new Image(), ok: false, uso: 0 }; f.im.decoding = 'async'; f.im.onload = () => { f.ok = true; }; f.im.onerror = () => { f.erro = true; setTimeout(() => { if (F[id] === f) delete F[id]; }, 20000); }; f.im.src = base() + (arqT || 'mapas/' + id) + '.webp';
      const cid = id.startsWith('c_'), L = Object.entries(F).filter(q => q[0].startsWith('c_') === cid && q[0] !== id).sort((a, b) => a[1].uso - b[1].uso); while (L.length >= (cid ? 2 : 3)) { const [k, v] = L.shift(); v.im.onload = v.im.onerror = null; v.im.src = ''; delete F[k]; }
    }
    f.uso = performance.now(); return f.ok ? f.im : tl >= 0 ? Terras.foto(id) : null;   /* enquanto não chega, a desenhada pelas contas do chão */
  }
  /* 31/12: o mapa grande usa o desenho novo (miniaturas do próprio jogo, scripts/mapas); o minimapa continua com a foto de cima. Para voltar um deles à arte antiga, é só tirar o nome daqui: os arquivos antigos continuam em arte/mapas */
  const PINTADO = { mundo: 'mundo2', vale: 'vale_g', reino: 'reino_g', floresta: 'floresta_g', valdora: 'valdora_g', praia: 'praia_g' }, grande = id => PINTADO[id] || id;
  /* desenha o pedaço [x0, z0, w, h] (em metros) da foto que cobre [m0x, m0z, mw, mh] no retângulo [dx, dy, dw, dh]; o que cai fora da foto fica com a cor do fundo */
  function pedaco(g, im, C, x0, z0, w, h, dx, dy, dw, dh) {
    const a = Math.max(x0, C[0]), b = Math.max(z0, C[1]), c = Math.min(x0 + w, C[0] + C[2]), d = Math.min(z0 + h, C[1] + C[3]); if (c <= a || d <= b) return;
    const ex = im.naturalWidth / C[2], ez = im.naturalHeight / C[3], kx = dw / w, kz = dh / h; g.drawImage(im, (a - C[0]) * ex, (b - C[1]) * ez, (c - a) * ex, (d - b) * ez, dx + (a - x0) * kx, dy + (b - z0) * kz, (c - a) * kx, (d - b) * kz);
  }
  function fundo(g, W, H, reg, M, A, cidade) {
    const im = foto(cidade ? reg : grande(reg)), c = cidade && foto('c_' + cidade.z); if (!im && !c) return false; g.fillStyle = FUNDO[reg] || '#1a1424'; g.fillRect(0, 0, W, H); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    if (im) pedaco(g, im, [M.x0, M.z0, M.w, M.h], A.x0, A.z0, A.w, A.h, 0, 0, W, H); if (c) pedaco(g, c, [cidade.c.x - cidade.R * 1.6, cidade.c.z - cidade.R, cidade.R * 3.2, cidade.R * 2], A.x0, A.z0, A.w, A.h, 0, 0, W, H); return cidade ? (c ? 2 : 1) : 2;
  }

  // ---------------- ícones
  const IM = {}; const img = a => { let i = IM[a]; if (!i) { i = IM[a] = new Image(); i.decoding = 'async'; i.onerror = () => setTimeout(() => { delete IM[a]; }, 4000); i.src = base() + a + '.webp'; } return i.complete && i.naturalWidth ? i : null; };
  function icone(g, a, x, y, r, cor = '#f2c86a') { const i = img(a); g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = '#1a1226'; g.fill(); if (i) { g.clip(); g.drawImage(i, x - r, y - r, r * 2, r * 2); } g.restore(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.lineWidth = Math.max(1.6, r * .3); g.strokeStyle = '#120a1c'; g.stroke(); g.lineWidth = Math.max(1, r * .17); g.strokeStyle = cor; g.stroke(); }
  function selo(g, x, y, r, txt, cor, letra) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = cor; g.fill(); g.lineWidth = r * .28; g.strokeStyle = '#120a1c'; g.stroke(); g.fillStyle = letra; g.font = `900 ${Math.round(r * 1.6)}px Nunito, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, x, y + r * .08); g.textBaseline = 'alphabetic'; }
  /* passagem para outro mapa: um redemoinho azul */
  function portal(g, x, y, r) { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, '#fff'); q.addColorStop(.35, '#9adcff'); q.addColorStop(1, '#2a5ad8'); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = q; g.fill(); g.lineWidth = r * .3; g.strokeStyle = '#0c1430'; g.stroke(); g.lineWidth = r * .16; g.strokeStyle = '#fff'; g.beginPath(); for (let i = 0; i <= 20; i++) { const a = i * .42 + 1, d = r * .82 * i / 20; g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * d, y + Math.sin(a) * d); } g.stroke(); }
  function estrela(g, x, y, r) { g.beginPath(); for (let k = 0; k < 10; k++) { const q = k % 2 ? r * .45 : r, a = k * Math.PI / 5 - Math.PI / 2; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.lineWidth = r * .4; g.lineJoin = 'round'; g.strokeStyle = '#2a1400'; g.stroke(); g.fillStyle = '#ffd23c'; g.fill(); }
  function seta(g, x, y, ang, r, cor) { g.save(); g.translate(x, y); g.rotate(ang); g.beginPath(); g.moveTo(r, 0); g.lineTo(-r * .7, -r * .8); g.lineTo(-r * .3, 0); g.lineTo(-r * .7, r * .8); g.closePath(); g.lineWidth = r * .36; g.lineJoin = 'round'; g.strokeStyle = '#120a1c'; g.stroke(); g.fillStyle = cor; g.fill(); g.restore(); }
  /* o herói: para onde a câmera olha (o clarão) e para onde ele está virado (a seta) */
  function eu(g, x, y, r) {
    const a = Math.atan2(P.z - camera.position.z, P.x - camera.position.x), q = g.createRadialGradient(x, y, r * .5, x, y, r * 4.6); q.addColorStop(0, 'rgba(255,255,255,.5)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.beginPath(); g.moveTo(x, y); g.arc(x, y, r * 4.6, a - .52, a + .52); g.closePath(); g.fill();
    g.save(); g.translate(x, y); g.rotate(Math.PI - P.face); g.beginPath(); g.moveTo(0, -r * 1.15); g.lineTo(r * .86, r * .9); g.lineTo(0, r * .45); g.lineTo(-r * .86, r * .9); g.closePath(); g.lineJoin = 'round'; g.lineWidth = r * .5; g.strokeStyle = '#1a0a24'; g.stroke(); g.lineWidth = r * .2; g.strokeStyle = '#ff5aa8'; g.stroke(); g.fillStyle = '#fff'; g.fill(); g.restore();
  }

  // ---------------- a moldura: sombra por dentro, aro de ouro e o norte
  let MOL = null; function moldura() {
    if (MOL) return MOL; const c = MOL = folha(N), x = c.getContext('2d'); let q = x.createRadialGradient(M2, M2, N * .33, M2, M2, N * .5); q.addColorStop(0, 'rgba(12,6,20,0)'); q.addColorStop(.75, 'rgba(12,6,20,.32)'); q.addColorStop(1, 'rgba(12,6,20,.8)'); x.fillStyle = q; x.fillRect(0, 0, N, N);
    const aro = (r, l, cor) => { x.beginPath(); x.arc(M2, M2, r, 0, TAU); x.lineWidth = l; x.strokeStyle = cor; x.stroke(); }; q = x.createLinearGradient(0, 0, N, N); q.addColorStop(0, '#ffe9a8'); q.addColorStop(.35, '#c98f34'); q.addColorStop(.6, '#8a5a1c'); q.addColorStop(1, '#f2c86a'); aro(M2 - 5, 11, '#1c1208'); aro(M2 - 5, 6.5, q); aro(M2 - 8.6, 1.2, 'rgba(255,240,190,.7)');
    for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; x.save(); x.translate(M2 + Math.sin(a) * (M2 - 6), M2 - Math.cos(a) * (M2 - 6)); x.rotate(a); x.beginPath(); const r = k % 2 ? 3.4 : 6; x.moveTo(0, -r); x.lineTo(r * .8, 0); x.lineTo(0, r); x.lineTo(-r * .8, 0); x.closePath(); x.fillStyle = '#fff0c0'; x.fill(); x.lineWidth = 1.4; x.strokeStyle = '#3a2208'; x.stroke(); x.restore(); }
    x.beginPath(); x.arc(M2, 15, 13, 0, TAU); x.fillStyle = '#241608'; x.fill(); x.lineWidth = 2.5; x.strokeStyle = '#f2c86a'; x.stroke(); x.font = '900 19px Cinzel, Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#ffe6a0'; x.fillText('N', M2, 16.5); return c;
  }

  // ---------------- lugares fechados: a planta vem da grade do Caminho
  const COR = { torre: ['#40305a', '#a48ed8'], topo: ['#3a3f66', '#c8d4ff'], abismo: ['#4a261c', '#e07e4c'], abfundo: ['#4a1a1c', '#ff6a50'], eco: ['#1f4a50', '#7ad6dc'], minas: ['#503823', '#e8a45c'], cripta: ['#2c2860', '#ada0f6'], arena: ['#64502f', '#ecc878'], castelo: ['#523e2a', '#e2b866'], forte: ['#40435a', '#b8c0e2'], casa: ['#644a30', '#f0cc90'] };
  let PL = null; function planta(cor) {
    if (typeof Caminho === 'undefined' || !Caminho.regiao) return null; const R = Caminho.regiao(P.x, P.z); if (!R) return null; const t = performance.now(), ch = R.k + cor[0]; if (PL && PL.ch === ch && t - PL.t < (R.feito ? 2500 : 350)) return PL;
    const e = Math.max(2, Math.min(7, Math.floor(640 / R.W))), c = PL ? PL.c : folha(4), x = c.getContext('2d'), W = R.W, H = R.H, L = R.L; if (c.width !== W * e || c.height !== H * e) { c.width = W * e; c.height = H * e; } else x.clearRect(0, 0, c.width, c.height);
    const li = (i, j) => i >= 0 && j >= 0 && i < W && j < H && L[j * W + i] > 0; x.fillStyle = cor[0]; for (let j = 0; j < H; j++) { let a = -1; for (let i = 0; i <= W; i++) { const v = li(i, j); if (v && a < 0) a = i; else if (!v && a >= 0) { x.fillRect(a * e - .5, j * e - .5, (i - a) * e + 1, e + 1); a = -1; } } }
    x.strokeStyle = cor[1]; x.lineWidth = Math.max(1.5, e * .45); x.lineCap = 'round'; x.beginPath(); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (li(i, j)) { if (!li(i - 1, j)) { x.moveTo(i * e, j * e); x.lineTo(i * e, j * e + e); } if (!li(i + 1, j)) { x.moveTo(i * e + e, j * e); x.lineTo(i * e + e, j * e + e); } if (!li(i, j - 1)) { x.moveTo(i * e, j * e); x.lineTo(i * e + e, j * e); } if (!li(i, j + 1)) { x.moveTo(i * e, j * e + e); x.lineTo(i * e + e, j * e + e); } } x.stroke();
    return PL = { c, ch, t, e, x0: R.x0, z0: R.z0, w: W, h: H };
  }
  /* as masmorras têm o seu próprio desenho, feito para 180 x 108 pontos: aqui ele sai na medida nova, com letras que dão para ler */
  const V = folha(400, 240), vg = V.getContext('2d'); let textos = [], semFundo = false; Object.defineProperty(vg, 'canvas', { value: { width: 180, height: 108 } });
  const guarda = t => { t = String(t).replace(/^[^\p{L}\p{N}]+/u, '').trim(); if (t) textos.push(t); }, rect0 = vg.fillRect.bind(vg); vg.fillText = guarda; vg.fillRect = (x, y, w, h) => { if (semFundo && x === 0 && y === 0 && w >= 180) return; rect0(x, y, w, h); };
  const espia = new Proxy({}, { get: (_, k) => k === 'canvas' ? { width: 180, height: 108 } : k === 'fillText' ? guarda : k === 'measureText' ? () => ({ width: 10 }) : String(k).startsWith('create') ? () => ({ addColorStop() { } }) : () => { }, set: () => true });
  function legenda(g, L) { L = L.slice(0, 2); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; L.forEach((t, i) => { const y = N - 34 - (L.length - 1 - i) * 25, fs = L.length > 1 && i ? 20 : 23; g.font = `900 ${fs}px Nunito, sans-serif`; const w = Math.min(N * .78, g.measureText(t).width); g.lineWidth = 7; g.strokeStyle = 'rgba(14,6,22,.88)'; g.strokeText(t, M2, y, N * .78); g.fillStyle = i ? '#e6d8f8' : '#ffe2a0'; g.fillText(t, M2, y, N * .78); }); g.textBaseline = 'alphabetic'; }
  function dentro(g, zn) {
    const MA = typeof MASMORRAS !== 'undefined' && MASMORRAS[zn], f = floorAt(P.x, P.z), cor = COR[zn] || (MA && MA.C && MA.C.css ? ['#2c2440', MA.C.css] : COR.torre); textos = []; g.fillStyle = '#0e0916'; g.fillRect(0, 0, N, N); if (!f) return;
    if (f.lim) { limiar(g); return; }
    if (MA && !COR[zn]) {   /* Catacumbas, Capítulos, Fendas e jogos: o desenho deles */
      vg.setTransform(400 / 180, 0, 0, 240 / 108, 0, 0); vg.clearRect(0, 0, 180, 108); semFundo = false; let r = 0; const usa = MA.C && /^(cap|c[a-z]+|f[a-z]+)$/.test(zn) && zn !== 'cata' && !/^j/.test(zn); if (usa) { const pl = planta(cor); if (pl) { r = MA.C.r || f.r; const s = N / (2 * f.r + 6); g.drawImage(pl.c, M2 + (pl.x0 - f.x) * s, M2 + (pl.z0 - f.z) * s, pl.w * s, pl.h * s); semFundo = true; } }
      MA.minimap(vg); g.drawImage(V, 80, 0, 240, 240, 0, 0, N, N); legenda(g, textos.filter(t => !/^Cap\. /.test(t) && t !== (MA.C && MA.C.curto) && t !== (MA.C && MA.C.nome))); return;
    }
    const grande = f.r > 36, k = grande ? M2 / 30 : (M2 - 14) / (f.r + .5), cx = grande ? P.x : f.x, cz = grande ? P.z : f.z, X = x => M2 + (x - cx) * k, Z = z => M2 + (z - cz) * k, pl = planta(cor); if (pl) { g.imageSmoothingEnabled = true; g.drawImage(pl.c, X(pl.x0), Z(pl.z0), pl.w * k, pl.h * k); }
    const pul = .5 + .5 * Math.sin(time * 4); if (!f.casa && !f.mina && !f.templo) for (const [tp, ok, c, t] of [['sobe', f.ab || f.i < TOP, '#7dff8a', '▲'], ['desce', !f.fundo, '#ffb060', '▼']]) if (ok) { const q = pontoRampa(f, tp, .04), x = X(q.x), y = Z(q.z); g.beginPath(); g.arc(x, y, 15 + pul * 6, 0, TAU); g.globalAlpha = .55 - pul * .4; g.lineWidth = 4; g.strokeStyle = c; g.stroke(); g.globalAlpha = 1; selo(g, x, y, 11.5, t, c, '#120a1c'); }
    for (const n of NPCS) if (!n.hidden && Math.hypot(n.x - f.x, n.z - f.z) < f.r) { g.beginPath(); g.arc(X(n.x), Z(n.z), 6, 0, TAU); g.fillStyle = '#ffcf40'; g.fill(); g.lineWidth = 2; g.strokeStyle = '#120a1c'; g.stroke(); }
    bichos(g, X, Z, f.r * k + 4, f); gente(g, X, Z, cx, cz, k); const qt = questTarget(); if (qt && inTower(qt.z)) estrela(g, X(qt.x), Z(qt.z), 10); eu(g, X(P.x), Z(P.z), 11);
    if (MA) MA.minimap(espia); else if (zn !== 'casa') Tower.minimap(espia); legenda(g, textos.slice(1).filter(t => !/^vitórias$|^monstros Nv|^pontos hoje: (0|undefined)$/.test(t)));
  }

  /* o Limiar: a ilha vista de cima, com o brasão de cada masmorra na porta dela */
  let raioL = 62; function limiar(g) {
    const L = Catacumba.LIM, im = foto('limiar'), k = M2 / raioL, X = x => M2 + (x - P.x) * k, Z = z => M2 + (z - P.z) * k; g.fillStyle = '#120a22'; g.fillRect(0, 0, N, N); g.imageSmoothingEnabled = true; if (im) pedaco(g, im, [L.x - 185, L.z - 155, 345, 590], P.x - raioL, P.z - raioL, raioL * 2, raioL * 2, 0, 0, N, N);
    if (typeof Central !== 'undefined' && Central && Central.DG) for (const d of Central.DG) { const a = X(L.x + d.x), b = Z(L.z + d.z); if (Math.hypot(a - M2, b - M2) < M2 - 4) icone(g, 'ui/selo_dg_' + d.id, a, b, 15, d.css || '#f2c86a'); }
    for (const n of NPCS) if (!n.hidden && Math.abs(n.x - L.x) < 160 && n.z > L.z - 160 && n.z < L.z + 440) { const a = X(n.x), b = Z(n.z); if (Math.hypot(a - M2, b - M2) > M2 - 6) continue; g.beginPath(); g.arc(a, b, 5, 0, TAU); g.fillStyle = '#ffcf40'; g.fill(); g.lineWidth = 2; g.strokeStyle = '#120a1c'; g.stroke(); }
    bichos(g, X, Z, M2); gente(g, X, Z, P.x, P.z, k); const qt = questTarget(); if (qt && inTower(qt.z)) { const x = X(qt.x), y = Z(qt.z), d = Math.hypot(x - M2, y - M2), a = Math.atan2(y - M2, x - M2), lim = M2 - 20; if (d < lim) estrela(g, x, y, 13); else seta(g, M2 + Math.cos(a) * (lim + 2), M2 + Math.sin(a) * (lim + 2), a, 13, '#ffd23c'); } eu(g, M2, M2, 12);
  }

  // ---------------- ao ar livre
  let PT = null; const portais = () => PT || (PT = PORTAS().map(q => [q.x, q.z]).concat([[Tower.door.x, Tower.door.z], [LAIR.x, LAIR.z]]));
  function bichos(g, X, Z, raio, f) {
    g.lineWidth = 1.6; g.strokeStyle = 'rgba(40,0,8,.9)'; for (const m of mobs) { if (m.dead || m.d.alfa || (f && Math.hypot(m.x - f.x, m.z - f.z) > f.r)) continue; const x = X(m.x), y = Z(m.z); if (Math.hypot(x - M2, y - M2) > raio) continue; if (m.d.boss) { icone(g, 'ui/ic_caveira', x, y, 12, '#ff4040'); continue; } g.beginPath(); g.arc(x, y, m.d.mini ? 6 : 3.8, 0, TAU); g.fillStyle = m.d.mini ? '#ffb020' : '#ff4a4a'; g.fill(); g.stroke(); g.strokeStyle = 'rgba(40,0,8,.9)'; g.lineWidth = 1.6; }
  }
  function gente(g, X, Z, cx, cz, k) {
    if (typeof Net === 'undefined' || !Net.peers) return; const lim = M2 - 20; for (const r of Net.peers()) { const gr = r.s && r.s.gp && r.s.gp === P.grupo, x = X(r.x), y = Z(r.z), d = Math.hypot(x - M2, y - M2); if (d > lim) { if (gr && d < N * 6) { const a = Math.atan2(y - M2, x - M2); seta(g, M2 + Math.cos(a) * (lim - 2), M2 + Math.sin(a) * (lim - 2), a, 9, '#7dff6a'); } continue; } g.beginPath(); g.arc(x, y, gr ? 7 : 4.4, 0, TAU); g.fillStyle = gr ? '#7dff6a' : '#7ac4ff'; g.fill(); g.lineWidth = 2; g.strokeStyle = '#0c1430'; g.stroke(); }
  }
  let raioV = 46;
  function fora(g, zn) {
    const M = curMap(), id = mapaDe(P.x, P.z), im = foto(id), alvo = ZONA_CIDADE.has(zn) ? 36 : 48; raioV += (alvo - raioV) * .12; const k = M2 / raioV, X = x => M2 + (x - P.x) * k, Z = z => M2 + (z - P.z) * k; g.fillStyle = FUNDO[id] || '#1a1424'; g.fillRect(0, 0, N, N); g.imageSmoothingEnabled = true;
    if (im) pedaco(g, im, [M.x0, M.z0, M.w, M.h], P.x - raioV, P.z - raioV, raioV * 2, raioV * 2, 0, 0, N, N);
    const qt = questTarget(), lim = M2 - 20; let fim = null;
    if (qt) {   /* o caminho que o AUTO vai fazer (ou a direção) e o destino */
      const R = AUTO.on && AUTO.rota && AUTO.rota.pts && AUTO.rota.pts.length ? AUTO.rota.pts : null, x = X(qt.x), y = Z(qt.z), d = Math.hypot(x - M2, y - M2), a = Math.atan2(y - M2, x - M2); g.save(); g.beginPath(); g.moveTo(M2, M2); if (R) for (const q of R.slice(0, 60)) g.lineTo(X(q.x), Z(q.z)); else g.lineTo(M2 + Math.cos(a) * Math.min(d, lim), M2 + Math.sin(a) * Math.min(d, lim)); g.lineJoin = 'round'; g.lineCap = 'round'; g.setLineDash([9, 9]); g.lineWidth = 6; g.strokeStyle = 'rgba(40,20,0,.55)'; g.stroke(); g.lineWidth = 3.4; g.strokeStyle = '#ffdc5a'; g.stroke(); g.restore(); fim = [x, y, d, a];
    }
    for (const [x, z] of portais()) { const a = X(x), b = Z(z); if (Math.hypot(a - M2, b - M2) < M2) portal(g, a, b, 9); }
    if (typeof Kvx !== 'undefined' && Kvx.active) { const a = X(TOWER.x), b = Z(TOWER.z); if (Math.hypot(a - M2, b - M2) < M2) icone(g, 'ui/ic_caveira', a, b, 13, '#ff4040'); }
    bichos(g, X, Z, M2);
    /* ⭐ os alfas vivos: o lobo dourado; o que o aviso está mostrando aparece na beirada quando fica fora do círculo */
    if (typeof Alfas !== 'undefined') for (const q of Alfas.noMapa(id)) { const x = X(q.x), y = Z(q.z), d = Math.hypot(x - M2, y - M2), cor = q.ok ? '#ffc83a' : '#ff6a4a'; if (d < M2 - 16) icone(g, 'ui/ic_lobo', x, y, 13, cor); else if (q.t === Alfas.alvo) { const a = Math.atan2(y - M2, x - M2), u = M2 + Math.cos(a) * (M2 - 32), w = M2 + Math.sin(a) * (M2 - 32); seta(g, M2 + Math.cos(a) * (M2 - 13), M2 + Math.sin(a) * (M2 - 13), a, 9, cor); icone(g, 'ui/ic_lobo', u, w, 13, cor); } }
    const leva = []; for (const n of NPCS) { if (n.hidden) continue; const x = X(n.x), y = Z(n.z), T0 = typeof Placas !== 'undefined' && Placas.tipo ? Placas.tipo(n) : null; if (T0 && Placas.leva(n)) { if (Math.hypot(n.x - P.x, n.z - P.z) < 130) leva.push([n, x, y, T0]); continue; } if (Math.hypot(x - M2, y - M2) > M2 - 6) continue; const mk = n.markK || '', nova = mk.startsWith('!'), pronta = mk.startsWith('?') && !mk.endsWith('#7a7a88'); if (nova || pronta) selo(g, x, y, 10.5, nova ? '!' : '?', nova ? '#ffd23c' : '#5ab0ff', '#1a0c02'); else { const T = T0; if (T) icone(g, T[1], x, y, Placas.curto(n) ? 13 : 9.5, T[2]); else { g.beginPath(); g.arc(x, y, 4.6, 0, TAU); g.fillStyle = '#ffcf40'; g.fill(); g.lineWidth = 2; g.strokeStyle = '#120a1c'; g.stroke(); } } }
    /* 31/12: quem leva a outra cidade ou ao Limiar aparece grande e, quando está fora do círculo, fica na beirada, do lado em que está */
    for (const [n, x, y, T] of leva) { const d = Math.hypot(x - M2, y - M2), a = Math.atan2(y - M2, x - M2), longe = d > M2 - 30, u = longe ? M2 + Math.cos(a) * (M2 - 32) : x, w = longe ? M2 + Math.sin(a) * (M2 - 32) : y; if (longe) seta(g, M2 + Math.cos(a) * (M2 - 11), M2 + Math.sin(a) * (M2 - 11), a, 10, T[2]); g.beginPath(); g.arc(u, w, 22, 0, TAU); g.fillStyle = T[2] + '66'; g.fill(); icone(g, T[1], u, w, 17, T[2]); const mk = n.markK || ''; if (mk.startsWith('!') || (mk.startsWith('?') && !mk.endsWith('#7a7a88'))) selo(g, u + 13, w - 13, 8, mk[0], mk[0] === '!' ? '#ffd23c' : '#5ab0ff', '#1a0c02'); }
    gente(g, X, Z, P.x, P.z, k); if (fim) { if (fim[2] < lim) estrela(g, fim[0], fim[1], 13); else seta(g, M2 + Math.cos(fim[3]) * (lim + 2), M2 + Math.sin(fim[3]) * (lim + 2), fim[3], 13, '#ffd23c'); } eu(g, M2, M2, 12);
  }
  const cidade = z => ZONA_CIDADE.has(z);
  const ZONA_CIDADE = new Set(['solmira', 'kharum', 'cidadela', 'sitio', 'acampamento', 'praia', 'clareira', 'vigilia', 'refugio', 'margem']);

  /* oito vezes por segundo no celular basta (antes era a cada quadro) */
  let ult = 0; function mini() {
    const t = performance.now(); if (t - ult < (TOUCH ? 125 : 70)) return; ult = t; const zn = zoneOf(P.x, P.z); mg.setTransform(1, 0, 0, 1, 0, 0); mg.globalAlpha = 1;
    try { if (inTower(P.z)) dentro(mg, zn); else fora(mg, zn); } catch (e) { if (!mini.avisou) { mini.avisou = true; console.warn('minimapa', zn, e); } }
    mg.textAlign = 'left'; mg.drawImage(moldura(), 0, 0);
  }
  const falhou = id => !!(F[grande(id)] && F[grande(id)].erro), estado = (id, c) => (foto(c && c.z ? id : grande(id)) ? '1' : '0') + (c && c.z ? (foto('c_' + c.z) ? '1' : '0') : '') + (falhou(id) ? 'x' : '');
  return { mini, cidade, foto, grande, fundo, falhou, estado, icone, selo, portal, estrela, eu, img, pedaco, N };
})();
